import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Chess } from 'chess.js';
import { pircBook, pircChapters } from '../src/pirc-book.mjs';
import { modernBook } from '../src/modern-book.mjs';
import { branches, poolRows, traps, trapLine } from '../src/adaptive-book.mjs';
import { describeGame, openingGraph, positionId } from '../src/opening-performance.mjs';
import { repertoireIndex, saveBookLines, startPly } from '../src/opening-practice-model.mjs';
import { defaults, matches, migrate } from '../src/model.mjs';

function replay(pgn) {
  const board = new Chess();
  board.loadPgn(pgn, { strict: true });
  return board;
}
const rows = (id) => poolRows(id, new Map());
const pirc = rows('pirc');

test('Pirc chapter links and every replay match the supplied study snapshot', () => {
  const ids = ['1vHUCNWA', 'zjPN26Fd', 'IeKqVngT', '0Wsz2TOG', 'H3vohCIF', 's7KaRdwo'];
  assert.deepEqual(
    pircChapters.map((c) => c.lessons.length),
    [1, 3, 3, 5, 4, 2],
  );
  assert.equal(pirc.length, 18);
  const paths = pircChapters.map((chapter, i) => {
    assert.equal(chapter.number, i + 1);
    assert.equal(chapter.url, 'https://lichess.org/study/ymPbIxwI/' + ids[i]);
    return chapter.lessons
      .map((l) => {
        const moves = replay(l.replayLine || l.line).history();
        // The source introduction ends at 1...d6. The guided setup continues from chapter 2.
        if (i === 0) {
          assert.deepEqual(moves, pirc[1].moves.slice(0, 8));
          return moves.slice(0, 2).join(' ');
        }
        return moves.join(' ');
      })
      .sort();
  });
  // From the original study PGN, grouped by chapter and sorted by complete SAN path.
  const digest = createHash('sha256').update(JSON.stringify(paths)).digest('hex');
  assert.equal(digest, '4596306db14d7a078f57b039fd477e8f4dd1efbac37c7d4995e22140c30a2984');
});

test('all guided answers follow the study and both options are legal in their exact Black positions', () => {
  let total = 0;
  for (const { branch: line, moves } of pirc) {
    const chapter = pircChapters[line.chapter - 1];
    assert.equal(line.url, chapter.url);
    assert.equal(line.title, chapter.title);
    assert.match(line.source, /SirDillyMoves/);
    const game = replay(line.line);
    const positions = game.history({ verbose: true });
    assert.equal(game.turn(), 'w');
    let previous = -1;
    for (const step of [line, ...(line.followUps || [])]) {
      const at = startPly('Black', step);
      assert.ok(at > previous);
      previous = at;
      const board = new Chess(positions[at].before);
      assert.equal(board.turn(), 'b');
      assert.ok(step.question && step.feedback && step.explain);
      assert.equal(step.options.length, 2);
      assert.notEqual(...step.options);
      for (const option of step.options) assert.ok(board.moves().includes(option), line.name + ' ' + option);
      assert.equal(step.options[step.answer], moves[at]);
      total++;
    }
  }
  assert.equal(total, 46);
});

test('practice ends on a Black choice and replay preserves final replies, repetition and promotion', () => {
  const tails = [];
  for (const { branch: l, moves } of pirc) {
    const b = new Chess();
    for (const san of moves) {
      assert.ok(!b.isGameOver(), l.name);
      b.move(san, { strict: true });
    }
    if (!l.replayLine) continue;
    const all = replay(l.replayLine).history();
    assert.deepEqual(all.slice(0, moves.length), moves);
    const tail = all.slice(moves.length);
    if (tail.length === 2) {
      b.move(tail[0]);
      assert.ok(b.isThreefoldRepetition());
    }
    tails.push(tail);
  }
  assert.deepEqual(tails, [['Bxf3'], ['Bf4'], ['Kd2', 'Be3+'], ['Qxe4'], ['Nc3']]);
  const race = pirc.find((r) => r.moves.includes('c1=Q+'));
  assert.equal(race.moves.length, 54);
  assert.equal(race.moves[6], 'Bg5');
  assert.equal(replay(race.branch.line).get('c1').type, 'q');
});

