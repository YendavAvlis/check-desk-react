import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { motionPlan } from '../src/motion-plan.mjs';
import { openingBook } from '../src/opening-book.mjs';
import { pircBook } from '../src/pirc-book.mjs';

// Position after 12.Nxd4 from the Pirc 150 Attack. Both white pawns
// are interchangeable in the resulting FEN, but the captures are not.
const start = 'r1b1k2r/3nppbp/pq1p1np1/6B1/1p1NP1PP/5P2/PPPQ2B1/R2NK2R b KQkq - 0 12';
function pair(file) {
  const board = new Chess(start);
  const first = board.move('Nx' + file + '4');
  const reply = board.move('fx' + file + '4');
  return { end: board.fen(), history: { via: first.after, last: reply.from + reply.to } };
}
const e = pair('e'),
  g = pair('g');

test('Pirc 150 Attack accepts Nxe4 and follows fxe4 with Bxd4', () => {
  const line = pircBook.lines.find((l) => l.name === 'Clear the g7–d4 diagonal');
  const board = new Chess();
  board.loadPgn(line.line, { strict: true });
  const moves = board.history({ verbose: true });
  assert.equal(moves[23].before, start);
  assert.deepEqual(
    moves.slice(23).map((m) => m.lan),
    ['f6e4', 'f3e4', 'g7d4'],
  );
  assert.equal(moves[24].after, e.end);
});

test('identical endpoint positions still animate the actual two captures, including in reverse', () => {
  assert.equal(e.end, g.end);
  assert.notEqual(e.history.via, g.history.via);
  for (const [sq, pair] of [
    ['e4', e],
    ['g4', g],
  ]) {
    for (const evidence of [pair.history, { via: pair.history.via }, { last: pair.history.last }]) {
      const forward = motionPlan(start, pair.end, { forward: evidence });
      assert.deepEqual(
        forward.map((step) => step.paths[0]),
        [
          ['f6', sq],
          ['f3', sq],
        ],
      );
      assert.deepEqual(
        forward.map((step) => step.taken),
        [sq, sq],
      );
      assert.equal(forward[0].after, pair.history.via);
      assert.equal(forward[1].before, pair.history.via);
      const back = motionPlan(pair.end, start, { backward: evidence });
      assert.deepEqual(
        back.map((step) => step.paths[0]),
        [
          [sq, 'f3'],
          [sq, 'f6'],
        ],
      );
      assert.ok(back.every((step) => step.back));
    }
  }
});

test('ambiguous and contradictory histories never animate a guessed capture', () => {
  assert.deepEqual(motionPlan(start, e.end), []);
  assert.deepEqual(motionPlan(e.end, start), []);
  assert.deepEqual(motionPlan(start, e.end, { forward: { via: e.history.via, last: g.history.last } }), []);
  assert.deepEqual(motionPlan(start, e.end, { forward: { last: 'f3d4' } }), []);
  assert.deepEqual(motionPlan(start, e.end, { forward: { via: new Chess().fen() } }), []);
});

test('all opening trainer moves and automatic replies follow the exact played path', () => {
  for (const family of openingBook) {
    for (const line of family.lines) {
      const board = new Chess();
      board.loadPgn(line.line, { strict: true });
      const moves = board.history({ verbose: true });
      for (let i = family.color === 'Black' ? 1 : 0; i < moves.length; i += 2) {
        const played = moves.slice(i, i + 2);
        const last = played.at(-1);
        const plan = motionPlan(played[0].before, last.after, {
          forward: { via: last.before, last: last.from + last.to },
        });
        assert.deepEqual(
          plan.map((step) => step.paths[0]),
          played.map((m) => [m.from, m.to]),
          line.name + ' ' + played[0].san,
        );
      }
    }
  }
});
