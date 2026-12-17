import React, { useEffect, useMemo, useState } from 'react';
import { lineRadial, curveLinearClosed, scaleLinear } from 'd3';
import { ArrowRight, BookOpen, ChevronRight, Dna, Info, TrendingUp } from 'lucide-react';
import { Segmented } from './controls';
import { point } from './coach-brief';
import { gameWindows, traits, windows, profile } from './dna-model.mjs';
import { courses } from './academy-model.mjs';
import { date } from './model.mjs';
import type { Game, State } from './types';

type Data = ReturnType<typeof profile>;
type Props = {
  games: Game[];
  s: State;
  filters: React.ReactNode;
  navigate: (tab: string, arg?: string) => void;
};
const title = (id: string) => traits.find((t) => t.id === id)?.label;
const percent = (n: number | null) => (n === null ? '—' : n + '%');
const change = (n: number | null) => (n === null ? 'No comparison' : (n > 0 ? '+' : '') + n + ' pp');
const axis = (i: number) => (i * 2 * Math.PI) / traits.length;
const spoke = (i: number, r: number) => [Math.sin(axis(i)) * r, -Math.cos(axis(i)) * r];
const radius = scaleLinear().domain([0, 100]).range([0, 100]).clamp(true);
const outline = lineRadial<number>()
  .angle((_, i) => axis(i))
  .radius((d) => radius(d))
  .curve(curveLinearClosed);
