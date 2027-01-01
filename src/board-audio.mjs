// Short, original wooden impacts. A broad attack excites a few inharmonic
// resonances of the piece and board. No network, samples or audio clock needed.
export function renderBoardSound(kind, sampleRate) {
  const capture = kind === 'capture' || kind === 'captureCheck';
  const check = kind === 'check' || kind === 'captureCheck';
  const length = (capture ? 0.185 : 0.124) + (check ? 0.068 : 0);
  const data = new Float32Array(Math.ceil(sampleRate * length));
  let seed = 3941;
  function strike(at, level, modes, edge) {
    const start = Math.round(at * sampleRate);
    let prior = 0;
    for (let i = start; i < data.length; i++) {
      const t = (i - start) / sampleRate;
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      const noise = seed / 2147483648 - 1;
      const grain = (noise + prior) * 0.5;
      prior = noise;
      let value = edge * grain * Math.exp(-t * 380);
      for (const [hz, amp, decay] of modes) {
        value += amp * Math.sin(t * 2 * Math.PI * hz) * Math.exp(-t * decay);
      }
      const ramp = Math.min(1, t * 2500, (data.length - 1 - i) / (sampleRate * 0.006));
      data[i] += level * ramp * value;
    }
  }
  // Removing the victim gives a sharp, high contact just before the heavier landing.
  if (capture)
    strike(
      0,
      0.82,
      [
        [690, 0.34, 93],
        [1460, 0.55, 148],
        [2790, 0.24, 226],
        [3940, 0.18, 340],
      ],
      0.71,
    );
  strike(
    capture ? 0.048 : 0,
    1,
    capture
      ? [
          [187, 0.51, 51],
          [366, 0.62, 69],
          [844, 0.38, 110],
          [1575, 0.27, 177],
          [2670, 0.2, 248],
        ]
      : [
          [242, 0.32, 63],
          [498, 0.55, 86],
          [972, 0.39, 132],
          [1860, 0.28, 201],
          [3440, 0.17, 260],
        ],
    0.54,
  );
  // A check adds a short bright accent without replacing a capture.
  if (check)
    strike(
      capture ? 0.119 : 0.071,
      0.54,
      [
        [1192, 0.54, 48],
        [1994, 0.32, 86],
        [3110, 0.11, 170],
      ],
      0.19,
    );
  let peak = 0;
  for (const value of data) peak = Math.max(peak, Math.abs(value));
  const scale = (capture ? 0.88 : 0.76) / peak;
  for (let i = 0; i < data.length; i++) data[i] *= scale;
  return data;
}

export function soundForStep(step, prefs) {
  if (!prefs.sounds || prefs.volume <= 0 || step.back) return null;
  if (step.taken) return prefs.captureSound ? (step.check ? 'captureCheck' : 'capture') : null;
  return prefs.moveSound ? (step.check ? 'check' : 'move') : null;
}
