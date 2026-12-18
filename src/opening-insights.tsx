import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Chess } from 'chess.js';
import { scaleLinear } from 'd3';
import { ArrowRight, BarChart3, BookOpen, Check, ChevronLeft, Cpu, RefreshCw, Target, X } from 'lucide-react';
import { TrainingHeading, PracticeBoard, PlayOn } from './adaptive-ui';
import { moveText } from './adaptive-book.mjs';
import { recordDrill } from './sparring-model.mjs';
import { describeGames, measureGame, performance } from './opening-performance.mjs';
import { makeEngine } from './live-engine';
import { scanOpening } from './opening-scan.mjs';
import { point } from './coach-brief';
import type { TrainingProps, Game, State, EngineReport } from './types';

type Data = ReturnType<typeof describeGames>;
type Row = ReturnType<typeof measureGame>;
type Drill = Row['drills'][number] & { count: number };
type Group = {
  id: string;
  name: string;
  color: string;
  games: number;
  win: number;
  loss: number;
  draw: number;
  accuracy: number | null;
  measured: number;
  rate: number;
};
const pct = (n: number | null) => (n === null ? '—' : Math.round(100 * n) + '%');
function useLibrary(s: State) {
  const [data, set] = useState<{ games: Game[]; rep: State['repertoire']; data?: Data; failed: boolean }>();
  const [attempt, retry] = useState(0);
  const games = s.games,
    rep = s.repertoire;
  useEffect(() => {
    if (!games.length) return;
    let worker: Worker | undefined,
      live = true;
    function done(result?: Data) {
      if (!live) return;
      live = false;
      worker?.terminate();
      set({ games, rep, data: result, failed: !result });
    }
    try {
      worker = new Worker(new URL('./opening-worker.mjs', import.meta.url), { type: 'module' });
      worker.onmessage = (e) => done(e.data.error ? undefined : e.data);
      worker.onerror = () => done();
      worker.postMessage({ games, repertoire: rep });
    } catch {
      done();
    }
    return () => {
      live = false;
      worker?.terminate();
    };
  }, [games, rep, attempt]);
  const current = data?.games === games && data.rep === rep ? data : undefined;
  return {
    data: current?.data,
    failed: current?.failed,
    retry: () => {
      set(undefined);
      retry((v) => v + 1);
    },
  };
}
function ResultsBar({ group: g }: { group: Group }) {
  const scale = scaleLinear().domain([0, g.games]).range([0, 240]);
  return (
    <div className="at-bar">
      <svg
        viewBox="0 0 240 9"
        preserveAspectRatio="none"
        role="img"
        aria-label={g.win + ' wins, ' + g.draw + ' draws, ' + g.loss + ' losses'}
      >
        <rect width={scale(g.win)} height="9" fill="var(--green)" />
        <rect x={scale(g.win)} width={scale(g.draw)} height="9" fill="var(--muted)" />
        <rect x={scale(g.win + g.draw)} width={scale(g.loss)} height="9" fill="var(--red)" />
      </svg>
      <small>
        {g.win}W · {g.draw}D · {g.loss}L
      </small>
    </div>
  );
}

