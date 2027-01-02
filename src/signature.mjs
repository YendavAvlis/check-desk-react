// All coordinates are measured in squares on the displayed board.
// Each sample starts on d4 and has one quiet move and one capture.
export const signatures = [
  { type: 'p', name: 'Pawn', move: 'd5', take: 'e5', detail: 'A spring forward and a quick stomp.' },
  {
    type: 'n',
    name: 'Knight',
    move: 'b5',
    take: 'f5',
    detail: 'A high, bending jump with a horseshoe landing.',
  },
  {
    type: 'b',
    name: 'Bishop',
    move: 'b6',
    take: 'g7',
    detail: 'An accelerating diagonal cut with a flash of light.',
  },
  {
    type: 'r',
    name: 'Rook',
    move: 'd7',
    take: 'g4',
    detail: 'A straight charge on twin rails with a heavy stop.',
  },
  { type: 'q', name: 'Queen', move: 'f6', take: 'a7', detail: 'A sweeping glide with a burst of diamonds.' },
  {
    type: 'k',
    name: 'King',
    move: 'd5',
    take: 'e5',
    detail: 'A measured step with a golden crown at landing.',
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

export const stride = (type, t) => (type === 'b' ? t * t * (1.75 - 0.75 * t) : Math.max(0, (t - 0.2) / 0.8));
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const shift = (x, y) => 'translate3d(' + x * 100 + '%,' + y * 100 + '%,0)';

// Keep the flight of both castling pieces on the same clock. Travel finishes
// precisely on the audio cue, leaving the last quarter for a short recovery.
export function signatureFrames(type, dx, dy, col, row, power, contact) {
  const frames = [];
  const length = Math.hypot(dx, dy);
  for (let i = 0; i <= 20; i++) {
    const t = i / 20,
      arc = 4 * t * (1 - t);
    let u = t,
      bend = 0,
      lift = 0,
      angle = 0,
      sx = 1,
      sy = 1;
    const swing = arc * power;
    switch (type) {
      case 'p': {
        // Squat, push off, touch down.
        const jump = Math.max(0, (t - 0.16) / 0.84);
        const spring = Math.min(1, t / 0.14, Math.max(0, (0.27 - t) / 0.13)) * power;
        u = jump;
        lift = 0.18 * power * 4 * jump * (1 - jump) - 0.055 * spring;
        sx += 0.09 * spring;
        sy += 0.06 * swing - 0.15 * spring;
        angle = -Math.sign(dx) * 9 * swing;
        break;
      }
      case 'n':
        // Favor the long leg of the L before swinging into the short leg.
        bend = (Math.abs(dx) > Math.abs(dy) ? 1 : -1) * Math.sign(dx * dy) * 0.31 * swing;
        lift = 0.69 * swing;
        sx = sy = 1 + 0.18 * swing;
        angle = -Math.sign(dx) * 13 * swing * (1 - 1.5 * t);
        break;
      case 'b':
        u = stride(type, t);
        angle = -Math.sign(dx) * 13 * swing;
        sx -= 0.13 * swing;
        sy += 0.09 * swing;
        break;
      case 'r':
        u = stride(type, t);
        sx += 0.05 * swing;
        sy -= 0.08 * swing;
        break;
      case 'q':
        u = t * t * (3 - 2 * t);
        bend = 0.19 * Math.sin(t * 2 * Math.PI) * arc * power;
        lift = 0.15 * swing;
        angle = 9 * bend;
        sx = sy = 1 + 0.12 * swing;
        break;
      case 'k':
        u = (1 - Math.cos(Math.PI * t)) / 2;
        lift = 0.22 * Math.pow(arc, 0.62) * power;
        sx = sy = 1 + 0.055 * swing;
        break;
    }
    const x = dx * (1 - u) - (dy / length) * bend;
    const y = dy * (1 - u) + (dx / length) * bend - lift;
    const tx = clamp(x, -col - 0.035, 7 - col + 0.035);
    const ty = clamp(y, -row - 0.035, 7 - row + 0.035);
    const scaleLimit = 1.08 + Math.max(0, Math.min(col + tx, 7 - col - tx, row + ty, 7 - row - ty));
    frames.push({
      offset: t * contact,
      transform:
        shift(tx, ty) +
        ' rotate(' +
        angle +
        'deg) scale(' +
        Math.min(sx, scaleLimit) +
        ',' +
        Math.min(sy, scaleLimit) +
        ')',
    });
  }
  const squash = { p: 0.13, n: 0.105, b: 0.04, r: 0.09, q: 0.035, k: 0.065 }[type] * power;
  frames.push(
    {
      offset: contact + (1 - contact) * 0.29,
      transform: shift(0, squash * 0.36) + ' scale(' + (1 + squash * 0.5) + ',' + (1 - squash) + ')',
    },
    { offset: 1, transform: shift(0, 0) },
  );
  return frames;
}

export function captureFrames(type, dx, dy, power) {
  const length = Math.hypot(dx, dy);
  const forward = (amount) => shift((-dx / length) * amount * power, (-dy / length) * amount * power);
  const end = {
    p: 'translateY(21%) scale(.65,.12)',
    n: forward(0.52) + ' rotate(42deg) scale(.32)',
    b: 'rotate(' + (dx * dy > 0 ? 45 : -45) + 'deg) scale(.06,1.3)',
    r: forward(0.68) + ' scale(.68)',
    q: 'rotate(-110deg) scale(.1)',
    k: 'translateY(12%) scale(.16)',
  }[type];
  return [
    { opacity: 1, transform: 'none' },
    { opacity: 0, transform: end },
  ];
}
