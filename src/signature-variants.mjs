// A single path drives the piece and its trail in displayed board coordinates.
export const variantDetails = {
  ninja: {
    p: 'A low, quick step with a soft stop.',
    n: 'A curved dash that hooks into the landing.',
    b: 'A single, precise diagonal draw cut.',
    r: 'A straight dash with a clean stop.',
    q: 'A flowing sidestep into a sweeping cut.',
    k: 'A short, poised step with a subtle lift.',
  },
  ink: {
    p: 'Two quick hops leave a trail of ink drops.',
    n: 'A long crescent leap ends in a brushstroke.',
    b: 'A sweeping cut with two crossing slashes.',
    r: 'A broad brush pushes forward and stamps the square.',
    q: 'A curling flourish blooms into five petals.',
    k: 'A measured step closes a circle of ink.',
  },
};

const bound = (x, min, max) => Math.min(max, Math.max(min, x));
const ease = (t, start = 0, end = 1) => {
  const u = bound((t - start) / (end - start), 0, 1);
  return u * u * (3 - 2 * u);
};
const wave = (t) => Math.sin(Math.PI * t);

export function variantPath(variant, type, dx, dy, col, row, power, capture = false) {
  const length = Math.hypot(dx, dy);
  const force = power * (capture ? 1.15 : 0.85);
  const dir = Math.sign(-dx || dy);
  const points = [];
  for (let i = 0; i <= 32; i++) {
    const t = i / 32,
      mid = wave(t) * force;
    const wind = wave(ease(t, 0, 0.32)) * force;
    let u = ease(t),
      bend = 0,
      lift = 0,
      angle = 0,
      sx = 1,
      sy = 1;
    if (variant === 'ninja') {
      // Transfer weight first, then cover most of the distance in the middle
      // of the move. Ease the last few pixels into the contact cue.
      const dash = ease(t, 0.14, 0.94);
      u = 0.92 * dash + 0.08 * ease(t);
      const sweep = wave(u) * force;
      switch (type) {
        case 'p':
          u = 0.88 * ease(t, 0.1, 0.86) + 0.12 * t;
          lift = 0.055 * sweep;
          sy -= 0.055 * wind;
          angle = dir * 5 * sweep;
          break;
        case 'n':
          bend = Math.sign(dx * dy) * (Math.abs(dx) > 1 ? 1 : -1) * 0.45 * sweep;
          lift = 0.17 * sweep;
          angle = dir * 11 * wave(2 * u) * force;
          sx = sy = 1 + 0.055 * sweep;
          break;
        case 'b':
          u = 0.9 * ease(t, 0.21, 0.9) + 0.1 * t - (0.045 * wind) / length;
          angle = dir * (10 * sweep - 3 * wind);
          sx -= 0.06 * sweep;
          break;
        case 'r':
          u = 0.8 * ease(t, 0.11, 0.96) + 0.2 * t;
          sx += 0.045 * sweep;
          sy -= 0.04 * sweep;
          break;
        case 'q':
          bend = 0.18 * wave(2 * u) * sweep;
          angle = -dir * 7 * wave(2 * u) * force;
          lift = 0.07 * sweep;
          break;
        case 'k':
          u = ease(t, 0.04, 1);
          lift = 0.11 * mid;
          sx = sy = 1 + 0.035 * mid;
          break;
      }
    } else {
      switch (type) {
        case 'p':
          u = 0.35 * ease(t, 0, 0.42) + 0.65 * ease(t, 0.42, 1);
          lift = force * (0.14 * wave(ease(t, 0, 0.42)) + 0.29 * wave(ease(t, 0.42, 1)));
          angle = dir * 12 * wave(2 * t) * force;
          sy += lift * 0.35;
          break;
        case 'n':
          // Sweep around the chord rather than cutting the corner.
          bend = Math.sign(dx) * 0.78 * mid;
          lift = 0.32 * mid;
          angle = -dir * 24 * wave(2 * t) * force;
          sx = sy = 1 + 0.21 * mid;
          break;
        case 'b':
          u = 1 - (1 - t) ** 1.65;
          bend = dir * 0.37 * mid;
          angle = dir * 18 * wave(2 * t) * force;
          sy += 0.1 * mid;
          break;
        case 'r':
          u = 0.2 * t + 0.8 * ease(t, 0.04, 0.92);
          angle = -dir * 7 * wave(2 * t) * force;
          sx += 0.14 * mid;
          sy -= 0.09 * mid;
          break;
        case 'q':
          u += (0.38 * mid * Math.sin(2 * Math.PI * t)) / length;
          bend = 0.48 * mid * Math.cos(2 * Math.PI * t);
          angle = dir * 17 * wave(2 * t) * force;
          sx = sy = 1 + 0.19 * mid;
          break;
        case 'k':
          u = 0.5 * ease(t, 0, 0.47) + 0.5 * ease(t, 0.47, 1);
          bend = -0.24 * mid;
          lift = 0.12 * mid;
          angle = -dir * 7 * mid;
          sx = sy = 1 + 0.09 * mid;
          break;
      }
    }
    if (i === 0 || i === 32) {
      points.push({ t, x: i ? 0 : dx, y: i ? 0 : dy, sx: 1, sy: 1, angle: 0 });
      continue;
    }
    const x = bound(dx * (1 - u) - (dy / length) * bend, -col, 7 - col);
    const y = bound(dy * (1 - u) + (dx / length) * bend - lift, -row, 7 - row);
    const limit = 1.06 + Math.min(col + x, 7 - col - x, row + y, 7 - row - y);
    points.push({ t, x, y, angle, sx: Math.min(sx, limit), sy: Math.min(sy, limit) });
  }
  return points;
}

