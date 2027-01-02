// All coordinates are measured in squares on the displayed board.
// Each sample starts on d4 and has one quiet move and one capture.
export const signatures = [
  {
    type: 'p',
    name: 'Pawn',
    move: 'd5',
    take: 'e5',
    detail: 'A spring-loaded dash with a double chevron strike.',
  },
  {
    type: 'n',
    name: 'Knight',
    move: 'b5',
    take: 'f5',
    detail: 'A soaring arc with a lightning strike on landing.',
  },
  {
    type: 'b',
    name: 'Bishop',
    move: 'b6',
    take: 'g7',
    detail: 'A diagonal blade that splits the captured piece.',
  },
  {
    type: 'r',
    name: 'Rook',
    move: 'd7',
    take: 'g4',
    detail: 'A battering ram with twin rails and a shock front.',
  },
  {
    type: 'q',
    name: 'Queen',
    move: 'f6',
    take: 'd7',
    detail: 'Braided ribbons spiral into a burst of diamonds.',
  },
  {
    type: 'k',
    name: 'King',
    move: 'd5',
    take: 'e5',
    detail: 'A shielded step with a rising golden crown.',
  },
];

export function samplePosition(Chess, { type, take }) {
  const game = new Chess();
  game.clear();
  game.put({ color: 'b', type: 'k' }, 'h7');
  if (type !== 'k') game.put({ color: 'w', type: 'k' }, 'a1');
  game.put({ color: 'b', type: 'n' }, take);
  game.put({ color: 'w', type }, 'd4');
  return game;
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const shift = (x, y) => 'translate3d(' + x * 100 + '%,' + y * 100 + '%,0)';
const phase = (t, start, end = 1) => clamp((t - start) / (end - start), 0, 1);
const arch = (t) => 4 * t * (1 - t);
const smooth = (t) => t * t * (3 - 2 * t);

// One sampled path drives the silhouette, its ground shadow and the ink trail.
// dx and dy point back from the destination to the origin in screen coordinates.
export function signaturePath(type, dx, dy, col, row, power, capture = false) {
  const length = Math.hypot(dx, dy);
  const force = power * (capture ? 1.17 : 0.88);
  const points = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    let u = t,
      bend = 0,
      lift = 0,
      angle = 0,
      sx = 1,
      sy = 1;
    const wind = Math.sin(Math.PI * phase(t, 0, 0.27)) * force;
    const swing = arch(t) * force;
    const dir = Math.sign(-dx);
    switch (type) {
      case 'p': {
        const jump = phase(t, 0.19);
        u = 1 - (1 - jump) ** 1.45 - (0.095 * wind) / length;
        lift = 0.26 * arch(jump) * force - 0.07 * wind;
        sx += 0.17 * wind - 0.085 * swing;
        sy += 0.12 * swing - 0.28 * wind;
        angle = dir * (14 * swing - 18 * wind);
        break;
      }
      case 'n': {
        const jump = phase(t, 0.09);
        u = smooth(jump);
        // Bank through the long leg of the L and pitch forward into the strike.
        bend = (Math.abs(dx) > Math.abs(dy) ? 1 : -1) * Math.sign(dx * dy) * 0.48 * arch(u) * force;
        // A horizontal jump must clear the board even when the bend points down.
        lift = 0.96 * arch(jump) * force - 0.045 * wind;
        if (Math.abs(dx) > Math.abs(dy)) lift += (dx / length) * bend;
        angle = dir * (22 * Math.sin(2 * Math.PI * jump) * force - 12 * wind);
        sx += 0.24 * swing;
        sy += 0.26 * swing - 0.23 * wind;
        break;
      }
      case 'b': {
        // Draw back, release in a narrow window, follow the blade to its tip.
        u = 0.87 * smooth(phase(t, 0.22, 0.89)) + 0.13 * t * t - (0.13 * wind) / length;
        angle = dir * (21 * swing - 23 * wind);
        sx -= 0.19 * swing;
        sy += 0.13 * swing;
        break;
      }
      case 'r': {
        u = phase(t, 0.22) ** 1.52 - (0.15 * wind) / length;
        sx += 0.14 * (dx ? swing : wind);
        sy += 0.13 * (dy ? swing : 0) - 0.17 * wind;
        break;
      }
      case 'q':
        u = smooth(t);
        bend = 0.34 * Math.sin(2 * Math.PI * t) * swing;
        lift = 0.25 * swing;
        angle = 12 * Math.sin(2 * Math.PI * t) * force;
        sx = sy = 1 + 0.18 * swing;
        break;
      case 'k':
        u = smooth(phase(t, 0.16));
        lift = 0.34 * Math.pow(arch(t), 0.74) * force;
        sx = sy = 1 + 0.115 * swing;
        break;
    }
    // Exact endpoints avoid floating point drift in long diagonal moves.
    if (i === 0 || i === 24) {
      points.push({ t, x: i ? 0 : dx, y: i ? 0 : dy, ground: i ? 0 : dy, angle: 0, sx: 1, sy: 1 });
      continue;
    }
    const x = clamp(dx * (1 - u) - (dy / length) * bend, -col - 0.025, 7 - col + 0.025);
    const ground = clamp(dy * (1 - u) + (dx / length) * bend, -row, 7 - row);
    const y = clamp(ground - lift, -row - 0.025, 7 - row + 0.025);
    const limit = 1.06 + Math.max(0, Math.min(col + x, 7 - col - x, row + y, 7 - row - y));
    points.push({ t, x, y, ground, angle, sx: Math.min(sx, limit), sy: Math.min(sy, limit) });
  }
  return points;
}

