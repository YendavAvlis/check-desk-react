import { canvas, drawStroke, type Stage, type classicEffects } from './signature-effects';
import { signatureFrames } from './signature.mjs';
import { variantPath, victimFrames } from './signature-variants.mjs';
import './signature-variants.css';

type Effects = typeof classicEffects;
type Points = ReturnType<typeof variantPath>;

function layer(stage: Stage, square: string, role: string, type: string) {
  return stage.place(square, 'sig-' + role + ' sig-' + type + ' sig-variant-' + stage.variant);
}

// Deterministic offsets keep a diagonal, flipped replay and half-speed preview
// consistent. Adjacent bristles have slightly different pressure and curvature.
function trace(stage: Stage, to: string, type: string, path: Points, angle: number, taking: boolean) {
  const { power, hit, factor, animate, variant } = stage;
  const storm = variant === 'tempest';
  const weight = (0.62 + 0.38 * power) * (taking ? 1.12 : 0.87);
  const trail = layer(stage, to, 'trace', type);
  const draw = canvas(trail);
  const displaced = (offset: (t: number, i: number) => number) =>
    path.map(({ t, x, y }, i) => {
      const delta = offset(t, i) * weight * Math.sin(t * Math.PI);
      return { t, x: x - Math.sin(angle) * delta, y: y + Math.cos(angle) * delta };
    });
  if (storm) {
    const forks = [0, 0.015, -0.15, 0.07, 0.23, -0.09, -0.045, 0.046];
    const bolt = displaced((_, i) => forks[i % 8]);
    drawStroke(stage, draw, bolt, [
      ['charge', 24 * weight],
      ['electric', 10 * weight],
      ['core', 4 * weight],
    ]);
    drawStroke(
      stage,
      draw,
      displaced((t, i) => 0.24 * Math.sin(3 * t * Math.PI) - forks[i % 8] * 0.6),
      [['branch', 4 * weight]],
    );
  } else {
    const width = ({ p: 14, n: 20, b: 11, r: 33, q: 17, k: 24 }[type] ?? 18) * weight;
    drawStroke(stage, draw, path, [
      ['paper', width + 3],
      ['carbon', width],
    ]);
    drawStroke(
      stage,
      draw,
      displaced((t) => -0.01 * width + 0.038 * Math.cos(t * 18)),
      [['bristle', 3 * weight]],
    );
    drawStroke(
      stage,
      draw,
      displaced((t) => 0.15 + 0.04 * Math.sin(t * 12)),
      [['vermilion', 5 * weight]],
    );
  }
  const end = hit + (storm ? 116 : 180) * factor;
  const alpha = Math.min(1, power * (taking ? 1 : 0.83));
  animate(
    trail,
    [{ opacity: 0 }, { opacity: alpha, offset: 0.28 }, { opacity: alpha, offset: hit / end }, { opacity: 0 }],
    end,
  );
}

// The forward axis is +x. The king stays upright and the queen rotates.
const charge = {
  p: 'M-71 -31L-37 -14 -48 -8 -17 0 -59 3 -51 -7Z M-71 31L-37 14 -48 8 -17 0 -59 -3 -51 7Z',
  n: 'M-78 -36L-38 -13 -58 -10 -22 1 -69 1 -52 -8Z M-68 35L-38 12 -57 9 -16 1 -52 21 -46 21Z',
  b: 'M-44 0L22 -10 47 -4 38 -17 88 0 38 17 47 4 22 10Z',
  r: 'M-66 -42H36L61 -24 23 -31H-48Z M-66 42H36L61 24 23 31H-48Z',
  q: 'M-60 3Q-49 -66 10 -53L-14 -40 6 -38Q-42 -37 -60 3Z M60 -3Q49 66 -10 53L14 40 -6 38Q42 37 60 -3Z',
  k: 'M-40 -26L-39 -65 -13 -44 0 -76 13 -44 39 -65 40 -26Z',
};
const brush = {
  p: 'M-57 -19Q-84 -11 -59 1Q-32 -3 -24 -18Z M-96 13Q-107 32 -78 19L-51 11Z',
  n: 'M-75 27Q-24 65 35 17Q7 63 -49 52L-36 50Z',
  b: 'M-116 9Q-27 -17 51 -4Q12 -3 -35 5L-27 0Z',
  r: 'M-75 -27L-28 -33 -9 33 -77 27 -62 21 -81 16 -64 6 -79 0 -60 -15Z',
  q: 'M-63 18C-36 -101 76 -68 53 20Q42 -64 -19 -28L-13 -33Q-45 -27 -63 18Z',
  k: 'M-52 17Q-72 -52 14 -50Q-55 -31 -52 17Z M52 -17Q72 52 -14 50Q55 31 52 -17Z',
};

