import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { bookRows, poolRows, branches, traps, trapLine, mastery } from '../src/adaptive-book.mjs';
import { describeGame, openingGraph } from '../src/opening-performance.mjs';
import { saveBookLines, repertoireIndex, repertoireTarget } from '../src/opening-practice-model.mjs';
import { lines } from '../src/tal-lessons.mjs';
import { repertoireEntry } from '../src/tal-model.mjs';
import { defaults, matches, migrate } from '../src/model.mjs';
import { dailyPlan } from '../src/daily-model.mjs';
import { creditExternal } from '../src/practice-credit.mjs';
import { beginDay, planFor } from '../src/practice-model.mjs';
import { recordDrill } from '../src/sparring-model.mjs';
import { encryptBackup, decryptBackup } from '../src/sync-crypto.mjs';

const gambit = poolRows('vienna-gambit', new Map());
const system = poolRows('vienna-system', new Map());
const mixed = poolRows('vienna-mix', new Map());
const base = ['e4', 'e5', 'Nc3'];
const choices = (rows, moves) => branches(rows, moves).choices.sort();
const nextDay = 86400000;
const now = new Date(2026, 11, 19, 12).getTime();
let id = 0;
const uid = () => 'test-' + ++id;
function score(repertoire, row) {
  return saveBookLines(
    repertoire,
    row.family,
    [row.branch],
    uid,
    {
      questions: Math.ceil(row.moves.length / 2),
      hints: 0,
      errors: 0,
    },
    now,
  );
}

test('the Vienna split is determined by White’s third move and survives delayed f4', () => {
  assert.equal(gambit.length, 10);
  assert.equal(system.length, 10);
  assert.deepEqual(new Set(mixed.map((r) => r.key)), new Set([...gambit, ...system].map((r) => r.key)));
  assert.ok(
    mixed.every((r) => r.family.color === 'White' && r.moves.slice(0, 3).join(' ') === base.join(' ')),
  );
  const falkbeer = [...base, 'Nf6'];
  assert.deepEqual(choices(gambit, base), ['Nf6']);
  assert.deepEqual(choices(system, base), ['Bc5', 'Nc6', 'Nf6', 'd6']);
  assert.deepEqual(choices(system, falkbeer), ['Bc4', 'g3']);
  assert.deepEqual(choices(mixed, falkbeer), ['Bc4', 'f4', 'g3']);
  assert.deepEqual(choices(gambit, falkbeer), ['f4']);
  assert.deepEqual(choices(gambit, [...falkbeer, 'f4']), ['Bc5', 'Nc6', 'd5', 'd6', 'exf4']);
  assert.deepEqual(choices(gambit, [...falkbeer, 'f4', 'exf4']), ['e5']);
  assert.deepEqual(choices(gambit, [...falkbeer, 'f4', 'd5']), ['fxe5']);
  assert.ok(system.some((r) => r.moves.indexOf('f4') === 8));
  assert.ok(system.some((r) => r.moves.includes('Bg2') && !r.moves.includes('f4')));
});

test('both trap workshops teach alternatives in the Vienna repertoire, with both roles playable', () => {
  for (const rows of [gambit, system]) {
    const trap = traps.find((t) => t.id === rows[0].family.id);
    const good = trapLine(trap, true),
      bad = trapLine(trap, false);
    assert.deepEqual(bad.setup, [...good.setup, trap.mistake]);
    assert.notEqual(good.color, bad.color);
    assert.ok(rows.some((row) => [...good.setup, ...good.moves].every((m, i) => row.moves[i] === m)));
    for (const branch of [good, bad]) {
      const board = new Chess();
      for (const san of [...branch.setup, ...branch.moves])
        assert.equal(board.move(san, { strict: true }).san, san);
      assert.equal(branch.moves.length % 2, 1);
      if (branch === bad && rows === system) assert.ok(board.inCheck());
    }
  }
});

test('opening performance recognises all 20 lines and keeps Tal’s Vienna defence separate', () => {
  const graph = openingGraph();
  const describe = (pgn, color = 'White') => describeGame({ color, pgn, opening: 'Unknown' }, graph);
  assert.equal(describe('1. e4 e5').fromBook, false);
  assert.equal(describe('1. e4 e5 2. Nc3 Nf6').name, 'Vienna System');
  assert.equal(describe('1. e4 e5 2. Nc3 Nf6 3. f4').name, 'Vienna Gambit');
  for (const row of mixed) {
    const result = describe(row.branch.line);
    assert.equal(result.name, row.family.name);
    assert.equal(result.exit, null);
    assert.equal(result.covered, row.moves.length);
  }
  const tal = bookRows().find((r) => r.family.id === 'qgd' && r.branch.name.startsWith('Vienna'));
  assert.equal(describe(tal.branch.line, 'Black').name, tal.family.name);
  assert.ok(!mixed.some((r) => r.key === tal.key));
});

