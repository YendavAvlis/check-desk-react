import { useLayoutEffect, useEffect, useRef } from 'react';
import { Chess, type Square } from 'chess.js';
import { normalizeBoardPrefs, effectiveDuration, piecePath } from './board-prefs.mjs';
import { unlockAudio, playBoardSound } from './board-sound';
import { soundForStep } from './board-audio.mjs';
import { motionPlan, cell } from './motion-plan.mjs';
import { motionStyle, trailGeometry, vaultFrames, riftFrames } from './motion-style.mjs';
import { classicEffects } from './signature-effects';
import { variantEffects } from './signature-variant-effects';
import './move-effects.css';

type Drop = { from: string; to: string; x: number; y: number; at: number };
type Prefs = ReturnType<typeof normalizeBoardPrefs>;
type Plan = ReturnType<typeof motionPlan>;

function runMotion(
  root: HTMLElement,
  steps: Plan,
  black: boolean,
  prefs: Prefs,
  drop: Drop | null,
  slowPreview: boolean,
) {
  const effects = prefs.signatureVariant === 'classic' ? classicEffects : variantEffects;
  const squares = new Set<string>(steps.flatMap((s) => [...s.paths.flat(), s.taken].filter(Boolean)));
  const hidden = Array.from(root.querySelectorAll<HTMLElement>('[data-square]')).filter((el) =>
    squares.has(el.dataset.square!),
  );
  const plane = document.createElement('div');
  plane.className = 'motion-plane';
  plane.setAttribute('aria-hidden', 'true');
  const animations: Animation[] = [];
  const timers: number[] = [];
  let ended = false;
  function stop() {
    if (ended) return;
    ended = true;
    timers.forEach((id) => clearTimeout(id));
    animations.forEach((a) => a.cancel());
    plane.remove();
    hidden.forEach((el) => el.removeAttribute('data-masked'));
  }

  function place(square: string, cls: string, board?: Chess, source = square) {
    const [x, y] = cell(square, black);
    const actor = document.createElement('div');
    actor.className = 'motion-actor ' + cls;
    actor.style.left = x * 12.5 + '%';
    actor.style.top = y * 12.5 + '%';
    const piece = board?.get(source as Square);
    if (piece) {
      const img = new Image();
      img.src = import.meta.env.BASE_URL + piecePath(prefs.pieceSet, piece.color + piece.type);
      img.alt = '';
      actor.append(img);
    }
    plane.append(actor);
    return actor;
  }

  function animate(el: Element, frames: Keyframe[], duration: number, delay = 0, easing = 'linear') {
    const animation = el.animate(frames, { duration, delay, easing, fill: 'both' });
    animations.push(animation);
    return animation;
  }

  const finishEffects = () => Promise.allSettled(animations.map((a) => a.finished));

  async function play() {
    root.append(plane);
    hidden.forEach((el) => el.setAttribute('data-masked', ''));
    for (const [index, step] of steps.entries()) {
      const before = new Chess(step.before),
        after = new Chess(step.after);
      const released =
        index === 0 &&
        !step.back &&
        drop &&
        drop.from === step.paths[0][0] &&
        drop.to === step.paths[0][1] &&
        performance.now() - drop.at < 600
          ? drop
          : null;
      const timing = motionStyle(prefs, step.back);
      const { style, glide, echo, curve, power, sparks } = timing;
      const scale = slowPreview && style === 'signature' ? 2 : 1;
      const travel = timing.travel * scale,
        hit = timing.hit * scale,
        factor = timing.factor * scale;
      const vault = style === 'vault',
        rift = style === 'rift';
      const signature =
        style === 'signature'
          ? {
              place,
              animate,
              travel,
              hit,
              power,
              factor,
              variant: prefs.signatureVariant,
              shadows: prefs.shadows,
            }
          : null;
      const contact = released ? 0 : hit;
      const opacity = Math.min(1, power * 0.8);
      const target = step.paths[0][1];
      const impact = step.taken || target;
      plane.dataset.style = style;
      const pieces: HTMLElement[] = [];
      const flights: Animation[] = [];

      // Hold the intermediate pieces during paired moves (including immediate recaptures).
      for (const sq of squares) {
        if (sq !== step.taken && !step.paths.some(([a]) => sq === a) && before.get(sq as Square))
          pieces.push(place(sq, 'motion-still', before));
      }
      if (step.taken) {
        const victim = place(step.taken, 'motion-taken', step.back ? after : before);
        if (step.back) {
          pieces.push(victim);
          animate(
            victim,
            [
              { opacity: 0, transform: 'scale(.74)' },
              { opacity: 1, transform: 'scale(1)' },
            ],
            travel,
            0,
            'ease',
          );
        } else if (signature) {
          const from = step.paths[0][0];
          const [a, b] = cell(from, black),
            [u, v] = cell(target, black);
          const type = before.get(from as Square)!.type;
          effects.capture(signature, victim, type, a - u, b - v, contact);
        } else if (rift || vault) {
          const [sx, sy] = cell(step.paths[0][0], black);
          const [tx, ty] = cell(target, black);
          const side = Math.sign(tx - sx) || (tx > 3 ? -1 : 1);
          const vanish = rift
            ? [
                { opacity: 1, transform: 'scale(1) rotate(0deg)' },
                { opacity: 0.85, transform: 'scale(.72) rotate(-35deg)', offset: 0.35 },
                { opacity: 0, transform: 'scale(.03) rotate(-145deg)' },
              ]
            : [
                { opacity: 1, transform: 'none' },
                {
                  opacity: 0.85,
                  offset: 0.38,
                  transform: 'translate(' + side * 32 * power + '%,-24%) rotate(' + side * 23 + 'deg)',
                },
                {
                  opacity: 0,
                  transform:
                    'translate(' +
                    side * 60 * power +
                    '%,' +
                    (ty < sy ? -40 : 26) +
                    '%) scale(.38) rotate(' +
                    side * 58 +
                    'deg)',
                },
              ];
          animate(victim, vanish, (rift ? 115 : 165) * factor, contact, 'ease-out');
        } else {
          animate(
            victim,
            [
              { opacity: released ? 0.7 : 1, transform: 'none' },
              {
                opacity: 0,
                transform: released
                  ? 'translate(24%,-29%) scale(.42)'
                  : glide
                    ? 'translateY(-13%) scale(.74)'
                    : 'translate(18%,-18%) scale(.38) rotate(16deg)',
              },
            ],
            124 * factor,
            contact,
            'ease-in',
          );
        }
      }

      if (vault) {
        const shock = place(target, 'vault-wave');
        const extent = (step.taken ? 1.95 : 1.2) * (0.67 + power * 0.33);
        animate(
          shock,
          [
            { opacity: 0, transform: 'translateY(34%) scale(.28,.09)' },
            { opacity, offset: 0.15 },
            { opacity: 0, transform: 'translateY(34%) scale(' + extent + ',' + extent * 0.37 + ')' },
          ],
          230 * factor,
          contact,
          'ease-out',
        );
        if (step.taken) {
          const debris = place(impact, 'vault-debris');
          for (const side of [-1, 1])
            for (let j = 0; j < 3; j++) {
              const chip = document.createElement('i');
              debris.append(chip);
              const x = side * (42 + 12 * j) * power,
                y = 20 + j * 15;
              animate(
                chip,
                [
                  { opacity: 0, transform: 'translate(0,26%)' },
                  { opacity, offset: 0.25 },
                  {
                    opacity,
                    offset: 0.45,
                    transform: 'translate(' + x * 0.72 + '%,' + -y + '%) rotate(' + side * 50 + 'deg)',
                  },
                  { opacity: 0, transform: 'translate(' + x + '%,35%) rotate(' + side * 150 + 'deg)' },
                ],
                (195 + 24 * j) * factor,
                contact,
                'ease-out',
              );
            }
        }
      } else if (rift && step.taken) {
        const vortex = place(impact, 'rift-vortex');
        animate(
          vortex,
          [
            { opacity: 0, transform: 'rotate(0deg) scale(' + (1 + 0.6 * power) + ')' },
            { opacity, offset: 0.23 },
            { opacity: 0, transform: 'rotate(125deg) scale(.08)' },
          ],
          210 * factor,
          Math.max(0, contact - 60 * factor),
          'ease-in',
        );
      } else if (!signature && !rift && !step.back && !glide) {
        const ring = place(impact, step.taken ? 'motion-ripple' : 'motion-arrival');
        animate(
          ring,
          [
            { opacity: 0, transform: step.taken ? 'scale(.45)' : 'scale(.65)' },
            { opacity, offset: step.taken ? 0.19 : 0.3 },
            { opacity: 0, transform: 'scale(' + (step.taken ? 1 + 0.52 * power : 1.08) + ')' },
          ],
          (step.taken ? 285 : 155) * factor,
          contact,
          'ease-out',
        );

        if (sparks && (step.taken || step.mate)) {
          const burst = place(impact, 'motion-burst');
          for (let i = 0; i < sparks; i++) {
            const ray = document.createElement('span');
            ray.style.transform = 'rotate(' + ((i * 360) / sparks + 13) + 'deg)';
            const spark = document.createElement('i');
            ray.append(spark);
            burst.append(ray);
            animate(
              spark,
              [
                { opacity: 0, transform: 'scale(.65)' },
                { opacity, offset: 0.15 },
                { opacity: 0, transform: 'translateY(-' + (55 + ((i * 17) % 35)) * power + '%) scale(.52)' },
              ],
              292 * factor,
              contact,
              'cubic-bezier(.12,.6,.28,1)',
            );
          }
        }
      }
      if (!step.back && step.check) {
        const king = after
          .board()
          .flat()
          .find((p) => p?.color === after.turn() && p.type === 'k');
        if (king) {
          const pulse = place(king.square, 'motion-check');
          const frames = [
            { opacity: 0, transform: 'scale(.84)' },
            { opacity, offset: 0.35 },
            { opacity: 0, transform: 'scale(1.12)' },
          ];
          const alert = animate(pulse, frames, (step.mate ? 250 : 345) * factor, contact, 'ease-out');
          if (step.mate) alert.effect?.updateTiming({ iterations: 2 });
        }
      }

      step.paths.forEach(([from, to], i) => {
        const [x, y] = cell(from, black),
          [u, v] = cell(to, black);
        const dragged = released && i === 0;
        const duration = dragged ? Math.min(135, travel) : travel;
        const dx = dragged ? released.x - u - 0.5 : x - u,
          dy = dragged ? released.y - v - 0.5 : y - v;
        const path = [
          { transform: 'translate3d(' + dx * 100 + '%,' + dy * 100 + '%,0)' },
          { transform: 'translate3d(0,0,0)' },
        ];
        const fly = place(to, 'motion-flight', before, from);
        pieces.push(fly);
        fly.style.zIndex = String(5 - i);
        const type = before.get(from as Square)!.type;
        const knight = type === 'n';
        if (signature) {
          // En passant lands on a different square from the captured pawn.
          effects.landing(
            signature,
            type,
            step.taken || to,
            dragged ? 0 : hit,
            !!step.taken,
            Math.atan2(v - y, u - x),
          );
          if (step.taken && step.taken !== to)
            effects.landing(signature, type, to, contact, false, Math.atan2(v - y, u - x));
        }
        if (signature && !dragged) {
          flights.push(effects.flight(signature, fly, type, to, dx, dy, u, v, !!step.taken));
        } else if (vault && !dragged) {
          const { ground, lift } = vaultFrames(dx, dy, v, knight, power, hit / travel);
          flights.push(animate(fly, ground, duration));
          animate(fly.querySelector('img')!, lift, duration);
          if (prefs.shadows) {
            const shadow = place(to, 'vault-shadow');
            animate(shadow, ground, duration);
            animate(
              shadow,
              [
                { opacity: 0 },
                { opacity: 0.53, offset: 0.12 },
                { opacity: 0.25, offset: 0.4 },
                { opacity: 0.64, offset: hit / travel },
                { opacity: 0 },
              ],
              duration,
            );
          }
        } else if (rift && !dragged) {
          flights.push(animate(fly, riftFrames(dx, dy, hit / travel, power), duration));
          const link = place(from, 'rift-link');
          const line = document.createElement('i');
          link.append(line);
          link.style.transform = 'rotate(' + Math.atan2(-dy, -dx) + 'rad)';
          line.style.width = Math.hypot(dx, dy) * 100 + '%';
          animate(
            line,
            [
              { opacity: 0, transform: 'scaleX(0)' },
              { opacity, transform: 'scaleX(1)', offset: 0.62 },
              { opacity: 0, transform: 'translateX(100%) scaleX(0)' },
            ],
            duration * 0.63,
            duration * 0.19,
            'ease-in-out',
          );
        } else {
          flights.push(animate(fly, path, duration, 0, curve));
          const lift = knight ? 31 : 2;
          animate(
            fly.querySelector('img')!,
            dragged
              ? [{ transform: 'scale(1.08)' }, { transform: 'none' }]
              : [
                  { transform: 'none' },
                  {
                    transform:
                      'translateY(-' +
                      lift * power +
                      '%) scale(' +
                      (1 + (knight ? 0.11 : 0.06) * power) +
                      ')',
                  },
                  { transform: 'none' },
                ],
            duration,
            0,
            'ease-in-out',
          );
        }
        if (rift) {
          const portal = (square: string, exit: boolean) => {
            const gate = place(square, exit ? 'rift-exit' : 'rift-entry');
            const size = 0.86 + power * 0.22;
            animate(
              gate,
              [
                { opacity: 0, transform: 'rotate(0deg) scale(.1)' },
                { opacity, transform: 'rotate(65deg) scale(' + size + ')', offset: 0.4 },
                { opacity: 0, transform: 'rotate(170deg) scale(.2)' },
              ],
              travel * 0.64,
              exit ? Math.max(0, (dragged ? 0 : hit) - travel * 0.16) : 0,
              'ease-out',
            );
          };
          if (!dragged) portal(from, false);
          portal(to, true);
        }

        // A drag already followed the pointer. Settle from release without replaying a dash.
        if (!dragged && !glide && !vault && !rift && !signature) {
          const { angle, span } = trailGeometry(-dx, -dy);
          const tail = document.createElement('span');
          tail.className = 'motion-tail';
          tail.style.transform = 'rotate(' + angle + ')';
          tail.style.setProperty('--span', span);
          tail.append(...Array.from({ length: 3 }, () => document.createElement('i')));
          fly.prepend(tail);
          animate(
            tail,
            [{ opacity: 0 }, { opacity, offset: 0.24 }, { opacity, offset: 0.67 }, { opacity: 0 }],
            duration,
            0,
            'ease',
          );
          if (echo)
            for (const lag of [0.24, 0.12]) {
              const ghost = place(to, 'motion-echo', before, from);
              animate(ghost, path, duration, lag * duration, curve);
              animate(
                ghost,
                [
                  { opacity: 0 },
                  { opacity: 0.23 * power, offset: 0.2 },
                  { opacity: 0.23 * power, offset: 0.52 },
                  { opacity: 0, offset: 0.94 },
                  { opacity: 0 },
                ],
                duration,
                lag * duration,
                curve,
              );
            }
        }
        if (step.promotion && i === 0) {
          const promoted = place(to, 'motion-promote', after);
          pieces.push(promoted);
          // Fade the image independently of the Rift traveler's opacity.
          const morph = (vault || rift || signature) && !dragged ? 0.82 : 0.68;
          animate(
            fly.querySelector('img')!,
            [{ opacity: 1 }, { opacity: 1, offset: morph }, { opacity: 0 }],
            duration,
          );
          animate(
            promoted,
            [
              { opacity: 0 },
              { opacity: 0, transform: 'scale(.78)', offset: morph - 0.03 },
              { opacity: 1, transform: 'scale(1)' },
            ],
            duration,
          );
        }
      });
      const sound = soundForStep(step, prefs);
      if (sound) {
        const playSound = () => void playBoardSound(sound, prefs.volume, prefs.soundSet);
        if (contact === 0) playSound();
        else timers.push(window.setTimeout(playSound, contact));
      }
      // On the last Signature step keep the actor above the landing art through
      // its fade. The shared stop handler reveals the real piece on completion or input.
      if (signature && index === steps.length - 1) return finishEffects();
      // Let sparks fade across an automatic reply without delaying the second move.
      await Promise.all(flights.map((a) => a.finished));
      if (ended) return;
      pieces.forEach((el) => el.remove());
    }
    hidden.forEach((el) => el.removeAttribute('data-masked'));
    return finishEffects();
  }
  play()
    .catch((error) => {
      if (!ended && error?.name !== 'AbortError') console.warn('Board animation interrupted', error);
    })
    .finally(stop);
  return stop;
}

