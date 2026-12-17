import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Play, Pause, Flag, Plus, ExternalLink } from 'lucide-react';
import { Interactive } from './interactive-board';
import { Segmented } from './controls';
import { makeEngine } from './live-engine';
import { EngineLab } from './engine-lab';
import { date, uid } from './model.mjs';
import { MoveEntry, type TalProps } from './tal-practice';
import {
  newMatch,
  matchBoard,
  advanceMatch,
  pauseMatch,
  includeGame,
  clockLabel,
  clocks,
  LIMIT,
} from './tal-match.mjs';
import type { Game, State, TalMatch } from './types';

function Clocks({ match }: { match: TalMatch }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (match.since === null) return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [match.since]);
  const left = clocks(match, now);
  return (
    <div className="tal-clocks">
      {['White', 'Black'].map((side, i) => (
        <div key={side} className={match.moves.length % 2 === i ? 'on' : ''}>
          <small>
            {side} · {match.color === side ? 'You' : 'Stockfish'}
          </small>
          <b>{clockLabel(left[i])}</b>
        </div>
      ))}
    </div>
  );
}

function LocalGame({ tal, update, busy }: TalProps) {
  const m = tal.match!;
  const [error, setError] = useState('');
  const c = useMemo(() => matchBoard(m), [m.moves]),
    fen = c.fen();
  const active = m.since !== null;
  const mine = (c.turn() === 'w') === (m.color === 'White');
  const last = c.history({ verbose: true }).at(-1);
  const playRef = useRef<(action: string) => void>(() => {});
  const pauseRef = useRef<() => void>(() => {});
  // One clock/worker may commit a turn. Guard against a timeout and an engine
  // answer racing one another or firing after a pause.
  const committed = useRef<TalMatch | null>(null);
  const change = (action: string) => {
    if (busy || committed.current === m) return;
    const r = advanceMatch(m, action);
    if (r.match === m) return;
    committed.current = m;
    update(r.game ? includeGame(tal, r.game, true) : { ...tal, match: r.match });
  };
  playRef.current = change;
  pauseRef.current = () => {
    if (committed.current === m || busy || !active) return;
    committed.current = m;
    update({ ...tal, match: pauseMatch(m) });
  };
  useEffect(() => {
    if (!active || busy) return;
    const hide = () => {
      if (document.hidden) pauseRef.current();
    };
    document.addEventListener('visibilitychange', hide);
    const poll = window.setInterval(() => {
      if (clocks(m, Date.now()).includes(0)) playRef.current('tick');
    }, 150);
    let alive = true,
      engine: ReturnType<typeof makeEngine> | undefined;
    async function reply() {
      try {
        engine = makeEngine();
        await engine.ready();
        if (!alive) return;
        const result: any = await engine.evaluate(fen, m.depth, () => {});
        if (alive) playRef.current(result.best);
      } catch {
        if (alive) {
          setError('The engine stopped. Check the offline download and resume to retry.');
          pauseRef.current();
        }
      }
    }
    if (clocks(m, Date.now()).includes(0)) playRef.current('tick');
    else if (document.hidden) hide();
    else if (!mine) void reply();
    return () => {
      alive = false;
      engine?.close();
      clearInterval(poll);
      document.removeEventListener('visibilitychange', hide);
    };
  }, [m, active, busy, fen, mine]);
  return (
    <div className="tal-columns">
      <section className="card tal-board-card">
        <Clocks match={m} />
        <Interactive
          fen={fen}
          black={m.color === 'Black'}
          lastMove={last ? [last.from, last.to] : []}
          disabled={busy || !active || !mine}
          onMove={change}
        />
        <div role="status">
          {!active ? 'Practice paused' : mine ? 'Your move' : 'Stockfish is thinking…'}
          {c.inCheck() ? ' · Check' : ''}
        </div>
        <MoveEntry fen={fen} disabled={busy || !active || !mine} play={change} />
      </section>
      <section className="card tal-panel">
        <div className="tal-meta">Rapid 30 · Game {tal.rapid.length + 1}</div>
        <h2>Local practice · 10+0</h2>
        <p>
          Stockfish at depth {m.depth}. No hints during play. Changing screens or hiding the app pauses this
          practice game.
        </p>
        <div className="tal-toolbar">
          {active ? (
            <button disabled={busy} onClick={() => pauseRef.current()}>
              <Pause />
              Pause
            </button>
          ) : (
            <button
              className="primary"
              disabled={busy}
              onClick={() => {
                setError('');
                update({ ...tal, match: { ...m, since: Date.now() } });
              }}
            >
              <Play />
              Resume
            </button>
          )}
          <button
            disabled={busy}
            onClick={() => {
              if (
                !confirm(
                  m.moves.length
                    ? 'Resign this practice game? This counts as a loss.'
                    : 'Cancel this unplayed game?',
                )
              )
                return;
              if (!m.moves.length) update({ ...tal, match: null });
              else change('resign');
            }}
          >
            <Flag />
            {m.moves.length ? 'Resign' : 'Cancel'}
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
        <h3>Moves</h3>
        <div className="tal-movelist">
          {m.moves.map((san, i) => (
            <span key={i}>
              {i % 2 === 0 ? i / 2 + 1 + '. ' : ''}
              {san}
            </span>
          ))}
          {!m.moves.length && <small>Moves appear here as you play.</small>}
        </div>
      </section>
    </div>
  );
}

