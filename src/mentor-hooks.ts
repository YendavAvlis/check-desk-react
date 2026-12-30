import { useState, useEffect, useMemo } from 'react';
import { trends } from './mentor-insights.mjs';
export function useInsightSet(s: any, mode: string, count: number, active: boolean) {
  const [report, setReport] = useState<any>(null);
  const games = useMemo(
    () =>
      s.games
        .filter((g: any) => g.mode === mode)
        .sort((a: any, b: any) => b.end - a.end)
        .slice(0, count),
    [s.games, mode, count],
  );
  const scope = JSON.stringify([s.user, mode, count]);
  const dependency = useMemo(
    () => games.map((g: any) => s.engineReports[g.id]?.at || 0).join(','),
    [games, s.engineReports],
  );
  useEffect(() => {
    if (!active) return;
    let live = true,
      worker: Worker | undefined;
    const timer = window.setTimeout(() => {
      if (!games.length) {
        setReport({ scope, data: [], gaps: [], habits: { groups: {} } });
        return;
      }
      try {
        worker = new Worker(new URL('./mentor-worker.mjs', import.meta.url), { type: 'module' });
        worker.onmessage = (e) => {
          if (live) setReport({ ...e.data, scope });
          worker?.terminate();
        };
        worker.onerror = () => {
          if (live) setReport({ scope, error: 'Unable to start insights. Refresh the offline cache.' });
          worker?.terminate();
        };
        worker.postMessage({
          games,
          reports: Object.fromEntries(games.map((g: any) => [g.id, s.engineReports[g.id]])),
          repertoire: s.repertoire,
        });
      } catch {
        setReport({ scope, error: 'Insights could not start in this browser.' });
      }
    }, 200);
    return () => {
      live = false;
      clearTimeout(timer);
      worker?.terminate();
    };
  }, [active, scope, games, dependency, s.repertoire]);
  const data = report?.scope === scope ? report : null;
  const patterns = useMemo(
    () => trends(data?.data || [], s.mentor.attempts, mode),
    [data, s.mentor.attempts, mode],
  );
  return { games, patterns, stats: data, scope };
}