export function useBoardMotion(
  fen: string,
  black: boolean,
  prefs: Prefs,
  via = '',
  last = '',
  slowPreview = false,
) {
  const ref = useRef<HTMLDivElement>(null);
  const previous = useRef<{ fen: string; black: boolean; via: string; last: string } | null>(null);
  const released = useRef<Drop | null>(null);
  useEffect(() => {
    if (!prefs.sounds || !prefs.volume || !(prefs.moveSound || prefs.captureSound)) return;
    // Each mounted board must remove only its own gesture listeners.
    const unlock = () => unlockAudio();
    const events = ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click'];
    for (const event of events) window.addEventListener(event, unlock, true);
    return () => {
      for (const event of events) window.removeEventListener(event, unlock, true);
    };
  }, [prefs.sounds, prefs.volume, prefs.moveSound, prefs.captureSound]);
  useLayoutEffect(() => {
    const root = ref.current,
      old = previous.current,
      drop = released.current;
    previous.current = { fen, black, via, last };
    released.current = null;
    if (!root || !old || old.fen === fen || old.black !== black) return;
    if (document.hidden) return;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const ms = effectiveDuration(
      prefs,
      media.matches || document.documentElement.dataset.motion === 'reduced',
    );
    if (!ms && !prefs.sounds) return;
    // Rewinding uses the history of the position we just left.
    const plan = motionPlan(old.fen, fen, { forward: { via, last }, backward: old });
    if (!plan.length) return;
    if (!ms || !root.animate) {
      // A trainer can commit the player's move and reply together even with
      // animations off. Preserve both sounds without delaying the board.
      const sounds = plan.map((step) => soundForStep(step, prefs)).filter(Boolean);
      if (sounds[0]) void playBoardSound(sounds[0], prefs.volume, prefs.soundSet);
      if (!sounds[1]) return;
      const reply = window.setTimeout(
        () => void playBoardSound(sounds[1], prefs.volume, prefs.soundSet),
        155,
      );
      return () => window.clearTimeout(reply);
    }
    const stop = runMotion(root, plan, black, prefs, drop, slowPreview);
    const stopOnInput = () => stop();
    document.addEventListener('visibilitychange', stop);
    media.addEventListener('change', stop);
    window.addEventListener('chessdesk-appearance', stop);
    root.addEventListener('pointerdown', stopOnInput);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', stop);
      media.removeEventListener('change', stop);
      window.removeEventListener('chessdesk-appearance', stop);
      root.removeEventListener('pointerdown', stopOnInput);
    };
  }, [
    fen,
    black,
    via,
    last,
    slowPreview,
    prefs.pieceSet,
    prefs.animationMs,
    prefs.moveStyle,
    prefs.signatureVariant,
    prefs.moveStrength,
    prefs.sounds,
    prefs.volume,
    prefs.soundSet,
    prefs.moveSound,
    prefs.captureSound,
  ]);
  return { ref, released };
}
