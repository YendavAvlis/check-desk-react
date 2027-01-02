import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { motionPlan } from '../src/motion-plan.mjs';
import { renderBoardSound, soundForStep } from '../src/board-audio.mjs';
import { normalizePrefs } from '../src/ux-model.mjs';

const prefs = normalizePrefs(null);
function play(san, fen) {
  const game = new Chess(fen);
  game.loadPgn(san, { strict: true });
  const move = game.history({ verbose: true }).at(-1);
  return motionPlan(move.before, move.after)[0];
}
test('ordinary moves, castling, en passant, checks and checking captures use the correct audio', () => {
  for (const [line, kind] of [
    ['1. e4', 'move'],
    ['1. e4 d5 2. exd5', 'capture'],
    ['1. e4 a6 2. e5 d5 3. exd6', 'capture'],
    ['1. e4 c5 2. Nf3 g6 3. d4 Bg7 4. dxc5 Qa5+', 'check'],
    ['1. e4 e5 2. Bc4 Nc6 3. Bxf7+', 'captureCheck'],
    ['1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. O-O', 'move'],
  ])
    assert.equal(soundForStep(play(line), prefs), kind, line);
  const board = new Chess('1r5k/P7/8/8/8/8/8/7K w - - 0 1');
  const m = board.move('axb8=Q+');
  assert.equal(soundForStep(motionPlan(m.before, m.after)[0], prefs), 'captureCheck');
  assert.equal(soundForStep(motionPlan(m.after, m.before)[0], prefs), null);
});
test('Pirc …Nxe4 fxe4 gives two capture cues and no guessed cues for ambiguous positions', () => {
  const board = new Chess('r1b1k2r/3nppbp/pq1p1np1/6B1/1p1NP1PP/5P2/PPPQ2B1/R2NK2R b KQkq - 0 12');
  const first = board.move('Nxe4'),
    second = board.move('fxe4');
  const plan = motionPlan(first.before, second.after, { forward: { via: first.after, last: 'f3e4' } });
  assert.deepEqual(
    plan.map((s) => soundForStep(s, prefs)),
    ['capture', 'capture'],
  );
  assert.deepEqual(motionPlan(first.before, second.after), []);
  assert.deepEqual(
    plan.map((s) => soundForStep(s, { ...prefs, captureSound: false })),
    [null, null],
  );
});
test('master and individual controls preserve old mute, volume and motion preferences', () => {
  const old = normalizePrefs({ sounds: false, volume: 40, moveStyle: 'impact', animationMs: 0 });
  assert.ok(old.captureSound && old.moveSound && !old.sounds);
  assert.equal(old.moveStyle, 'impact');
  const next = normalizePrefs({ ...old, sounds: true, captureSound: false });
  assert.equal(next.volume, 40);
  assert.equal(next.animationMs, 0);
  assert.deepEqual(normalizePrefs(JSON.parse(JSON.stringify(next))), next);
  const move = play('1. e4'),
    capture = play('1. e4 d5 2. exd5');
  for (const muted of [old, { ...prefs, volume: 0 }]) {
    for (const s of [move, capture]) assert.equal(soundForStep(s, muted), null);
  }
  assert.equal(soundForStep(move, next), 'move');
  assert.equal(soundForStep(capture, next), null);
  assert.equal(soundForStep(move, { ...prefs, moveSound: false }), null);
  assert.equal(soundForStep(capture, { ...prefs, moveSound: false }), 'capture');
});
test('short clips at phone and desktop sample rates have clean edges, audible transients and headroom', () => {
  for (const rate of [44100, 48000, 96000]) {
    const peak = (data, start = 0, end = data.length) =>
      data.subarray(start, end).reduce((v, x) => Math.max(v, Math.abs(x)), 0);
    for (const kind of ['move', 'capture', 'check', 'captureCheck']) {
      const clip = renderBoardSound(kind, rate);
      assert.ok(peak(clip) > 0.7 && peak(clip) < 0.9);
      assert.ok(clip[0] === 0 && clip.at(-1) === 0);
      assert.ok(peak(clip, 0, rate * 0.01) > 0.25);
      assert.equal(peak(clip, rate * 0.048, rate * 0.064) > 0.5, kind.startsWith('capture'));
      assert.ok(peak(clip, clip.length - rate * 0.004) < 0.008);
    }
  }
});

test('legacy and invalid sound sets fall back to Wood, valid choices survive backup round trips', () => {
  for (const soundSet of [undefined, '', 7, '__proto__', 'unknown', null]) {
    assert.equal(normalizePrefs({ soundSet }).soundSet, 'wood');
  }
  for (const soundSet of ['wood', 'felt', 'glass', 'arcade', 'blitz', 'forge', 'thunder']) {
    const saved = normalizePrefs({ soundSet, sounds: false, volume: 35, captureSound: false });
    assert.equal(saved.soundSet, soundSet);
    assert.deepEqual(normalizePrefs(JSON.parse(JSON.stringify(saved))), saved);
  }
});

test('all seven sound sets have distinct moves, captures and checks without clipping', () => {
  for (const rate of [44100, 48000, 96000]) {
    const seen = new Set();
    for (const set of ['wood', 'felt', 'glass', 'arcade', 'blitz', 'forge', 'thunder']) {
      for (const kind of ['move', 'capture', 'check', 'captureCheck']) {
        const clip = renderBoardSound(kind, rate, set);
        assert.equal(Math.abs(clip[0]) + Math.abs(clip.at(-1)), 0);
        const peak = clip.reduce((a, x) => Math.max(a, Math.abs(x)), 0);
        assert.ok(peak > 0.45 && peak <= 0.901);
        const signature = clip.filter((_, i) => i % 41 === 0).join(',');
        assert.ok(!seen.has(signature), set + ' ' + kind);
        seen.add(signature);
        if (kind.startsWith('capture')) {
          for (const [start, end] of [[0, 0.02], [0.035, 0.082]]) {
            const hit = clip.subarray(start * rate, end * rate);
            assert.ok(hit.some((x) => Math.abs(x) > 0.12), set);
          }
        }
      }
    }
  }
});

test('impact captures have a stronger body than moves even with bass rolled off', () => {
  for (const rate of [44100, 48000, 96000]) {
    // A 450 Hz high-pass approximates playback without a full bass response.
    function energy(clip, highPass) {
      let low = 0, sum = 0;
      const alpha = 1 - Math.exp(-2 * Math.PI * 450 / rate);
      for (const sample of clip) {
        low += alpha * (sample - low);
        sum += (highPass ? sample - low : sample) ** 2;
      }
      return sum / rate;
    }
    for (const set of ['blitz', 'forge', 'thunder']) {
      const move = renderBoardSound('move', rate, set);
      const capture = renderBoardSound('capture', rate, set);
      for (const highPass of [false, true]) {
        assert.ok(energy(capture, highPass) > 1.15 * energy(move, highPass), set + ' at ' + rate);
      }
    }
  }
});