test('five adaptive groups cover the Pirc exactly once and leave the Tal pool untouched', () => {
  const groups = ['classical', '150', 'austrian', 'chinese', 'bc4'].map((name) => rows('pirc-' + name));
  assert.deepEqual(
    groups.map((group) => group.length),
    [4, 3, 5, 4, 2],
  );
  const keys = (a) => a.map((r) => r.key).sort();
  assert.deepEqual(keys(groups.flat()), keys(pirc));
  assert.deepEqual(keys(rows('black-mix').filter((r) => r.family.id === 'pirc')), keys(pirc));
  assert.equal(
    rows('tal-mix').some((r) => r.family.id === 'pirc'),
    false,
  );
  assert.deepEqual(branches(pirc, ['e4']).choices, ['d6']);
  assert.deepEqual(branches(pirc, ['e4', 'd6', 'd4']).choices, ['Nf6']);
});

test('both roles in the g5 exercise are grounded in the Chinese Attack chapter', () => {
  const trap = traps.find((t) => t.id === 'pirc-g5');
  assert.equal(trap.url, pircChapters[4].url);
  for (const defend of [false, true]) {
    const { setup, moves, color } = trapLine(trap, defend);
    assert.equal(color, defend ? 'White' : 'Black');
    const full = [...setup, ...moves];
    assert.ok(rows('pirc-chinese').some((row) => full.every((san, i) => row.moves[i] === san)));
  }
});

test('Modern and Pirc share the Classical position without classifying every 1...d6 as Pirc', () => {
  const graph = openingGraph();
  const describe = (pgn) => describeGame({ color: 'Black', pgn }, graph);
  const modern = modernBook.lines.find((l) => l.name.includes('A route into the Pirc'));
  const viaModern = replay(modern.line).history({ verbose: true })[7].after;
  assert.equal(positionId(viaModern), positionId(replay(pirc[0].branch.line).fen()));
  assert.equal(describe('1. e4 d6').fromBook, false);
  assert.equal(describe('1. e4 d6 2. d4 Nf6').name, pircBook.name);
  assert.equal(describe('1. d4 g6 2. e4 Bg7 3. Nc3 d6 4. Nf3 Nf6').name, pircBook.name);
  assert.equal(describe('1. d4 g6 2. e4 Bg7 3. Nc3 d6 4. Be3 a6').name, modernBook.name);
  for (const opening of ['Pirc Defense', 'Pirc Defence', 'Pirc-Defense Austrian Attack'])
    assert.ok(matches(pircBook, { color: 'Black', opening }));
  assert.equal(matches(pircBook, { color: 'Black', opening: 'Spirco' }), false);
  assert.equal(matches(pircBook, { color: 'White', opening: 'Pirc Defense' }), false);
});

test('adding the Pirc twice preserves a personal Defense entry, scores and backup data', () => {
  let id = 0;
  const uid = () => 'pirc-' + ++id;
  const state = defaults();
  const prior = structuredClone(state.repertoire);
  const annotated = {
    id: uid(),
    name: 'Pirc Defense',
    color: 'Black',
    match: 'Pirc',
    against: '1.e4',
    line: pirc[1].branch.line + ' {My plan}',
    notes: 'Personal notes',
    level: 1,
  };
  state.repertoire.push(annotated);
  const add = (lines, attempt) => saveBookLines(state.repertoire, pircBook, lines, uid, attempt);
  state.repertoire = add(pircBook.lines);
  assert.equal(add(pircBook.lines), state.repertoire);
  assert.equal(state.repertoire.at(-1).variants.length, 17);
  state.repertoire = add([pirc[0].branch], { questions: 4, hints: 0, errors: 0 });
  const restored = migrate(JSON.parse(JSON.stringify(state)));
  assert.deepEqual(restored.repertoire.slice(0, -1), prior);
  const entry = restored.repertoire.at(-1);
  assert.equal(entry.notes, annotated.notes);
  assert.equal(entry.line, annotated.line);
  const index = repertoireIndex(restored.repertoire);
  for (const row of pirc) assert.equal(index.get(row.key).openingId, annotated.id);
  assert.equal(index.get(pirc[0].key).record.perfect, 1);
  assert.equal(index.get(pirc[1].key).record, undefined);
});
