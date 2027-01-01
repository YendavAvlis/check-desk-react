export const soundSets = [
  { value: 'wood', label: 'Wood', move: 'A short wooden tap', capture: 'A heavier double clack' },
  { value: 'felt', label: 'Felt', move: 'A soft, padded tap', capture: 'A muted bump and thud' },
  { value: 'glass', label: 'Glass', move: 'A bright, ringing click', capture: 'Two crisp glass clinks' },
  { value: 'arcade', label: 'Arcade', move: 'A rising digital blip', capture: 'A quick downward zap' },
];

export function soundSetFor(value) {
  return soundSets.find((set) => set.value === value) ?? soundSets[0];
}

// Each strike has an attack level, modes [Hz, amplitude, decay, optional Hz/s sweep]
// and noise level. The last two values set the spacing and the peak gain.
const profiles = {
  wood: {
    move: [
      1,
      [
        [242, 0.32, 63],
        [498, 0.55, 86],
        [972, 0.39, 132],
        [1860, 0.28, 201],
        [3440, 0.17, 260],
      ],
      0.54,
    ],
    lift: [
      0.82,
      [
        [690, 0.34, 93],
        [1460, 0.55, 148],
        [2790, 0.24, 226],
        [3940, 0.18, 340],
      ],
      0.71,
    ],
    land: [
      1,
      [
        [187, 0.51, 51],
        [366, 0.62, 69],
        [844, 0.38, 110],
        [1575, 0.27, 177],
        [2670, 0.2, 248],
      ],
      0.54,
    ],
    accent: [
      0.54,
      [
        [1192, 0.54, 48],
        [1994, 0.32, 86],
        [3110, 0.11, 170],
      ],
      0.19,
    ],
    gap: 0.048,
    peak: 0.76,
    capturePeak: 0.88,
  },
  felt: {
    move: [
      1,
      [
        [171, 0.54, 78],
        [327, 0.43, 105],
        [554, 0.19, 148],
        [975, 0.08, 245],
      ],
      0.12,
    ],
    lift: [
      0.65,
      [
        [360, 0.41, 114],
        [710, 0.21, 169],
        [1110, 0.18, 218],
      ],
      0.24,
    ],
    land: [
      1,
      [
        [131, 0.58, 60],
        [273, 0.47, 81],
        [520, 0.29, 124],
        [884, 0.16, 168],
      ],
      0.17,
    ],
    accent: [
      0.43,
      [
        [541, 0.52, 66],
        [862, 0.24, 95],
      ],
      0.08,
    ],
    gap: 0.063,
    peak: 0.58,
  },
  glass: {
    move: [
      1,
      [
        [1128, 0.45, 34],
        [2259, 0.24, 63],
        [3441, 0.13, 101],
        [4760, 0.08, 144],
      ],
      0.15,
    ],
    lift: [
      0.84,
      [
        [1826, 0.43, 50],
        [2971, 0.3, 83],
        [4850, 0.12, 117],
      ],
      0.26,
    ],
    land: [
      1,
      [
        [811, 0.46, 32],
        [1514, 0.32, 48],
        [2679, 0.19, 77],
        [3916, 0.17, 108],
      ],
      0.25,
    ],
    accent: [
      0.55,
      [
        [1518, 0.46, 37],
        [2890, 0.26, 72],
      ],
      0.1,
    ],
    gap: 0.039,
    peak: 0.56,
  },
  arcade: {
    move: [
      1,
      [
        [482, 0.61, 38, 4200],
        [964, 0.14, 56, 8400],
      ],
      0.02,
    ],
    lift: [
      0.82,
      [
        [1260, 0.51, 58, -9000],
        [2520, 0.15, 89, -18000],
      ],
      0.06,
    ],
    land: [
      1,
      [
        [625, 0.59, 32, -4000],
        [1250, 0.18, 51, -8000],
      ],
      0.05,
    ],
    accent: [0.56, [[951, 0.57, 42, 3900]], 0.01],
    gap: 0.044,
    peak: 0.62,
  },
};

// Original impacts generated locally. No network, samples or audio clock needed.
export function renderBoardSound(kind, sampleRate, soundSet = 'wood') {
  const profile = profiles[soundSetFor(soundSet).value];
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
      for (const [hz, amp, decay, sweep = 0] of modes) {
        value += amp * Math.sin(t * 2 * Math.PI * (hz + 0.5 * sweep * t)) * Math.exp(-t * decay);
      }
      const ramp = Math.min(1, t * 2500, (data.length - 1 - i) / (sampleRate * 0.006));
      data[i] += level * ramp * value;
    }
  }
  // A capture has two contacts. A check adds an accent after the landing.
  const contact = capture ? profile.gap : 0;
  if (capture) strike(0, ...profile.lift);
  strike(contact, ...(capture ? profile.land : profile.move));
  if (check) strike(contact + 0.071, ...profile.accent);
  let peak = 0;
  for (const value of data) peak = Math.max(peak, Math.abs(value));
  const target = capture ? (profile.capturePeak ?? profile.peak * 1.12) : profile.peak;
  const scale = target / peak;
  for (let i = 0; i < data.length; i++) data[i] *= scale;
  return data;
}

export function soundForStep(step, prefs) {
  if (!prefs.sounds || prefs.volume <= 0 || step.back) return null;
  if (step.taken) return prefs.captureSound ? (step.check ? 'captureCheck' : 'capture') : null;
  return prefs.moveSound ? (step.check ? 'check' : 'move') : null;
}
