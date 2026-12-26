import assert from 'node:assert/strict';
import test from 'node:test';
import { Chess } from 'chess.js';
import { jobavaBook as book, jobavaChapters as chapters } from '../src/jobava-book.mjs';
import { branches, poolRows, traps, trapLine, mastery } from '../src/adaptive-book.mjs';
import {
  startPly,
  repertoireIndex,
  repertoireTarget,
  saveBookLines,
} from '../src/opening-practice-model.mjs';
import { openingGraph, describeGame } from '../src/opening-performance.mjs';
import { defaults, matches, migrate } from '../src/model.mjs';
import { encryptBackup, decryptBackup } from '../src/sync-crypto.mjs';
import { recordDrill } from '../src/sparring-model.mjs';
import { dailyPlan } from '../src/daily-model.mjs';
import { beginDay, planFor } from '../src/practice-model.mjs';
import { creditExternal } from '../src/practice-credit.mjs';

const pool = (id) => poolRows(id, new Map());
const rows = pool('jobava');
const graph = openingGraph();
const now = new Date(2026, 11, 26, 11).getTime(),
  day = 86400000;
let id = 0;
const uid = () => 'jl-' + ++id;
const attempt = (list, row) =>
  saveBookLines(
    list,
    book,
    [row.branch],
    uid,
    { questions: (row.moves.length + 1) / 2, errors: 0, hints: 0 },
    now,
  );
function position(moves) {
  const c = new Chess();
  for (const m of moves) c.move(m, { strict: true });
  return c;
}

test('the linked middlegame guide is first, with three decisions from the actual study line', () => {
  const first = rows[0].branch;
  assert.equal(first.url, 'https://lichess.org/study/u9MrHDFP/Xwh7ezhS');
  assert.equal(
    first.line,
    '1. d4 d5 2. Nc3 Nf6 3. Bf4 c5 4. e3 e6 5. Nb5 Na6 6. c3 Be7 7. Bd3 O-O 8. a4 b6 9. Nf3 Bb7 10. Ne5 Nd7 11. Qh5 f5 12. g4',
  );
  assert.deepEqual(
    [first, ...first.followUps].map((s) => [s.turn, s.options[s.answer]]),
    [
      [5, 'Nb5'],
      [11, 'Qh5'],
      [12, 'g4'],
    ],
  );
  const board = position(rows[0].moves.slice(0, 9));
  assert.deepEqual(board.attackers('c7', 'w').sort(), ['b5', 'f4']);
  board.move('Na6');
  assert.ok(board.attackers('c7', 'b').includes('a6'));
  const attack = position(rows[0].moves.slice(0, 21));
  assert.deepEqual(attack.attackers('h7', 'w').sort(), ['d3', 'h5']);
  attack.move('f5');
  assert.deepEqual(attack.attackers('h7', 'w'), ['h5']);
  attack.move('g4');
  assert.ok(attack.attackers('f5', 'w').includes('g4'));
});

test('all Jobava questions offer distinct legal moves and teach the exact continuation', () => {
  assert.equal(chapters.length, 8);
  assert.equal(rows.length, 24);
  assert.equal(book.color, 'White');
  const prompts = new Set();
  for (const [i, { branch: l, moves }] of rows.entries()) {
    assert.equal(l.chapter, 1 + Math.floor(i / 3));
    assert.equal(l.title, chapters[l.chapter - 1].title);
    assert.ok(l.focus && l.source.startsWith('Lichess'));
    assert.match(l.url, /^https:\/\/lichess\.org\/study\/u9MrHDFP\/[\w-]{8}$/);
    assert.equal(moves[0], 'd4');
    for (const san of ['Bf4', 'Nc3'])
      assert.ok(
        moves
          .slice(0, 7)
          .filter((_, j) => j % 2 === 0)
          .includes(san),
      );
    for (const d of [l, ...(l.followUps || [])]) {
      const at = startPly('White', d);
      const c = position(moves.slice(0, at));
      assert.equal(c.turn(), 'w');
      assert.equal(c.moveNumber(), d.turn);
      assert.equal(new Set(d.options).size, 2);
      for (const san of d.options) assert.ok(c.moves().includes(san), l.name + ' ' + san);
      assert.equal(d.options[d.answer], moves[at]);
      assert.ok(d.explain && (d.feedback || l.notes));
      prompts.add(d.question);
    }
  }
  assert.equal(prompts.size, 26);
});

test('Jobava reply filters partition the course and preserve the alternatives on move two', () => {
  const groups = ['jobava-centre', 'jobava-bishop', 'jobava-indian', 'jobava-games'].map(pool);
  assert.deepEqual(
    groups.map((g) => g.length),
    [9, 6, 6, 3],
  );
  const sorted = (group) => group.map((r) => r.key).sort();
  assert.deepEqual(sorted(groups.flat()), sorted(rows));
  assert.deepEqual(branches(rows, ['d4']).choices.sort(), ['Nf6', 'c6', 'd5']);
  assert.deepEqual(branches(rows, ['d4', 'Nf6']).choices.sort(), ['Bf4', 'Nc3']);
  assert.ok(branches(rows, ['d4', 'd5', 'Nc3', 'Nf6', 'Bf4']).choices.includes('c5'));
  assert.ok(!pool('black-mix').some((r) => r.family.id === 'jobava'));
});

