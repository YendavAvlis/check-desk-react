import { useLayoutEffect, useEffect, useRef } from 'react';
import { Chess, type Square } from 'chess.js';
import { PREF_KEY } from './ux-model.mjs';
import { normalizeBoardPrefs, effectiveDuration, piecePath } from './board-prefs.mjs';
import { unlockAudio, playBoardSound } from './board-sound';
import { motionPlan, cell } from './motion-plan.mjs';

type Drop = { from: string; to: string; x: number; y: number; at: number };
type Prefs = ReturnType<typeof normalizeBoardPrefs>;
type Plan = ReturnType<typeof motionPlan>;
const ease = 'cubic-bezier(.24,.1,.17,1)';
function runMotion(
  root: HTMLElement,
  steps: Plan,
  black: boolean,
  prefs: Prefs,
  ms: number,
  drop: Drop | null,
) {
  const squares = new Set<string>(steps.flatMap((s) => [...s.paths.flat(), s.taken].filter(Boolean)));
  const hidden = Array.from(root.querySelectorAll<HTMLElement>('[data-square]')).filter((el) =>
    squares.has(el.dataset.square!),
  );
  const overlay = document.createElement('div');
  overlay.className = 'motion-plane';
  overlay.setAttribute('aria-hidden', 'true');
  let ended = false,
    timer: number | undefined;
  let animations: Animation[] = [];
  function stop() {
    if (ended) return;
    ended = true;
    clearTimeout(timer);
    animations.forEach((a) => a.cancel());
    overlay.remove();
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
    overlay.append(actor);
    return actor;
  }
  async function play() {
    root.append(overlay);
    hidden.forEach((el) => el.setAttribute('data-masked', ''));
    for (const [index, step] of steps.entries()) {
      overlay.replaceChildren();
      animations = [];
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
      const duration = released ? Math.min(ms, 135) : ms;
      const animate = (el: HTMLElement, frames: Keyframe[]) =>
        animations.push(el.animate(frames, { duration, fill: 'both', easing: 'linear' }));
      for (const sq of squares) {
        if (sq !== step.taken && !step.paths.some(([a]) => sq === a) && before.get(sq as Square))
          place(sq, 'motion-still', before);
      }
      if (step.taken) {
        const victim = place(step.taken, 'motion-taken', step.back ? after : before);
        const frames = [
          { opacity: 1, transform: 'scale(1)' },
          { opacity: 1, transform: 'scale(1)', offset: released ? 0.12 : 0.42 },
          { opacity: 0, transform: 'scale(.55) translateY(12%)' },
        ];
        animate(
          victim,
          step.back
            ? [
                { opacity: 0, transform: 'scale(.74)' },
                { opacity: 1, transform: 'scale(1)' },
              ]
            : frames,
        );
        if (!step.back)
          animate(place(step.taken, 'motion-ripple'), [
            { opacity: 0, transform: 'scale(.3)' },
            { opacity: 0.82, transform: 'scale(.66)', offset: released ? 0.28 : 0.55 },
            { opacity: 0, transform: 'scale(1.18)' },
          ]);
      }
      step.paths.forEach(([from, to], i) => {
        const [x, y] = cell(from, black),
          [u, v] = cell(to, black);
        const dragged = released && i === 0;
        const dx = dragged ? released.x - u - 0.5 : x - u,
          dy = dragged ? released.y - v - 0.5 : y - v;
        const fly = place(to, 'motion-flight', before, from);
        fly.style.zIndex = String(5 - i);
        const jump = !dragged && before.get(from as Square)?.type === 'n';
        const pose = (p: number, lift: number, scale: number) =>
          `translate3d(${dx * p * 100}%,${dy * p * 100 - lift}%,0) scale(${scale})`;
        animate(fly, [
          { transform: pose(1, 0, dragged ? 1.08 : 1), easing: 'cubic-bezier(.34,0,.55,1)' },
          {
            transform: pose(0.39, jump ? 19 : dragged ? 0 : 6, jump ? 1.14 : 1.07),
            offset: 0.43,
            easing: ease,
          },
          { transform: pose(0, 0, 0.975), offset: 0.85, easing: ease },
          { transform: pose(0, 0, 1) },
        ]);
        if (step.promotion && i === 0) {
          animate(fly, [{ opacity: 1 }, { opacity: 1, offset: 0.68 }, { opacity: 0 }]);
          animate(place(to, 'motion-promote', after), [
            { opacity: 0 },
            { opacity: 0, transform: 'scale(.78)', offset: 0.65 },
            { opacity: 1, transform: 'scale(1)' },
          ]);
        }
      });
      if (prefs.sounds)
        timer = window.setTimeout(
          () =>
            playBoardSound(step.check && !step.back ? 'check' : step.taken ? 'capture' : 'move', prefs.volume),
          duration * 0.72,
        );
      await Promise.all(animations.map((a) => a.finished));
      if (ended) return;
    }
  }
  play()
    .catch((error) => {
      if (!ended && error?.name !== 'AbortError') console.warn('Board animation interrupted', error);
    })
    .finally(stop);
  return stop;
}

export function useBoardMotion(fen: string, black: boolean, prefs: Prefs, via = '', last = '') {
  const ref = useRef<HTMLDivElement>(null);
  const previous = useRef<{ fen: string; black: boolean; via: string; last: string } | null>(null);
  const released = useRef<Drop | null>(null);
  useEffect(() => {
    const unlock = () => {
      try {
        if (normalizeBoardPrefs(JSON.parse(localStorage.getItem(PREF_KEY) || 'null')).sounds) unlockAudio();
      } catch {}
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);
  useLayoutEffect(() => {
    const root = ref.current,
      old = previous.current,
      drop = released.current;
    previous.current = { fen, black, via, last };
    released.current = null;
    if (!root || !old || old.fen === fen || old.black !== black) return;
    if (document.hidden) return;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const ms = effectiveDuration(prefs, media.matches || document.documentElement.dataset.motion === 'reduced');
    if (!ms && !prefs.sounds) return;
    // Rewinding uses the history of the position we just left.
    const plan = motionPlan(old.fen, fen, { forward: { via, last }, backward: old });
    if (!plan.length) return;
    if (!ms || !root.animate) {
      const last = plan.at(-1)!;
      if (prefs.sounds)
        playBoardSound(last.check && !last.back ? 'check' : last.taken ? 'capture' : 'move', prefs.volume);
      return;
    }
    const stop = runMotion(root, plan, black, prefs, ms, drop);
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
  }, [fen, black, via, last, prefs.pieceSet, prefs.animationMs]);
  return { ref, released };
}
