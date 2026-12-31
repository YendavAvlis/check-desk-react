import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { defaults, migrate } from '../src/model.mjs';
import { ENGINE, fingerprint } from '../src/engine-model.mjs';
import { collectDeck, advance, lineOf } from '../src/lab-model.mjs';
import { rushBook } from '../src/rush-book.mjs';
import {
  compareMoves,
  alternative,
  continuation,
  describeMove,
  ranked,
  topicsFor,
  adjust,
  transfer,
  beginPractice,
  lineLesson,
} from '../src/rush-coach.mjs';
import {
  newProgress,
  practiceResult,
  changeInterval,
  readProgress,
  dailyPlan,
  nextDue,
} from '../src/rush-progress.mjs';
const cp = (value, pv = []) => ({ value, kind: 'cp', pv, depth: 12, best: pv[0] });
const mate = (value) => ({ value, kind: 'mate', pv: [], depth: 12 });
const day = new Date(2026, 11, 31, 13, 15).getTime();
const X = { ...rushBook[0], rank: 3, tags: ['mate', 'reply'] },
  Y = { ...rushBook[1], rank: 1, tags: ['loose'] };
const ok = { mode: '180', pass: true, seconds: 12 },
  bad = { mode: 'hunter', pass: false };
test('equivalence boundary uses the player perspective on both sides', () => {
  for (const [side, k] of [
    ['w', 1],
    ['b', -1],
  ]) {
    assert.equal(compareMoves(cp(150 * k), cp(115 * k), side).ok, true);
    assert.equal(compareMoves(cp(150 * k), cp(114 * k), side).ok, false);
    assert.equal(compareMoves(cp(0), cp(200 * k), side).ok, true);
    assert.equal(compareMoves(cp(0), cp(-85 * k), side).ok, false);
  }
});
test('alternative mates are accepted but losing a mate is never scored by centipawns', () => {
  for (const [side, k] of [
    ['w', 1],
    ['b', -1],
  ]) {
    assert(compareMoves(mate(k), mate(k * 4), side).ok);
    assert(!compareMoves(mate(k), cp(2000 * k), side).ok);
    assert(!compareMoves(cp(0), mate(-k), side).ok);
    assert(compareMoves(cp(0), mate(k), side).ok);
    assert(compareMoves(mate(-k), cp(0), side).ok);
  }
});
test('the engine follows the played position and drops illegal or incomplete continuations', () => {
  const f = new Chess().fen();
  const a = alternative(f, 'd2d4', [cp(25), cp(12, ['d7d5', 'c2c4', 'e7e6', 'b1c3'])], 4);
  assert(a.ok);
  assert.equal(a.extra.length, 4);
  assert.equal(lineOf({ fen: f, line: ['d2d4', ...a.extra].join(' ') }).at(-1).san, 'Nc3');
  assert.deepEqual(continuation(f, cp(0, ['e2e4', 'e1e8', 'a1a3']), 3), ['e2e4']);
  assert.deepEqual(alternative(f, 'd2d4', [cp(25), cp(12, ['d7d5'])], 2).extra, []);
});
test('mistake feedback names a legal forcing reply and compares the scores', () => {
  const b = new Chess();
  b.move('f3');
  b.move('e5');
  const a = alternative(b.fen(), 'g2g4', [cp(-50), { ...mate(-1), pv: ['d8h4'] }], 2);
  assert.equal(a.ok, false);
  assert.match(a.scores, /−M1/);
  assert.match(a.reply, /Qh4# is checkmate/);
  assert.match(describeMove(b.move('e4')), /center/);
});
test('move explanations can identify promotions, checks, material gains and checkmates', () => {
  const f = '7k/5K2/8/8/8/8/8/6Q1 w - - 0 1';
  assert.match(lineLesson({ fen: f }, ['g1g8']), /no legal escape/);
  const b = new Chess('7k/P7/8/8/8/8/8/K7 w - - 0 1');
  assert.match(describeMove(b.move('a8=Q+')), /promotes to a queen with check/);
  assert.match(lineLesson(rushBook[0], ['d8d3']), /gain 9/);
  for (const c of rushBook) assert(lineLesson(c, c.line.split(' ')).length);
});
test('deduplication across archive batches still counts each full game and excludes partial reports from trends', () => {
  const pgn = '1. f3 e5 2. g4 Qh4# 0-1';
  const game = { pgn, id: 'i', color: 'White', mode: 'rapid', end: 222 };
  const report = {
    engine: ENGINE,
    signature: fingerprint(pgn),
    at: 1,
    depth: 12,
    positions: [cp(0), cp(-20), cp(-20, ['e2e4']), { ...mate(-1), pv: ['d8h4'] }, mate(-1)],
  };
  const seen = new Set();
  const a = collectDeck([game], { i: report }, seen);
  assert.equal(a.cards.length, 1);
  assert.equal(a.samples[0].counts.mate, 1);
  assert.equal(a.samples[0].moves, 2);
  const b = collectDeck([{ ...game, id: 'b' }], { b: report }, seen);
  assert.equal(b.cards.length, 0);
  assert.equal(b.samples.length, 1);
  assert.equal(
    collectDeck([game], { i: { ...report, positions: report.positions.slice(0, 4) } }).samples.length,
    0,
  );
  assert.equal(collectDeck([game], { i: { ...report, signature: 'old' } }).samples.length, 0);
});
test('rating moves with first attempts and cannot be farmed in retries', () => {
  const p = practiceResult(newProgress(), X, ok, day);
  assert(p.rating > 1200);
  assert.equal(p.since.mate, day);
  const q = practiceResult(p, X, ok, day + 2);
  assert.equal(p.rating, q.rating);
  assert.equal(q.rated, 1);
  assert.equal(q.since.mate, day);
  assert.equal(practiceResult(p, Y, { ...ok, mode: 'review' }, day).rating, p.rating);
  assert(practiceResult(p, Y, bad, day).rating < p.rating);
});
test('misses, assisted, hard, good, easy and mastered reviews schedule by local day', () => {
  const due = (r) => practiceResult(newProgress(), Y, r, day).history[0];
  assert.equal(due(bad).due, day);
  assert.equal(due({ ...ok, hint: true }).days, 1);
  assert.equal(due({ ...ok, seconds: 70 }).days, 3);
  assert.equal(due(ok).days, 7);
  assert.equal(due({ ...ok, seconds: 5 }).days, 14);
  assert.equal(nextDue(day, 1), new Date(2027, 0, 1).getTime());
  let p = practiceResult(newProgress(), Y, ok, day);
  p = practiceResult(p, Y, ok, nextDue(day, 7));
  p = practiceResult(p, Y, ok, nextDue(day, 21));
  assert.equal(p.history[0].days, 30);
  assert.equal(changeInterval(p, Y.id, 3).history[0].due, nextDue(day, 24));
  assert.equal(practiceResult(p, Y, bad, day).history[0].days, 0);
});
test('daily queue keeps its IDs on reload and starts fresh at the next local midnight', () => {
  let p = newProgress();
  p.daily = dailyPlan(p, rushBook, day);
  p = practiceResult(p, X, { ...ok, mode: 'daily' }, day);
  p = practiceResult(p, X, { ...ok, mode: 'daily' }, day + 1);
  assert.equal(p.daily.ids.length, 10);
  assert.equal(p.daily.solved, 1);
  assert.deepEqual(p.daily.done, [X.id]);
  assert.deepEqual(dailyPlan(p, rushBook.slice().reverse(), day + 20), p.daily);
  assert.equal(dailyPlan(p, rushBook, nextDue(day, 1)).done.length, 0);
  assert.equal(
    dailyPlan(
      p,
      rushBook.filter((c) => c.id !== p.daily.ids[2]),
      day,
    ).ids.length,
    10,
  );
});
test('weaker themes, earlier misses and mastery affect ordering', () => {
  let p = practiceResult(newProgress(), Y, ok, day);
  const weak = topicsFor([X, Y], [{ counts: { mate: 1 } }, { counts: { mate: 1 } }], p.history);
  assert.equal(weak[0].tag, 'mate');
  assert.equal(ranked([Y, X], p, weak, day)[0].id, X.id);
  p = practiceResult(p, Y, bad, day);
  assert.equal(ranked([Y, X], p, weak, day)[0].id, Y.id);
});
test('level adapts in both directions without repeats, and daily and hunter rounds have no deadline', () => {
  const cards = ranked(rushBook, newProgress(), []);
  for (const mode of ['hunter', 'daily', 'review', 'retry', 'survival'])
    assert.equal(beginPractice(cards, mode, 'personal', newProgress()).until, null);
  let r = beginPractice(cards, '180', 'study', newProgress(), day);
  assert.equal(r.until, day + 180000);
  assert.equal(r.deck[0].rank, 1);
  r = adjust(advance(r, true, day), true);
  r = adjust(advance(r, true, day), true);
  assert.equal(r.deck[2].rank, 2);
  r = adjust(advance(r, false, day), false);
  assert.equal(r.deck[3].rank, 1);
  assert.equal(new Set(r.deck.map((c) => c.id)).size, cards.length);
});
test('game transfer uses equal recent windows and rates per move with no blitz or pre-training leakage', () => {
  const sample = (end, n, mode = 'rapid') => ({ end, moves: 20, mode, counts: { loose: n } });
  const result = transfer(
    [sample(5, 7), sample(9, 2), sample(10, 7), sample(11, 10, 'blitz'), sample(12, 1)],
    'rapid',
    10,
    'loose',
  );
  assert.equal(result.n, 1);
  assert.equal(result.before.rate, 10);
  assert.equal(result.after.rate, 5);
  assert.equal(transfer([sample(5, 0)], 'rapid', 10, 'loose').after.rate, null);
  assert.equal(transfer([], 'rapid', null, 'loose'), null);
  assert.equal(
    transfer(
      Array.from({ length: 101 }, (_, i) => sample(i, 1)),
      'rapid',
      50,
      'loose',
    ).n,
    30,
  );
});
test('7.4 lab backups migrate in place and corrupt queues and ratings are rejected', () => {
  const s = defaults();
  delete s.lab.rush;
  assert.deepEqual(migrate(s).lab.rush, newProgress());
  let p = practiceResult(newProgress(), X, bad, day);
  p.daily = dailyPlan(p, rushBook, day);
  s.lab.rush = p;
  assert.deepEqual(migrate(JSON.parse(JSON.stringify(s))).lab.rush, p);
  for (const q of [
    null,
    { ...p, rating: Infinity },
    { ...p, history: [...p.history, ...p.history] },
    { ...p, since: { mate: -1 } },
    { ...p, daily: { ...p.daily, done: ['foreign'] } },
  ])
    assert.throws(() => readProgress(q));
});

test('asking for help has no rating penalty and immediate retries cannot create mastery', () => {
  let p = practiceResult(newProgress(), X, { ...ok, hint: true }, day);
  assert.equal(p.rated, 0);
  assert.equal(p.rating, 1200);
  for (let i = 1; i < 5; i++) p = practiceResult(p, Y, { ...ok, seconds: 1 }, day + i);
  assert.equal(p.history[0].days, 14);
  assert.equal(p.rated, 1);
});
