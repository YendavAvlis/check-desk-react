import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizePrefs } from '../src/ux-model.mjs';
import { effectiveDuration } from '../src/board-prefs.mjs';
import { motionStyle, signatureVariants } from '../src/motion-style.mjs';
import { cell } from '../src/motion-plan.mjs';
import { signatures, signatureFrames, signaturePath } from '../src/signature.mjs';
import { variantPath, victimFrames, variantDetails, ninjaTrail } from '../src/signature-variants.mjs';

const variants = ['ninja', 'ink'];

test('Signature profiles upgrade to Classic, preserve all settings and retain variants across style switches', () => {
  assert.deepEqual(
    signatureVariants.map((v) => v.value),
    ['classic', ...variants],
  );
  assert.equal(normalizePrefs({}).moveStyle, 'hybrid');
  const base = normalizePrefs({
    moveStyle: 'signature',
    board: 'midnight',
    pieceSet: 'pixel',
    moveStrength: 'bold',
    soundSet: 'thunder',
  });
  assert.equal(base.signatureVariant, 'classic');
  assert.deepEqual(normalizePrefs({ ...base, signatureVariant: 'tempest' }), {
    ...base,
    signatureVariant: 'ninja',
  });
  assert.equal(variantDetails.tempest, undefined);
  for (const bad of [null, 123, '', 'unknown', '__proto__'])
    assert.deepEqual(normalizePrefs({ ...base, signatureVariant: bad }), base);
  for (const signatureVariant of variants) {
    const expected = { ...base, signatureVariant };
    const other = normalizePrefs({ ...expected, moveStyle: 'rift' });
    assert.deepEqual(
      normalizePrefs({ ...JSON.parse(JSON.stringify(other)), moveStyle: 'signature' }),
      expected,
    );
    assert.equal(motionStyle(expected, true).style, 'glide');
    assert.equal(effectiveDuration({ ...expected, animationMs: 0 }), 0);
    assert.equal(effectiveDuration(expected, true), 0);
  }
});

test('twelve distinct variant trajectories and reactions, with one description per piece', () => {
  const paths = new Set(),
    reactions = new Set();
  for (const { type } of signatures) {
    paths.add(
      JSON.stringify(signaturePath(type, 2, 1, 3, 3, 1, true).map(({ x, y, angle }) => [x, y, angle])),
    );
    for (const variant of variants) {
      assert.ok(variantDetails[variant][type].endsWith('.'));
      const path = variantPath(variant, type, 2, 1, 3, 3, 1, true);
      paths.add(JSON.stringify(path.map(({ x, y, angle }) => [x, y, angle])));
      reactions.add(JSON.stringify(victimFrames(variant, type, 2, 1, 1)));
    }
  }
  assert.equal(paths.size, 18);
  assert.equal(reactions.size, 12);
});

test('both variants arrive at the sound cue in both orientations, with no drift or invalid transforms', () => {
  for (const variant of variants)
    for (const { type, move, take } of signatures)
      for (const flipped of [true, false])
        for (const end of [move, take])
          for (const animationMs of [100, 150, 250])
            for (const moveStrength of ['subtle', 'balanced', 'bold']) {
              const { travel, hit, power } = motionStyle({
                moveStyle: 'signature',
                signatureVariant: variant,
                animationMs,
                moveStrength,
              });
              const [x, y] = cell('d4', flipped),
                [col, row] = cell(end, flipped);
              const args = [type, x - col, y - row, col, row, power];
              const path = variantPath(variant, ...args, end === take);
              const frames = signatureFrames(
                type,
                x - col,
                y - row,
                col,
                row,
                variant === 'ninja' ? power * 0.14 : power,
                hit / travel,
                end === take,
                path,
              );
              assert.equal(path[0].x, x - col);
              assert.equal(path[0].y, y - row);
              assert.ok(frames.every((f, i) => !i || f.offset > frames[i - 1].offset));
              assert.ok(frames.every((f) => !/(NaN|Infinity|undefined)/.test(f.transform)));
              assert.ok(
                frames.find((f) => f.offset === hit / travel).transform.startsWith('translate3d(0%,0%,0)'),
              );
              assert.equal(frames.at(-1).transform, 'translate3d(0%,0%,0)');
            }
});