type RapidProps = TalProps & { onCoach:(id:string)=>void;s: State; save: (s: State) => void; review: (g: Game) => void };
export function Rapid({ s, tal, save, update, review, busy, onCoach }: RapidProps) {
  const [color, setColor] = useState('White'),
    [depth, setDepth] = useState('3'),
    [chosen, setChosen] = useState('');
  const [analyze, setAnalyze] = useState<Game | null>(null);
  const all = useMemo(() => new Map(s.games.map((g) => [g.id, g])), [s.games]);
  const eligible = useMemo(() => {
    const used = new Set(tal.rapid.map((r) => r.id));
    return s.games.filter((g) => g.mode === 'rapid' && !used.has(g.id)).sort((a, b) => b.end - a.end);
  }, [s.games, tal.rapid]);
  const selection = eligible.find((g) => g.id === chosen) || eligible[0];
  const rows = tal.rapid.map(({ id, game }) => ({ id, local: !!game, game: game || all.get(id) }));
  const count = rows.length,
    reviewed = rows.filter((r) => s.reviews[r.id]?.reviewed).length;
  if (tal.match) return <LocalGame tal={tal} update={update} busy={busy} />;
  if (analyze)
    return (
      <div className="tal-panel">
        <button className="tal-flat" onClick={() => setAnalyze(null)}>
          <ArrowLeft /> Back to Rapid 30
        </button>
        <EngineLab onCoach={onCoach}
          games={[analyze]}
          initialGameId={analyze.id}
          reports={s.engineReports || {}}
          busy={busy}
          onReview={review}
          onSave={(id, r) => {
            if (!busy) save({ ...s, engineReports: { ...s.engineReports, [id]: r } });
          }}
        />
      </div>
    );
  return (
    <div className="tal-panel">
      <section className="card tal-panel">
        <div className="tal-between">
          <h2>{count === LIMIT ? 'Thirty games played' : 'Your 30-game challenge'}</h2>
          <b>
            {count} / {LIMIT} played · {reviewed} reviewed
          </b>
        </div>
        <div
          className="tal-track"
          role="img"
          aria-label={count + ' played, ' + reviewed + ' reviewed out of 30 games'}
        >
          {Array.from({ length: LIMIT }, (_, i) => (
            <i key={i} className={rows[i] ? (s.reviews[rows[i].id]?.reviewed ? 'reviewed' : 'played') : ''} />
          ))}
        </div>
        <p>
          Try a creative candidate in each rapid game. Afterward, record the critical move, the opponent’s
          strongest defense and what you would change. Then check your line with Stockfish.
        </p>
      </section>
      {count < LIMIT && (
        <div className="tal-pair">
          <section className="card tal-panel">
            <div className="tal-meta">Offline · Unrated</div>
            <h2>Play Stockfish · 10+0</h2>
            <Segmented
              label="Your pieces"
              value={color}
              onChange={setColor}
              options={['White', 'Black'].map((value) => ({ value, label: value }))}
            />
            <Segmented
              label="Engine depth"
              value={depth}
              onChange={setDepth}
              options={['3', '6', '10'].map((value) => ({ value, label: value }))}
            />
            <small>
              Ten minutes per side, no increment. Finished practice games count here only. They stay out of
              rating and performance reports.
            </small>
            <button
              className="primary"
              disabled={busy}
              onClick={() => update({ ...tal, match: newMatch('tal-local-' + uid(), color, +depth) })}
            >
              <Play /> Start 10+0
            </button>
          </section>
          <section className="card tal-panel">
            <div className="tal-meta">Game library</div>
            <h2>Add a completed rapid game</h2>
            {selection ? (
              <>
                <label>
                  Choose a game
                  <select value={selection.id} onChange={(e) => setChosen(e.target.value)}>
                    {eligible.map((g) => (
                      <option key={g.id} value={g.id}>
                        {date(g.end)} · {g.opponent} · {g.result} · {g.time || 'rapid'}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  disabled={busy}
                  onClick={() => {
                    update(includeGame(tal, selection));
                    setChosen('');
                  }}
                >
                  <Plus /> Add to challenge
                </button>
              </>
            ) : (
              <p>No unused rapid games. Sync completed games with Chess.com or import a PGN in Settings.</p>
            )}
            <a href="https://www.chess.com/play/online" target="_blank" rel="noreferrer">
              Play online <ExternalLink size={15} />
            </a>
            <small>Choose 10+0 online. Come back after the game to sync and review it.</small>
          </section>
        </div>
      )}
      <section className="card tal-panel">
        <h2>Challenge journal</h2>
        {!count && <p>Your first game will appear here. Each game counts once.</p>}
        {rows
          .slice()
          .reverse()
          .map(({ id, game: g, local }, i) => (
            <div className="tal-journal" key={id}>
              <div>
                <b>
                  {count - i}. {g ? g.opponent : 'Unavailable game'}
                </b>
                {g && (
                  <small>
                    {date(g.end)} · {g.color} · {g.result} · {local ? g.opening : 'Imported'}
                  </small>
                )}
                {s.reviews[id]?.lesson && <p>{s.reviews[id].lesson}</p>}
              </div>
              <div className="tal-inline">
                {g && (
                  <button disabled={busy} onClick={() => review(g)}>
                    {s.reviews[id]?.reviewed ? (
                      <>
                        <CheckCircle2 /> Reviewed
                      </>
                    ) : (
                      'Self-review'
                    )}
                  </button>
                )}
                {g?.pgn && (
                  <button disabled={busy} onClick={() => setAnalyze(g)}>
                    Analyze
                  </button>
                )}
                {!local && (
                  <button
                    disabled={busy}
                    onClick={() => update({ ...tal, rapid: tal.rapid.filter((r) => r.id !== id) })}
                  >
                    Unlink
                  </button>
                )}
              </div>
            </div>
          ))}
      </section>
    </div>
  );
}
