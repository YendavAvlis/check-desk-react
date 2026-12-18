import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import {
  Crown,
  Cpu,
  Play,
  History,
  ChevronLeft,
  ChevronRight,
  Download,
  Undo2,
  Pause,
  Flag,
  FlipVertical,
  RotateCcw,
} from 'lucide-react';
import { makeEngine, terminalEval } from './live-engine';
import { formatEval, moveLoss } from './engine-model.mjs';
import { uid } from './model.mjs';
import { Segmented } from './controls';
import { moveText } from './adaptive-book.mjs';
import { TrainingHeading, PracticeBoard, continuation } from './adaptive-ui';
import {
  levels,
  boardAfter,
  newSpar,
  advanceSpar,
  undoSpar,
  endSpar,
  playerSide,
  rankOptions,
  selectReply,
  sparPgn,
} from './sparring-model.mjs';
import type { TrainingProps, SparResult, SparGame, EngineEval, AdaptiveProgress } from './types';

const label = (m: SparGame) => (m.style === 'tal' ? 'Tal style' : 'Stockfish');
const levelOf = (id: string) => levels.find((l) => l.id === id)!;
type Choice = EngineEval & {
  san: string;
  tags: string[];
  viable: boolean;
  move: string;
  force: number;
  score: number;
  loss: number;
  weight: number;
};
type Search = { key: string; ranked?: Choice[]; played?: EngineEval; error?: string };
function useCandidates(fen: string, level: string, identity: string, active: boolean, actual = '') {
  const [state, setState] = useState<Search>({ key: '' }),
    [nonce, retry] = useState(0);
  const key = JSON.stringify([identity, fen, level, actual, nonce]);
  useEffect(() => {
    if (!active) return;
    let alive = true,
      engine: ReturnType<typeof makeEngine> | undefined;
    async function run() {
      try {
        const b = new Chess(fen),
          count = Math.min(5, b.moves().length);
        if (!count) throw Error('No legal moves.');
        const depth = levelOf(level).depth;
        engine = makeEngine();
        await engine.ready();
        if (!alive) return;
        const lines = await engine.candidates(fen, depth, count);
        if (!alive) return;
        const ranked: Choice[] = rankOptions(fen, lines, level);
        let played: EngineEval | undefined;
        if (actual) {
          const m = b.move(actual);
          played = ranked.find((r) => r.move === m.lan);
          if (!played)
            played =
              terminalEval(b) ||
              (b.isDraw()
                ? { kind: 'cp', value: 0, depth: 0, pv: [] }
                : await engine.evaluate(b.fen(), depth, () => {}));
        }
        if (alive) setState({ key, ranked, played });
      } catch {
        if (alive)
          setState({
            key,
            error: 'Stockfish could not finish the search. Check the offline cache and retry.',
          });
      } finally {
        engine?.close();
      }
    }
    const timer = window.setTimeout(run, 130);
    return () => {
      alive = false;
      clearTimeout(timer);
      engine?.close();
    };
  }, [active, key]);
  const current = active && state.key === key ? state : undefined;
  return {
    key,
    ranked: current?.ranked,
    played: current?.played,
    error: current?.error,
    retry: () => retry((n) => n + 1),
  };
}

