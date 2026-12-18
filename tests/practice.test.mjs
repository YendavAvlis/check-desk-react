import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { defaults, migrate } from '../src/model.mjs';
import { ENGINE, fingerprint } from '../src/engine-model.mjs';
import { encryptBackup, decryptBackup } from '../src/sync-crypto.mjs';
import { dayKey } from '../src/training-model.mjs';
import { recordAttempt } from '../src/repertoire-model.mjs';
import { repertoireTarget, repertoireIndex } from '../src/opening-practice-model.mjs';
import { bookRows } from '../src/adaptive-book.mjs';
import {
  examples,
  questions,
  readLine,
  personalLines,
  materialTrace,
  compareLine,
  variation,
} from '../src/calculation-model.mjs';
import { endings, endingById } from '../src/ending-lessons.mjs';
import { dailyPlan, coachingEvidence, lastWeek } from '../src/daily-model.mjs';
import { creditExternal } from '../src/practice-credit.mjs';
import {
  budgets,
  focuses,
  blankPractice,
  currentStreak,
  dateShift,
  finished,
  planFor,
  saveDay,
  beginDay,
  markTask,
  logAttempt,
  lessonProgress,
  stepGame,
  undoGame,
  endBoard,
  endResult,
  validatePractice,
} from '../src/practice-model.mjs';

const now = new Date(2026, 11, 18, 12, 0, 0).getTime(),
  today = dayKey(now);
const game = {
  id: 'sample',
  end: now / 1000,
  mode: 'rapid',
  opening: 'Test',
  opponent: 'Player',
  result: 'loss',
  color: 'White',
  pgn: '1. d4 d5 2. c4 e6',
};
function report(g = game) {
  return {
    engine: ENGINE,
    signature: fingerprint(g.pgn),
    depth: 10,
    at: now,
    positions: [
      { kind: 'cp', value: 40, depth: 10, pv: ['e2e4', 'e7e5', 'g1f3', 'b8c6'] },
      { kind: 'cp', value: -100, depth: 10, pv: [] },
    ],
  };
}
const exercise = (id) => ({ id, depth: 10, moves: [], assisted: false });
function newBoard(id) {
  return { ...blankPractice(), play: exercise(id) };
}
function planState(s = defaults(), mins = 20, focus = 'Automatic') {
  return { ...s, practice: beginDay(s.practice, dailyPlan(s, mins, focus, now)) };
}
const task = (s, id) => planFor(s.practice, today).tasks.find((t) => t.tab === id);
const gift = examples().find((c) => c.id === 'gift');

