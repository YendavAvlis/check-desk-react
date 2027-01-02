import { signaturePath, signatureFrames, captureFrames } from './signature.mjs';

export type Stage = {
  variant: string;
  shadows: boolean;
  place: (square: string, cls: string) => HTMLElement;
  animate: (el: Element, frames: Keyframe[], duration: number, delay?: number, easing?: string) => Animation;
  travel: number;
  hit: number;
  power: number;
  factor: number;
};
type Path = ReturnType<typeof signaturePath>;

const ns = 'http://www.w3.org/2000/svg';

// The canvas is centered on the actor. 100 units = one displayed square.
export function canvas(actor: HTMLElement) {
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '-50 -50 100 100');
  actor.append(svg);
  return (d: string, cls: string) => {
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', d);
    path.setAttribute('class', cls);
    svg.append(path);
    return path;
  };
}

// Stroke progress follows actual distance along the sampled path. A knight can
// change direction mid-flight and a rook can wind up without the trail leading it.
export function drawStroke(
  stage: Stage,
  draw: ReturnType<typeof canvas>,
  path: { x: number; y: number; t: number }[],
  layers: [string, number][],
) {
  let distance = 0;
  const points = path.map(({ x, y, t }, i) => {
    if (i) distance += Math.hypot(x - path[i - 1].x, y - path[i - 1].y);
    return { t, distance, coords: (x * 100).toFixed(2) + ' ' + (y * 100).toFixed(2) };
  });
  if (!distance) return;
  const d = 'M' + points.map((p) => p.coords).join('L');
  const frames = points.map((p) => ({ offset: p.t, strokeDashoffset: String(1 - p.distance / distance) }));
  for (const [cls, size] of layers) {
    const line = draw(d, cls);
    line.setAttribute('stroke-width', String(size));
    line.setAttribute('pathLength', '1');
    line.setAttribute('stroke-dasharray', '1 1');
    stage.animate(line, frames, stage.hit);
  }
}

function trail(stage: Stage, to: string, type: string, path: Path, angle: number, capture: boolean) {
  const { place, animate, power, hit, factor } = stage;
  const ink = place(to, 'sig-ink sig-' + type);
  const draw = canvas(ink);
  const weight = (0.62 + 0.38 * power) * (capture ? 1.16 : 0.9);
  const tracks = type === 'q' || type === 'r' ? [-1, 1] : [0];
  for (const side of tracks) {
    const points = path.map(({ x, y, t }) => {
      const offset = side * (type === 'r' ? 0.26 : 0.42 * Math.sin(3 * Math.PI * t) * Math.sin(Math.PI * t));
      return { t, x: x - Math.sin(angle) * offset, y: y + Math.cos(angle) * offset };
    });
    const width = (type === 'n' ? 16 : type === 'p' ? 19 : type === 'b' ? 10 : 9) * weight;
    drawStroke(stage, draw, points, [
      ['aura', width * 2.2],
      ['edge', width],
      ['light', width * 0.38],
    ]);
  }
  const alpha = Math.min(1, power * (capture ? 1 : 0.83));
  const duration = hit + 132 * factor;
  animate(
    ink,
    [
      { opacity: 0 },
      { offset: 0.26, opacity: alpha },
      { offset: hit / duration, opacity: alpha },
      { opacity: 0 },
    ],
    duration,
  );
}

const move = (x: number, y: number) => 'translate3d(' + x * 100 + '%,' + y * 100 + '%,0)';
const turn = (rad: number) => 'rotate(' + rad + 'rad) ';