function Radar({ data, index, choose }: { data: Data; index: number; choose: (i: number) => void }) {
  const current = data.scores.map((x) => x.value),
    previous = data.scores.map((x) => x.previous);
  // Only draw a closed area for a complete profile. Missing axes never mean 0.
  return (
    <svg
      className="dna-chart"
      viewBox="-196 -170 392 340"
      aria-label="Chess profile. Choose an axis to inspect the decisions."
      role="group"
    >
      {[25, 50, 75, 100].map((level) => (
        <path key={level} d={outline(traits.map(() => level)) || undefined} className="dna-ring" />
      ))}
      {previous.every((v) => v !== null) && <path d={outline(previous)!} className="dna-old" />}
      {current.every((v) => v !== null) && <path d={outline(current)!} className="dna-now" />}
      {traits.map((t, i) => {
        const [x, y] = spoke(i, radius(100)),
          [tx, ty] = spoke(i, i === 2 || i === 5 ? 155 : 148),
          v = current[i],
          old = previous[i];
        const [cx, cy] = spoke(i, radius(v ?? 0)),
          [px, py] = spoke(i, radius(old ?? 0));
        return (
          <g
            key={t.id}
            role="button"
            aria-label={t.label + ' ' + (v === null ? 'pending' : percent(v))}
            aria-pressed={index === i}
            tabIndex={0}
            onClick={() => choose(i)}
            onKeyDown={(e) => {
              if (['Enter', ' '].includes(e.key)) {
                e.preventDefault();
                choose(i);
              }
            }}
          >
            <line x2={x} y2={y} className="dna-ray" />
            {v !== null && <line x2={cx} y2={cy} className="dna-fill" />}
            {old !== null && <circle cx={px} cy={py} r={5} className="dna-past" />}
            {v !== null && <circle cx={cx} cy={cy} r={5} className="dna-dot" />}
            <rect x={tx - 42} y={ty - 21} width="84" height="43" rx={10} />
            <text textAnchor="middle" x={tx} y={ty - 3}>
              {t.short}
            </text>
            <text textAnchor="middle" x={tx} y={ty + 13} className="dna-value">
              {percent(v)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
function useProfile(groups: ReturnType<typeof gameWindows>, reports: State['engineReports']) {
  const [result, setResult] = useState<{
    request: typeof groups;
    reports: State['engineReports'];
    value?: Data;
    failed?: boolean;
  }>();
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const subset = Object.fromEntries(
      [...groups.recent, ...groups.prior].filter((g) => reports?.[g.id]).map((g) => [g.id, reports![g.id]]),
    );
    let worker: Worker | undefined;
    const done = (value?: Data) => setResult({ request: groups, reports, value, failed: !value });
    if (!groups.recent.length) {
      done(profile(groups, {}));
      return;
    }
    try {
      worker = new Worker(new URL('./dna-worker.mjs', import.meta.url), { type: 'module' });
      worker.onmessage = (e) => {
        done(e.data.value);
        worker?.terminate();
      };
      worker.onerror = () => {
        worker?.terminate();
        done();
      };
      worker.postMessage({ groups, reports: subset });
    } catch {
      done();
    }
    return () => worker?.terminate();
  }, [groups, reports, retry]);
  return {
    result: result?.request === groups && result.reports === reports ? result : null,
    retry: () => {
      setResult(undefined);
      setRetry((n) => n + 1);
    },
  };
}
export function DnaLab({ s, games, filters, navigate }: Props) {
  const [size, setSize] = useState(10),
    [color, setColor] = useState('all'),
    [index, choose] = useState(0);
  const groups = useMemo(() => gameWindows(games, size, color), [games, size, color]);
  const { result, retry } = useProfile(groups, s.engineReports);
  const data = result?.value,
    metric = data?.scores[index],
    trait = traits[index],
    master = courses.find((c) => c.id === trait.master)!;
  const latest = groups.recent[0];
  return (
    <div className="cd6 dna-page">
      <div className="six-between">
        <div className="six-title">
          <span className="six-label">
            <Dna /> Insights
          </span>
          <h1>Personal Chess DNA</h1>
        </div>
        {filters}
      </div>
      <div className="card dna-filters">
        <Segmented
          label="Games per period"
          value={String(size)}
          options={windows.map((n) => ({ value: String(n), label: String(n) }))}
          onChange={(v) => setSize(+v)}
        />
        <Segmented
          label="Your color"
          value={color}
          options={[
            { value: 'all', label: 'Both' },
            { value: 'White', label: 'White' },
            { value: 'Black', label: 'Black' },
          ]}
          onChange={setColor}
        />
      </div>
      {!result ? (
        <p role="status">Replaying completed games locally…</p>
      ) : !data ? (
        <div className="card six-stack">
          <p role="alert">The profile worker could not load. Check the offline download.</p>
          <button onClick={retry}>Retry profile</button>
        </div>
      ) : (
        <>
          <section className="card six-stack">
            <div className="six-between">
              <h2>Playing profile</h2>
              <small>
                {data.usable} recent games · {data.earlier} earlier · {data.analyzed} recent with reports (
                {data.partial} partial)
              </small>
            </div>
            <div className="six-cols dna-overview">
              <div className="dna-figure">
                <Radar data={data} index={index} choose={choose} />
                <div className="six-row dna-legend">
                  <span>Recent {groups.recent.length}</span>
                  <span>Previous {groups.prior.length}</span>
                </div>
              </div>
              <div className="dna-list" role="group" aria-label="Profile indicators">
                {data.scores.map((v, i) => (
                  <button key={v.id} aria-pressed={i === index} onClick={() => choose(i)}>
                    <span>
                      {traits[i].label}
                      <small>
                        {traits[i].style ? 'Tendency' : 'Quality'} · {v.n} moves
                      </small>
                    </span>
                    <b>{percent(v.value)}</b>
                    <small>{v.value === null ? 'Pending' : v.delta === null ? '—' : change(v.delta)}</small>
                  </button>
                ))}
              </div>
            </div>
            <p>
              {data.usable === 0
                ? 'No readable games match the filters. Import a game or widen the date range.'
                : 'Select a trait for its calculation and examples. Aggression and risk measure frequency. Only quality indicators contribute to strengths and training priorities.'}
            </p>
            {data.strong.length > 0 && data.focus.length > 0 && (
              <div className="six-between six-tinted dna-note">
                <span>
                  <TrendingUp /> Highest quality rate · <b>{data.strong.map(title).join(' · ')}</b>
                </span>
                {data.focus.map((id) => (
                  <button
                    key={id}
                    className="six-link"
                    onClick={() => choose(traits.findIndex((t) => t.id === id))}
                  >
                    Work on {title(id)} <ChevronRight />
                  </button>
                ))}
              </div>
            )}
          </section>
          <section className="card six-stack dna-details">
            <div className="six-between">
              <h2>{trait.label}</h2>
              <span className="six-label">{trait.style ? 'Playing tendency' : 'Move quality'}</span>
            </div>
            <p>
              {trait.description}{' '}
              {!trait.style &&
                'A success keeps the evaluation within 0.50 pawns or improves it. Gaining a forced mate counts as success. Losing one or allowing mate counts as a miss.'}
            </p>
            <div className="dna-stats">
              <div>
                <small>Recent</small>
                <b>{percent(metric.value)}</b>
                <small>
                  {metric.hits} / {metric.n} moves
                </small>
              </div>
              <div>
                <small>Previous</small>
                <b>{percent(metric.previous)}</b>
                <small>{change(metric.delta)}</small>
              </div>
              <div>
                <small>Contributing games</small>
                <b>{metric.games}</b>
                <small>Minimum 3</small>
              </div>
            </div>
            {metric.value === null && (
              <p role="status">
                Score pending. This trait needs {metric.minimum} eligible moves across three games.
                {!trait.style && ' Save Stockfish reports to include more moves.'}
              </p>
            )}
            <div className="six-row">
              <button className="primary" onClick={() => navigate('Academy', master.id)}>
                <BookOpen /> Train with {master.name}
              </button>
              {latest ? (
                <button onClick={() => navigate('Coach', point(latest.id))}>
                  Review latest game <ArrowRight />
                </button>
              ) : (
                <button onClick={() => navigate('Settings')}>Import games</button>
              )}
            </div>
            {metric.examples.length > 0 && (
              <>
                <h3>Examples from your games</h3>
                {metric.examples.slice(0, 5).map((x) => {
                  const g = groups.recent.find((g) => g.id === x.game);
                  return (
                    <button
                      key={x.game}
                      className="six-jump"
                      onClick={() => navigate('Coach', point(x.game, x.ply))}
                    >
                      <span>
                        {x.move} · {g.opponent}{' '}
                        <small>
                          {date(g.end)} · {x.phase}
                        </small>
                      </span>
                      <span>
                        {trait.style ? (x.hit ? 'Counted' : 'Other move') : x.hit ? 'Held' : 'Dropped'}{' '}
                        <ChevronRight />
                      </span>
                    </button>
                  );
                })}
              </>
            )}
            <details>
              <summary>
                <Info /> How to read the scores
              </summary>
              <p>
                Two non-overlapping groups of the most recent games in the selected time class, date range and
                color are compared. The previous group may be smaller. Unreadable games are excluded. Local
                Rapid 30 practice and master games stay outside this profile. Changes are measured in
                percentage points (pp).
              </p>
              <p>
                These indicators describe recorded play. They cannot determine personality or rating.
                Engine-based traits use only your covered turns in a matching Stockfish report. Depth and
                sample size affect comparisons. A move may count toward several indicators. A dash means the
                sample is too small.
              </p>
            </details>
          </section>
        </>
      )}
    </div>
  );
}