test('all 20 calculations replay at each available length for either side', () => {
  assert.equal(examples().length, 20);
  assert.equal(new Set(examples().map((c) => c.id)).size, 20);
  assert(examples().some((c) => c.fen.includes(' b ')));
  let n = 0;
  for (const card of examples()) {
    assert(card.moves.length >= 3 && card.moves.length <= 7);
    for (let count = 3; count <= card.moves.length; count++) {
      const line = readLine(card.fen, card.moves.slice(0, count).join(' '), count);
      const quiz = questions(line);
      assert.equal(quiz.length, 4);
      assert.equal(new Set(quiz.map((q) => q.label)).size, 4);
      assert(quiz.every((q) => q.options.includes(q.answer)));
      assert.equal(line.positions.length, count + 1);
      n++;
    }
  }
  assert(n >= 80);
});
test('SAN, PGN numbering and coordinates produce the same hidden position and forcing classification', () => {
  const a = readLine(gift.fen, '8. Bxh7+ Kxh7 9. Ng5+', 3);
  assert.deepEqual(a.positions, readLine(gift.fen, 'd3h7 g8h7 f3g5', 3).positions);
  assert.deepEqual(
    questions(a).map((q) => q.answer),
    ['Check and capture', 'Black king', 'White knight', 'Empty'],
  );
  assert.deepEqual(a.positions, readLine(gift.fen, 'Bxh7 Kxh7 Ng5', 3).positions);
  assert.deepEqual(materialTrace(gift.fen, gift.moves.slice(0, 3)), [0, 1, -2, -2]);
});
test('incorrect, ambiguous, excessive and post-mate input is rejected before analysis', () => {
  assert.throws(() => readLine(gift.fen, 'e4 e5 g4', 3), /illegal/);
  assert.throws(() => readLine(gift.fen, 'Bxh7+', 3), /Enter 3/);
  assert.throws(() => readLine(gift.fen, '', 8), /between/);
  assert.throws(() => readLine(new Chess().fen(), 'e4+ e5 Nf3', 3), /illegal/);
  assert.throws(() => readLine('4k3/8/8/8/8/8/4K3/R6R w - - 0 1', 'Rd1 Kf7 Kd2', 3), /illegal/);
  assert.throws(() => readLine(new Chess().fen(), 'f3 e5 g4 Qh4# e4', 5), /already ended/);
});
test('a legal alternative is assessed independently and only a legal PV is displayed', () => {
  const b = new Chess().fen();
  const x = readLine(b, '1. d4 d5 2. c4', 3);
  const ev = (value, pv) => ({ kind: 'cp', value, pv: [pv], best: pv });
  const scores = [ev(10, 'e2e4'), ev(-10, 'g8f6'), ev(85, 'c2c4'), ev(81, 'e7e6')];
  const rows = compareLine(x.moves, scores);
  assert.equal(rows[0].loss, 20);
  assert.equal(rows[0].risk, false);
  assert.equal(rows[1].loss, 95);
  assert.equal(rows[1].risk, true);
  assert.equal(rows[1].best, 'Nf6');
  assert.equal(rows[2].exact, true);
  assert.deepEqual(variation(b, ['e2e4', 'illegal', 'e7e5']), ['e4']);
  scores[1] = { kind: 'mate', value: -2, pv: ['g8f6'], best: 'g8f6' };
  assert.equal(compareLine(x.moves, scores)[0].label, 'Mate swing');
});
test('personal examples require a matching analyzed position, a meaningful loss and a legal continuation', () => {
  const r = report();
  assert.equal(personalLines([game], { sample: r })[0].loss, 140);
  for (const other of [
    { ...game, pgn: '1. e4 e5' },
    { ...game, color: 'Black' },
  ])
    assert.deepEqual(personalLines([other], { sample: r }), []);
  for (const pv of [['e2e4'], ['e2e4', 'a1b2', 'f2f4'], ['d2d4', 'd7d5', 'c2c4']]) {
    const changed = structuredClone(r);
    changed.positions[0].pv = pv;
    assert.deepEqual(personalLines([game], { sample: changed }), []);
  }
});
test('13 endgame lessons start in legal positions with exactly one explanation per player decision', () => {
  assert.equal(endings.length, 13);
  assert.equal(new Set(endings.map((l) => l.id)).size, 13);
  const outcomes = [];
  for (const l of endings) {
    const b = new Chess(l.fen);
    assert(
      !b.isAttacked(
        b
          .board()
          .flat()
          .find((p) => p?.type === 'k' && p.color !== b.turn()).square,
        b.turn(),
      ),
    );
    assert.equal(l.steps.length, Math.ceil(l.moves.length / 2));
    assert.equal(l.color, b.turn() === 'w' ? 'White' : 'Black');
    for (const m of l.moves) {
      assert(!b.isGameOver());
      assert.equal(b.move(m, { strict: true }).san, m);
    }
    const result = endResult(b, l, l.moves.length);
    if (result) {
      assert.equal(result.success, true);
      outcomes.push(l.id);
    }
  }
  assert.deepEqual(outcomes, ['ladder', 'queen', 'bishops', 'square', 'underpromotion', 'fork', 'lastcheck']);
});
test('rook promotion mates and queen promotion stalemates in the same position', () => {
  const l = endingById('underpromotion');
  const q = stepGame(newBoard(l.id), 'c7c8q', false, now);
  assert.equal(endBoard(q.play).isStalemate(), true);
  assert.equal(q.attempts[0].score, 0);
  let p = newBoard(l.id);
  for (const [i, move] of ['c7c8r', 'a7a6', 'c8a8'].entries()) p = stepGame(p, move, i % 2 === 1, now);
  assert.equal(endBoard(p.play).isCheckmate(), true);
  assert.equal(p.attempts[0].score, 1);
  assert.equal(undoGame(p.play), p.play);
  assert.throws(() => stepGame(p, 'a6a5', true), /turn/);
  assert.deepEqual(materialTrace(l.fen, ['c8=R', 'Ka6', 'Ra8#']), [0, 4, 4, 4]);
});
test('the live board checks actor, player side, takebacks and the draw goal', () => {
  const p = newBoard('square');
  assert.throws(() => stepGame(p, 'e6d6', true), /turn/);
  const a = stepGame(p, 'e6d6', false, now),
    b = stepGame(a, 'b5b6', true, now);
  for (const x of [a, b]) {
    const back = undoGame(x.play);
    assert.deepEqual(back.moves, []);
    assert(back.assisted);
  }
  let final = b;
  for (const [i, m] of ['d6c6', 'b6b7', 'c6b7'].entries()) final = stepGame(final, m, i % 2 === 1, now);
  assert.equal(final.attempts[0].score, 1);
  assert.equal(endResult(endBoard(b.play), endingById('square'), 120).success, false);
  assert.equal(endResult(endBoard(final.play), endingById('square'), 5).success, true);
});
test('the full move history detects repetitions and cannot continue after a draw', () => {
  let p = newBoard('square');
  for (const [i, m] of ['e6f6', 'h1g1', 'f6e6', 'g1h1', 'e6f6', 'h1g1', 'f6e6', 'g1h1'].entries())
    p = stepGame(p, m, i % 2 === 1, now);
  assert.equal(endResult(endBoard(p.play), endingById('square'), 8).label, 'Draw · Threefold repetition');
  assert.throws(() => endBoard({ ...p.play, moves: [...p.play.moves, 'e6f6'] }));
});
test('every budget and focus produces a usable preview without modifying an empty profile', () => {
  const s = defaults(),
    e = coachingEvidence(s, now);
  for (const minutes of budgets)
    for (const focus of focuses) {
      const day = dailyPlan(s, minutes, focus, now, e);
      assert.equal(
        day.tasks.reduce((n, t) => n + t.minutes, 0),
        minutes,
      );
      assert(day.tasks.every((t) => !t.done && !!t.reason));
      assert.equal(
        day.tasks[0].tab,
        {
          Automatic: 'Calculate',
          Calculation: 'Calculate',
          Endgames: 'EndgameAcademy',
          Openings: 'Adaptive',
        }[focus],
      );
      assert.equal(validatePractice(beginDay(s.practice, day)).days.length, 1);
    }
  assert.deepEqual(s, defaults());
});
test('recent endgame reviews and matching personal lines change the recommended first task', () => {
  const s = defaults();
  s.games = [game];
  s.reviews.sample = { reviewed: true, tags: ['Endgame'], phase: 'Endgame' };
  assert.equal(dailyPlan(s, 20, 'Automatic', now).tasks[0].tab, 'EndgameAcademy');
  s.engineReports.sample = report();
  const t = dailyPlan(s, 20, 'Automatic', now).tasks[0];
  assert.equal(t.tab, 'Calculate');
  assert.match(t.target, /^game-/);
  assert.match(t.reason, /140 cp/);
  s.engineReports.sample.signature = 'stale';
  assert.equal(coachingEvidence(s, now).personal.length, 0);
});
test('the daily plan stays fixed after starting and only completed matching exercises count', () => {
  const s = planState(defaults(), 10);
  const plan = planFor(s.practice, today);
  assert.equal(beginDay(s.practice, dailyPlan(s, 45, 'Openings', now)), s.practice);
  let progress = logAttempt(s.practice, 'Calculate', 'different', 4, 4, false, now);
  assert(!planFor(progress, today).tasks[0].done);
  progress = logAttempt(progress, 'Calculate', plan.tasks[0].target, 3, 4, true, now);
  assert(planFor(progress, today).tasks[0].done);
  assert(!finished(planFor(progress, today)));
  assert(finished(planFor(logAttempt(progress, 'Play', 'ladder', 0, 1, false, now), today)));
  assert(!finished(planFor(logAttempt(progress, 'Play', 'ladder', 1, 1, false, now + 86400000), today)));
  assert(!plan.tasks[0].done);
});
test('misses return after ten minutes and independent attempts earn spaced reviews', () => {
  const s = defaults();
  s.practice = logAttempt(s.practice, 'Calculate', 'chase', 2, 4, false, now);
  assert.equal(lessonProgress(s.practice, 'Calculate', 'chase').due, now + 600000);
  assert.equal(dailyPlan(s, 10, 'Automatic', now + 600000).tasks[0].target, 'chase');
  for (const d of [1, 3, 7, 14, 30, 30]) {
    s.practice = logAttempt(s.practice, 'Calculate', 'chase', 4, 4, false, now);
    assert.equal(lessonProgress(s.practice, 'Calculate', 'chase').due, now + d * 86400000);
  }
  s.practice = logAttempt(s.practice, 'Play', 'bridge', 0, 1, true, now);
  assert.equal(dailyPlan(s, 10, 'Endgames', now + 600000).tasks[0].target, 'bridge');
});
test('due variations open the exact saved line and only a new attempt earns credit', () => {
  const before = defaults(),
    o = before.repertoire[0];
  o.variants = [{ id: 's1', name: 'Alternative', line: '1. e4 e5 2. f4', notes: '' }];
  const entry = [...repertoireIndex([o])].find(([, v]) => v.lineId === 's1');
  const input = { questions: 2, hints: 0, errors: 0 };
  const record = recordAttempt(null, entry[0], input, now - 2 * 86400000);
  o.training = { s1: record };
  const s = planState(before);
  assert.equal(task(s, 'Repertoire').target, repertoireTarget(entry[1]));
  const changed = structuredClone(s.repertoire);
  assert(!task(creditExternal(s, { ...s, repertoire: changed }, today), 'Repertoire').done);
  changed[0].training.s1 = recordAttempt(record, entry[0], input, now);
  assert(task(creditExternal(s, { ...s, repertoire: changed }, today), 'Repertoire').done);
  assert(!task(creditExternal(s, { ...s, user: 'other', repertoire: changed }, today), 'Repertoire').done);
});
test('an unrelated White opening never completes the Italian and Evans assignment', () => {
  const s = planState();
  const score = (signature) =>
    creditExternal(
      s,
      {
        ...s,
        repertoire: [
          {
            ...s.repertoire[0],
            training: { main: recordAttempt(null, signature, { questions: 1, hints: 0, errors: 0 }, now) },
          },
        ],
      },
      today,
    );
  assert(!task(score('White:d4 d5'), 'Adaptive').done);
  assert(task(score(bookRows().find((r) => r.family.color === 'White').key), 'Adaptive').done);
});
test('external tactical grades and saved game reviews complete only their own task', () => {
  const base = defaults();
  base.games = [game];
  base.tactics.reviews['t:gift'] = { due: now - 1, count: 1 };
  const s = planState(base, 45);
  assert.equal(task(s, 'Tactics').target, 'solve:t:gift');
  const t = creditExternal(
    s,
    { ...s, tactics: { ...s.tactics, reviews: { 't:gift': { count: 2 } } } },
    today,
  );
  assert(task(t, 'Tactics').done);
  assert(!task(t, 'Coach').done);
  const u = creditExternal(t, { ...t, reviews: { sample: { reviewed: true } } }, today);
  assert(task(u, 'Coach').done);
  assert(task(u, 'Tactics').done);
});
test('streaks, undo and history use local calendar days across month and year changes', () => {
  assert.equal(dateShift('2024-03-01', -1), '2024-02-29');
  assert.equal(dateShift('2026-01-01', -1), '2025-12-31');
  const p = planState(defaults(), 10).practice;
  let next = p;
  for (let i = 1; i <= 95; i++)
    next = saveDay(next, {
      ...p.days[0],
      date: dateShift(today, -i),
      tasks: p.days[0].tasks.map((t) => ({ ...t, done: true })),
    });
  assert.equal(next.days.length, 90);
  assert.equal(currentStreak(next.days, today), 89);
  next = markTask(markTask(next, today, 0, true), today, 1, true);
  assert.equal(currentStreak(next.days, today), 90);
  assert.equal(lastWeek(next, today).length, 7);
  assert.equal(lastWeek(next, today).at(-1).minutes, 10);
  assert.equal(currentStreak(markTask(next, today, 1, false).days, today), 89);
  assert.equal(currentStreak(next.days, dateShift(today, 2)), 0);
});
test('v6.3 backups migrate, encrypted state round trips and invalid practice records are rejected', async () => {
  const s = defaults();
  delete s.practice;
  assert.deepEqual(migrate(s).practice, blankPractice());
  const state = planState(migrate(s));
  state.practice.play = exercise('square');
  for (let i = 0; i < 320; i++)
    state.practice = logAttempt(state.practice, 'Calculate', 'gift', 2, 4, false, now + i);
  assert.equal(state.practice.attempts.length, 300);
  const pw = 'local practice test passphrase';
  assert.deepEqual(migrate(await decryptBackup(await encryptBackup(state, pw), pw)), state);
  for (const change of [
    (p) => (p.play.moves = ['e6e1']),
    (p) => (p.play.id = 'no'),
    (p) => (p.play.depth = 3),
    (p) => (p.attempts[0].score = 9),
    (p) => (p.days[0].date = '2026-02-31'),
    (p) => (p.days[0].tasks[0].tab = 'Settings'),
    (p) => p.days[0].tasks[0].minutes++,
    (p) => p.days.push(p.days[0]),
    (p) => (p.days[0].note = 'x'.repeat(401)),
  ]) {
    const bad = structuredClone(state);
    change(bad.practice);
    assert.throws(() => migrate(bad), /practice/);
  }
});