// Captures act only on the temporary copy of the opponent's piece.
export function victimFrames(variant, type, dx, dy, power) {
  const length = Math.hypot(dx, dy);
  const move = (forward, across) =>
    'translate3d(' +
    (100 * power * (-dx * forward + dy * across)) / length +
    '%,' +
    (100 * power * (-dy * forward - dx * across)) / length +
    '%,0)';
  if (variant === 'ninja') {
    const slip = { p: 0.16, n: 0.26, b: 0.22, r: 0.32, q: 0.24, k: 0.12 }[type];
    const side = { p: 0.05, n: -0.17, b: 0.15, r: 0, q: -0.12, k: 0.09 }[type];
    return [
      { opacity: 1, transform: 'none', easing: 'ease-out' },
      { opacity: 0.55, offset: 0.36, transform: move(slip, side) + ' scale(.91)' },
      { opacity: 0, transform: move(slip * 1.35, side * 1.32) + ' scale(.72)' },
    ];
  }
  const turn = { p: 18, n: -70, b: 33, r: 0, q: 140, k: -18 }[type];
  const side = { p: 0.29, n: -0.62, b: 0.41, r: 0, q: 0.65, k: -0.28 }[type];
  return [
    { opacity: 1, transform: 'none', filter: 'brightness(1)' },
    {
      opacity: 0.86,
      offset: 0.32,
      transform:
        move(type === 'r' ? 0.6 : 0.38, side * 0.64) + ' rotate(' + turn * 0.45 + 'deg) scale(.86,.76)',
      filter: 'brightness(.18)',
    },
    {
      opacity: 0,
      transform: move(type === 'r' ? 1 : 0.61, side) + ' rotate(' + turn + 'deg) scale(1.18,.05)',
      filter: 'brightness(.18)',
    },
  ];
}

// Follow the most recent segment of the dash. Keep the shadow close on long
// slides and unwrap the angle to avoid a full spin when crossing ±π.
export function ninjaTrail(path, dx, dy, power, taking) {
  let angle = Math.atan2(-dy, -dx);
  return path.map(({ x, y, t }, i) => {
    const past = path[Math.max(0, i - 7)];
    const vx = x - past.x,
      vy = y - past.y;
    const span = Math.hypot(vx, vy);
    if (span > 0.04 && vx * dx + vy * dy < 0) {
      const delta = Math.atan2(vy, vx) - angle;
      angle += Math.atan2(Math.sin(delta), Math.cos(delta));
    }
    const lag = span ? Math.min(0.86, 0.62 / span) : 0;
    const length = Math.min(1.4, 0.23 + span * 1.45);
    const opacity = Math.min(0.92, (taking ? 0.88 : 0.72) * power) * Math.min(1, span * 3.6) * wave(t);
    return { t, x: x - vx * lag, y: y - vy * lag, angle, length, opacity: t === 1 ? 0 : opacity };
  });
}
