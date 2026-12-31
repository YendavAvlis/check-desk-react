import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { modernBook, modernChapters } from '../src/modern-book.mjs';
import { branches, poolRows, traps, trapLine, mastery } from '../src/adaptive-book.mjs';
import {
  repertoireIndex,
  repertoireTarget,
  saveBookLines,
  startPly,
} from '../src/opening-practice-model.mjs';
import { describeGame, openingGraph } from '../src/opening-performance.mjs';
import { defaults, matches, migrate } from '../src/model.mjs';
import { dailyPlan } from '../src/daily-model.mjs';
import { creditExternal } from '../src/practice-credit.mjs';
import { beginDay, planFor } from '../src/practice-model.mjs';
import { encryptBackup, decryptBackup } from '../src/sync-crypto.mjs';

const rows = (pool) => poolRows(pool, new Map());
const modern = rows('modern');
const day = 86400000;
const now = new Date(2026, 11, 21, 12).getTime();
let serial = 0;
const uid = () => 'modern-' + ++serial;
function score(repertoire, row) {
  return saveBookLines(
    repertoire,
    modernBook,
    [row.branch],
    uid,
    { questions: row.moves.length / 2, errors: 0, hints: 0 },
    now,
  );
}

test('two original key decisions per chapter have distinct prompts, correct references and legal alternatives', () => {
  assert.deepEqual(
    modernChapters.map((c) => c.page),
    [18, 45, 60, 72, 86, 99, 114, 136, 158, 175, 208, 227],
  );
  assert.equal(modern.length, 24);
  assert.equal(new Set(modern.map((r) => r.branch.question)).size, 24);
  const positions = new Set();
  for (const [i, { branch: l, moves }] of modern.entries()) {
    assert.equal(l.chapter, Math.floor(i / 2) + 1);
    assert.equal(l.title, modernChapters[l.chapter - 1].title);
    assert.ok(l.source.includes('p. ' + modernChapters[l.chapter - 1].page + ' '));
    assert.ok(l.focus && l.notes && l.explain && l.options[l.answer]);
    assert.equal(l.options.length, 2);
    assert.notEqual(l.options[0], l.options[1]);
    assert.deepEqual([moves[1], moves[3]], ['g6', 'Bg7']);
    const board = new Chess();
    board.loadPgn(l.line, { strict: true });
    const ply = startPly('Black', l);
    const position = new Chess(board.history({ verbose: true })[ply].before);
    positions.add(position.fen());
    assert.equal(position.turn(), 'b');
    assert.equal(board.turn(), 'w');
    for (const option of l.options) {
      if (option.startsWith('…'))
        assert.ok(position.moves().includes(option.slice(1)), l.name + ' ' + option);
    }
    if (l.options[l.answer].startsWith('…')) assert.equal(l.options[l.answer], '…' + moves[ply]);
  }
  assert.equal(positions.size, 24);
});

test('Modern practice groups split by actual first move and remain separate from Tal game scores', () => {
  const groups = ['modern-e4', 'modern-d4', 'modern-flank'].map(rows);
  assert.deepEqual(
    groups.map((g) => g.length),
    [13, 7, 4],
  );
  assert.deepEqual(
    groups.map((g) => branches(g, []).choices.sort()),
    [['e4'], ['d4'], ['Nf3', 'c4']],
  );
  const keys = modern.map((r) => r.key).sort();
  assert.deepEqual(
    groups
      .flat()
      .map((r) => r.key)
      .sort(),
    keys,
  );
  assert.ok(rows('tal-mix').every((r) => !keys.includes(r.key)));
  assert.equal(rows('tal-mix').length, 28);
  assert.deepEqual(
    rows('black-mix')
      .filter((r) => r.family.id === 'modern')
      .map((r) => r.key)
      .sort(),
    keys,
  );
  assert.deepEqual(branches(modern, ['e4', 'g6', 'd4']).choices, ['Bg7']);
});

test('the f7 trap forces the only legal reply Kd7 and the preventive variation matches the lesson', () => {
  const trap = traps.find((t) => t.id === 'modern-f7');
  const safe = trapLine(trap, true),
    punished = trapLine(trap, false);
  assert.deepEqual([...safe.setup, ...safe.moves], modern[7].moves);
  const board = new Chess();
  for (const san of [...punished.setup, ...punished.moves]) board.move(san, { strict: true });
  assert.equal(board.isCheck(), true);
  assert.deepEqual(board.moves(), ['Kd7']);
  board.move('Kd7');
  assert.doesNotMatch(board.fen().split(' ')[2], /[kq]/);
});

