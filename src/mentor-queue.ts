import { useRef, useState, useEffect } from 'react';
import { autoReport } from './mentor-engine.mjs';
import { makeEngine } from './live-engine';
import { reportMatches } from './engine-model.mjs';
import { searchCheckpoint, setCheckpoint } from './storage';

export function useAutoAnalysis(s: any, enabled: boolean, save: any, blocked: () => boolean) {
  const [visible, setVisible] = useState(!document.hidden);
  const [progress, setProgress] = useState<any>(null);
  const ref = useRef<any>(null);
  ref.current = { s, save, blocked, enabled };
  useEffect(() => {
    const onChange = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
  }, []);
  const m = s.mentor,
    id = m?.queue[0],
    game = id ? s.games.find((g: any) => g.id === id) : null;
  const running = enabled && visible && !!id && !m?.paused;
  useEffect(() => {
    if (!running) {
      setProgress(null);
      return;
    }
    let live = true,
      engine: any;
    const active = () =>
      live &&
      !document.hidden &&
      ref.current.enabled &&
      !ref.current.blocked() &&
      ref.current.s.mentor.queue[0] === id &&
      !ref.current.s.mentor.paused;
    function finish(report?: any, reason?: string) {
      if (!active()) return;
      const prev = ref.current.s,
        latest = prev.mentor;
      const rest = latest.failed.filter((x: any) => x.id !== id);
      const next = {
        ...prev,
        mentor: {
          ...latest,
          queue: latest.queue.slice(1),
          failed: reason ? [{ id, reason }, ...rest].slice(0, 100) : rest,
        },
      };
      if (report && !reportMatches(prev.engineReports[id], game.pgn))
        next.engineReports = { ...prev.engineReports, [id]: report };
      ref.current.save(next);
      setProgress(null);
      setCheckpoint(null).catch(() => {});
    }
    async function run() {
      if (!active()) return;
      if (!game || reportMatches(s.engineReports[id], game.pgn)) {
        finish();
        return;
      }
      try {
        setProgress({ id, label: 'Starting Stockfish…' });
        const prior = await searchCheckpoint();
        if (!active()) return;
        engine = makeEngine();
        await engine.ready();
        const report = await autoReport(
          game,
          m,
          engine,
          prior,
          async (cp: any, i: number, n: number, d: number) => {
            if (!active()) return;
            setProgress({ id, i, n, label: 'Depth ' + d + ' · ' + i + ' / ' + n + ' positions' });
            if (i % 4 === 0 || i === n || d === 19) await setCheckpoint(cp);
          },
          active,
        );
        finish(report);
      } catch (e: any) {
        if (!active()) return;
        if (/PGN|completed game|600 plies/.test(e.message)) finish(null, e.message);
        else {
          const prev = ref.current.s;
          ref.current.save({
            ...prev,
            mentor: {
              ...prev.mentor,
              paused: true,
              failed: [
                { id, reason: e.message || 'Engine unavailable' },
                ...prev.mentor.failed.filter((x: any) => x.id !== id),
              ].slice(0, 100),
            },
          });
        }
      } finally {
        engine?.close();
      }
    }
    const t = setTimeout(run, 350);
    return () => {
      live = false;
      clearTimeout(t);
      engine?.close();
    };
  }, [running, id, game?.pgn, m?.saver, m?.deep, s.user]);
  return running ? (progress?.id === id ? progress : { id, label: 'Preparing analysis…' }) : null;
}
