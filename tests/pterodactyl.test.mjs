import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { pterodactylBook as book, pterodactylChapters as chapters } from '../src/pterodactyl-book.mjs';
import { openingBook } from '../src/opening-book.mjs';
import { poolRows, branches, playRound } from '../src/adaptive-book.mjs';
import { describeGame, openingGraph, positionId } from '../src/opening-performance.mjs';
import { startPly, saveBookLines, repertoireIndex } from '../src/opening-practice-model.mjs';
import { defaults, matches, migrate } from '../src/model.mjs';

const rows = (id) => poolRows(id, new Map());
const sicilian = openingBook.find((f) => f.id === 'sicilian');
function parse(line) {
  const board = new Chess();
  board.loadPgn(line, { strict: true });
  return board;
}

test('the three chapters preserve the Lichess export and score only Black’s moves', () => {
  // Complete SAN of the original study, independent of the generated book rows.
  const source = [
    ['K6nK5fGt', 'e4 c5 Nf3 g6 d4 Bg7'],
    ['4EqFB4tz', 'e4 c5 Nf3 g6 d4 Bg7 c4 cxd4 Nxd4 Nc6'],
    ['AyBsNXOs', 'e4 c5 Nf3 g6 d4 Bg7 dxc5 Qa5+ c3'],
  ];
  assert.equal(chapters.length, 3);
  assert.equal(book.lines.length, 3);
  assert.equal(book.color, 'Black');
  for (const [i, l] of book.lines.entries()) {
    const [id, moves] = source[i];
    assert.equal(l.chapter, i + 1);
    assert.equal(l.url, 'https://lichess.org/study/xx4SSf6K/' + id);
    assert.match(l.source, /tnyquist/);
    assert.equal(
      parse(l.replayLine || l.line)
        .history()
        .join(' '),
      moves,
    );
    assert.deepEqual(parse(l.line).history(), moves.split(' ').slice(0, [6, 10, 8][i]));
    assert.equal(parse(l.line).turn(), 'w');
  }
});

test('each of the six study questions has one source move and a specific hint for each legal alternative', () => {
  const counts = [];
  for (const l of book.lines) {
    const history = parse(l.line).history({ verbose: true });
    const steps = [l, ...(l.followUps || [])];
    counts.push(steps.length);
    for (const q of steps) {
      const at = startPly('Black', q);
      const board = new Chess(history[at].before);
      assert.equal(board.turn(), 'b');
      assert.equal(q.options[q.answer], history[at].san);
      assert.equal(new Set(q.options).size, q.options.length);
      assert.ok(q.feedback && q.explain);
      for (const [i, option] of q.options.entries()) {
        assert.ok(board.moves().includes(option), option);
        if (i !== q.answer) assert.ok(q.hints[option], option);
      }
    }
  }
  assert.deepEqual(counts, [3, 2, 1]);
});

test('two move orders reach the same bind and the last check is blocked by c3', () => {
  const [intro, bind, check] = book.lines;
  assert.deepEqual(parse(intro.line).attackers('d4', 'b').sort(), ['c5', 'g7']);
  const white = parse(bind.line);
  assert.equal(positionId(white.fen()), positionId(parse(bind.comparison.line).fen()));
  assert.deepEqual(white.attackers('d4', 'b').sort(), ['c6', 'g7']);
  assert.deepEqual(white.attackers('d5', 'w').sort(), ['c4', 'e4']);
  const board = parse(check.line);
  assert.ok(board.isCheck());
  assert.ok(board.attackers('c5', 'b').includes('a5'));
  board.move('c3', { strict: true });
  assert.ok(!board.isCheck());
  assert.equal(board.fen(), parse(check.replayLine).fen());
});

test('mixed replies can reach both fourth moves and never score the comparison or White’s c3', () => {
  const course = rows(book.id);
  const replies = rows('pterodactyl-replies');
  const setup = course[0].moves;
  assert.equal(course.length, 3);
  assert.deepEqual(
    replies.map((r) => r.key),
    course.slice(1).map((r) => r.key),
  );
  assert.deepEqual(branches(replies, setup).choices, ['c4', 'dxc5']);
  for (const [i, r] of replies.entries()) {
    assert.equal(playRound(replies, setup, 'Black', () => i * 0.99).moves.at(-1), r.moves[6]);
    assert.equal(playRound(replies, r.moves, 'Black').completed.key, r.key);
  }
  assert.deepEqual(branches(replies, [...setup, 'dxc5']).choices, ['Qa5+']);
  assert.equal(rows('black-mix').filter((r) => r.family.id === book.id).length, 3);
  assert.ok(!rows('tal-mix').some((r) => r.family.id === book.id));
});

test('recognition waits for 3…Bg7 and leaves the other Sicilians separate', () => {
  const graph = openingGraph();
  const label = (pgn) => describeGame({ pgn, color: 'Black' }, graph).name;
  for (const l of book.lines) assert.equal(label(l.replayLine || l.line), book.name);
  for (const line of [
    '1. e4 c5 2. Nf3 g6 3. d4',
    book.lines[1].comparison.line,
    ...sicilian.lines.map((l) => l.line),
  ])
    assert.equal(label(line), sicilian.name);
  for (const opening of [
    'Sicilian Defense: Hyperaccelerated Pterodactyl',
    'Hyper-Accelerated Pterodactyl',
    'Pterodactyl Defense: Western, Rhamphorhynchus',
    'Western, Rhamporhynchus',
  ]) {
    assert.ok(matches(book, { opening, color: 'Black' }));
    assert.ok(!matches(sicilian, { opening, color: 'Black' }));
    assert.ok(!matches(book, { opening, color: 'White' }));
  }
  for (const opening of [
    'Sicilian Defence',
    'Sicilian Defense: Accelerated Dragon, Maróczy Bind',
    'Pterodactyl Defense: Eastern',
  ])
    assert.ok(!matches(book, { opening, color: 'Black' }));
  assert.ok(matches(sicilian, { opening: 'Sicilian Defense: Dragon', color: 'Black' }));
});

test('bulk save and JSON restore preserve personal lines, reviews and earlier Sicilians', () => {
  let n = 0;
  const uid = () => 'ptero-' + ++n;
  const state = defaults();
  state.repertoire = saveBookLines(state.repertoire, sicilian, sicilian.lines, uid);
  const before = structuredClone(state.repertoire);
  const last = book.lines[2];
  state.repertoire = saveBookLines(state.repertoire, book, [last], uid, {
    questions: 4,
    errors: 0,
    hints: 0,
  });
  state.repertoire.at(-1).notes = 'Check on a5';
  state.repertoire = saveBookLines(state.repertoire, book, book.lines, uid);
  assert.equal(saveBookLines(state.repertoire, book, book.lines, uid), state.repertoire);
  const entries = migrate(JSON.parse(JSON.stringify(state))).repertoire;
  assert.deepEqual(entries.slice(0, -1), before);
  assert.equal(entries.at(-1).notes, 'Check on a5');
  assert.equal(entries.at(-1).variants.length, 2);
  assert.equal(repertoireIndex(entries).get(rows(book.id)[2].key).record.perfect, 1);
});
