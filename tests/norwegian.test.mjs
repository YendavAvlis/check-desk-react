import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Chess } from 'chess.js';
import { norwegianBook as book, norwegianChapters as chapters } from '../src/norwegian-book.mjs';
import { modernBook } from '../src/modern-book.mjs';
import { pircBook } from '../src/pirc-book.mjs';
import { poolRows, branches } from '../src/adaptive-book.mjs';
import { openingGraph, describeGame, positionId } from '../src/opening-performance.mjs';
import { defaults, matches, migrate } from '../src/model.mjs';
import { startPly, saveBookLines, repertoireIndex } from '../src/opening-practice-model.mjs';

const rows = (id) => poolRows(id, new Map());
const rat = rows('norwegian');
function parse(pgn) {
  const board = new Chess();
  board.loadPgn(pgn, { strict: true });
  return board;
}

test('all nine study chapters match the exported SAN paths, including the ten quiz alternatives', () => {
  const ids = [
    'nGBH5HyO',
    'UpExofH1',
    'HutB6sMW',
    'Y9LyAbV1',
    'aAkAByEH',
    'Mc1oA69W',
    'g3mAHeyO',
    'dyG9XzL7',
    '1ewVb9aV',
  ];
  assert.equal(book.color, 'Black');
  assert.equal(rat.length, 15);
  assert.deepEqual(
    chapters.map((c) => c.lessons.length),
    [1, 2, 1, 5, 2, 1, 1, 1, 1],
  );
  const paths = chapters.map((c, i) => {
    assert.equal(c.number, i + 1);
    assert.equal(c.url, 'https://lichess.org/study/kYlsMFx9/' + ids[i]);
    const lines = c.lessons.map((l) =>
      parse(l.replayLine || l.line)
        .history()
        .join(' '),
    );
    if (c.number === 9) {
      const drill = c.lessons[0];
      const main = parse(drill.line).history();
      for (const q of [drill, ...drill.followUps]) {
        const prefix = main.slice(0, startPly('Black', q));
        for (const move of Object.keys(q.hints || {})) lines.push([...prefix, move].join(' '));
      }
      assert.equal(lines.length, 11);
    }
    return lines.sort();
  });
  // Independent digest of the Lichess PGN grouped by chapter and sorted by full SAN path.
  const digest = createHash('sha256').update(JSON.stringify(paths)).digest('hex');
  assert.equal(digest, '2e629c738c3fe593652292286652103e08aee398b2c79cbc772e030ca85cbd58');
});

test('all 47 decisions and their alternatives are legal and the chosen move matches the source', () => {
  let count = 0;
  for (const { branch: l, moves } of rat) {
    assert.deepEqual(moves.slice(0, 4), ['e4', 'g6', 'd4', 'Nf6']);
    assert.equal(l.url, chapters[l.chapter - 1].url);
    const game = parse(l.line);
    const history = game.history({ verbose: true });
    assert.equal(game.turn(), 'w');
    const replay = parse(l.replayLine || l.line).history();
    assert.deepEqual(replay.slice(0, moves.length), moves);
    assert.ok(replay.length - moves.length <= 1);
    let last = 0;
    for (const q of [l, ...(l.followUps || [])]) {
      const at = startPly('Black', q);
      assert.ok(at > last);
      last = at;
      const pos = new Chess(history[at].before);
      assert.equal(pos.turn(), 'b');
      assert.ok(q.question && q.feedback && q.explain);
      assert.equal(q.options[q.answer], moves[at]);
      assert.equal(new Set(q.options).size, q.options.length);
      assert.ok(q.options.length >= 2);
      for (const option of q.options) {
        assert.ok(pos.moves().includes(option), l.name + ' ' + option);
        if (q.hints && option !== moves[at]) assert.ok(q.hints[option]);
      }
      count++;
    }
  }
  assert.equal(count, 47);
});

test('all three game finishes are available and the Rosen knight fork targets an empty c2', () => {
  const games = rows('norwegian-games').map(({ branch: l }) => parse(l.replayLine || l.line));
  assert.deepEqual(
    games.map((g) => g.history().length),
    [75, 86, 34],
  );
  assert.deepEqual(
    games.map((g) => g.history().at(-1)),
    ['Rxh6+', 'Qf5+', 'Bh5+'],
  );
  const position = new Chess(games[2].history({ verbose: true })[21].after);
  assert.equal(position.get('c2'), undefined);
  assert.equal(position.get('d3').type, 'p');
  assert.ok(position.isAttacked('c2', 'b'));
  assert.ok(position.isAttacked('d3', 'b'));
  assert.equal(position.get('e1').type, 'k');
  assert.equal(position.get('a1').type, 'r');
});