test('position analysis recognizes Modern transpositions without changing Tal or matching unrelated tags', () => {
  const graph = openingGraph();
  const oldEntry = { ...modernBook, name: 'Modern Defense', match: 'Modern Defense' };
  assert.ok(matches(oldEntry, { color: 'Black', opening: 'Modern Defence' }));
  const describe = (pgn) => describeGame({ color: 'Black', pgn }, graph);
  for (const r of rows('black-mix')) {
    const game = describe(r.branch.line);
    const transposes = r.family.id === 'norwegian' && r.branch.name === 'Transpose to the Pirc';
    let expected = transposes ? 'Pirc Defence' : r.family.name;
    if (r.family.id === 'tiger') {
      const { chapter, game: example } = r.branch;
      const pirc = [2, 8, 10].includes(chapter) || [43, 59, 60, 90].includes(example);
      expected = [91, 92].includes(example) ? 'Sicilian Defence' : pirc ? 'Pirc Defence' : 'Modern Defence';
    }
    assert.equal(game.name, expected, r.branch.name);
    assert.equal(game.exit, null);
    assert.equal(game.covered, Math.min(30, r.moves.length)); // Opening metrics cover 15 moves per side.
  }
  assert.equal(describe('1. d4 g6').fromBook, false);
  assert.equal(describe('1. d4 g6 2. e4 Bg7 3. Nc3 d6 4. Be3 a6').name, modernBook.name);
  for (const opening of ['Modern Defence', 'Modern Defense: Standard Defense', 'Modern-Defense'])
    assert.ok(matches(modernBook, { color: 'Black', opening }));
  assert.equal(matches(modernBook, { color: 'White', opening: 'Modern Defence' }), false);
  for (const opening of ['Modern Benoni', 'Modern Variation', 'Modern Defensive System'])
    assert.equal(matches(modernBook, { color: 'Black', opening }), false);
});

test('adding 24 lines twice preserves an annotated personal Modern Defense entry and encrypted backups', async () => {
  const state = defaults();
  const prior = structuredClone(state.repertoire);
  state.repertoire.push({
    id: uid(),
    name: 'Modern Defense',
    color: 'Black',
    match: 'Modern',
    against: '1.e4',
    line: modern[2].branch.line + ' {My analysis}',
    notes: 'My own move order',
    level: 1,
  });
  state.repertoire = saveBookLines(state.repertoire, modernBook, modernBook.lines, uid);
  assert.equal(state.repertoire.length, prior.length + 1);
  assert.equal(state.repertoire.at(-1).variants.length, 23);
  assert.equal(saveBookLines(state.repertoire, modernBook, modernBook.lines, uid), state.repertoire);
  state.repertoire = score(state.repertoire, modern[0]);
  const pass = 'modern defence regression';
  const restored = migrate(await decryptBackup(await encryptBackup(state, pass), pass));
  assert.deepEqual(restored, state);
  assert.deepEqual(restored.repertoire.slice(0, -1), prior);
  assert.equal(restored.repertoire.at(-1).notes, 'My own move order');
  assert.ok(restored.repertoire.at(-1).line.includes('{My analysis}'));
  const index = repertoireIndex(restored.repertoire);
  assert.equal(mastery(index.get(modern[0].key).record), 20);
  assert.equal(mastery(index.get(modern[2].key).record), 0);
  assert.equal(index.get(modern[0].key).record.due, now + day);
});

test('only full-line scores count towards Black assignments and exact due reviews take priority', () => {
  const state = defaults();
  const selected = modern[14];
  for (let i = 0; i < 3; i++) {
    const plan = dailyPlan(state, 10, 'Openings', now + i * day);
    state.practice = beginDay(state.practice, plan);
    const add = saveBookLines(state.repertoire, modernBook, [selected.branch], uid);
    const check = (repertoire) =>
      planFor(creditExternal(state, { ...state, repertoire }, plan.date).practice, plan.date).tasks[0].done;
    assert.equal(check(add), false);
    assert.equal(check(score(add, selected)), plan.tasks[0].target === 'black-mix');
  }
  const repertoire = score(state.repertoire, selected);
  const review = dailyPlan({ ...state, repertoire }, 10, 'Openings', now + 4 * day).tasks[0];
  assert.equal(review.tab, 'Repertoire');
  assert.equal(review.target, repertoireTarget(repertoireIndex(repertoire).get(selected.key)));
});
