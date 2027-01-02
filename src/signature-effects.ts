import { signatureFrames, stride } from './signature.mjs';

type Stage = {
  place: (square: string, cls: string) => HTMLElement;
  animate: (el: Element, frames: Keyframe[], duration: number, delay?: number, easing?: string) => Animation;
  travel: number;
  hit: number;
  power: number;
  factor: number;
};

// Use the board's animation registry so a new move, a preference change or a
// board flip cancels every layer together, including the delayed landing.
export function signatureFlight(
  stage: Stage,
  actor: HTMLElement,
  type: string,
  from: string,
  to: string,
  dx: number,
  dy: number,
  col: number,
  row: number,
) {
  const { place, animate, travel, hit, power } = stage;
  const frames = signatureFrames(type, dx, dy, col, row, power, hit / travel);
  const alpha = Math.min(1, power * 0.85);
  if (type === 'r' || type === 'b') {
    const beam = place(from, 'sig-track sig-' + type);
    beam.style.transform = 'rotate(' + Math.atan2(-dy, -dx) + 'rad)';
    const line = document.createElement('i');
    line.style.width = Math.hypot(dx, dy) * 100 + '%';
    beam.append(line);
    animate(
      line,
      frames.slice(0, -2).map(({ offset }) => {
        const t = Math.min(1, (offset * travel) / hit);
        const length = stride(type, t);
        return { offset: t, opacity: t * alpha, transform: 'scaleX(' + length + ')' };
      }),
      hit,
    );
    animate(beam, [{ opacity: 1 }, { opacity: 0 }], 130 * stage.factor, hit);
  }
  if (type === 'q') {
    // Two floating motes follow the queen and cross behind her.
    for (const side of [-1, 1]) {
      const mote = place(to, 'sig-mote');
      animate(
        mote,
        frames.map(({ transform, offset }) => ({
          offset,
          opacity: alpha * Math.sin(offset * Math.PI),
          transform: transform + ' rotate(' + side * (40 + offset * 255) + 'deg) translateY(-55%)',
        })),
        travel,
      );
    }
  }
  return animate(actor, frames, travel);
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
  mark.style.setProperty('--bearing', angle + 'rad');
  const size = (capture ? 1.34 : 1.03) * (0.72 + 0.28 * power);
  const alpha = Math.min(1, power * (capture ? 1 : 0.76));
  animate(
    mark,
    [
      { opacity: 0, transform: 'scale(.48)' },
      { opacity: alpha, offset: 0.23, transform: 'scale(' + size + ')' },
      { opacity: 0, transform: 'scale(' + size * 1.18 + ')' },
    ],
    (capture ? 264 : 184) * factor,
    contact,
    'ease-out',
  );
  if (capture && (type === 'q' || type === 'n' || type === 'r')) {
    const count = type === 'q' ? 8 : 4;
    for (let i = 0; i < count; i++) {
      const chip = place(square, 'sig-chip sig-' + type);
      const rotate = 'rotate(' + ((i * 360) / count + (type === 'q' ? 0 : 45)) + 'deg) ';
      animate(
        chip,
        [
          { opacity: 0, transform: rotate + 'translateY(-24%)' },
          { opacity: alpha, offset: 0.24 },
          { opacity: 0, transform: rotate + 'translateY(-' + (53 + (i % 2) * 16) * power + '%)' },
        ],
        260 * factor,
        contact,
        'ease-out',
      );
    }
  }
}
