import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { normalizeBoardPrefs, effectiveDuration } from '../src/board-prefs.mjs';
import { normalizePrefs } from '../src/ux-model.mjs';
import { cell, motionPlan } from '../src/motion-plan.mjs';
import { motionStyle, trailGeometry } from '../src/motion-style.mjs';

test('legacy board settings pick Dash + Impact while preserving speed, sound, pieces and accessibility', () => {
  const old = { animationMs: 100, pieceSet: 'maestro', board: 'royal', sounds: false, drag: false };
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

test('all motion presets match Jobava Studio travel and contact timing', () => {
  for (const [moveStyle, ms, hit, particles, echo] of [
    ['hybrid', 215, 155, true, false],
    ['dash', 215, 155, false, false],
    ['glide', 310, 254, false, false],
    ['impact', 265, 217, true, true],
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