function exportPgn(m: SparResult) {
  const url = URL.createObjectURL(new Blob([sparPgn(m)], { type: 'application/x-chess-pgn' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'chess-desk-sparring-' + m.at + '.pgn';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function Comparison({
  m,
  back,
  replay,
}: {
  m: SparResult;
  back: () => void;
  replay: (moves: string[]) => void;
}) {
  const turns = m.moves.map((_, i) => i).filter((i) => i >= m.start && i % 2 === Number(m.color === 'Black'));
  const [index, setIndex] = useState(0),
    [path, setPath] = useState<string[]>([]);
  const ply = turns[index],
    actual = m.moves[ply],
    moves = m.moves.slice(0, ply ?? m.moves.length);
  const b = boardAfter(moves),
    fen = b.fen();
  const search = useCandidates(fen, m.level, m.id + '-review-' + ply, !!actual, actual);
  const ranked = search.ranked,
    top = ranked?.[0];
  const other =
    ranked
      ?.filter((r) => r.san !== actual && r.viable)
      .sort((a, b) => b.force - a.force || b.score - a.score)[0] || ranked?.find((r) => r.san !== actual);
  const loss = moveLoss(top, search.played, b.turn());
  function select(n: number) {
    setIndex(n);
    setPath([]);
  }
  function preview(r: Choice) {
    const c = new Chess(fen);
    setPath(r.pv.slice(0, 5).map((lan) => c.move(lan).san));
  }
  return (
    <div className="at-stack">
      <div className="six-between">
        <button onClick={back}>
          <ChevronLeft />
          New session
        </button>
        <button onClick={() => exportPgn(m)}>
          <Download />
          Export PGN
        </button>
      </div>
      <div className="at-columns">
        <section className="card at-stack at-board">
          <div className="six-between">
            <b>
              {path.length
                ? 'Candidate line'
                : actual
                  ? 'Before ' + moveText([actual], ply)
                  : 'Final position'}
            </b>
            <small>
              {m.color} · {label(m)}
            </small>
          </div>
          <PracticeBoard disabled color={m.color} moves={[...moves, ...path]} />
          {path.length > 0 && <button onClick={() => setPath([])}>Return to decision</button>}
          {actual && (
            <div className="at-stepper">
              <button aria-label="Previous decision" disabled={index === 0} onClick={() => select(index - 1)}>
                <ChevronLeft />
              </button>
              <select
                aria-label="Your move to compare"
                value={index}
                onChange={(e) => select(+e.target.value)}
              >
                {turns.map((t, i) => (
                  <option value={i} key={t}>
                    {moveText([m.moves[t]], t)} · {i + 1} / {turns.length}
                  </option>
                ))}
              </select>
              <button
                aria-label="Next decision"
                disabled={index + 1 === turns.length}
                onClick={() => select(index + 1)}
              >
                <ChevronRight />
              </button>
            </div>
          )}
          {actual && (
            <button onClick={() => replay(moves)}>
              <RotateCcw />
              Retry this position
            </button>
          )}
        </section>
        <div className="at-stack">
          <section className="card at-stack">
            <span className="six-label">
              <Crown />
              Game review
            </span>
            <h2>
              {m.reason} · {m.result}
            </h2>
            <p>
              {m.origin} · {levelOf(m.level).name}
            </p>
            {!actual ? (
              <p>This session ended before you made a move. Start another session to compare decisions.</p>
            ) : search.error ? (
              <>
                <p role="alert">{search.error}</p>
                <button onClick={search.retry}>Retry comparison</button>
              </>
            ) : !top ? (
              <p role="status">Comparing your move with Stockfish candidates…</p>
            ) : (
              <div className="at-stack at-compare" role="status">
                <div className="at-tip at-stack">
                  <div className="six-between">
                    <b>Your move · {actual}</b>
                    <strong>{formatEval(search.played)}</strong>
                  </div>
                  <p>
                    {top.san === actual
                      ? 'You played the engine’s first choice.'
                      : loss !== null
                        ? 'Estimated loss of ' + loss + ' cp against ' + top.san + '.'
                        : 'Check the forced mate in the candidate lines.'}
                  </p>
                </div>
                {other && (
                  <div className="at-tip at-stack">
                    <div className="six-between">
                      <b>
                        {other.viable && other.force > 0 ? 'Attacking alternative' : 'Alternative'} ·{' '}
                        {other.san}
                      </b>
                      <strong>{formatEval(other)}</strong>
                    </div>
                    <p>
                      {other.tags.join(' · ') || 'A quieter candidate.'}{' '}
                      {!other.viable && 'Outside this level’s evaluation limit.'}
                    </p>
                    <div className="at-notation">{continuation(fen, other.pv, 5)}</div>
                    <button onClick={() => preview(other)}>Show line on board</button>
                  </div>
                )}
                {!other && <p>Only one legal move.</p>}
                <small>
                  White evaluation · depth {top.depth}. A positive score favours White. The comparison uses
                  the game’s difficulty.
                </small>
                <details>
                  <summary>All engine candidates</summary>
                  {ranked?.map((r) => (
                    <button className="at-row" key={r.move} onClick={() => preview(r)}>
                      {r.san} · {formatEval(r)} · {r.tags.join(', ') || 'Quiet move'}
                    </button>
                  ))}
                </details>
              </div>
            )}
          </section>
          <section className="card at-stack">
            <h3>Game score</h3>
            <p className="at-notation">{moveText(m.moves) || 'No moves played'}</p>
          </section>
        </div>
      </div>
    </div>
  );
}

function Playing({
  match,
  progress,
  update,
  busy,
  paused,
  setPaused,
}: {
  match: SparGame;
  progress: AdaptiveProgress;
  update: (p: AdaptiveProgress) => void;
  busy: boolean;
  paused: boolean;
  setPaused: (p: boolean) => void;
}) {
  const board = useMemo(() => boardAfter(match.moves), [match.moves]);
  const mine = board.turn() === playerSide(match.color),
    undo = undoSpar(match);
  const [flip, setFlip] = useState(false),
    [last, setLast] = useState(''),
    [ask, setAsk] = useState(false);
  const identity = match.id + '-' + match.moves.length;
  const search = useCandidates(board.fen(), match.level, identity, !paused && !mine && !busy && !ask);
  const consumed = useRef('');
  useEffect(() => {
    if (!search.ranked || consumed.current === search.key || mine || paused || busy || ask) return;
    consumed.current = search.key;
    const reply: Choice = selectReply(search.ranked, match.style);
    setLast(reply.san + ' · ' + (reply.tags.join(' · ') || 'Positional move'));
    update(advanceSpar(progress, reply.move, 'engine'));
  }, [search.key, search.ranked, mine, paused, busy, ask]);
  function play(lan: string) {
    if (!mine || busy || paused || ask) return;
    consumed.current = '';
    setLast('');
    update(advanceSpar(progress, lan, 'player'));
  }
  return (
    <div className="at-columns">
      <section className="card at-stack at-board">
        <div className="six-between">
          <b>
            {paused ? 'Game paused' : mine ? 'Your move · ' + match.color : label(match) + ' is thinking…'}
          </b>
          <small>
            Move {board.moveNumber()}
            {board.inCheck() ? ' · Check' : ''}
          </small>
        </div>
        <PracticeBoard
          moves={match.moves}
          color={match.color}
          flipped={flip}
          disabled={busy || !mine || paused || ask}
          onMove={play}
        />
        {search.error ? (
          <div role="alert">
            <p>{search.error}</p>
            <button onClick={search.retry}>Retry reply</button>
          </div>
        ) : (
          <p className="at-tip" role="status">
            {paused
              ? 'Saved on this device. Resume when ready.'
              : last || (!mine ? 'Searching candidate moves…' : 'Play a move to continue.')}
          </p>
        )}
        <div className="six-row">
          <button
            className={paused ? 'primary' : ''}
            disabled={busy || ask}
            onClick={() => setPaused(!paused)}
          >
            {paused ? (
              <>
                <Play />
                Resume game
              </>
            ) : (
              <>
                <Pause />
                Pause
              </>
            )}
          </button>
          <button
            disabled={busy || !undo || ask}
            onClick={() => {
              consumed.current = '';
              setLast('');
              update({ ...progress, match: undo });
            }}
          >
            <Undo2 />
            Take back
          </button>
          <button onClick={() => setFlip((v) => !v)}>
            <FlipVertical />
            Flip board
          </button>
        </div>
      </section>
      <div className="at-stack">
        <section className="card at-stack">
          <span className="six-label">
            {match.style === 'tal' ? <Crown /> : <Cpu />}
            {label(match)} · {levelOf(match.level).name}
          </span>
          <h2>{match.origin}</h2>
          <p className="at-notation">{moveText(match.moves) || 'Starting position'}</p>
          <small>
            Each move is saved locally. Leaving the screen pauses the session. Practice results stay separate
            from your imported games.
          </small>
          <button disabled={busy || ask} onClick={() => update(endSpar(progress))}>
            <History />
            Finish & review
          </button>
          {ask ? (
            <div className="at-tip at-stack">
              <b>Resign this game?</b>
              <div className="six-row">
                <button disabled={busy} onClick={() => update(endSpar(progress, true))}>
                  Confirm resignation
                </button>
                <button onClick={() => setAsk(false)}>Keep playing</button>
              </div>
            </div>
          ) : (
            <button onClick={() => setAsk(true)}>
              <Flag />
              Resign
            </button>
          )}
        </section>
      </div>
    </div>
  );
}

export function Sparring({ s, save, busy, target, navigate }: TrainingProps) {
  const progress = s.adaptive;
  const [seed, setSeed] = useState<{ moves: string[]; origin: string; color: string; style: string }>(() =>
    target ? JSON.parse(target) : { moves: [], origin: 'Starting position', color: 'White', style: 'tal' },
  );
  const [level, setLevel] = useState('advanced'),
    [review, setReview] = useState(''),
    [paused, setPaused] = useState(!!progress.match);
  const selected = progress.history.find((m) => m.id === review);
  function update(next: AdaptiveProgress) {
    if (busy) return;
    if (!next.match && progress.match) setReview(next.history[0].id);
    save({ ...s, adaptive: next });
  }
  function begin(
    moves = seed.moves,
    color = seed.color,
    style = seed.style,
    strength = level,
    origin = seed.origin,
  ) {
    if (busy || progress.match) return;
    const match = newSpar(uid(), color, style, strength, moves, origin);
    setReview('');
    setPaused(false);
    update({ ...progress, match });
  }
  return (
    <div className="cd6 at-page">
      <TrainingHeading page="Spar" navigate={navigate} />
      {progress.match ? (
        <>
          {target && paused && (
            <p className="at-tip">
              A game is already saved. Finish it and choose New session to start from {seed.origin}.
            </p>
          )}
          <Playing
            key={progress.match.id}
            match={progress.match}
            progress={progress}
            update={update}
            busy={busy}
            paused={paused}
            setPaused={setPaused}
          />
        </>
      ) : selected ? (
        <Comparison
          key={selected.id}
          m={selected}
          back={() => setReview('')}
          replay={(moves) =>
            begin(
              moves,
              selected.color,
              selected.style,
              selected.level,
              'Retry · move ' + (Math.floor(moves.length / 2) + 1),
            )
          }
        />
      ) : (
        <div className="at-columns">
          <section className="card at-stack at-board">
            <div className="six-between">
              <h2>{seed.origin}</h2>
              {seed.moves.length > 0 && (
                <button onClick={() => setSeed({ ...seed, moves: [], origin: 'Starting position' })}>
                  Reset position
                </button>
              )}
            </div>
            <PracticeBoard moves={seed.moves} color={seed.color} disabled />
            {seed.moves.length > 0 && <p className="at-notation">{moveText(seed.moves)}</p>}
          </section>
          <div className="at-stack">
            <section className="card at-stack">
              <span className="six-label">
                <Crown />
                Local Stockfish
              </span>
              <h2>Choose your opponent</h2>
              <Segmented
                label="Playing style"
                value={seed.style}
                onChange={(style) => setSeed({ ...seed, style })}
                options={[
                  { value: 'tal', label: 'Tal style' },
                  { value: 'classic', label: 'Stockfish' },
                ]}
              />
              <p>
                {seed.style === 'tal'
                  ? 'A Tal-inspired partner looks for checks, king pressure and tactical material offers among up to five engine choices. It can play differently from Tal himself.'
                  : 'Stockfish chooses its highest evaluated move at the selected depth.'}
              </p>
              <Segmented
                label="Play as"
                value={seed.color}
                onChange={(color) => setSeed({ ...seed, color })}
                options={[
                  { value: 'White', label: 'White' },
                  { value: 'Black', label: 'Black' },
                ]}
              />
              <label>
                Difficulty
                <select value={level} onChange={(e) => setLevel(e.target.value)}>
                  {levels.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} · depth {l.depth}
                    </option>
                  ))}
                </select>
              </label>
              {seed.style === 'tal' && (
                <small>
                  Considers moves within {levelOf(level).budget} centipawns of the best choice. Forced mates
                  take priority.
                </small>
              )}
              <button className="primary" disabled={busy} onClick={() => begin()}>
                <Play />
                Start sparring
              </button>
            </section>
            <section className="card at-stack">
              <span className="six-label">
                <History />
                Recent sessions
              </span>
              {!progress.history.length ? (
                <p>
                  Finish a game to compare your decisions with attacking alternatives. Your latest 20 sessions
                  stay here.
                </p>
              ) : (
                <div className="at-history">
                  {progress.history.map((g) => (
                    <button className="at-row" key={g.id} onClick={() => setReview(g.id)}>
                      <span>
                        <b>
                          {label(g)} · {g.color}
                        </b>
                        <small>
                          {new Date(g.at).toLocaleDateString()} · {g.moves.length - g.start} plies ·{' '}
                          {g.reason}
                        </small>
                      </span>
                      <b>{g.result}</b>
                      <ChevronRight />
                    </button>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
