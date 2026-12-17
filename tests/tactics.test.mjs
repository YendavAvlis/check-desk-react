import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { defaults, migrate } from '../src/model.mjs';
import { activeGroup, routes } from '../src/ux-model.mjs';
import { encryptBackup, decryptBackup } from '../src/sync-crypto.mjs';
import { ENGINE, fingerprint } from '../src/engine-model.mjs';
import { timerLeft, recordRun } from '../src/tal-model.mjs';
import { decisions, plans, studyCards, personalCards } from '../src/tactics-cards.mjs';
import {
  blankTactics,
  clearPersonal,
  validateTactics,
  schedule,
  syncReviews,
  recordReview,
  dailyQueue,
  startSession,
  currentId,
  changeCard,
  pauseSession,
  toggleClock,
  attemptMove,
  rateRecall,
  boardAt,
  lineSan,
  advancePlay,
  finishPlay,
  outcome,
} from '../src/tactics-model.mjs';

const all = studyCards(),
  gift = all[0],
  tal = all[1],
  black = all[2];
const now = new Date(2026, 9, 5, 12).getTime(),
  DAY = 86400000;
const cp = (value, best = 'e2e4') => ({ kind: 'cp', value, best, depth: 10, pv: [best] });
const game = {
  pgn: '1. f3 e5 2. g4 Qh4# 0-1',
  id: 'abc',
  mode: 'rapid',
  end: 1,
  opening: 'Test',
  color: 'White',
  result: 'loss',
  opponent: 'Alex',
};
const report = {
  signature: fingerprint(game.pgn),
  at: now,
  depth: 10,
  engine: ENGINE,
  positions: [cp(35), cp(-140, 'e7e5')],
};
const personal = personalCards([game], { abc: report })[0];
function training(card = gift, mode = 'drill') {
  const s = defaults();
  s.tactics.session = startSession([card], mode, 15, true, now);
  return s;
}

