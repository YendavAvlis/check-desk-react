import { useEffect, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { makeEngine, terminalEval } from './live-engine';
import { positionCache, positionKey } from './live-engine-model.mjs';
import type { EngineEval } from './types';

type Job = { key: string; results?: EngineEval[]; error?: string };
// A turn owns one cancellable UCI session, including the comparison searches.
// Ignore late messages even if two exercises happen to use the same board.
export function useTacticalEngine(positions: string[], depth: number, active: boolean, identity: string) {
  const [job, setJob] = useState<Job>({ key: '' });
  const [retries, retry] = useState(0);
  const cache = useRef(positionCache(100));
  const key = JSON.stringify([identity, active, positions, depth, retries]);
  useEffect(() => {
    if (!active || !positions.length) return;
    let alive = true,
      engine: ReturnType<typeof makeEngine> | undefined;
    async function run() {
      const results: EngineEval[] = [];
      try {
        for (const fen of positions) {
          const k = positionKey(fen, depth);
          const board = new Chess(fen);
          let ev = terminalEval(board) || cache.current.get(k);
          if (!ev && board.isDraw()) ev = { kind: 'cp', value: 0, depth: 0, pv: [] };
          if (!ev) {
            if (!engine) {
              engine = makeEngine();
              await engine.ready();
            }
            if (!alive) return;
            ev = await engine.evaluate(fen, depth, () => {});
            if (!alive) return;
            if (!ev.best || !board.moves({ verbose: true }).some((m) => m.lan === ev.best))
              throw Error('Missing legal engine move');
            cache.current.put(k, ev);
          }
          results.push(ev);
        }
        if (alive) setJob({ key, results });
      } catch {
        if (alive) setJob({ key, error: 'Stockfish could not finish. Check the offline cache and retry.' });
      } finally {
        engine?.close();
      }
    }
    const timeout = window.setTimeout(run, 90);
    return () => {
      alive = false;
      window.clearTimeout(timeout);
      engine?.close();
    };
  }, [key]);
  const current = job.key === key && active ? job : undefined;
  return { results: current?.results, error: current?.error, retry: () => retry((n) => n + 1) };
}