test('recognition waits for Nc3 and Bf4, accepts both orders and distinguishes ordinary London games', () => {
  const read = (pgn) => describeGame({ color: 'White', pgn, opening: 'London System' }, graph);
  for (const r of rows) {
    const game = read(r.branch.line);
    assert.equal(game.name, book.name, r.branch.name);
    assert.equal(game.covered, r.moves.length);
    assert.equal(game.exit, null);
  }
  for (const pgn of [
    '1. d4 d5 2. Nc3 Nf6 3. Bf4',
    '1. d4 Nf6 2. Bf4 d5 3. Nc3',
    '1. d4 d5 2. Bf4 Nf6 3. e3 c5 4. Nc3',
  ])
    assert.equal(read(pgn).name, book.name);
  for (const pgn of [
    '1. d4 d5 2. Bf4 Nf6 3. e3',
    '1. d4 d5 2. Nc3 Nf6 3. Bg5',
    '1. d4 d5 2. Bf4 Nf6 3. Nf3 c5 4. c3',
  ])
    assert.equal(read(pgn).name, 'London System');
  for (const opening of [
    'Rapport-Jobava System',
    'Jobava London System',
    'London System: Jobava Variation',
  ]) {
    assert.ok(matches(book, { color: 'White', opening }));
    assert.equal(matches(book, { color: 'Black', opening }), false);
  }
  assert.equal(matches(book, { color: 'White', opening: 'Accelerated London System' }), false);
});

test('the queen raid and queen recovery traps both reach a genuine knight fork and a safe alternative', () => {
  const selected = traps.filter((t) => t.id.startsWith('jobava-'));
  assert.equal(selected.length, 2);
  for (const t of selected) {
    const punish = trapLine(t, false),
      safe = trapLine(t, true);
    assert.equal(punish.color, 'White');
    assert.equal(safe.color, 'Black');
    const fork = punish.moves.indexOf('Nc7+');
    assert.ok(fork >= 0);
    const b = position([...punish.setup, ...punish.moves.slice(0, fork + 1)]);
    assert.equal(b.isCheck(), true);
    const target = t.id === 'jobava-queen' ? 'a8' : 'd5';
    assert.equal(b.get(target).type, target === 'a8' ? 'r' : 'q');
    assert.ok(b.attackers(target, 'w').includes('c7'));
    assert.ok(rows.some((r) => r.moves.join(' ').startsWith([...safe.setup, ...safe.moves].join(' '))));
  }
});

test('adding 24 lines twice keeps previous notes, distinct scores, trap progress and backup formats', async () => {
  const state = defaults(),
    original = structuredClone(state.repertoire);
  state.repertoire.push({
    id: uid(),
    name: book.name,
    color: 'White',
    match: 'Jobava',
    against: 'Any',
    line: rows[2].branch.line + ' {My annotation}',
    notes: 'Keep my notes',
    level: 2,
  });
  const before = migrate(JSON.parse(JSON.stringify(state)));
  state.repertoire = saveBookLines(state.repertoire, book, book.lines, uid);
  assert.equal(state.repertoire.at(-1).variants.length, 23);
  assert.equal(saveBookLines(state.repertoire, book, book.lines, uid), state.repertoire);
  state.repertoire = attempt(state.repertoire, rows[0]);
  state.adaptive = recordDrill(state.adaptive, 'trap-jobava-queen-punish', true, now);
  const password = 'Jobava test backup';
  const restored = migrate(await decryptBackup(await encryptBackup(state, password), password));
  assert.deepEqual(restored, state);
  assert.deepEqual(restored.repertoire.slice(0, -1), original);
  assert.equal(restored.repertoire.at(-1).notes, before.repertoire.at(-1).notes);
  assert.equal(restored.repertoire.at(-1).line, before.repertoire.at(-1).line);
  const index = repertoireIndex(restored.repertoire);
  assert.equal(mastery(index.get(rows[0].key).record), 20);
  assert.equal(mastery(index.get(rows[2].key).record), 0);
  assert.equal(index.get(rows[0].key).record.due, now + day);
});

test('Jobava follows a Black assignment, accepts only matching attempts and prioritises due reviews', () => {
  const state = defaults();
  const targets = ['italian-mix', 'vienna-mix', 'black-mix', 'jobava', 'italian-mix'];
  for (const [i, target] of targets.entries()) {
    const plan = dailyPlan(state, 10, 'Openings', now + i * day);
    assert.equal(plan.tasks[0].target, target);
    state.practice = beginDay(state.practice, plan);
    assert.deepEqual(migrate(JSON.parse(JSON.stringify(state))).practice, state.practice);
    const check = (repertoire) =>
      planFor(creditExternal(state, { ...state, repertoire }, plan.date).practice, plan.date).tasks[0].done;
    const added = saveBookLines(state.repertoire, book, [rows[0].branch], uid);
    assert.equal(check(added), false);
    assert.equal(check(attempt(added, rows[0])), target === 'jobava');
  }
  const repertoire = attempt(state.repertoire, rows[18]);
  const review = dailyPlan({ ...state, repertoire }, 10, 'Openings', now + day * 5).tasks[0];
  assert.equal(review.tab, 'Repertoire');
  assert.equal(review.target, repertoireTarget(repertoireIndex(repertoire).get(rows[18].key)));
});