test('Studio is reachable under Train without removing the personal puzzle route', () => {
  assert.equal(activeGroup('Tactics'), 'train');
  assert.equal(routes.filter((r) => r.tab === 'Tactics').length, 1);
  assert.ok(routes.some((r) => r.section === 'Puzzles'));
});
test('12 decisions cover every plan, both sides, and 60 distinct legal options within their positions', () => {
  assert.equal(decisions.length, 12);
  assert.equal(plans.length, 5);
  assert.equal(all.length, 32);
  assert.equal(new Set(all.map((c) => c.id)).size, 32);
  const keys = new Set(),
    sides = new Set();
  for (const c of all.filter((c) => c.kind === 'decision')) {
    sides.add(new Chess(c.fen).turn());
    keys.add(c.key);
    assert.equal(new Set(c.candidates.map((v) => v.move)).size, 5);
    assert.equal(c.moves[0], c.candidates[c.key].move);
    for (const o of c.candidates) assert.equal(new Chess(c.fen).move(o.move).san, o.san);
  }
  assert.equal(keys.size, 5);
  assert.equal(sides.size, 2);
});
test('A familiar attacking pattern can be unsafe. Same placement, opposite turns also change the winning plan', () => {
  const guard = all.find((c) => c.id === 'd:guard'),
    front = all.find((c) => c.id === 'd:front'),
    reverse = all.find((c) => c.id === 'd:reverse');
  assert.equal(gift.candidates[0].san, guard.candidates[0].san);
  assert.equal(gift.key, 0);
  assert.notEqual(guard.key, 0);
  assert.equal(lineSan(guard.fen, ['d3h7', 'f6h7'])[1], 'Nxh7');
  assert.equal(front.fen.split(' ')[0], reverse.fen.split(' ')[0]);
  assert.notEqual(front.key, reverse.key);
  assert.equal(outcome(boardAt(front.fen, ['e2e8', 'd8e8', 'e1e8']), 3), 'White wins');
  assert.equal(outcome(boardAt(reverse.fen, ['d3e2', 'e1e2', 'd8d1', 'e2e1', 'd1e1']), 5), 'Black wins');
});
test('All 20 Tal sequences finish from legal positions and schedule once each', () => {
  for (const c of all.filter((c) => c.kind === 'tal')) {
    let s = training(c);
    for (let i = 0; i < c.moves.length; i += 2) {
      assert.equal(s.tactics.session.step, i);
      s = attemptMove(s, c, c.moves[i], now);
      assert.doesNotThrow(() => migrate(s));
    }
    assert.equal(s.tal.records[c.ref].clean, 1);
    assert.equal(s.tactics.reviews[c.id].count, 1);
    assert.equal(syncReviews(training(c), s).tactics.reviews[c.id].count, 1);
    assert.equal(attemptMove(s, c, null), s);
  }
});
test('Personal cards require matching reports, a legal different suggestion and a loss of 100 cp or more', () => {
  assert.equal(personal.loss, 175);
  assert.equal(personal.played, 'f3');
  assert.equal(personal.moves[0], 'e2e4');
  for (const r of [
    { ...report, signature: 'old' },
    { ...report, positions: [cp(0)] },
    { ...report, positions: [cp(0), cp(-99)] },
    { ...report, positions: [cp(0, 'a2a8'), cp(-200)] },
    { ...report, positions: [cp(0, 'f2f3'), cp(-200)] },
  ]) {
    assert.deepEqual(personalCards([game], { abc: r }), []);
  }
  assert.deepEqual(personalCards([{ ...game, color: 'Black' }], { abc: report }), []);
  assert.equal(
    personalCards([{ ...game, color: 'Black' }], {
      abc: { ...report, positions: [cp(5), cp(150, 'c7c5'), cp(250)] },
    })[0].goal,
    'Find a defense',
  );
});
test('Personal training adds one existing puzzle record and keeps game results unchanged', () => {
  const initial = training(personal);
  initial.games = [game];
  const result = attemptMove(initial, personal, 'e2e4', now);
  assert.equal(result.advanced.puzzles[personal.ref].successes, 1);
  assert.deepEqual(result.games, initial.games);
  assert.deepEqual(migrate(result), result);
});
test('Only an independent match accepts confidence changes and preserves attempt count and date', () => {
  const start = training(),
    answered = attemptMove(start, gift, gift.moves[0], now);
  let t = answered.tactics;
  assert.equal(t.reviews[gift.id].due, now + 3 * DAY);
  for (const [grade, days] of [
    ['confident', 7],
    ['mastered', 30],
    ['clean', 3],
  ]) {
    t = rateRecall(t, grade);
    const r = t.reviews[gift.id];
    assert.equal(r.due, now + days * DAY);
    assert.equal(r.count, 1);
    assert.equal(r.at, now);
  }
  const later = recordReview(t, gift.id, 'again', now + 100);
  assert.equal(rateRecall(later, 'mastered'), later);
  assert.deepEqual(start.tactics.reviews, {});
});
test('A hint schedules one day. A reveal or incorrect choice schedules ten minutes, even after a hint', () => {
  for (const [move, delay] of [
    [gift.moves[0], DAY],
    [null, 600000],
    [gift.candidates[2].move, 600000],
  ]) {
    const s = training();
    s.tactics.session.hinted = true;
    const t = attemptMove(s, gift, move, now).tactics;
    assert.equal(t.reviews[gift.id].due, now + delay);
    assert.equal(rateRecall(t, 'confident'), t);
  }
  assert.throws(() => schedule(null, 'other'), /Unknown/);
});
test('Daily queue prioritizes overdue and historically difficult items, interleaves new sources and honors the daily cap', () => {
  const cards = [personal, ...all];
  assert.deepEqual(
    dailyQueue(cards, {}, null, {}, now)
      .items.slice(0, 3)
      .map((c) => c.kind),
    ['personal', 'decision', 'tal'],
  );
  const hard = dailyQueue(cards, {}, null, { [tal.ref]: { runs: 3, clean: 1 } }, now);
  assert.equal(hard.items[0], tal);
  const reviews = Object.fromEntries(hard.items.map((c) => [c.id, schedule(null, 'again', now)]));
  assert.equal(Object.keys(reviews).length, 10);
  assert.equal(dailyQueue(cards, reviews, null, {}, now + 599999).items.length, 0);
  assert.equal(dailyQueue(cards, reviews, null, {}, now + 600000).due.length, 10);
  const tomorrow = dailyQueue(cards, reviews, null, {}, now + DAY);
  assert.equal(tomorrow.items.length, 20);
  assert.equal(tomorrow.newCards.length, 10);
  assert.equal(new Set(tomorrow.items).size, 20);
});
test('Practicing through the existing Tal page reschedules the same card once', () => {
  const s = defaults(),
    run = { ...s, tal: recordRun(s.tal, tal.ref, true, true, now) };
  const next = syncReviews(s, run);
  assert.equal(next.tactics.reviews[tal.id].due, now + DAY);
  assert.equal(syncReviews(next, { ...next, tal: { ...next.tal, position: tal.ref } }).tactics, next.tactics);
});
test('Timers recover elapsed time for every preset, pause without losing time and cannot restart at zero', () => {
  for (const duration of [5, 15, 30]) {
    const q = startSession([gift, tal, gift], 'drill', duration, true, now);
    assert.equal(q.order.length, 2);
    const paused = pauseSession(q, now + 13000);
    assert.equal(timerLeft(paused.timer, now + 100000), duration * 60000 - 13000);
    const resume = toggleClock(paused, now + 100000);
    assert.equal(timerLeft(resume.timer, now + 101000), duration * 60000 - 14000);
    assert.equal(toggleClock(resume, now + DAY), resume);
    assert.equal(changeCard(q, -1), q);
    assert.equal(changeCard(q, 2), q);
    const next = changeCard({ ...paused, hinted: true }, 1);
    assert.equal(currentId(next), tal.id);
    assert.equal(next.hinted, false);
    assert.equal(next.timer, paused.timer);
  }
});
test('Play It Out rejects stale, out-of-turn and duplicated responses, and does not grade recall', () => {
  const t = training(gift, 'play').tactics;
  const q = t.session;
  assert.equal(advancePlay(q, gift, gift.moves[0], true), q);
  assert.equal(advancePlay(q, black, gift.moves[0], false), q);
  t.session = advancePlay(q, gift, gift.moves[0], false);
  assert.equal(finishPlay(t, gift, cp(0), cp(20)), t);
  t.session = advancePlay(t.session, gift, 'g8h8', true);
  const finished = finishPlay(t, gift, cp(150), cp(250), now);
  assert.equal(finished.attempts[gift.id][0].after.value, 250);
  assert.equal(finishPlay(finished, gift, cp(0), cp(20)), finished);
  assert.equal(advancePlay(finished.session, gift, 'f3g5', false), finished.session);
  assert.deepEqual(finished.reviews, {});
  assert.equal(t.attempts[gift.id], undefined);
});
test('Black practice keeps up to six complete lines with their own depth and SAN', () => {
  let t = blankTactics();
  for (let i = 0; i < 8; i++) {
    t.session = startSession([black], 'play');
    t.session = advancePlay(t.session, black, 'g7g6', false);
    t.session = advancePlay(t.session, black, 'h5f3', true);
    t = finishPlay(t, black, cp(0), cp(-15), now + i);
  }
  const list = t.attempts[black.id];
  assert.equal(list.length, 6);
  assert.equal(list[0].at, now + 7);
  assert.deepEqual(lineSan(list[0].fen, list[0].moves), ['3…g6', '4.Qf3']);
  assert.equal(validateTactics(t), t);
});
test('Checkmates after the final player move, promotions, castling and repetition survive replay', () => {
  const card = all.find((c) => c.id === 'd:front');
  const t = training(card, 'play').tactics;
  for (const [i, m] of ['e2e8', 'd8e8', 'e1e8'].entries())
    t.session = advancePlay(t.session, card, m, i % 2 === 1);
  const checked = finishPlay(t, card, cp(310), { kind: 'mate', value: 1 });
  assert.equal(checked.attempts[card.id][0].result, 'White wins');
  assert.equal(validateTactics(checked), checked);
  assert.deepEqual(lineSan('8/4P3/8/8/8/1k6/8/6K1 w - - 0 1', ['e7e8q']), ['1.e8=Q']);
  assert.equal(lineSan(gift.fen, ['e1g1'])[0], '8.O-O');
  const repeat = boardAt(new Chess().fen(), Array(2).fill(['g1f3', 'g8f6', 'f3g1', 'f6g8']).flat());
  assert.equal(outcome(repeat, 8), 'Repetition');
});
test('Old v1/v2 backups migrate without changing the user or historical Tal data', () => {
  for (const version of [1, 2]) {
    const s = { ...defaults(), version };
    delete s.tactics;
    s.tal.notes['h-file'] = 'Keep';
    const next = migrate(s);
    assert.equal(next.tal.notes['h-file'], 'Keep');
    assert.deepEqual(next.tactics, blankTactics());
    assert.equal(next.user, s.user);
  }
});
test('JSON and encrypted backups preserve partial multi-ply recall, timers and review dates', async () => {
  let s = attemptMove(training(tal), tal, tal.moves[0], now);
  s.tactics = recordReview(s.tactics, gift.id, 'helped', now);
  const copy = JSON.parse(JSON.stringify(s));
  assert.deepEqual(migrate(copy), s);
  const pass = 'temporary test passphrase';
  assert.deepEqual(migrate(await decryptBackup(await encryptBackup(s, pass), pass)), s);
});
test('Malformed studio backups reject illegal moves, invalid timers, duplicate IDs and forged intervals', () => {
  const t = training().tactics;
  for (const bad of [
    { index: 99 },
    { order: ['d:gift', 'd:gift'] },
    { timer: { minutes: 4, since: 1, left: 100 } },
    { mode: 'play', moves: ['a1a8'] },
    { step: 2 },
    { step: -1 },
    { finished: true },
    { answer: { grade: 'clean', move: null, at: now } },
  ]) {
    assert.throws(() => validateTactics({ ...t, session: { ...t.session, ...bad } }), /Invalid Tactical/);
  }
  assert.throws(
    () => validateTactics({ ...t, reviews: { 'd:gift': { ...schedule(null, 'clean', now), due: 1 } } }),
    /Invalid Tactical/,
  );
  assert.throws(
    () => validateTactics({ ...t, attempts: { 'd:gift': [{ fen: '', moves: ['a1a1'] }] } }),
    /Invalid Tactical/,
  );
});
test('Account changes drop personal lines and progress without clearing study schedules or settings', () => {
  let t = training(personal).tactics;
  t = recordReview(recordReview(t, gift.id, 'again'), personal.id, 'clean');
  t.attempts[personal.id] = [];
  t.bar = true;
  const clean = clearPersonal(t);
  assert.equal(clean.bar, true);
  assert.equal(clean.session, null);
  assert.equal(clean.reviews[personal.id], undefined);
  assert.ok(clean.reviews[gift.id]);
  assert.deepEqual(clean.attempts, {});
});
