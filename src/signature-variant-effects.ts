import { canvas, drawStroke, type Stage, type classicEffects } from './signature-effects';
import { signatureFrames } from './signature.mjs';
import { variantPath, victimFrames, ninjaTrail } from './signature-variants.mjs';
import './signature-variants.css';

type Effects = typeof classicEffects;
type Points = ReturnType<typeof variantPath>;

function layer(stage: Stage, square: string, role: string, type: string) {
  return stage.place(square, 'sig-' + role + ' sig-' + type + ' sig-variant-' + stage.variant);
}

// Deterministic offsets keep a diagonal, flipped replay and half-speed preview
// consistent. Adjacent bristles have slightly different pressure and curvature.
function trace(stage: Stage, to: string, type: string, path: Points, angle: number, taking: boolean) {
  const { power, hit, factor, animate } = stage;
  const weight = (0.62 + 0.38 * power) * (taking ? 1.12 : 0.87);
  const trail = layer(stage, to, 'trace', type);
  const draw = canvas(trail);
  const displaced = (offset: (t: number, i: number) => number) =>
    path.map(({ t, x, y }, i) => {
      const delta = offset(t, i) * weight * Math.sin(t * Math.PI);
      return { t, x: x - Math.sin(angle) * delta, y: y + Math.cos(angle) * delta };
    });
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
  const end = hit + 180 * factor;
  const alpha = Math.min(1, power * (taking ? 1 : 0.83));
  animate(
    trail,
    [{ opacity: 0 }, { opacity: alpha, offset: 0.28 }, { opacity: alpha, offset: hit / end }, { opacity: 0 }],
    end,
  );
}

// The forward axis is +x. The king stays upright and the queen rotates.
const brush = {
  p: 'M-57 -19Q-84 -11 -59 1Q-32 -3 -24 -18Z M-96 13Q-107 32 -78 19L-51 11Z',
  n: 'M-75 27Q-24 65 35 17Q7 63 -49 52L-36 50Z',
  b: 'M-116 9Q-27 -17 51 -4Q12 -3 -35 5L-27 0Z',
  r: 'M-75 -27L-28 -33 -9 33 -77 27 -62 21 -81 16 -64 6 -79 0 -60 -15Z',
  q: 'M-63 18C-36 -101 76 -68 53 20Q42 -64 -19 -28L-13 -33Q-45 -27 -63 18Z',
  k: 'M-52 17Q-72 -52 14 -50Q-55 -31 -52 17Z M52 -17Q72 52 -14 50Q55 31 52 -17Z',
};

// Each pair is the dark silhouette and the silver edge of one moving shape.
// Both use the direction of travel as +x, in hundredths of a square.
const wakes = {
  p: ['M-101 0L-45 -15 -16 0 -45 15Z', 'M-101 0L-45 -15 -23 -3 -47 -6Z'],
  n: ['M-106 42Q-97 -34 -15 -9L-5 6Q-74 -17 -106 42Z', 'M-106 42Q-97 -34 -15 -9Q-86 -20 -106 42Z'],
  b: [
    'M-133 0L-41 -7 -11 0 -41 7Z M-82 0L-74 -17 -71 0 -74 17Z',
    'M-133 0L-41 -7 -11 0Z M-82 0L-74 -17 -74 0Z',
  ],
  r: [
    'M-105 -17L-21 -29 -19 -13Z M-105 17L-19 13 -21 29Z',
    'M-105 -17L-21 -29 -21 -23Z M-105 17L-21 29 -21 23Z',
  ],
  q: [
    'M-117 12C-78 -50 -65 31 -16 -16L-10 4C-63 47 -74 -32 -117 12Z',
    'M-117 12C-78 -50 -65 31 -16 -16C-63 41 -77 -38 -117 12Z',
  ],
  k: [
    'M12 -51C-78 -52 -78 52 12 51C-55 37 -55 -37 12 -51Z',
    'M12 -51C-78 -52 -78 52 12 51C-66 45 -66 -45 12 -51Z',
  ],
};

// The single echo uses the active artwork and fades before contact.
function dash(
  stage: Stage,
  actor: HTMLElement,
  type: string,
  to: string,
  dx: number,
  dy: number,
  path: Points,
  taking: boolean,
) {
  const { animate, hit, power } = stage;
  const trail = ninjaTrail(path, dx, dy, power, taking);
  const at = (x: number, y: number) => 'translate3d(' + 100 * x + '%,' + 100 * y + '%,0)';
  if (stage.shadows && power >= 0.8) {
    const echo = layer(stage, to, 'shadow', type);
    echo.append(actor.querySelector('img')!.cloneNode(true));
    animate(
      echo,
      trail.map(({ t, x, y, opacity }) => ({
        offset: t,
        opacity: opacity * 0.26,
        transform: at(x, y) + ' scale(.97)',
      })),
      hit,
    );
  }
  const ribbon = layer(stage, to, 'trace', type);
  const draw = canvas(ribbon);
  const [silk, edge] = wakes[type];
  draw(silk, 'silk');
  draw(edge, 'selvedge');
  // Turn the hooked tail into the corner of each of the eight knight moves.
  const hand = type === 'n' ? Math.sign(dx * dy) * (Math.abs(dx) > 1 ? 1 : -1) : 1;
  const width = hand * (0.75 + 0.25 * power);
  const guard = type === 'k';
  const forward = Math.atan2(-dy, -dx);
  animate(
    ribbon,
    trail.map(({ t, angle, length, opacity }, i) => {
      // The guard moves with the king instead of stretching into a tail.
      const bearing = guard ? forward + (t - 0.5) * 1.2 : angle;
      const span = guard ? 1 : Math.max(0.9, length);
      return {
        offset: t,
        opacity: guard && t < 1 ? Math.min(0.92, Math.sin(t * Math.PI) * power) : opacity,
        transform: at(path[i].x, path[i].y) + ' rotate(' + bearing + 'rad) scale(' + span + ',' + width + ')',
      };
    }),
    hit,
  );
}

