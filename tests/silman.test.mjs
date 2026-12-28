import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { parts } from '../src/silman-course.mjs';
import { endings, course, endingById } from '../src/ending-lessons.mjs';
import { workbook, questionById } from '../src/endgame-workbook.mjs';
import { validatePractice, logAttempt, lessonProgress, endBoard, stepGame } from '../src/practice-model.mjs';
import { dailyPlan } from '../src/daily-model.mjs';
import { defaults, migrate } from '../src/model.mjs';

function replay(record) {
  const b = new Chess(record.fen);
  const other = b.turn() === 'w' ? 'b' : 'w';
  assert(
    !b.isAttacked(b.findPiece({ type: 'k', color: other })[0], b.turn()),
    record.id + ' starts with the wrong king in check',
  );
  assert(record.moves.length > 0);
  for (const san of record.moves) {
    assert(!b.isGameOver(), record.id + ' continues after the game ends');
    assert.equal(b.move(san, { strict: true }).san, san, record.id);
  }
  return b;
}

test('All nine parts have page-indexed guided lessons with legal and complete decision lines', () => {
  assert.deepEqual(
    parts.map((p) => p.page),
    [1, 31, 55, 89, 159, 213, 271, 347, 429],
  );
  assert.equal(course.length, 40);
  assert.equal(new Set(course.map((l) => l.id)).size, 40);
  for (const p of parts) {
    const end = parts[p.id]?.page || 524;
    const group = course.filter((l) => l.part === p.id);
    assert(group.length >= 3);
    for (const item of [...group, ...p.topics])
      assert(item.page >= p.page && item.page < end, item.title || item.name);
    for (const l of group) {
      assert.equal(l.steps.length, Math.ceil(l.moves.length / 2));
      assert(l.steps.every((t) => !!t));
      assert.equal(l.color, l.fen.includes(' w ') ? 'White' : 'Black');
      const game = replay(l);
      if (game.isGameOver())
        assert(
          l.goal === 'draw' ? game.isDraw() : game.isCheckmate() && game.turn() !== l.fen.split(' ')[1],
          l.id,
        );
    }
  }
});

test('Workbook includes all 85 tests, three boards for 4.12 and 40 tactical examples', () => {
  const counts = [6, 5, 7, 14, 10, 13, 30, 0, 40];
  assert.equal(workbook.length, 127);
  assert.equal(new Set(workbook.map((q) => q.id)).size, 127);
  for (const p of parts) {
    const group = workbook.filter((q) => q.part === p.id);
    assert.deepEqual(
      [...new Set(group.map((q) => parseInt(q.number, 10)))],
      Array.from({ length: counts[p.id - 1] }, (_, i) => i + 1),
    );
    for (const q of group) {
      assert(q.page >= p.page && q.answerPage >= q.page && q.answerPage < (parts[p.id]?.page || 524));
      assert(q.question && q.explanation);
      assert.equal(questionById(q.id), q);
      replay(q);
    }
  }
  assert(replay(questionById('p4-12a')).isStalemate());
  assert(!replay(questionById('p4-12b')).isStalemate());
  assert(!replay(questionById('p4-12c')).isStalemate());
  assert(replay(questionById('p9-8')).isCheckmate());
  assert(replay(questionById('p9-15')).isCheckmate());
  assert(questionById('p9-40').moves.includes('cxd8=N+'));
});

test('Legacy daily plans and 13 saved game IDs survive the curriculum change', () => {
  for (const old of endings) {
    assert.deepEqual(endingById(old.id).moves, old.moves);
    assert.equal(endingById(old.id).fen, old.fen);
    const s = defaults();
    s.practice.play = { id: old.id, depth: 19, assisted: false, moves: [] };
    const state = migrate(JSON.parse(JSON.stringify(s)));
    assert.equal(endBoard(state.practice.play).fen(), old.fen);
  }
});

test('New guided positions are available to Daily coach, live play and saved attempts', () => {
  const s = defaults(),
    now = Date.now();
  for (const l of course.slice(0, 2))
    s.practice = logAttempt(s.practice, 'EndgameAcademy', l.id, l.steps.length, l.steps.length, false, now);
  assert.equal(dailyPlan(s, 20, 'Endgames', now).tasks[0].target, 'box');
  s.practice.play = { id: 'knight-net', depth: 19, moves: [], assisted: false };
  for (const [i, move] of ['d3c2', 'a2a1', 'e2c1', 'a3a2', 'c1b3'].entries())
    s.practice = stepGame(s.practice, move, !!(i % 2), now);
  assert(lessonProgress(migrate(s).practice, 'Play', 'knight-net').passed);
});

test('Workbook marks survive JSON restore, invalid or unrelated records cannot be imported', () => {
  const s = defaults();
  s.practice.workbook = Object.fromEntries(workbook.map((q, i) => [q.id, i % 2 ? 'retry' : 'solved']));
  assert.deepEqual(migrate(JSON.parse(JSON.stringify(s))).practice.workbook, s.practice.workbook);
  for (const bad of [
    null,
    42,
    [],
    { 'p1-7': 'retry' },
    { 'p4-12': 'solved' },
    { 'p9-1': true },
    { 'p9-1': 'bad' },
    { pdf: 'bytes' },
  ])
    assert.throws(() => validatePractice({ ...s.practice, workbook: bad }), /Invalid practice/);
});
