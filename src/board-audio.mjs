export const soundSets = [
  { value: 'wood', label: 'Wood', move: 'A short wooden tap', capture: 'A heavier double clack' },
  { value: 'felt', label: 'Felt', move: 'A soft, padded tap', capture: 'A muted bump and thud' },
  { value: 'glass', label: 'Glass', move: 'A bright, ringing click', capture: 'Two crisp glass clinks' },
  { value: 'arcade', label: 'Arcade', move: 'A rising digital blip', capture: 'A quick downward zap' },
  { value: 'blitz', label: 'Blitz', move: 'A quick swish and snap', capture: 'A whip crack and a hard slam' },
  {
    value: 'forge',
    label: 'Forge',
    move: 'A steel bolt clicking shut',
    capture: 'A hammer strike with a metallic ring',
  },
  { value: 'thunder', label: 'Thunder', move: 'A punchy bass hit', capture: 'A sharp crack and a deep boom' },
];

export function soundSetFor(value) {
  return soundSets.find((set) => set.value === value) ?? soundSets[0];
}

// Each strike has an attack level, modes [Hz, amplitude, decay, optional Hz/s sweep,
// optional initial pitch drop in Hz], noise level and optional noise decay.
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
  blitz: {
    move: [
      1,
      [
        [535, 0.31, 63, -3200],
        [1040, 0.26, 83, -7100],
        [2240, 0.19, 135, -13200],
      ],
      0.72,
      105,
    ],
    lift: [
      0.89,
      [
        [1210, 0.4, 110, -9200],
        [2670, 0.25, 154, -18500],
      ],
      0.96,
      90,
    ],
    land: [
      1,
      [
        [213, 0.69, 52],
        [453, 0.53, 78],
        [1082, 0.4, 137],
        [2940, 0.31, 189],
      ],
      0.85,
      225,
    ],
    // A second, tightly timed transient closes the swish.
    snap: [
      0.015,
      0.78,
      [
        [284, 0.56, 69],
        [705, 0.32, 97],
        [1890, 0.26, 166],
      ],
      0.68,
    ],
    accent: [
      0.6,
      [
        [1430, 0.6, 59, 5700],
        [2570, 0.23, 85],
      ],
      0.36,
    ],
    gap: 0.034,
    peak: 0.81,
    capturePeak: 0.9,
    captureDrive: 1.6,
  },
  forge: {
    move: [
      1,
      [
        [422, 0.34, 66],
        [899, 0.37, 44],
        [2053, 0.25, 49],
        [3210, 0.18, 85],
      ],
      0.47,
    ],
    snap: [
      0.024,
      0.61,
      [
        [590, 0.34, 69],
        [1617, 0.26, 55],
        [3620, 0.21, 92],
      ],
      0.62,
    ],
    lift: [
      0.78,
      [
        [654, 0.41, 76],
        [1409, 0.34, 58],
        [3284, 0.35, 82],
      ],
      0.64,
    ],
    land: [
      1,
      [
        [230, 0.54, 48],
        [582, 0.37, 39],
        [1141, 0.36, 26],
        [2463, 0.23, 38],
        [3780, 0.16, 70],
      ],
      0.78,
    ],
    rebound: [
      0.031,
      0.4,
      [
        [761, 0.37, 59],
        [2065, 0.33, 48],
        [4045, 0.21, 69],
      ],
      0.5,
    ],
    accent: [
      0.55,
      [
        [1645, 0.52, 48],
        [2731, 0.23, 52],
      ],
      0.26,
    ],
    gap: 0.051,
    peak: 0.77,
    capturePeak: 0.87,
    captureDrive: 0.85,
  },
  thunder: {
    // The upper partials carry the downward pitch sweep on small speakers.
    move: [
      1,
      [
        [141, 0.66, 39, 0, 208],
        [282, 0.44, 58, 0, 416],
        [564, 0.28, 71, 0, 832],
        [1891, 0.19, 184],
      ],
      0.43,
    ],
    lift: [
      0.82,
      [
        [319, 0.45, 71],
        [694, 0.39, 102],
        [1824, 0.29, 136],
      ],
      0.89,
      155,
    ],
    land: [
      1,
      [
        [88, 0.72, 29, 0, 196],
        [176, 0.46, 35, 0, 392],
        [352, 0.33, 43, 0, 784],
        [704, 0.2, 69, 0, 1568],
      ],
      0.67,
      178,
    ],
    accent: [
      0.58,
      [
        [768, 0.6, 54, 0, 440],
        [1536, 0.28, 76, 0, 880],
      ],
      0.21,
    ],
    gap: 0.045,
    peak: 0.8,
    capturePeak: 0.89,
    captureDrive: 1.1,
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
  function strike(at, level, modes, edge, noiseDecay = 380) {
    const start = Math.round(at * sampleRate);
    let prior = 0;
    for (let i = start; i < data.length; i++) {
      const t = (i - start) / sampleRate;
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      const noise = seed / 2147483648 - 1;
      const grain = (noise + prior) * 0.5;
      prior = noise;
      let value = edge * grain * Math.exp(-t * noiseDecay);
      for (const [hz, amp, decay, sweep = 0, drop = 0] of modes) {
        // Integrate the pitch envelope for a continuous phase through the hit.
        const bend = drop ? (drop * (1 - Math.exp(-100 * t))) / 100 : 0;
        const phase = t * 2 * Math.PI * (hz + 0.5 * sweep * t) + 2 * Math.PI * bend;
        value += amp * Math.sin(phase) * Math.exp(-t * decay);
      }
      const ramp = Math.min(1, t * 2500, (data.length - 1 - i) / (sampleRate * 0.006));
      data[i] += level * ramp * value;
    }
  }
  // A capture has two contacts. A check adds an accent after the landing.
  const contact = capture ? profile.gap : 0;
  if (capture) strike(0, ...profile.lift);
  strike(contact, ...(capture ? profile.land : profile.move));
  const detail = capture ? profile.rebound : profile.snap;
  if (detail) {
    const [offset, ...hit] = detail;
    strike(contact + offset, ...hit);
  }
  if (check) strike(contact + 0.071, ...profile.accent);
  let peak = 0;
  for (const value of data) peak = Math.max(peak, Math.abs(value));
  const target = capture ? (profile.capturePeak ?? profile.peak * 1.12) : profile.peak;
  // Round off the loudest transients so the body of the impact comes through
  // without increasing its peak. Preserve the original four sets exactly.
  const drive = capture && profile.captureDrive;
  if (drive) {
    const scale = target / Math.tanh(drive);
    for (let i = 0; i < data.length; i++) data[i] = scale * Math.tanh((drive * data[i]) / peak);
  } else {
    const scale = target / peak;
    for (let i = 0; i < data.length; i++) data[i] *= scale;
  }
  return data;
}

export function soundForStep(step, prefs) {
  if (!prefs.sounds || prefs.volume <= 0 || step.back) return null;
  if (step.taken) return prefs.captureSound ? (step.check ? 'captureCheck' : 'capture') : null;
  return prefs.moveSound ? (step.check ? 'check' : 'move') : null;
}