const flight: Effects['flight'] = (stage, actor, type, to, dx, dy, col, row, taking) => {
  const { variant, travel, hit, animate, power } = stage;
  const path = variantPath(variant, type, dx, dy, col, row, power, taking);
  if (variant === 'ninja') {
    dash(stage, actor, type, to, dx, dy, path, taking);
    // Keep only a hint of the Classic landing recoil.
    return animate(
      actor,
      signatureFrames(type, dx, dy, col, row, power * 0.14, hit / travel, taking, path),
      travel,
    );
  }
  const angle = Math.atan2(-dy, -dx);
  trace(stage, to, type, path, angle, taking);
  const wake = layer(stage, to, 'crest', type);
  canvas(wake)(brush[type], 'crest');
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

const capture: Effects['capture'] = (stage, victim, type, dx, dy, contact) => {
  const { animate, variant, power, factor } = stage;
  animate(
    victim,
    victimFrames(variant, type, dx, dy, power),
    (variant === 'ninja' ? 138 : 224) * factor,
    contact,
  );
};

// A single cut at contact echoes the motion. Keep the center of the arc
// open on wide swings so that the arriving piece remains legible.
const cuts = {
  p: {
    blade: 'M-54 0L39 -9 78 0 39 9Z',
    edge: 'M-54 0L39 -9 78 0Z',
    tilt: 0,
    sweep: 0,
    slide: 40,
  },
  n: {
    blade: 'M-56 22C-9 86 92 33 43 -54C71 20 -4 56 -56 22Z',
    edge: 'M-56 22C-9 86 92 33 43 -54C81 27 -7 71 -56 22Z',
    tilt: 0.35,
    sweep: -1.45,
    slide: 0,
  },
  b: {
    blade: 'M-110 4L22 -7 107 -4 16 5Z',
    edge: 'M-110 4L22 -7 107 -4Z',
    tilt: 0,
    sweep: 0,
    slide: 30,
  },
  r: {
    blade: 'M18 -65L54 -41 54 41 18 65 39 35 39 -35Z',
    edge: 'M18 -65L54 -41 54 41 18 65 48 38 48 -38Z',
    tilt: 0,
    sweep: 0,
    slide: 23,
  },
  q: {
    blade: 'M-81 8C-16 -70 39 32 83 -35C41 57 -19 -44 -81 8Z',
    edge: 'M-81 8C-16 -70 39 32 83 -35C37 44 -18 -58 -81 8Z',
    tilt: 0.5,
    sweep: 1.7,
    slide: 6,
  },
  k: {
    blade: 'M-34 -40C71 -103 71 103 -34 40C52 74 52 -74 -34 -40Z',
    edge: 'M-34 -40C71 -103 71 103 -34 40C62 89 62 -89 -34 -40Z',
    tilt: 0,
    sweep: 0.48,
    slide: 0,
  },
};

function cut(stage: Stage, type: string, square: string, contact: number, angle: number) {
  const { power, animate, factor } = stage;
  const seal = layer(stage, square, 'seal', type);
  const paint = canvas(seal);
  const art = cuts[type];
  paint(art.blade, 'blade');
  paint(art.edge, 'edge');
  const size = 0.78 + 0.22 * power;
  const pose = (phase: number, scale: number) => {
    const turn = angle + art.tilt + art.sweep * phase;
    // The thrusts extend along their axis. Sweeps open in both dimensions.
    const height = art.sweep ? scale : 1;
    return (
      'rotate(' +
      turn +
      'rad) translateX(' +
      art.slide * phase +
      '%) scale(' +
      scale * size +
      ',' +
      height * size +
      ')'
    );
  };
  const alpha = Math.min(0.96, power * 0.94);
  animate(
    seal,
    [
      { opacity: 0, transform: pose(-1, 0.44) },
      { offset: 0.26, opacity: alpha, transform: pose(-0.25, 0.97) },
      { offset: 0.49, opacity: alpha * 0.86, transform: pose(0.16, 1.05) },
      { opacity: 0, transform: pose(0.75, art.sweep ? 1.16 : 0.64) },
    ],
    158 * factor,
    contact,
  );
}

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
  if (variant === 'ninja') {
    if (taking) cut(stage, type, square, contact, angle);
    return;
  }
  const mark = layer(stage, square, 'seal', type);
  const draw = canvas(mark);
  if (type === 'q') {
    for (let i = 0; i < 5; i++) draw(stamp.q, 'emblem').setAttribute('transform', 'rotate(' + i * 72 + ')');
  } else draw(stamp[type], 'emblem');
  const scale = (taking ? 1.16 : 0.9) * (0.68 + power * 0.32);
  const alpha = Math.min(1, power * (taking ? 1 : 0.86));
  const bearing = 'pbr'.includes(type) ? angle : 0;
  const spin = type === 'q' ? 1.6 : 0.34;
  const pose = (s: number) => 'rotate(' + (bearing + (s - 1) * spin) + 'rad) scale(' + s * scale + ')';
  animate(
    mark,
    [
      { opacity: 0, transform: pose(0.3) },
      { opacity: alpha, offset: 0.26, transform: pose(0.95) },
      { opacity: alpha * 0.92, offset: 0.48, transform: pose(1) },
      { opacity: 0, transform: pose(1.12) },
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