test('imported Gambit labels do not count twice or overlap the Queen’s Gambit', () => {
  function tagged(opening, color = 'White') {
    return [gambit, system]
      .filter((rows) => matches(rows[0].family, { color, opening }))
      .map((rows) => rows[0].family.name);
  }
  assert.deepEqual(tagged('Vienna Game: Falkbeer, Vienna Gambit'), ['Vienna Gambit']);
  assert.deepEqual(tagged('Vienna Game: Mieses Variation'), ['Vienna System']);
  assert.deepEqual(tagged('Vienna Game', 'Black'), []);
  assert.deepEqual(tagged('Queen’s Gambit Declined: Vienna Variation'), []);
  assert.deepEqual(tagged('QGD Vienna'), []);
  assert.ok(
    matches(
      { color: 'White', name: 'My notes', match: 'Vienna' },
      { color: 'White', opening: 'Vienna Gambit' },
    ),
  );
});

test('Playbook starters, saved variations and separate mastery records survive backup and reimport', async () => {
  const state = defaults();
  const original = structuredClone(state.repertoire);
  for (const rows of [gambit, system]) {
    const { family, branch } = rows[0];
    const starter = lines.find((l) => l.name === family.name);
    assert.equal(starter.line, branch.line);
    state.repertoire.push({ ...repertoireEntry(starter, uid()), notes: 'My personal notes' });
    state.repertoire = saveBookLines(state.repertoire, family, family.lines, uid);
    state.repertoire = score(state.repertoire, rows[1]);
    assert.equal(saveBookLines(state.repertoire, family, family.lines, uid), state.repertoire);
    for (const defend of [true, false])
      state.adaptive = recordDrill(
        state.adaptive,
        trapLine(
          traps.find((t) => t.id === family.id),
          defend,
        ).key,
        true,
        now,
      );
  }
  const password = 'vienna practice backup';
  const restored = migrate(await decryptBackup(await encryptBackup(state, password), password));
  assert.deepEqual(restored, state);
  assert.deepEqual(restored.repertoire.slice(0, original.length), original);
  assert.equal(restored.repertoire.length, original.length + 2);
  const index = repertoireIndex(restored.repertoire);
  assert.equal(index.size, original.length + 20);
  for (const r of restored.repertoire.slice(-2)) {
    assert.equal(r.notes, 'My personal notes');
    assert.equal(r.variants.length, 9);
  }
  for (const rows of [gambit, system]) {
    assert.equal(mastery(index.get(rows[0].key).record), 0);
    assert.equal(mastery(index.get(rows[1].key).record), 20);
    assert.equal(index.get(rows[1].key).record.due, now + nextDay);
  }
});

test('daily assignments rotate, accept only matching scores, and prioritise due Vienna reviews', () => {
  const state = defaults();
  const italian = poolRows('italian-mix', new Map())[0],
    defence = poolRows('black-mix', new Map())[0];
  const schedule = ['italian-mix', 'vienna-mix', 'black-mix', 'jobava', 'italian-mix'];
  for (const [i, target] of schedule.entries()) {
    const day = dailyPlan(state, 10, 'Openings', now + nextDay * i);
    assert.equal(day.tasks[0].target, target);
    state.practice = beginDay(state.practice, day);
    assert.deepEqual(migrate(JSON.parse(JSON.stringify(state))).practice, state.practice);
    for (const row of [italian, gambit[0], system[0], defence]) {
      const attempted = { ...state, repertoire: score(state.repertoire, row) };
      const next = creditExternal(state, attempted, day.date);
      assert.equal(
        planFor(next.practice, day.date).tasks[0].done,
        target === (row === italian ? 'italian-mix' : row === defence ? 'black-mix' : 'vienna-mix'),
      );
    }
  }
  const r = score(state.repertoire, system[1]);
  const review = dailyPlan({ ...state, repertoire: r }, 10, 'Openings', now + nextDay * 5).tasks[0];
  assert.equal(review.tab, 'Repertoire');
  assert.equal(review.target, repertoireTarget(repertoireIndex(r).get(system[1].key)));
});