// Contact stays locked to the sound, including both actors during castling.
/** @param {{t:number, x:number, y:number, angle:number, sx:number, sy:number}[]} [points] */
export function signatureFrames(
  type,
  dx,
  dy,
  col,
  row,
  power,
  contact,
  capture = false,
  points = signaturePath(type, dx, dy, col, row, power, capture),
) {
  const frames = points.map(({ t, x, y, angle, sx, sy }) => ({
    offset: t * contact,
    transform: shift(x, y) + ' rotate(' + angle + 'deg) scale(' + sx + ',' + sy + ')',
  }));
  const weight = power * (capture ? 1 : 0.68);
  const squash = { p: 0.2, n: 0.18, b: 0.05, r: 0.15, q: 0.045, k: 0.095 }[type] * weight;
  const follow =
    ({ p: 0.06, n: 0.075, b: 0.15, r: -0.14, q: 0.05, k: 0 }[type] * weight) / Math.hypot(dx, dy);
  const x = clamp(-dx * follow, -col, 7 - col);
  const y = clamp(-dy * follow + squash * 0.34, -row, 7 - row);
  frames.push(
    {
      offset: contact + (1 - contact) * 0.32,
      transform: shift(x, y) + ' scale(' + (1 + squash * 0.6) + ',' + (1 - squash) + ')',
    },
    {
      offset: contact + (1 - contact) * 0.72,
      transform:
        shift(-x * 0.19, -y * 0.19) + ' scale(' + (1 - squash * 0.12) + ',' + (1 + squash * 0.17) + ')',
    },
    { offset: 1, transform: shift(0, 0) },
  );
  return frames;
}

// The bishop's two triangular fragments part along the normal of the cut.
export function captureFrames(type, dx, dy, power, half = 1) {
  const length = Math.hypot(dx, dy);
  const kick = (along, across = 0) =>
    shift(((-dx * along + dy * across) / length) * power, ((-dy * along - dx * across) / length) * power);
  const split = half * Math.sign(dy);
  const end = {
    p: kick(0.64) + ' translateY(20%) rotate(-18deg) scale(.85,.08)',
    n: kick(0.63, 0.37) + ' rotate(78deg) scale(.25)',
    b: kick(0.1, 0.74 * split) + ' rotate(' + half * 23 + 'deg) scale(.6)',
    r: kick(1.02) + ' rotate(' + Math.sign(dx || dy) * 34 + 'deg) scale(.78)',
    q: kick(0.24, -0.73) + ' rotate(-205deg) scale(.06)',
    k: kick(0.64) + ' translateY(-26%) scale(.22)',
  }[type];
  return [
    { opacity: 1, transform: 'none', easing: 'cubic-bezier(.16,.68,.35,1)' },
    { opacity: 0.85, offset: 0.27 },
    { opacity: 0, transform: end },
  ];
}
