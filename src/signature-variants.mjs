// Each preset shares Classic's sound clock. One sample drives both the piece
// transform and the stroke drawn behind it, even on a flipped board.
export const variantDetails = {
  tempest: {
    p: 'A charged launch and a fork of lightning.',
    n: 'A sharp turn traces an electric L.',
    b: 'A diagonal bolt pierces the target.',
    r: 'A double surge ends in a wall of sparks.',
    q: 'A cyclone ends in an electric starburst.',
    k: 'A thunderous drop raises a hexagonal shield.',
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
    if (variant === 'tempest') {
      switch (type) {
        case 'p':
          u = ease(t, 0.29, 0.95) * 0.93 + 0.07 * t - (0.12 * wind) / length;
          sy += 0.25 * mid - 0.46 * wind;
          sx += 0.19 * wind - 0.12 * mid;
          angle = dir * (12 * mid - 20 * wind);
          break;
        case 'n': {
          // Race along the long leg before snapping onto the short leg.
          const long = ease(t, 0.06, 0.62),
            short = ease(t, 0.52, 1);
          const x = dx * (Math.abs(dx) > 1 ? long : short),
            y = dy * (Math.abs(dy) > 1 ? long : short);
          u = (dx * x + dy * y) / (length * length);
          bend = (dy * x - dx * y) / length;
          lift = 0.21 * mid;
          angle = dir * (long - short) * 21 * force;
          sx = sy = 1 + 0.15 * mid;
          break;
        }
        case 'b':
          u = ease(t, 0.28, 0.84) * 0.8 + 0.2 * t * t - (0.16 * wind) / length;
          angle = dir * (26 * mid - 28 * wind);
          sx -= 0.24 * mid;
          sy += 0.21 * mid;
          break;
        case 'r':
          u = 0.37 * ease(t, 0.09, 0.42) + 0.63 * ease(t, 0.52, 1);
          sx += 0.12 * mid;
          sy -= 0.15 * force * wave(2 * t) ** 2;
          break;
        case 'q':
          bend = 0.42 * mid * Math.sin(4 * Math.PI * t);
          lift = 0.32 * mid * Math.cos(4 * Math.PI * t);
          angle = 19 * mid * Math.sin(4 * Math.PI * t);
          sx = sy = 1 + 0.15 * mid;
          break;
        case 'k':
          u = ease(t, 0.2, 0.93);
          lift = 0.54 * force * wave(t * t) * (0.65 + 0.35 * t);
          sx = sy = 1 + 0.23 * mid - 0.18 * wind;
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

// Tempest fractures the original art into three strips. Ink sweeps the
// silhouette into the brush mark. Neither touches the real board image.
export function victimFrames(variant, type, dx, dy, power, strip = 0) {
  const length = Math.hypot(dx, dy);
  const move = (forward, across) =>
    'translate3d(' +
    (100 * power * (-dx * forward + dy * across)) / length +
    '%,' +
    (100 * power * (-dy * forward - dx * across)) / length +
    '%,0)';
  if (variant === 'tempest') {
    const distance = { p: 0.58, n: 0.78, b: 0.92, r: 1.12, q: 0.73, k: 0.49 }[type];
    const spin = { p: 24, n: 64, b: 18, r: 39, q: 123, k: 12 }[type];
    const side = strip * (type === 'q' ? 0.87 : 0.67);
    const end = move(distance * (1 - 0.52 * Math.abs(strip)), side);
    return [
      { opacity: 1, transform: 'none', easing: 'cubic-bezier(.16,.6,.4,1)' },
      { offset: 0.23, opacity: 0.94 },
      { opacity: 0, transform: end + ' rotate(' + (strip || 1) * spin + 'deg) scale(.48)' },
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
