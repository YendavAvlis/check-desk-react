import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { normalizeBoardPrefs, effectiveDuration } from '../src/board-prefs.mjs';
import { normalizePrefs } from '../src/ux-model.mjs';
import { cell, motionPlan } from '../src/motion-plan.mjs';
import { motionStyle, trailGeometry, vaultFrames, riftFrames } from '../src/motion-style.mjs';

test('legacy board settings pick Dash + Impact while preserving speed, sound, pieces and accessibility', () => {
  const old = { animationMs: 100, pieceSet: 'cburnett', board: 'royal', sounds: false, drag: false };
  const prefs = normalizePrefs(old);
  for (const [key, value] of Object.entries(old)) assert.equal(prefs[key], value);
  assert.equal(prefs.moveStyle, 'hybrid');
  assert.equal(prefs.moveStrength, 'balanced');
  assert.equal(effectiveDuration(prefs), 159);
  assert.equal(effectiveDuration({ ...prefs, animationMs: 0 }), 0);
  assert.equal(effectiveDuration({ ...prefs, motion: 'reduced' }), 0);
  assert.equal(effectiveDuration(prefs, true), 0);
  assert.deepEqual(
    normalizeBoardPrefs({ moveStyle: 'unknown', moveStrength: 'invalid' }),
    normalizeBoardPrefs(null),
  );
});

test('all seven motion presets retain travel and contact timing', () => {
  for (const [moveStyle, ms, hit, particles, echo] of [
    ['hybrid', 215, 155, true, false],
    ['dash', 215, 155, false, false],
    ['glide', 310, 254, false, false],
    ['impact', 265, 217, true, true],
    ['vault', 340, 258, false, false],
    ['rift', 300, 186, false, false],
    ['signature', 360, 274, false, false],
  ])
    for (const [moveStrength, power, sparks] of [
      ['subtle', 0.58, 7],
      ['balanced', 1, 11],
      ['bold', 1.32, 15],
    ]) {
      const prefs = normalizePrefs({ moveStyle, moveStrength });
      assert.deepEqual(normalizePrefs(JSON.parse(JSON.stringify(prefs))), prefs);
      const style = motionStyle(prefs);
      assert.equal(style.travel, ms);
      assert.equal(style.hit, hit);
      assert.equal(style.echo, echo);
      assert.equal(style.power, power);
      assert.equal(style.sparks, particles ? sparks : 0);
      const reverse = motionStyle(prefs, true);
      assert.ok(reverse.glide && !reverse.echo && !reverse.sparks && reverse.travel === 215);
    }
});

test('the dash follows the actual move vector in both orientations and stays bounded for long moves', () => {
  for (const black of [false, true])
    for (const [from, to] of [
      ['e2', 'e4'],
      ['d7', 'd5'],
      ['f6', 'e4'],
      ['a8', 'h1'],
      ['h7', 'a7'],
    ]) {
      const [x, y] = cell(from, black),
        [u, v] = cell(to, black);
      const dx = u - x,
        dy = v - y;
      const { angle, span } = trailGeometry(dx, dy);
      const length = Math.hypot(dx, dy);
      assert.ok(Math.abs(Math.cos(parseFloat(angle)) * length - dx) < 1e-8);
      assert.ok(Math.abs(Math.sin(parseFloat(angle)) * length - dy) < 1e-8);
      assert.ok(parseFloat(span) <= Math.min(260, length * 100));
    }
});

test('check and mate use separate pulses and undo remains a quiet glide', () => {
  const b = new Chess();
  for (const san of ['f3', 'e5', 'g4', 'Qh4#']) {
    const move = b.move(san);
    const [s] = motionPlan(move.before, move.after);
    assert.equal(s.mate, san === 'Qh4#');
    assert.equal(s.check, s.mate);
    const [reverse] = motionPlan(move.after, move.before);
    assert.equal(reverse.back, true);
  }
  const c = new Chess();
  c.loadPgn('1. e4 c5 2. Nf3 g6 3. d4 Bg7 4. dxc5');
  const check = c.move('Qa5+');
  const [s] = motionPlan(check.before, check.after);
  assert.ok(s.check && !s.mate);
});

test('Vault arcs follow the ground path, stop at contact and settle exactly on the destination', () => {
  for (const black of [false, true]) {
    for (const [from, to] of [
      ['a1', 'h8'],
      ['g1', 'f3'],
      ['h8', 'a8'],
      ['e4', 'd5'],
    ]) {
      const [x, y] = cell(from, black),
        [u, v] = cell(to, black);
      const contact = 258 / 340;
      const { ground, lift } = vaultFrames(x - u, y - v, v, true, 1.32, contact);
      assert.equal(ground[0].transform, 'translate3d(' + (x - u) * 100 + '%,' + (y - v) * 100 + '%,0)');
      assert.equal(ground.at(-2).offset, contact);
      assert.equal(ground.at(-2).transform, 'translate3d(0%,0%,0)');
      assert.equal(lift.at(-1).transform, 'none');
      assert.ok(lift[6].transform.startsWith('translateY(-'));
      assert.ok(lift.every((frame, i) => !i || frame.offset > lift[i - 1].offset));
    }
  }
});

test('Rift switches squares only while invisible and reappears at the sound cue', () => {
  for (const animationMs of [100, 150, 250]) {
    const { travel, hit } = motionStyle({ moveStyle: 'rift', animationMs });
    const frames = riftFrames(7, -7, hit / travel, 1.32);
    assert.ok(frames[0].transform.startsWith('translate3d(700%,-700%,0)'));
    assert.equal(frames[2].opacity, 0);
    assert.equal(frames[3].opacity, 0);
    assert.equal(frames[3].offset, hit / travel);
    assert.ok(frames[3].transform.startsWith('translate3d(0%,0%,0)'));
    assert.equal(frames.at(-1).opacity, 1);
  }
});