test('Ninja dashes have their own short timing and leave every other preset untouched', () => {
  for (const [animationMs, travel, hit] of [
    [100, 207, 166],
    [150, 280, 224],
    [250, 370, 296],
  ]) {
    const prefs = { animationMs, moveStyle: 'signature', signatureVariant: 'ninja' };
    assert.equal(motionStyle(prefs).travel, travel);
    assert.equal(motionStyle(prefs).hit, hit);
    assert.deepEqual(motionStyle(prefs, true), motionStyle({ ...prefs, signatureVariant: 'ink' }, true));
    assert.deepEqual(
      motionStyle({ ...prefs, moveStyle: 'dash' }),
      motionStyle({ animationMs, moveStyle: 'dash' }),
    );
  }
});

test('Ninja keeps the shadow close and fades the ribbon at contact in every direction', () => {
  for (const [type, dx, dy] of [
    ['n', 1, 2],
    ['n', -2, -1],
    ['n', 2, -1],
    ['n', -1, -2],
    ['q', 7, 0],
    ['b', -7, 7],
    ['r', 0, -7],
    ['p', 0, -1],
    ['k', 1, 0],
  ]) {
    const path = variantPath('ninja', type, dx, dy, dx > 0 ? 0 : 7, dy > 0 ? 0 : 7, 1.32, true);
    const trail = ninjaTrail(path, dx, dy, 1.32, true);
    assert.equal(trail[0].opacity, 0);
    assert.equal(trail.at(-1).opacity, 0);
    assert.ok(trail.some((p) => p.opacity > 0.55));
    for (const [i, p] of trail.entries()) {
      assert.ok(p.length <= 1.4 && p.opacity <= 0.92);
      assert.ok(Math.hypot(p.x - path[i].x, p.y - path[i].y) <= 0.621);
      assert.ok(Number.isFinite(p.angle));
      if (i) assert.ok(Math.abs(p.angle - trail[i - 1].angle) < Math.PI);
    }
  }
});

test('Ninja moves most of the way in mid-dash and keeps the rook and bishop on their line', () => {
  for (const [type, dx, dy] of [
    ['r', -3, 0],
    ['b', -3, 3],
    ['b', 3, 3],
  ]) {
    const path = variantPath('ninja', type, dx, dy, 3, 3, 1, true);
    assert.ok(path.every((p) => Math.abs(p.x * dy - p.y * dx) < 1e-6));
    assert.ok(Math.abs(path[8].x - path[24].x) > Math.abs(dx) * 0.65);
  }
});

test('bold paths remain in bounds on all four edges and captured pieces fade in place', () => {
  for (const variant of variants)
    for (const [type, x, y] of [
      ['p', 0, 2],
      ['p', 1, 1],
      ['n', 2, 1],
      ['n', 1, 2],
      ['b', 7, 7],
      ['r', 0, 7],
      ['r', 7, 0],
      ['q', 7, 7],
      ['q', 1, 0],
      ['k', 0, 1],
      ['k', 2, 0],
    ])
      for (const col of [0, 7])
        for (const row of [0, 7]) {
          const dx = col ? -x : x,
            dy = row ? -y : y;
          const path = variantPath(variant, type, dx, dy, col, row, 1.32, true);
          assert.ok(
            path.every(
              (p) =>
                col + p.x >= 0 && col + p.x <= 7 && row + p.y >= 0 && row + p.y <= 7 && p.sx > 0 && p.sy > 0,
            ),
          );
          const victim = victimFrames(variant, type, dx, dy, 1.32);
          assert.equal(victim[0].opacity, 1);
          assert.equal(victim.at(-1).opacity, 0);
          if (variant === 'ink') assert.equal(victim[1].filter, 'brightness(.18)');
          else assert.ok(victim.every((f) => !f.filter && !f.clipPath && !f.transform.includes('rotate')));
        }
});