// Each piece carries a second moving detail, kept behind the artwork.
export function signatureFlight(
  stage: Stage,
  actor: HTMLElement,
  type: string,
  to: string,
  dx: number,
  dy: number,
  col: number,
  row: number,
  capture: boolean,
) {
  const { place, animate, travel, hit, power } = stage;
  const path = signaturePath(type, dx, dy, col, row, power, capture);
  const frames = signatureFrames(type, dx, dy, col, row, power, hit / travel, capture, path);
  const angle = Math.atan2(-dy, -dx);
  if (type !== 'k') trail(stage, to, type, path, angle, capture);
  const escort = place(to, 'sig-wake sig-' + type);
  const draw = type === 'n' ? null : canvas(escort);
  switch (type) {
    case 'p':
      draw(
        'M-74 -30L-47 0 -74 30 -63 30 -33 0 -63 -30Z M-99 -22L-78 0 -99 22 -89 22 -67 0 -89 -22Z',
        'solid',
      );
      break;
    case 'n':
      // The shadow follows the ground under the bent jump.
      break;
    case 'b':
      draw(
        'M-116 14L-15 5 -5 13Z M-83 -15L-18 -6 -7 -15Z M-36 0L-55 -4 -59 -24 -63 -4 -82 0 -63 4 -59 24 -55 4Z',
        'solid',
      );
      break;
    case 'r':
      draw('M-117 -25L-27 -36 -29 -16Z M-117 25L-27 36 -29 16Z M-80 0L-30 -8 -30 8Z', 'solid');
      break;
    case 'q':
      draw(
        'M0 -84L7 -60 23 -54 7 -48 0 -24 -7 -48 -23 -54 -7 -60Z M0 84L7 60 23 54 7 48 0 24 -7 48 -23 54 -7 60Z',
        'solid',
      );
      break;
    case 'k':
      draw('M0 -51Q26 -36 51 -35L46 14Q44 39 0 59Q-44 39 -46 14L-51 -35Q-26 -36 0 -51Z', 'shield');
      draw(
        'M-50 -25L-88 -42 -76 -21 -50 -10Z M-49 -5L-76 -17 -63 3 -47 8Z M50 -25L88 -42 76 -21 50 -10Z M49 -5L76 -17 63 3 47 8Z',
        'solid',
      );
  }
  const alpha = Math.min(1, power * (capture ? 1 : 0.85));
  animate(
    escort,
    path.map(({ x, y, t, ground }) => {
      const arc = Math.sin(Math.PI * t);
      let transform = move(x, y) + ' ' + turn(angle);
      if (type === 'k') transform = move(x, y) + ' scale(' + (1 + 0.14 * arc * power) + ')';
      if (type === 'q') transform += turn(t * Math.PI * 1.7);
      if (type === 'n') transform = move(x, ground + 0.35) + ' scale(' + (1 - 0.26 * arc) + ')';
      return { offset: t, opacity: Math.min(1, arc * 2) * alpha, transform };
    }),
    hit,
  );
  return animate(actor, frames, travel);
}

export function signatureCapture(
  stage: Stage,
  victim: HTMLElement,
  type: string,
  dx: number,
  dy: number,
  contact: number,
) {
  const fall = (el: HTMLElement, half: number) =>
    stage.animate(el, captureFrames(type, dx, dy, stage.power, half), 196 * stage.factor, contact);
  if (type === 'b') {
    const other = victim.cloneNode(true) as HTMLElement;
    other.className = 'motion-actor sig-fragment';
    victim.after(other);
    // Preserve the selected artwork. Pair complementary triangles for both diagonals.
    const descending = dx * dy > 0;
    victim.style.clipPath = descending ? 'polygon(0 0,100% 0,100% 100%)' : 'polygon(0 100%,100% 0,100% 100%)';
    other.style.clipPath = descending ? 'polygon(0 0,0 100%,100% 100%)' : 'polygon(0 0,0 100%,100% 0)';
    fall(other, -1);
  }
  fall(victim, 1);
}