function GameDrill({
  item,
  props,
  back,
  next,
}: {
  item: Drill;
  props: TrainingProps;
  back: () => void;
  next?: () => void;
}) {
  const { s, save, busy, navigate } = props;
  const [guess, setGuess] = useState(''),
    [hint, showHint] = useState(false),
    [done, setDone] = useState(false),
    [wrong, setWrong] = useState(0);
  const progress = s.adaptive.practice[item.key];
  const answer = item.solutions.join(' / ');
  function attempt(lan: string) {
    if (busy || done) return;
    const san = new Chess(item.fen).move(lan).san;
    setGuess(san);
    if (!item.solutions.includes(san)) {
      setWrong((v) => v + 1);
      return;
    }
    setDone(true);
    save({ ...s, adaptive: recordDrill(s.adaptive, item.key, !wrong && !hint) });
  }
  const moves = done ? [...item.prefix, guess] : item.prefix;
  return (
    <div className="at-stack">
      <div className="six-between">
        <button onClick={back}>
          <ChevronLeft />
          Opening report
        </button>
        <span className="six-label">From your games</span>
      </div>
      <div className="at-columns">
        <section className="card at-stack at-board">
          <div className="six-between">
            <b>{done ? 'Decision completed' : item.color + ' to move'}</b>
            <small>
              Move {Math.floor(item.ply / 2) + 1} · {wrong} {wrong === 1 ? 'retry' : 'retries'}
            </small>
          </div>
          <PracticeBoard moves={moves} color={item.color} disabled={busy || done} onMove={attempt} />
          <div className="at-tip" role="status">
            {done
              ? 'Matched ' + guess + '. Your attempt is saved.'
              : hint
                ? 'Try ' + answer
                : guess
                  ? guess + ' is outside this target. Try again.'
                  : item.engine
                    ? 'Find the move from your Stockfish report.'
                    : 'Choose a continuation from your repertoire.'}
          </div>
          <div className="six-row">
            {!done && (
              <button onClick={() => showHint(true)} disabled={hint}>
                Reveal hint
              </button>
            )}
            <button
              onClick={() => {
                setGuess('');
                setDone(false);
                showHint(false);
                setWrong(0);
              }}
            >
              <RefreshCw />
              Retry
            </button>
            {done && next && (
              <button className="primary" onClick={next}>
                Next exercise
                <ArrowRight />
              </button>
            )}
          </div>
        </section>
        <section className="card at-stack">
          <span className="six-label">
            <Target />
            {item.kind}
          </span>
          <h2>{item.name}</h2>
          <p>
            Against {item.opponent} · {item.count} {item.count === 1 ? 'game' : 'games'} with this decision
          </p>
          <p className="at-notation">{moveText(item.prefix) || 'Starting position'}</p>
          <p>
            You played <b>{item.played}</b>.{' '}
            {item.kind === 'Book recall'
              ? 'This was your first departure from the repertoire. A different move can still be good.'
              : item.kind === 'Mate swing'
                ? 'The forced mate evaluation changed.'
                : 'Your report shows a loss of ' + item.cp + ' cp at depth ' + item.depth + '.'}
          </p>
          <small>
            {progress?.clean || 0} clean / {progress?.runs || 0} completed{' '}
            {progress?.runs === 1 ? 'attempt' : 'attempts'}
          </small>
          {done && (
            <>
              <PlayOn navigate={navigate} origin={item.name} moves={moves} color={item.color} style="tal" />
              <button onClick={() => navigate('Coach', point(item.game, item.ply))}>
                Review original game
                <ArrowRight />
              </button>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

function Dashboard({ props, data }: { props: TrainingProps; data: Data }) {
  const { s, save, busy, navigate } = props;
  const [side, setSide] = useState('all'),
    [mode, setMode] = useState('all'),
    [period, setPeriod] = useState('all');
  const [sort, setSort] = useState('games'),
    [minimum, setMinimum] = useState(1),
    [chosen, select] = useState(''),
    [drill, pick] = useState(''),
    [limit, setLimit] = useState(10);
  const [message, status] = useState(''),
    [scanning, spin] = useState(false),
    [depth, setDepth] = useState(10);
  const current = useRef(props);
  current.current = props;
  const cancel = useRef<() => void>(() => {});
  useEffect(() => () => cancel.current(), []);
  const games = useMemo(() => new Map(s.games.map((g) => [g.id, g])), [s.games]);
  const rows = useMemo(
    () => data.rows.map((r) => measureGame(r, s.engineReports?.[r.id], games.get(r.id)!.pgn)),
    [data.rows, s.engineReports, games],
  );
  const filtered = useMemo(
    () =>
      rows
        .filter(
          (r) =>
            (side === 'all' || r.color === side) &&
            (mode === 'all' || r.mode === mode) &&
            (period === 'all' || r.end >= Date.now() / 1000 - Number(period) * 86400),
        )
        .sort((a, b) => b.end - a.end),
    [rows, side, mode, period],
  );
  const groups = useMemo(() => performance(filtered).ranking as Group[], [filtered]);
  const ranking = groups
    .filter((g) => g.games >= minimum)
    .sort((a, b) =>
      sort === 'rate'
        ? b.rate - a.rate
        : sort === 'accuracy'
          ? (b.accuracy ?? -1) - (a.accuracy ?? -1)
          : b.games - a.games,
    );
  const focus = ranking.find((g) => g.id === chosen);
  const viewed = focus ? filtered.filter((g) => g.name === focus.name && g.color === focus.color) : filtered;
  const results = performance(viewed);
  const queue = results.queue as Drill[];
  const active = queue.findIndex((d) => d.key === drill);
  const measured = viewed.reduce((a, g) => a + g.measured, 0),
    accurate = viewed.reduce((a, g) => a + g.accurate, 0);
  const covered = viewed.filter((r) => r.covered >= 2).length;
  const pending = viewed.filter((g) => !g.complete);
  const modes = [...new Set<string>(rows.map((g) => g.mode).filter(Boolean))];
  function reset() {
    select('');
    setLimit(10);
    status('');
  }
  function practice(key: string) {
    pick(key);
    window.scrollTo({ top: 0 });
  }
  async function scan(count: number) {
    if (scanning || busy) return;
    let alive = true,
      engine: ReturnType<typeof makeEngine> | undefined,
      finished = 0;
    cancel.current = () => {
      alive = false;
      engine?.close();
    };
    const batch = pending.slice(0, count);
    const updates: Record<string, EngineReport> = {};
    spin(true);
    status('Starting Stockfish…');
    try {
      engine = makeEngine();
      await engine.ready();
      for (const row of batch) {
        if (!alive) return;
        const game = games.get(row.id)!;
        const report = await scanOpening(
          game,
          current.current.s.engineReports?.[row.id],
          engine,
          depth,
          (i: number, n: number, d: number) =>
            status(
              'Game ' +
                (finished + 1) +
                ' / ' +
                batch.length +
                ' · Position ' +
                i +
                ' / ' +
                n +
                ' · Depth ' +
                d,
            ),
          () => alive,
        );
        if (!alive || current.current.busy) return;
        const latest = current.current.s;
        updates[row.id] = report;
        current.current.save({ ...latest, engineReports: { ...latest.engineReports, ...updates } });
        finished++;
      }
      status('Saved ' + finished + ' opening ' + (finished === 1 ? 'report.' : 'reports.'));
    } catch {
      if (alive) status('Stockfish could not complete the scan. Check the offline cache and retry.');
    } finally {
      engine?.close();
      if (alive) spin(false);
    }
  }
  if (active >= 0)
    return (
      <GameDrill
        item={queue[active]}
        key={drill}
        props={props}
        back={() => practice('')}
        next={queue.length > 1 ? () => practice(queue[(active + 1) % queue.length].key) : undefined}
      />
    );
  return (
    <>
      <div className="at-filters">
        <label>
          Side
          <select
            disabled={scanning}
            value={side}
            onChange={(e) => {
              reset();
              setSide(e.target.value);
            }}
          >
            <option value="all">Both sides</option>
            <option>White</option>
            <option>Black</option>
          </select>
        </label>
        <label>
          Time control
          <select
            disabled={scanning}
            value={mode}
            onChange={(e) => {
              reset();
              setMode(e.target.value);
            }}
          >
            <option value="all">All games</option>
            {modes.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          Period
          <select
            disabled={scanning}
            value={period}
            onChange={(e) => {
              reset();
              setPeriod(e.target.value);
            }}
          >
            <option value="all">All time</option>
            {[30, 90, 365].map((v) => (
              <option key={v} value={v}>
                {v} days
              </option>
            ))}
          </select>
        </label>
        <label>
          Minimum games in rankings
          <select
            disabled={scanning}
            value={minimum}
            onChange={(e) => {
              reset();
              setMinimum(+e.target.value);
            }}
          >
            {[1, 2, 3, 5, 10, 20].map((v) => (
              <option key={v} value={v}>
                {v} per opening
              </option>
            ))}
          </select>
        </label>
      </div>
      {data.skipped > 0 && (
        <small>
          Skipped {data.skipped} {data.skipped === 1 ? 'game' : 'games'} with missing moves, invalid moves or
          a custom starting position.
        </small>
      )}
      {focus && (
        <div className="at-tip six-between">
          <b>
            {focus.name} · {focus.color}
          </b>
          <button disabled={scanning} onClick={reset}>
            All openings <X />
          </button>
        </div>
      )}
      <div className="at-stats">
        <div>
          <small>Games</small>
          <b>{viewed.length}</b>
        </div>
        <div>
          <small>Win rate</small>
          <b>{pct(viewed.length ? viewed.filter((g) => g.result === 'win').length / viewed.length : null)}</b>
        </div>
        <div>
          <small>Opening accuracy</small>
          <b>{pct(measured ? accurate / measured : null)}</b>
        </div>
        <div>
          <small>Exercises</small>
          <b>{queue.length}</b>
        </div>
      </div>
      <div className="at-columns at-report">
        <div className="at-stack">
          <section className="card at-stack">
            <div className="six-between">
              <h2>Results by opening</h2>
              <select aria-label="Rank openings" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="games">Most played</option>
                <option value="rate">Highest win rate</option>
                <option value="accuracy">Highest accuracy</option>
              </select>
            </div>
            <small>
              Select an opening to filter your report and exercises. Win rates include draws in the game
              count.
            </small>
            <div className="at-ranks">
              {ranking.slice(0, limit).map((g) => (
                <button
                  className="at-rank"
                  key={g.id}
                  aria-pressed={g.id === chosen}
                  disabled={scanning}
                  onClick={() => {
                    status('');
                    select(g.id === chosen ? '' : g.id);
                  }}
                >
                  <span className="at-rank-title">
                    {g.name}
                    <small>
                      {g.color} · {g.games} {g.games === 1 ? 'game' : 'games'}
                    </small>
                  </span>
                  <ResultsBar group={g} />
                  <span>
                    <b>{pct(g.rate)}</b>
                    <small>Won</small>
                  </span>
                  <span>
                    <b>{pct(g.accuracy)}</b>
                    <small>Accuracy</small>
                  </span>
                </button>
              ))}
              {!ranking.length && <p>No opening meets these filters. Try fewer games or a longer period.</p>}
            </div>
            {ranking.length > limit && (
              <button onClick={() => setLimit((n) => n + 10)}>Show more openings</button>
            )}
          </section>
          <section className="card at-stack">
            <span className="six-label">
              <BarChart3 />
              First departures
            </span>
            <h2>Where the line changed</h2>
            <p>First uncovered replies after two matching plies. Reaching the end of a line is neutral.</p>
            {results.departures.slice(0, 8).map((d, i) => (
              <div className="at-division" key={i}>
                <div>
                  <b>{d.name}</b>
                  <small>
                    {d.color} · {d.owner === 'you' ? 'You' : 'Opponent'} · {d.label}
                  </small>
                </div>
                <b>×{d.count}</b>
              </div>
            ))}
            {!results.departures.length && <small>No departures found in the covered positions.</small>}
            <small>
              {covered} {covered === 1 ? 'game' : 'games'} matched at least two plies from the book or your
              saved lines. Names use matched positions first, then the imported opening label.
            </small>
          </section>
        </div>
        <div className="at-stack">
          <section className="card at-stack">
            <span className="six-label">
              <Target />
              Your practice queue
            </span>
            <h2>Replay decisions</h2>
            <p>
              Repeated positions come first. Book recall covers alternatives to your repertoire moves. Engine
              losses start at 50 centipawns.
            </p>
            <div className="at-history">
              {queue.map((item) => (
                <button
                  className="at-row"
                  key={item.key}
                  disabled={scanning}
                  onClick={() => practice(item.key)}
                >
                  <span>
                    <b>
                      {item.name} · {moveText([item.played], item.ply)}
                    </b>
                    <small>
                      {item.kind}
                      {item.kind === 'Engine loss' ? ' · ' + item.cp + ' cp' : ''} · {item.count}{' '}
                      {item.count === 1 ? 'game' : 'games'}
                    </small>
                    {s.adaptive.practice[item.key] && (
                      <small>
                        {s.adaptive.practice[item.key].clean} clean / {s.adaptive.practice[item.key].runs}{' '}
                        {s.adaptive.practice[item.key].runs === 1 ? 'attempt' : 'attempts'}
                      </small>
                    )}
                  </span>
                  {s.adaptive.practice[item.key]?.streak > 0 ? <Check /> : <ArrowRight />}
                </button>
              ))}
            </div>
            {!queue.length && (
              <p>No exercises for these games yet. Analyse the openings or practise mixed replies.</p>
            )}
            <button disabled={scanning} onClick={() => navigate('Adaptive')}>
              <BookOpen />
              Practise mixed replies
            </button>
          </section>
          <section className="card at-stack">
            <span className="six-label">
              <Cpu />
              Stockfish · Moves 1–15
            </span>
            <h2>
              {measured} measured {measured === 1 ? 'move' : 'moves'}
            </h2>
            <p>
              Opening accuracy is the share of your evaluated moves losing less than 50 centipawns. Mate
              scores and missing evaluations are excluded.
            </p>
            <small>
              {pending.length} {pending.length === 1 ? 'game needs' : 'games need'} analysis. Scans run newest
              first. Completed reports save locally. Existing partial reports keep their depth.
            </small>
            {scanning ? (
              <button
                onClick={() => {
                  cancel.current();
                  spin(false);
                  status('Scan stopped. Completed reports are saved.');
                }}
              >
                Stop scan
              </button>
            ) : (
              pending.length > 0 && (
                <>
                  <label>
                    Scan depth
                    <select value={depth} onChange={(e) => setDepth(+e.target.value)}>
                      {[8, 10, 12, 14, 16, 19].map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button className="primary" disabled={busy} onClick={() => scan(1)}>
                    Analyse next game
                  </button>
                  {pending.length > 1 && (
                    <button disabled={busy} onClick={() => scan(5)}>
                      Analyse next {Math.min(5, pending.length)} games
                    </button>
                  )}
                </>
              )
            )}
            <small role="status">{message}</small>
          </section>
        </div>
      </div>
    </>
  );
}

export function OpeningInsights(props: TrainingProps) {
  const { s, navigate } = props;
  const library = useLibrary(s);
  return (
    <div className="cd6 at-page">
      <TrainingHeading page="Performance" navigate={navigate} />
      {!s.games.length ? (
        <section className="card at-stack">
          <span className="six-label">
            <BarChart3 />
            Game library
          </span>
          <h2>Find patterns in your first 15 moves</h2>
          <p>
            Sync completed Chess.com games or import a PGN to see your win rates, opening departures and
            personal exercises.
          </p>
          <div className="six-row">
            <button className="primary" onClick={() => navigate('Settings')}>
              Import games
            </button>
            <button onClick={() => navigate('Adaptive')}>Practise mixed replies</button>
          </div>
        </section>
      ) : library.failed ? (
        <button onClick={library.retry}>Retry opening analysis</button>
      ) : !library.data ? (
        <section className="card" role="status">
          Reading opening moves…
        </section>
      ) : (
        <Dashboard props={props} data={library.data} />
      )}
    </div>
  );
}