const flight: Effects['flight'] = (stage, actor, type, to, dx, dy, col, row, taking) => {
  const { variant, travel, hit, animate, power } = stage;
  const path = variantPath(variant, type, dx, dy, col, row, power, taking);
  const angle = Math.atan2(-dy, -dx);
  trace(stage, to, type, path, angle, taking);
  const wake = layer(stage, to, 'crest', type);
  canvas(wake)((variant === 'tempest' ? charge : brush)[type], 'crest');
  animate(
    wake,
    path.map(({ t, x, y }) => {
      const spin = type === 'q' ? t * Math.PI * 1.7 : type === 'k' ? 0 : angle;
      return {
        offset: t,
        opacity: Math.min(1, Math.sin(Math.PI * t) * 2 * power),
        transform:
          'translate3d(' +
          x * 100 +
          '%,' +
          y * 100 +
          '%,0) rotate(' +
          spin +
          'rad) scale(' +
          (0.7 + power * 0.3) +
          ')',
      };
    }),
    hit,
  );
  return animate(actor, signatureFrames(type, dx, dy, col, row, power, hit / travel, taking, path), travel);
};

const fracture = [
  'polygon(0 0,37% 0,24% 52%,41% 43%,28% 100%,0 100%)',
  'polygon(37% 0,75% 0,60% 55%,79% 43%,64% 100%,28% 100%,41% 43%,24% 52%)',
  'polygon(75% 0,100% 0,100% 100%,64% 100%,79% 43%,60% 55%)',
];
const capture: Effects['capture'] = (stage, victim, type, dx, dy, contact) => {
  const { animate, variant, power, factor } = stage;
  if (variant === 'ink') {
    animate(victim, victimFrames(variant, type, dx, dy, power), 224 * factor, contact);
    return;
  }
  // Split the selected artwork only at contact so no seams appear during travel.
  const pieces = [victim.cloneNode(true), victim, victim.cloneNode(true)] as HTMLElement[];
  pieces.forEach((piece, i) => {
    if (piece !== victim) {
      piece.className = 'motion-actor sig-fragment';
      victim.after(piece);
    }
    if (contact) {
      // A zero-length step at the sound cue keeps the original visible until impact.
      const before = piece === victim ? 'inset(0)' : 'inset(50%)';
      animate(piece, [{ clipPath: before }, { clipPath: fracture[i] }], contact, 0, 'steps(1, end)');
    } else piece.style.clipPath = fracture[i];
    animate(piece, victimFrames(variant, type, dx, dy, power, i - 1), 202 * factor, contact);
  });
};

