import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { autoReport, criticalPairs } from '../src/mentor-engine.mjs';
import { defaults, migrate } from '../src/model.mjs';
import {
  addGames,
  mentorDefaults,
  queueImported,
  recordSync,
  toggleTask,
  validateMentor,
  logAttempt,
} from '../src/mentor-state.mjs';
import { ahead, clockRows, habits, patterns, road, summarize, trends } from '../src/mentor-insights.mjs';
import { ENGINE, fingerprint, reportMatches } from '../src/engine-model.mjs';
const game = {
  id: 'a',
  end: 100,
  color: 'White',
  opponent: 'Demo',
  result: 'loss',
  mode: 'rapid',
  opening: 'Italian Game',
  pgn: '[TimeControl "600+2"]\n[Result "0-1"]\n\n1. e4 {[%clk 0:10:00]} e5 {[%clk 0:09:57]} 2. Nf3 {[%clk 0:09:52]} Nc6 3. Bc4 d6 4. Ng5 h6 0-1',
};
const ev = (value, best = '') => ({ kind: 'cp', value, pv: best ? [best] : [], best, depth: 8 });
const report = {
  engine: ENGINE,
  signature: fingerprint(game.pgn),
  at: 10,
  depth: 8,
  positions: [
    ev(280, 'd2d4'),
    ev(40, 'e7e5'),
    ev(15, 'b1c3'),
    ev(-160, 'b8c6'),
    ev(5),
    ev(20),
    ev(20, 'd2d4'),
    ev(-125, 'h7h6'),
    ev(0),
  ],
};
test('pre-v7 backup gets an empty queue and preserves reports and reviews', () => {
  const old = defaults();
  delete old.mentor;
  old.games = [game];
  old.reviews.a = { notes: 'preserve' };
  old.engineReports.a = report;
  const s = migrate(old);
  assert.deepEqual(s.mentor, mentorDefaults());
  assert.equal(s.reviews.a.notes, 'preserve');
  assert.deepEqual(s.engineReports.a, report);
});
test('sync queues only new games, newer first, preserving the current task', () => {
  const previous = { ...defaults(), games: [game] };
  previous.mentor.queue = ['current'];
  const next = queueImported(previous, {
    ...previous,
    games: [game, { ...game, id: 'b' }, { ...game, id: 'c', end: 102 }, { ...game, id: 'd', pgn: '' }],
  });
  assert.deepEqual(next.mentor.queue, ['current', 'c', 'b']);
  assert.deepEqual(previous.mentor.queue, ['current']);
  assert.deepEqual(
    queueImported(previous, { ...next, mentor: { ...previous.mentor, auto: false } }).mentor.queue,
    ['current'],
  );
  assert.deepEqual(addGames(mentorDefaults(), [game], { a: report }).queue, []);
});
test('personal coach backup rejects broken settings and attempts', () => {
  for (const patch of [
    { paused: 1 },
    { checkins: [{ id: 'a', mood: 'Calm', focus: 15 }] },
    { attempts: [{}] },
    { sync: [{ at: -1 }] },
    { queue: [1] },
    { planMinutes: 41 },
  ])
    assert.throws(() => validateMentor({ ...mentorDefaults(), ...patch }), /Invalid/);
});
test('history is bounded and separate from the last official sync', () => {
  let s = defaults();
  s.lastSync = 42;
  for (let i = 0; i < 39; i++) s = recordSync(s, 'rapid', { kind: 'archive', message: 'ok' }, i);
  assert.equal(s.mentor.sync.length, 30);
  assert.equal(s.mentor.sync[0].at, 38);
  assert.equal(s.lastSync, 42);
  assert.deepEqual(migrate(s).mentor, s.mentor);
});
test('daily progress stays separate by day and mode', () => {
  const a = toggleTask(mentorDefaults(), '2026-12-30', 'rapid', 'review');
  const b = toggleTask(a, '2026-12-30', 'blitz', 'review');
  const c = toggleTask(b, '2026-12-30', 'rapid', 'review');
  assert.equal(c.days[0].done.length, 0);
  assert.equal(c.days[1].done.length, 1);
  assert.equal(a.days[0].done.length, 1);
});
test('remaining clocks include increment, compare the same player and handle missing stamps', () => {
  const rows = clockRows(game.pgn, '');
  assert.deepEqual(
    rows.slice(0, 3).map((x) => x.spent),
    [2, 5, 10],
  );
  assert.equal(rows[3], null);
  assert.equal(rows[0].quick, true);
  assert.equal(clockRows(game.pgn.replace('600+2', '1/86400'), '').length, 0);
  assert.equal(clockRows(game.pgn.replace('0:10:00', '0:20:00'), '')[0], null);
  assert.equal(
    clockRows(game.pgn.replace('0:09:57', '0:00:40').replace('Nc6', 'Nc6 {[%clk 0:00:25]}'), '')[3].low,
    true,
  );
});
test('clock gaps never become a one-move time estimate', () => {
  const pgn = game.pgn.replace('{[%clk 0:10:00]}', '');
  assert.equal(clockRows(pgn, '')[2], null);
});
test('patterns require significant deterioration and never blame a matching best move', () => {
  const r = {
    covered: true,
    ref: false,
    loss: 130,
    risk: true,
    active: false,
    phase: 'Opening',
    line: [{ forcing: true }],
    clock: { low: true },
    next: 'Qxa1+',
  };
  assert.deepEqual(patterns(r), ['loose', 'reply', 'forcing', 'opening', 'pressure']);
  assert.deepEqual(patterns({ ...r, loss: 99 }), []);
  assert.deepEqual(patterns({ ...r, ref: true }), []);
});
test('winning thresholds use player perspective including negative mate for Black', () => {
  assert.ok(ahead({ before: { kind: 'mate', value: -3 }, side: 'b' }));
  assert.ok(!ahead({ before: { kind: 'mate', value: -3 }, side: 'w' }));
  assert.ok(ahead({ score: 200 }));
  assert.ok(!ahead({ score: 199 }));
});
test('the coach links clock, moves, verified replies and book departures to a game', () => {
  const r = summarize([game], { a: report }, []);
  assert.equal(r.data[0].measured, 4);
  assert.equal(r.data[0].issues.length, 3);
  assert.equal(r.data[0].win.ply, 1);
  assert.equal(r.data[0].issues[0].clock.spent, 2);
  assert.match(r.data[0].issues[0].explanation, /e5/);
  assert.equal(r.gaps[0].owner, 'you');
  assert.ok(r.gaps[0].choices.includes('d4'));
  assert.equal(r.gaps[0].errors, 1);
});
test('stale reports cannot create winning positions or mistakes', () => {
  const r = summarize([game], { a: { ...report, signature: 'old' } }, []);
  assert.equal(r.data[0].measured, 0);
  assert.equal(r.data[0].issues.length, 0);
  assert.equal(r.data[0].win, undefined);
  assert.equal(r.data[0].timing.length, 2);
});
test('patterns compare equal samples and measure transfer after practice, not repetitions', () => {
  const games = [50, 40, 30, 20, 10].map((end, i) => ({
    end,
    measured: 10,
    issues: i < 2 ? [] : [{ tags: ['loose'], gameId: i }],
  }));
  const records = logAttempt(mentorDefaults(), {
    id: 'a',
    mode: 'rapid',
    pattern: 'loose',
    at: 35000,
    result: 'solved',
  });
  const [p] = trends(games, records.attempts, 'rapid');
  assert.equal(p.n, 3);
  assert.equal(p.recent.value, 0);
  assert.equal(p.prior.value, 10);
  assert.equal(p.before.games, 3);
  assert.equal(p.after.games, 2);
  assert.equal(p.after.value, 0);
  assert.equal(trends(games, records.attempts, 'blitz')[0].before, null);
});
test('session analysis resets after 45 minutes and scores draws as half', () => {
  const games = [1, 2, 3, 4, 5000].map((end, i) => ({
    ...game,
    end,
    result: i === 3 ? 'draw' : 'loss',
  }));
  const h = habits(games);
  assert.equal(h.n, 1);
  assert.equal(h.streak, 1);
  assert.deepEqual(h.groups['After two or more losses'], { n: 2, points: 0.5 });
  assert.equal(h.groups['Game four or later'].n, 1);
});
test('roadmap reflects the next rating and personal priority', () => {
  const r = road(1273, 1600, 'rush');
  assert.equal(r.find((x) => x.now).goal, 1300);
  assert.match(r.find((x) => x.now).action, /time/);
  assert.equal(r.find((x) => x.goalMark).goal, 1600);
});
test('deep pass includes both sides of no more than three player decisions', () => {
  const pos = [100, 40, 200, 0, 150, -100, 500, 0].map((x) => ev(x));
  assert.deepEqual(criticalPairs(pos, 'w'), [6, 7, 4, 5, 2, 3]);
  assert.deepEqual(criticalPairs([ev(0), ev(0), ev(300)], 'b'), [1, 2]);
  assert.deepEqual(criticalPairs([ev(50), { kind: 'mate', value: -1 }], 'w'), [0, 1]);
});
function stub() {
  const calls = [];
  const run = async (fen, d) => {
    const c = new Chess(fen);
    calls.push(d);
    const best = c.moves({ verbose: true })[0].lan;
    return { ...ev(d === 8 && c.turn() === 'w' ? 200 : 0, best), depth: d };
  };
  return { calls, evaluate: run, compare: run };
}
test('auto report checkpoints resume and depth 19 is limited to critical pairs', async () => {
  let save = null;
  const engine = stub();
  await assert.rejects(
    autoReport(
      game,
      mentorDefaults(),
      engine,
      null,
      async (cp, n) => {
        save = cp;
        if (n === 4) throw Error('Pause');
      },
      () => true,
    ),
    /Pause/,
  );
  const result = await autoReport(
    game,
    mentorDefaults(),
    engine,
    save,
    async () => {},
    () => true,
  );
  assert.equal(engine.calls.length, 9);
  assert.ok(reportMatches(result, game.pgn));
  const deep = stub();
  const r = await autoReport(
    game,
    { ...mentorDefaults(), deep: true },
    deep,
    save,
    async () => {},
    () => true,
  );
  assert.equal(deep.calls.filter((d) => d === 19).length, 6);
  assert.equal(r.positions.filter((p) => p.depth === 19).length, 6);
  assert.ok(reportMatches(r, game.pgn));
});
test('auto report refuses an unfinished game or a cancelled job', async () => {
  const engine = stub();
  await assert.rejects(
    autoReport(
      { ...game, pgn: '1. e4 *' },
      mentorDefaults(),
      engine,
      null,
      async () => {},
      () => true,
    ),
    /completed game/,
  );
  await assert.rejects(
    autoReport(
      game,
      mentorDefaults(),
      engine,
      null,
      async () => {},
      () => false,
    ),
    /Paused/,
  );
  assert.equal(engine.calls.length, 0);
});

test('a verified rook mate and a failed queen offer are distinct from generic exposure', () => {
  const base = { covered: true, loss: 520, ref: false, side: 'w', line: [], active: true };
  const mate = {
    ...base,
    fen: 'r5k1/5ppp/8/8/8/8/1P3PPP/6K1 w - - 0 1',
    uci: 'b2b3',
    after: { pv: ['a8a1'] },
  };
  assert.ok(patterns(mate).includes('backrank'));
  assert.ok(!patterns({ ...mate, after: { pv: ['a8a6'] } }).includes('backrank'));
  const queen = {
    ...base,
    fen: '6k1/8/2n5/4p3/8/8/4Q3/6K1 w - - 0 1',
    uci: 'e2e5',
    after: { pv: ['c6e5'] },
  };
  assert.ok(patterns(queen).includes('offer'));
  assert.ok(!patterns({ ...queen, after: { pv: ['c6h1'] } }).includes('offer'));
});
