import test from 'node:test';
import assert from 'node:assert/strict';
import { defaults, normalize, mergeArchive, migrate, syncWithNotice } from '../src/model.mjs';
import { ratingView } from '../src/rating-sync.mjs';

const player = 'Test_Player';
const base = 'https://api.chess.com/pub/player/test_player';
const month = base + '/games/2026/12';
const rating = (value, date, peak) => ({
  last: { rating: value, date },
  ...(peak ? { best: { rating: peak } } : {}),
});
const game = (time = 200, score = 1273, mode = 'rapid') => ({
  url: 'https://www.chess.com/game/live/' + time,
  rules: 'chess',
  rated: true,
  time_class: mode,
  end_time: time,
  white: { username: 'Opponent', rating: 1500, result: 'resigned' },
  black: { username: player, rating: score, result: 'win' },
});
function saved() {
  return {
    ...defaults(),
    user: player,
    baseline: null,
    lastSync: 321,
    stats: { chess_rapid: rating(1267, 100, 1362) },
    snapshots: [{ mode: 'rapid', rating: 1267, t: 100 }],
    games: [normalize(game(), player)],
    reviews: { [game().url]: { notes: 'My note' } },
  };
}
async function run(
  t,
  { state = saved(), stats = [404], games = [game()], archives = [month], mode = 'rapid' } = {},
) {
  const calls = [];
  let next = state,
    count = 0;
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    calls.push(url);
    assert.equal(opts.cache, 'no-store');
    let data;
    if (url.endsWith('/stats')) data = stats[Math.min(count++, stats.length - 1)];
    else if (url === base + '/games/archives')
      data = Number.isInteger(archives) ? archives : { archives };
    else if (url === base + '/games/2026/11') data = 404;
    else if (url === month) data = Number.isInteger(games) ? games : { games };
    else throw Error('Unexpected request');
    if (data instanceof Error) throw data;
    if (typeof data === 'number') return { ok: false, status: data };
    return { ok: true, json: async () => data };
  });
  const { message, temporary } = await syncWithNotice(
    state,
    (x) => {
      next = x;
    },
    () => {},
    mode,
  );
  return { next, calls, message, temporary, view: ratingView(next, mode) };
}

test('404 on stats with zero new games still refreshes the archived Rapid value and preserves official history', async (t) => {
  const state = saved();
  const { next, calls, message, temporary, view } = await run(t, { state });
  assert.deepEqual(calls, [
    base + '/stats',
    base + '/games/archives',
    month,
    'https://api.chess.com/pub/player/' + player + '/stats',
  ]);
  assert.equal(message, 'Rapid rating from your latest archived game. 1 game stored.');
  assert.equal(temporary, true);
  assert.equal(view.value, 1273);
  assert.equal(view.source, 'archive');
  assert.equal(view.best, 1362);
  assert.equal(view.bestLabel, 'Saved official best');
  assert.deepEqual(next.stats, state.stats);
  assert.deepEqual(next.snapshots, state.snapshots);
  assert.deepEqual(next.reviews, state.reviews);
  assert.equal(next.lastSync, 321);
  assert.equal(state.ratingSync, undefined);
  assert.deepEqual(ratingView(migrate(JSON.parse(JSON.stringify(next))), 'rapid'), view);
});

test('one successful recheck recovers official data and supersedes a same-date archive', async (t) => {
  const { next, view, message } = await run(t, {
    stats: [404, { chess_rapid: rating(1277, 200, 1362) }],
  });
  assert.equal(view.source, 'official');
  assert.equal(view.value, 1277);
  assert.equal(next.snapshots.length, 2);
  assert.match(message, /Synchronization complete/);
  assert.ok(next.lastSync > 321);
});

test('a later sync restores official status, keeps an omitted peak and deduplicates snapshots', async (t) => {
  const state = mergeArchive(saved(), { games: [game()] });
  state.snapshots.push({ mode: 'rapid', t: 200, rating: 1278 });
  const { next, view } = await run(t, { state, stats: [{ chess_rapid: rating(1278, 200) }] });
  assert.equal(view.source, 'official');
  assert.equal(view.value, 1278);
  assert.equal(view.bestLabel, 'Saved official best');
  assert.equal(view.best, 1362);
  assert.equal(next.snapshots.length, 2);
});

test('a dated official value wins over older archive games even if the last request failed', async (t) => {
  const { view } = await run(t, { games: [game(90, 1400)] });
  assert.equal(view.source, 'saved');
  assert.equal(view.value, 1267);
});

test('partial or lagging stats do not roll back a rating or erase other time classes', async (t) => {
  const state = saved();
  state.stats.chess_blitz = rating(950, 155, 990);
  const { view, next, message } = await run(t, {
    state,
    stats: [{ chess_rapid: rating(1282, 150), chess_blitz: rating(810, 30) }],
  });
  assert.equal(view.source, 'archive');
  assert.match(message, /older/);
  assert.equal(next.stats.chess_blitz.last.rating, 950);
  assert.equal(ratingView(next, 'blitz').source, 'saved');
  assert.equal(next.stats.chess_rapid.best.rating, 1362);
});

test('archive fallback chooses by timestamp for each mode, independent of color and result', () => {
  const white = game(410, 1234, 'daily');
  [white.white, white.black] = [white.black, white.white];
  const s = mergeArchive(saved(), {
    games: [game(500, 1250), game(301, 1060, 'blitz'), game(350, 930, 'bullet'), white, game(400, 1470)],
  });
  assert.deepEqual(
    ['rapid', 'blitz', 'bullet', 'daily'].map((m) => ratingView(s, m).value),
    [1250, 1060, 930, 1234],
  );
  assert.equal(ratingView(s, 'rapid').best, 1362);
  assert.equal(ratingView(s, 'unknown').value, null);
});