// Shapes are in hundredths of a square and always sit behind the final piece.
const lightning = {
  p: 'M13 -36L52 -27 36 -15 92 0 36 15 52 27 13 36 34 22 20 13 59 0 20 -13 34 -22Z',
  n: 'M-73 -55H-25L-39 -29 -1 -19 -60 -20 -47 -44H-83Z M30 -23L69 -54 59 -17 95 -36 36 26 52 -10 28 4Z M-58 17L-22 46 -10 35 23 51 -13 47 -23 59Z',
  b: 'M-112 0L-15 -9 -26 -17 69 -5 49 -18 124 0 49 18 69 5 -26 17 -15 9Z',
  r: 'M30 -74L58 -49 48 -34 76 -11 56 8 68 31 49 43 57 59 27 76 40 51 29 39 49 27 37 3 56 -10 30 -32 43 -47Z',
  q: 'M0 -82L12 -44 58 -59 41 -23 84 -6 43 12 60 60 20 41 0 84 -14 45 -60 60 -42 19 -84 0 -45 -13 -60 -60 -20 -41Z',
  k: 'M0 -66L54 -34 54 34 0 66 -54 34 -54 -34Z M0 -50L-40 -24 -40 24 0 50 40 24 40 -24Z',
};
const stamp = {
  p: 'M-19 -46Q32 -57 55 -7Q37 -26 -19 -46Z M20 34Q73 11 41 -37Q92 19 20 34Z',
  n: 'M-62 -39C-99 64 52 103 62 -32Q21 71 -62 -39Z',
  b: 'M-116 -5Q13 15 113 -17L65 0 92 -4Q-27 25 -116 -5Z M-26 -49Q4 -18 34 73L0 18 9 23Z',
  r: 'M-50 -52L52 -48 48 54 -53 47Z M-37 -36L-39 39 34 37 39 -36Z',
  q: 'M0 -31Q-34 -61 0 -80Q34 -61 0 -31Z',
  k: 'M22 -55C-73 -94 -94 51 -6 59C78 68 75 -52 14 -52C49 -30 53 40 0 42C-60 42 -55 -55 22 -55Z',
};
const landing: Effects['landing'] = (stage, type, square, contact, taking, angle) => {
  const { variant, power, animate, factor } = stage;
  const storm = variant === 'tempest';
  const mark = layer(stage, square, 'seal', type);
  const draw = canvas(mark);
  if (type === 'q' && !storm) {
    for (let i = 0; i < 5; i++) draw(stamp.q, 'emblem').setAttribute('transform', 'rotate(' + i * 72 + ')');
  } else draw((storm ? lightning : stamp)[type], 'emblem');
  const scale = (taking ? 1.16 : 0.9) * (0.68 + power * 0.32);
  const alpha = Math.min(1, power * (taking ? 1 : 0.86));
  const bearing = 'pbr'.includes(type) ? angle : 0;
  const spin = type === 'q' ? 1.6 : storm ? 0 : 0.34;
  const pose = (s: number) => 'rotate(' + (bearing + (s - 1) * spin) + 'rad) scale(' + s * scale + ')';
  animate(
    mark,
    [
      { opacity: 0, transform: pose(0.3) },
      { opacity: alpha, offset: storm ? 0.14 : 0.26, transform: pose(storm ? 1.1 : 0.95) },
      { opacity: alpha * 0.92, offset: 0.48, transform: pose(1) },
      { opacity: 0, transform: pose(storm ? 1.3 : 1.12) },
    ],
    (taking ? 288 : 206) * factor,
    contact,
  );
  if (!taking) return;
  const count = power < 0.8 ? 5 : type === 'q' ? 12 : 9;
  for (let i = 0; i < count; i++) {
    const drop = layer(stage, square, 'spray', type);
    const ray = angle + i * ((2 * Math.PI) / count);
    const reach = (0.8 + ((i * 7) % 5) * 0.13) * (0.65 + 0.35 * power);
    const size = 0.62 + ((i * 3) % 4) * 0.19;
    const scatter = (t: number) =>
      'rotate(' + ray + 'rad) translateX(' + reach * t * 100 + '%) scale(' + size * (1.45 - t) + ')';
    animate(
      drop,
      [
        { opacity: 0, transform: scatter(0.28) },
        { opacity: alpha, offset: 0.23, transform: scatter(0.68) },
        { opacity: 0, transform: scatter(1.06) },
      ],
      (234 + (i % 3) * 14) * factor,
      contact + 10 * (i % 3) * factor,
    );
  }
};
export const variantEffects: Effects = { flight, landing, capture };
