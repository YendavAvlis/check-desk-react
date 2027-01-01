import { renderBoardSound } from './board-audio.mjs';

export type BoardSound = 'move' | 'capture' | 'check' | 'captureCheck';
let context: AudioContext | undefined;
const clips = new Map<BoardSound, AudioBuffer>();

// Only called from user gestures. Touch activation can arrive on release.
export function unlockAudio() {
  try {
    if (!context || context.state === 'closed') {
      context = new AudioContext({ latencyHint: 'interactive' });
      clips.clear();
    }
    if (context.state !== 'running') void context.resume().catch(() => {});
  } catch {
    // Browsers that disallow Web Audio still have a fully functional board.
  }
}

export async function playBoardSound(kind: BoardSound, volume: number) {
  const ctx = context;
  if (!ctx || !Number.isFinite(volume) || volume <= 0 || document.hidden) return false;
  try {
    if (ctx.state !== 'running') {
      // Don't queue a stale sound for a later page visit if activation fails.
      await new Promise<void>((resolve) => {
        const done = () => {
          clearTimeout(timer);
          ctx.removeEventListener('statechange', done);
          resolve();
        };
        const timer = window.setTimeout(done, 250);
        ctx.addEventListener('statechange', done);
      });
    }
    if (ctx.state !== 'running' || document.hidden) return false;
    let clip = clips.get(kind);
    if (!clip) {
      const samples = renderBoardSound(kind, ctx.sampleRate);
      clip = ctx.createBuffer(1, samples.length, ctx.sampleRate);
      clip.getChannelData(0).set(samples);
      clips.set(kind, clip);
    }
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    gain.gain.value = Math.min(volume, 100) / 100;
    source.buffer = clip;
    source.connect(gain);
    gain.connect(ctx.destination);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
    };
    source.start();
    return true;
  } catch {
    return false;
  }
}
