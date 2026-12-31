import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { tigerBook as book, tigerChapters } from '../src/tiger-book.mjs';
import { poolRows, pools } from '../src/adaptive-book.mjs';
import { positionId } from '../src/opening-performance.mjs';
import { defaults, migrate } from '../src/model.mjs';
import { startPly, saveBookLines, repertoireIndex } from '../src/opening-practice-model.mjs';

function board(line) {
  const b = new Chess();
  b.loadPgn(line, { strict: true });
  return b;
}

test('Tiger drills use legal choices and six equivalent move orders across twelve chapters', () => {
  assert.deepEqual(tigerChapters.map(c => c.lessons.length), [7,9,5,5,5,4,3,6,4,4,6,6]);
  let comparisons = 0;
  for (const q of book.lines) {
    const b = board(q.line);
    const move = b.history({verbose: true})[startPly(book.color, q)];
    assert.equal(move.color, 'b');
    assert.equal(move.san, q.options[q.answer]);
    assert.equal(new Set(q.options).size, 2);
    const legal = new Chess(move.before).moves();
    for (const option of q.options) assert.ok(legal.includes(option), q.name + ' ' + option);
    assert.ok(q.question && q.explain && q.feedback && q.source.includes('Game ' + q.game));
    if (q.comparison) {
      comparisons++;
      assert.equal(positionId(b.fen()), positionId(board(q.comparison.line).fen()), q.name);
    }
  }
  assert.equal(comparisons, 6);
});

test('themed pools cover each Tiger exercise once and leave the Tal pool alone', () => {
  const rows = id => poolRows(id, new Map()).map(r => r.key);
  const themes = pools.filter(p => p.id.startsWith('tiger-'));
  assert.equal(themes.length, 6);
  assert.deepEqual(themes.flatMap(p => rows(p.id)), rows('tiger'));
  assert.ok(!rows('tal-mix').some(k => rows('tiger').includes(k)));
});

test('adding a chapter then the whole course keeps existing notes, progress and review dates', () => {
  const state = defaults();
  let n = 0;
  const uid = () => 'tiger-' + ++n;
  state.repertoire.push({ id: uid(), color: 'Black', name: 'Modern Defense', match: 'Modern Defense',
    against: '1.e4', level: 1, line: '1. e4 g6 2. d4 Bg7', notes: 'Private notes' });
  const chapter = book.lines.filter(l => l.chapter === 8);
  state.repertoire = saveBookLines(state.repertoire, book, [chapter[0]], uid,
    {questions: 9, errors: 0, hints: 0}, 123456789);
  const r = state.repertoire.at(-1);
  assert.equal(r.notes, 'Private notes');
  assert.ok(Object.values(r.training)[0].perfect);
  state.repertoire = saveBookLines(state.repertoire, book, chapter, uid);
  state.repertoire = saveBookLines(state.repertoire, book, book.lines, uid);
  const restored = migrate(JSON.parse(JSON.stringify(state))).repertoire;
  assert.equal(restored.at(-1).notes, r.notes);
  assert.deepEqual(restored.at(-1).training, r.training);
  assert.equal(restored.at(-1).variants.length, 64);
  assert.equal(repertoireIndex(restored).size, 68);
  assert.equal(saveBookLines(restored, book, book.lines, uid), restored);
});
