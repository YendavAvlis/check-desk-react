import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { cell, motionPlan } from '../src/motion-plan.mjs';
import { signatures, samplePosition, signatureFrames, captureFrames } from '../src/signature.mjs';

test('all Signature samples are legal single moves and captures with the named piece', () => {
  assert.equal(new Set(signatures.map((p) => p.type)).size, 6);
  for (const sample of signatures)
    for (const action of ['move', 'take']) {
      const game = samplePosition(Chess, sample);
      const move = game.move({ from: 'd4', to: sample[action] });
      assert.equal(move.piece, sample.type);
      const [step] = motionPlan(move.before, move.after);
      assert.equal(step.taken, action === 'take' ? sample.take : '');
      assert.deepEqual(step.paths, [['d4', sample[action]]]);
    }
});

test('each piece has its own flight and capture, landing at contact in either orientation', () => {
  const flights = new Set(),
    captures = new Set();
  for (const { type, take } of signatures) {
    flights.add(JSON.stringify(signatureFrames(type, 1, -1, 3, 3, 1, 0.76)));
    captures.add(JSON.stringify(captureFrames(type, 1, -1, 1)));
    for (const black of [true, false])
      for (const strength of [0.58, 1, 1.32]) {
        const [x, y] = cell('d4', black),
          [u, v] = cell(take, black);
        const frames = signatureFrames(type, x - u, y - v, u, v, strength, 0.76);
        assert.ok(
          frames[0].transform.startsWith('translate3d(' + (x - u) * 100 + '%,' + (y - v) * 100 + '%,0)'),
        );
        assert.ok(frames.every((f, i) => !i || f.offset > frames[i - 1].offset));
        assert.ok(frames.find((f) => f.offset === 0.76).transform.startsWith('translate3d(0%,0%,0)'));
        assert.equal(frames.at(-1).transform, 'translate3d(0%,0%,0)');
        assert.equal(captureFrames(type, x - u, y - v, strength).at(-1).opacity, 0);
      }
  }
  assert.equal(flights.size, 6);
  assert.equal(captures.size, 6);
});

test('castling uses two roles, promotion starts as a pawn and en passant has a separate victim', () => {
  for (const [fen, san, roles, taken] of [
    ['4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1', 'O-O', 'kr', ''],
    ['r3k2r/8/8/8/8/8/8/4K3 b kq - 0 1', 'O-O-O', 'kr', ''],
    ['7k/P7/8/8/8/8/8/7K w - - 0 1', 'a8=Q+', 'p', ''],
    ['7k/8/8/3pP3/8/8/8/7K w - d6 0 2', 'exd6', 'p', 'd5'],
  ]) {
    const move = new Chess(fen).move(san);
    const [step] = motionPlan(move.before, move.after);
    const board = new Chess(step.before);
    assert.equal(step.paths.map(([from]) => board.get(from).type).join(''), roles);
    assert.equal(step.taken, taken);
    assert.equal(step.promotion, !!move.promotion);
  }
});