test('the practice pools cover every scored line once without accepting mainline distractors', () => {
  const groups = ['setup', 'gambit', 'f4', 'games'].map((id) => rows('norwegian-' + id));
  assert.deepEqual(
    groups.map((g) => g.length),
    [5, 5, 2, 3],
  );
  const keys = (items) => items.map((i) => i.key).sort();
  assert.deepEqual(keys(groups.flat()), keys(rat));
  assert.deepEqual(keys(rows('black-mix').filter((r) => r.family.id === 'norwegian')), keys(rat));
  assert.ok(!rows('tal-mix').some((r) => r.family.id === 'norwegian'));
  assert.deepEqual(branches(rat, ['e4', 'g6', 'd4']).choices, ['Nf6']);
  assert.deepEqual(branches(rat, ['e4', 'g6', 'd4', 'Nf6', 'e5']).choices, ['Nh5']);
  assert.deepEqual(new Set(branches(rat, ['e4', 'g6', 'd4', 'Nf6', 'Nc3']).choices), new Set(['d5', 'd6']));
  assert.deepEqual(
    new Set(
      branches(rat, ['e4', 'g6', 'd4', 'Nf6', 'e5', 'Nh5', 'Be2', 'd6', 'Bxh5', 'gxh5', 'Qxh5']).choices,
    ),
    new Set(['dxe5', 'Rg8']),
  );
});

test('the Modern and Pirc keep their names when positions or tags overlap', () => {
  const graph = openingGraph();
  const label = (pgn) => describeGame({ pgn, color: 'Black' }, graph).name;
  assert.equal(label('1. e4 g6'), 'Unclassified');
  assert.equal(label('1. e4 g6 2. d4 Bg7'), modernBook.name);
  assert.equal(label('1. e4 g6 2. d4 Nf6'), book.name);
  const pirc = '1. e4 d6 2. d4 Nf6 3. Nc3 g6';
  const transposition = '1. e4 g6 2. d4 Nf6 3. Nc3 d6';
  assert.equal(positionId(parse(pirc).fen()), positionId(parse(transposition).fen()));
  assert.equal(label(transposition), pircBook.name);
  assert.equal(label(pirc), pircBook.name);
  for (const opening of [
    'Norwegian Rat',
    'Modern Defense: Norwegian Defense',
    'Norwegian Gambit',
    'North-Sea-Defence',
    'Horseshoe Variation',
  ]) {
    assert.ok(matches(book, { color: 'Black', opening }));
    assert.ok(!matches(modernBook, { color: 'Black', opening }));
    assert.ok(!matches(book, { color: 'White', opening }));
  }
  assert.ok(!matches(book, { color: 'Black', opening: 'Modern Defence' }));
});

test('saving all lines twice preserves a personal entry and the longest line’s review after restore', () => {
  const state = defaults();
  const prior = structuredClone(state.repertoire);
  let serial = 0;
  const uid = () => 'rat-' + ++serial;
  state.repertoire.push({
    id: uid(),
    name: book.name,
    color: 'Black',
    match: book.match,
    against: book.against,
    line: book.lines[0].line + ' {My notes}',
    notes: 'Keep my analysis',
    level: 2,
  });
  state.repertoire = saveBookLines(state.repertoire, book, book.lines, uid);
  assert.equal(saveBookLines(state.repertoire, book, book.lines, uid), state.repertoire);
  const longest = rat.find((r) => r.branch.chapter === 7);
  state.repertoire = saveBookLines(state.repertoire, book, [longest.branch], uid, {
    questions: 43,
    errors: 0,
    hints: 0,
  });
  const restored = migrate(JSON.parse(JSON.stringify(state)));
  assert.deepEqual(restored.repertoire.slice(0, -1), prior);
  const entry = restored.repertoire.at(-1);
  assert.equal(entry.notes, 'Keep my analysis');
  assert.match(entry.line, /My notes/);
  assert.equal(entry.variants.length, 14);
  assert.equal(repertoireIndex(restored.repertoire).get(longest.key).record.perfect, 1);
});
