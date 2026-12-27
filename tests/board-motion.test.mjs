import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { motionPlan, cell } from '../src/motion-plan.mjs';
import { normalizePrefs } from '../src/ux-model.mjs';

function line(initial, moves) {
  const b = new Chess(initial);
  const start = b.fen();
  for (const m of moves) b.move(m);
  return motionPlan(start, b.fen());
}
test('correctly orders the human move and automatic reply, including recaptures', () => {
  const start = line(undefined, ['e4', 'd5']);
  assert.deepEqual(
    start.map((s) => s.paths),
    [[['e2', 'e4']], [['d7', 'd5']]],
  );
  const capture = line(start[1].after, ['exd5', 'Qxd5']);
  assert.deepEqual(
    capture.map((s) => s.taken),
    ['d5', 'd5'],
  );
  assert.deepEqual(
    capture.map((s) => s.paths[0]),
    [
      ['e4', 'd5'],
      ['d8', 'd5'],
    ],
  );
  const back = motionPlan(capture[1].after, capture[0].before);
  assert.deepEqual(
    back.map((s) => s.paths[0]),
    [
      ['d5', 'd8'],
      ['d5', 'e4'],
    ],
  );
  assert(back.every((s) => s.back));
});
test('en passant fades the bypassed pawn and captures can promote', () => {
  const b = new Chess();
  for (const m of ['e4', 'a6', 'e5', 'd5']) b.move(m);
  const [ep] = line(b.fen(), ['exd6']);
  assert.equal(ep.taken, 'd5');
  assert.deepEqual(ep.paths, [['e5', 'd6']]);
  const [promo] = line('1r5k/P7/8/8/8/8/8/7K w - - 0 1', ['axb8=N']);
  assert(promo.promotion);
  assert.equal(promo.taken, 'b8');
  assert.equal(motionPlan(promo.after, promo.before)[0].promotion, true);
});
test('castling moves the king and rook together in both orientations', () => {
  const plan = line('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', ['O-O', 'O-O-O']);
  assert.deepEqual(
    plan.map((s) => s.paths),
    [
      [
        ['e1', 'g1'],
        ['h1', 'f1'],
      ],
      [
        ['e8', 'c8'],
        ['a8', 'd8'],
      ],
    ],
  );
  for (const f of 'abcdefgh')
    for (const r of '12345678')
      assert.deepEqual(
        cell(f + r, true),
        cell(f + r, false).map((i) => 7 - i),
      );
});
test('skip unrelated positions, resets, illegal jumps and non-moves', () => {
  const b = new Chess();
  const start = b.fen();
  assert.deepEqual(motionPlan(start, start), []);
  assert.deepEqual(motionPlan(start, start.replace(' w ', ' b ')), []);
  assert.deepEqual(line(undefined, ['d4', 'Nf6', 'Nc3']), []);
  assert.deepEqual(motionPlan(start, '7k/8/8/8/8/8/8/K7 w - - 0 2'), []);
});
test('coordinate modes persist independently of disabling labels', () => {
  assert(!normalizePrefs({}).fullCoordinates);
  const prefs = normalizePrefs({ fullCoordinates: true, coordinates: false });
  assert(normalizePrefs(prefs).fullCoordinates);
  assert(!prefs.coordinates);
});
