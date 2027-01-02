import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { cell, motionPlan } from '../src/motion-plan.mjs';
import {
  signatures,
  samplePosition,
  signaturePath,
  signatureFrames,
  captureFrames,
} from '../src/signature.mjs';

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

test('captures increase anticipation or lift and follow-through without moving the contact frame', () => {
  for (const { type, take } of signatures) {
    for (const black of [true, false]) {
      const [x, y] = cell('d4', black),
        [u, v] = cell(take, black);
      for (const [hit, total] of [
        [202, 266],
        [274, 360],
        [361, 475],
      ]) {
        const args = [type, x - u, y - v, u, v, 1, hit / total];
        const quiet = signatureFrames(...args);
        const attack = signatureFrames(...args, true);
        assert.notDeepEqual(attack.slice(1, 15), quiet.slice(1, 15), type);
        assert.deepEqual(attack.at(-4), quiet.at(-4));
        assert.equal(attack.at(-4).offset, hit / total);
        assert.notDeepEqual(attack.at(-3), quiet.at(-3));
        assert.equal(attack.at(-1).transform, 'translate3d(0%,0%,0)');
      }
    }
  }
});

test('bold trajectories keep the piece center on the board at all four edges', () => {
  for (const [type, file, rank] of [
    ['p', 1, 1],
    ['p', 0, 2],
    ['n', 1, 2],
    ['n', 2, 1],
    ['r', 7, 0],
    ['b', 7, 7],
    ['q', 0, 7],
    ['q', 7, 7],
    ['k', 1, 1],
  ]) {
    for (const col of [0, 7])
      for (const row of [0, 7]) {
        const dx = col ? -file : file,
          dy = row ? -rank : rank;
        const path = signaturePath(type, dx, dy, col, row, 1.32, true);
        for (const p of path) {
          assert.ok(col + p.x >= -0.026 && col + p.x <= 7.026, type);
          assert.ok(row + p.y >= -0.026 && row + p.y <= 7.026, type);
          assert.ok(p.sx > 0 && p.sy > 0 && Number.isFinite(p.angle));
        }
      }
  }
});

test('both bishop fragments move apart across the cutting diagonal in all directions', () => {
  for (const x of [-1, 1])
    for (const y of [-1, 1]) {
      const halves = [-1, 1].map((side) => {
        const frames = captureFrames('b', x, y, 1, side);
        assert.ok(frames[1].opacity > 0.8);
        const [, tx, ty] = frames.at(-1).transform.match(/translate3d\(([^%]+)%,([^%]+)%/);
        return [Number(tx), Number(ty)];
      });
      const [[a, b], [c, d]] = halves;
      assert.ok(c > a);
      assert.ok(Math.abs((c - a) * x + (d - b) * y) < 1e-6);
      assert.ok(Math.hypot(c - a, d - b) > 100);
    }
});

test('knights clear their shadow, rooks brace before charging and queens weave both ways', () => {
  const knight = signaturePath('n', -2, 1, 4, 3, 1, true);
  assert.ok(knight.some((p) => p.y < -0.55 && p.ground - p.y > 0.85));
  const rook = signaturePath('r', -3, 0, 5, 3, 1, true);
  assert.ok(rook.some((p) => p.x < -3.1));
  assert.ok(rook.every((p) => p.y === 0));
  const queen = signaturePath('q', 0, 3, 3, 1, 1, true);
  assert.ok(queen.some((p) => p.x < -0.24) && queen.some((p) => p.x > 0.24));
});