function emblem(mark: HTMLElement, type: string, capture: boolean) {
  const draw = canvas(mark);
  switch (type) {
    case 'p':
      draw('M21 -37L63 0 21 37 34 14 47 0 34 -14Z M37 -38L81 0 37 38 65 0Z', 'solid');
      if (capture) draw('M-10 32L24 64 20 45Z M-10 -32L24 -64 20 -45Z', 'edge-fill');
      break;
    case 'n':
      draw('M-32 -34C-78 9 -37 53 0 49C37 53 78 9 32 -34L42 -9C59 34 0 48 -27 30Q-48 14 -32 -34Z', 'solid');
      draw(
        'M-26 -13L-72 -37 -52 -10 -94 -20 -44 10 -57 -12Z M23 -19L55 -59 54 -33 92 -64 45 -11 45 -33Z',
        'solid',
      );
      if (capture)
        draw(
          'M23 33L73 36 60 45 86 64 45 47 56 41Z M-28 30L-42 57 -51 48 -67 74 -53 36 -43 47Z',
          'edge-fill',
        );
      break;
    case 'b':
      draw('M-114 0L1 -5 121 0 1 5Z M39 0L55 -4 60 -34 65 -4 86 0 65 4 60 34 55 4Z', 'solid');
      if (capture) draw('M-77 -15L8 -10 -34 -18Z M-9 12L82 17 32 21Z', 'edge-fill');
      break;
    case 'r':
      draw('M28 -64L58 -52 58 52 28 64 42 45 42 -45Z M-26 -48H34L-6 -41Z M-26 48H34L-6 41Z', 'solid');
      if (capture) draw('M60 -32L82 -61 67 -26Z M60 32L82 61 67 26Z M62 -17L97 0 62 17 74 0Z', 'edge-fill');
      break;
    case 'q':
      draw(
        'M0 -75Q9 -22 54 -54Q22 -9 75 0Q22 9 54 54Q9 22 0 75Q-9 22 -54 54Q-22 9 -75 0Q-22 -9 -54 -54Q-9 -22 0 -75Z',
        'outline',
      );
      draw('M0 -56L56 0 0 56 -56 0Z', 'inlay');
      break;
    case 'k':
      draw('M-34 -60L-16 -49 0 -72 16 -49 34 -60 27 -36 -27 -36Z M-26 -32H26V-27H-26Z', 'solid');
      draw('M-44 -19Q-56 36 0 52Q56 36 44 -19L54 -27Q70 36 0 60Q-70 36 -54 -27Z', 'edge-fill');
      break;
  }
}

export function signatureLanding(
  stage: Stage,
  type: string,
  square: string,
  contact: number,
  capture: boolean,
  angle: number,
) {
  const { place, animate, power, factor } = stage;
  const mark = place(square, 'sig-mark sig-' + type);
  emblem(mark, type, capture);
  const size = (capture ? 1.22 : 0.93) * (0.69 + 0.31 * power);
  const alpha = Math.min(1, power * (capture ? 1 : 0.84));
  const duration = (capture ? 264 : 184) * factor;
  const bearing = 'prb'.includes(type) ? turn(angle) : '';
  const pose = (t: number) => {
    const s = size * t;
    if (type === 'q') return turn((t - 1) * 1.6) + 'scale(' + s + ')';
    if (type === 'k') return move(0, (1 - t) * 0.42) + ' scale(' + s + ')';
    if (type === 'b') return bearing + 'scale(' + s + ',' + (2 - t) + ')';
    if (type === 'r') return bearing + 'scale(' + s + ',' + Math.sqrt(s) + ')';
    return bearing + 'scale(' + s + ')';
  };
  animate(
    mark,
    [
      { opacity: 0, transform: pose(0.4) },
      { opacity: alpha, offset: 0.17, transform: pose(0.9) },
      { opacity: alpha * 0.92, offset: 0.43, transform: pose(1) },
      { opacity: 0, transform: pose(1.24) },
    ],
    duration,
    contact,
  );
  if (!capture) return;

  // Stagger concentric diamonds, flying masonry, a directional spray or rising rays.
  const count = power < 0.8 ? 4 : type === 'q' ? 10 : 8;
  for (let i = 0; i < count; i++) {
    const side = i % 2 ? 1 : -1,
      spread = (Math.floor(i / 2) + 0.5) / (count / 2);
    const radial = type === 'q' || type === 'n';
    const theta = radial
      ? (2 * Math.PI * i) / count
      : (type === 'k' ? -Math.PI / 2 : angle) + side * (type === 'b' ? 1.05 + spread : spread * 1.46);
    const chip = place(square, 'sig-chip sig-' + type);
    const distance = (0.88 + (0.39 * ((i * 3) % 5)) / 4) * (0.55 + 0.45 * power);
    const ray = (t: number) =>
      turn(theta) + 'translateX(' + 100 * t + '%) rotate(' + (type === 'r' ? t * 115 : 0) + 'deg)';
    animate(
      chip,
      [
        { opacity: 0, transform: ray(0.26) + ' scale(.3)' },
        { opacity: alpha, offset: 0.27, transform: ray(distance * 0.67) + ' scale(1)' },
        { opacity: 0, transform: ray(distance) + ' scale(.16)' },
      ],
      (212 + 16 * (i % 3)) * factor,
      contact + 13 * (i % 3) * factor,
    );
  }
}

export const classicEffects = {
  flight: signatureFlight,
  landing: signatureLanding,
  capture: signatureCapture,
};