test('unrated, unverified, unrelated, malformed, variant and PGN data cannot become an archive rating', () => {
  const state = saved();
  state.games.push({ ...normalize(game(500, 1910), player), id: 'local-pgn' });
  const s = mergeArchive(state, {
    games: [
      null,
      { ...game(), rated: false },
      { ...game(), rated: undefined },
      { ...game(), black: { ...game().black, username: 'SomeoneElse' } },
      { ...game(), rules: 'chess960' },
      { ...game(), rules: undefined },
      game(400, -10),
      game(410, 0),
      game(412, 1111, 'unknown'),
    ],
  });
  assert.deepEqual(s.ratingSync.archive, {});
  assert.equal(ratingView(s, 'rapid').value, 1267);
});

test('malformed and wrong-account metadata is discarded when loading a backup', () => {
  const state = mergeArchive(saved(), { games: [game()] });
  state.ratingSync.archive.rapid.date = 'invalid';
  assert.deepEqual(migrate(state).ratingSync.archive, {});
  const other = {
    ...state,
    user: 'Other',
    stats: {},
    ratingSync: { ...state.ratingSync, archive: { rapid: { rating: 1800, date: 500 } } },
  };
  assert.equal(ratingView(migrate(other), 'rapid').source, 'none');
});

test('HTTP 200 containing a service error never replaces official data', async (t) => {
  const { next, view, message } = await run(t, {
    stats: [{ code: 0, message: 'An internal error has occurred.' }],
  });
  assert.equal(view.source, 'archive');
  assert.match(message, /Partial sync/);
  assert.deepEqual(next.stats, saved().stats);
});

test('rate limiting stops further requests and preserves the saved value', async (t) => {
  const { calls, message, view } = await run(t, { stats: [429] });
  assert.equal(calls.length, 1);
  assert.match(message, /Rate limited/);
  assert.equal(view.source, 'saved');
});

test('if stats and archives both return 404, keep the previous archive and do not retry', async (t) => {
  const state = mergeArchive(saved(), { games: [game()] });
  const { calls, message, view, next } = await run(t, { state, archives: 404 });
  assert.equal(calls.length, 2);
  assert.match(message, /Check the Chess.com username/);
  assert.equal(view.value, 1273);
  assert.equal(next.games.length, 1);
  assert.equal(next.lastSync, 321);
});

test('timeout with no rating data retains a clearly labeled reference', async (t) => {
  const state = { ...defaults(), user: player };
  const { next, view, message } = await run(t, { state, stats: [Error('timed out')], games: [] });
  assert.match(message, /timed out/);
  assert.equal(view.source, 'reference');
  assert.equal(view.best, null);
  assert.equal(ratingView(next, 'blitz').source, 'none');
  assert.equal(next.lastSync, undefined);
});

test('legacy cached stats without a date do not mask a dated archive forever', () => {
  const state = saved();
  delete state.stats.chess_rapid.last.date;
  const next = mergeArchive(migrate(state), { games: [game()] });
  assert.equal(ratingView(next, 'rapid').value, 1273);
  assert.equal(next.stats.chess_rapid.last.rating, 1267);
});

test('when an archive is rate limited the pending stats retry is cancelled', async (t) => {
  const { calls, view, message } = await run(t, { games: 429 });
  assert.equal(calls.length, 3);
  assert.match(message, /Rate limited/);
  assert.equal(view.source, 'saved');
});

test('repeat sync verifies a previously cached game again with no HTTP warning', async (t) => {
  const state = mergeArchive(saved(), { games: [game()] });
  const { temporary, message, next } = await run(t, { state });
  assert.equal(temporary, true);
  assert.doesNotMatch(message, /404|partial|unavailable/i);
  assert.match(message, /latest archived game/);
  assert.equal(next.lastSync, state.lastSync);
});

test('a previous archive value cannot mask a missing or stale download', async (t) => {
  const state = mergeArchive(saved(), { games: [game()] });
  const { temporary, message, view } = await run(t, {
    state,
    games: [game(150), game(220, 1190, 'blitz')],
  });
  assert.equal(temporary, false);
  assert.equal(view.value, 1273);
  assert.match(message, /saved Rapid archive rating/);
  assert.doesNotMatch(message, /HTTP 404/);
});

test('an archive outage stays visible even if another month verified the rating', async (t) => {
  const { temporary, message, view } = await run(t, { archives: [month, base + '/games/2026/11'] });
  assert.equal(temporary, false);
  assert.equal(view.source, 'archive');
  assert.match(message, /monthly game archive is unavailable/);
  assert.doesNotMatch(message, /404/);
});

test('404 without archived rating asks the user to retry and does not report success', async (t) => {
  const { temporary, message } = await run(t, { archives: [] });
  assert.equal(temporary, false);
  assert.match(message, /saved Rapid rating.*Try again later/);
  assert.doesNotMatch(message, /404|Synchronization complete/);
});

test('a new game for the selected time class gives a temporary confirmation', async (t) => {
  const { view, message, temporary } = await run(t, { mode: 'blitz', games: [game(250, 940, 'blitz')] });
  assert.equal(view.value, 940);
  assert.equal(temporary, true);
  assert.match(message, /Blitz rating from your latest archived game. 1 new game. 2 stored/);
});
