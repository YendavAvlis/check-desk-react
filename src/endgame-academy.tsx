import React, { useEffect, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { ArrowRight, Check, Cpu, Flag, Lightbulb, Play, RefreshCw, Undo2 } from 'lucide-react';
import { Segmented } from './controls';
import { endings, endingById } from './ending-lessons.mjs';
import {
  stepGame,
  undoGame,
  endBoard,
  endResult,
  lessonProgress,
  logAttempt,
  maxEndgamePlies,
} from './practice-model.mjs';
import { Interactive } from './interactive-board';
import { useTacticalEngine } from './tactics-engine';
import { moveText } from './adaptive-book.mjs';
import { Depth, LineBoard, Stepper } from './practice-shared';
import type { TrainingProps, Practice } from './types';

type Lesson = (typeof endings)[number];
type Props = {
  lesson: Lesson;
  props: TrainingProps;
  mode: (m: string) => void;
  next: () => void;
  reset: () => void;
  choose: (id: string) => void;
};
const notation = (l: Lesson, moves: string[]) =>
  moveText(moves, l.color === 'Black' ? 1 : 0) || 'Starting position';
function Study({ lesson: l, mode }: Props) {
  const [i, jump] = useState(0);
  const step = Math.max(0, Math.floor((i - 1) / 2));
  return (
    <div className="at-columns">
      <section className="card at-stack at-board">
        <div className="six-between">
          <b>
            {l.color} · {l.goal === 'draw' ? 'Hold the draw' : 'Play to win'}
          </b>
          <small>Guided line</small>
        </div>
        <LineBoard fen={l.fen} moves={l.moves} position={i} black={l.color === 'Black'} />
        <Stepper index={i} length={l.moves.length} change={jump} />
        <div className="at-notation">{notation(l, l.moves.slice(0, i))}</div>
      </section>
      <div className="at-stack">
        <section className="card at-stack">
          <span className="six-label">
            <Flag />
            {l.group}
          </span>
          <h2>{l.title}</h2>
          <p>{l.idea}</p>
          <div className="at-history">
            {l.steps.map((why, n) => (
              <button
                className="at-row pc-lesson"
                aria-pressed={step === n}
                key={n}
                onClick={() => jump(n * 2 + 1)}
              >
                <span>
                  <b>
                    {n + 1}
                    {l.color === 'White' ? '. ' : '… '}
                    {l.moves[n * 2]}
                  </b>
                  <small>{why}</small>
                </span>
              </button>
            ))}
          </div>
          <div className="six-row">
            <button className="primary" onClick={() => mode('test')}>
              Test yourself <ArrowRight />
            </button>
            <button onClick={() => mode('play')}>
              <Cpu />
              Play it out
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

function Recall({ lesson: l, props, mode, next, reset }: Props) {
  const { s, save, busy } = props;
  const [pos, jump] = useState(0),
    [miss, setMiss] = useState(''),
    [help, setHelp] = useState(false),
    [assisted, setAssisted] = useState(false),
    [score, setScore] = useState(0);
  const done = pos === l.moves.length,
    step = Math.floor(pos / 2),
    moves = l.moves.slice(0, pos),
    board = new Chess(l.fen);
  for (const move of moves) board.move(move);
  const last = board.history({ verbose: true }).at(-1);
  function tryMove(lan: string) {
    if (busy || done) return;
    const m = new Chess(board.fen()).move(lan);
    if (m.san !== l.moves[pos]) {
      setMiss(m.san);
      setAssisted(true);
      return;
    }
    const to = Math.min(l.moves.length, pos + 2);
    const points = score + Number(!miss && !help);
    jump(to);
    setScore(points);
    setMiss('');
    setHelp(false);
    if (to === l.moves.length)
      save({
        ...s,
        practice: logAttempt(s.practice, 'EndgameAcademy', l.id, points, l.steps.length, assisted),
      });
  }
  return (
    <div className="at-columns">
      <section className="card at-stack at-board">
        <div className="six-between">
          <b>{done ? 'Line complete' : l.color + ' to move'}</b>
          <small>
            {Math.ceil(pos / 2)} / {l.steps.length} decisions
          </small>
        </div>
        <Interactive
          fen={board.fen()}
          black={l.color === 'Black'}
          disabled={done || busy}
          lastMove={last ? [last.from, last.to] : undefined}
          onMove={tryMove}
        />
        <div role="status" className="at-tip">
          {done
            ? score + ' / ' + l.steps.length + ' independent decisions'
            : help
              ? 'Try ' + l.moves[pos] + '. ' + l.steps[step]
              : miss
                ? miss + ' differs from this lesson. Try again or test it against Stockfish.'
                : pos
                  ? 'Opponent played ' + moves.at(-1) + '. Find the next move.'
                  : 'Recall the technique from the lesson.'}
        </div>
        <div className="six-row">
          {!done && (
            <button
              disabled={help}
              onClick={() => {
                setHelp(true);
                setAssisted(true);
              }}
            >
              <Lightbulb />
              Hint
            </button>
          )}
          <button onClick={reset}>
            <RefreshCw />
            Retry lesson
          </button>
          {done && (
            <button className="primary" onClick={next}>
              Next lesson <ArrowRight />
            </button>
          )}
        </div>
      </section>
      <section className="card at-stack">
        <span className="six-label">
          <Flag />
          {l.group}
        </span>
        <h2>{l.title}</h2>
        <p>
          {l.goal === 'draw' ? 'Hold the draw' : 'Play for a win'} as {l.color}. This test follows one
          illustrative line. A different move can still be good.
        </p>
        <div className="at-notation">{notation(l, moves)}</div>
        {pos > 0 && <p>{l.steps[Math.ceil(pos / 2) - 1]}</p>}
        {done && (
          <p className="at-tip">
            {assisted ? 'Return to this position in 10 minutes.' : 'Clean run. Your progress is saved.'}
          </p>
        )}
        <button onClick={() => mode('play')}>
          <Cpu />
          Play against Stockfish
        </button>
      </section>
    </div>
  );
}

function Live({ lesson: l, props, choose }: Props) {
  const { s, busy, save } = props;
  const game = s.practice.play,
    p = game?.id === l.id ? game : null;
  const [depth, setDepth] = useState(game?.depth || 10),
    [active, setActive] = useState(false);
  const b = p ? endBoard(p) : new Chess(l.fen),
    h = b.history({ verbose: true }),
    last = h.at(-1);
  const result = p ? endResult(b, l, h.length) : null;
  const mine = b.turn() === (l.color === 'White' ? 'w' : 'b');
  const running = active && !!p && !result && !busy;
  const fen = b.fen();
  const engine = useTacticalEngine([fen], depth, running && !mine, 'ending-' + l.id + '-' + h.length);
  const processed = useRef<typeof p>(null);
  const best = engine.results?.[0]?.best;
  function update(practice: Practice) {
    if (!busy) save({ ...s, practice });
  }
  useEffect(() => {
    if (!running || mine || !best || !p || processed.current === p) return;
    processed.current = p;
    update(stepGame(s.practice, best, true));
  }, [running, mine, best, p]);
  function start() {
    if (busy) return;
    if (
      game &&
      !endResult(endBoard(game), endingById(game.id), game.moves.length) &&
      !confirm('Replace your saved endgame with a new game?')
    )
      return;
    update({ ...s.practice, play: { id: l.id, moves: [], depth, assisted: false } });
    setActive(true);
  }
  function resume() {
    if (!p) return;
    if (depth !== p.depth) update({ ...s.practice, play: { ...p, depth } });
    setActive(true);
  }
  return (
    <div className="at-columns">
      <section className="card at-stack at-board">
        <div className="six-between">
          <b>
            {result
              ? result.label
              : !p
                ? 'Starting position'
                : !active
                  ? 'Game paused'
                  : mine
                    ? 'Your move · ' + l.color
                    : 'Stockfish to move'}
          </b>
          <small>
            {h.length} / {maxEndgamePlies} half-moves
          </small>
        </div>
        <Interactive
          fen={fen}
          black={l.color === 'Black'}
          disabled={!running || !mine}
          onMove={(lan) => {
            if (running && mine) update(stepGame(s.practice, lan, false));
          }}
          lastMove={last ? [last.from, last.to] : undefined}
        />
        {p && !result && (
          <div className="six-row">
            <button disabled={busy} onClick={() => (active ? setActive(false) : resume())}>
              {active ? 'Pause' : 'Resume endgame'}
            </button>
            <button disabled={busy || !h.length} onClick={() => update({ ...s.practice, play: undoGame(p) })}>
              <Undo2 />
              Take back
            </button>
          </div>
        )}
        {running && engine.error && (
          <>
            <p role="alert">{engine.error}</p>
            <button onClick={engine.retry}>Retry reply</button>
          </>
        )}
        {result && (
          <p role="status" className="at-tip">
            {result.success ? 'Goal reached.' : 'Goal missed.'} {result.label}.{' '}
            {p?.assisted ? 'Played with takebacks.' : ''}
          </p>
        )}
      </section>
      <section className="card at-stack">
        <span className="six-label">
          <Cpu />
          Local Stockfish
        </span>
        <h2>{l.title}</h2>
        <p>
          Play as {l.color} and {l.goal === 'win' ? 'win by checkmate' : 'draw or win'}. Try any legal
          continuation.
        </p>
        <Depth depth={depth} change={setDepth} disabled={!!running} />
        <div className="at-notation">
          {notation(
            l,
            h.map((m) => m.san),
          )}
        </div>
        {game && !p && (
          <button onClick={() => choose(game.id)}>Open saved board · {endingById(game.id)?.title}</button>
        )}
        {(!running || result) && (
          <button className={!p || result ? 'primary' : ''} disabled={busy} onClick={start}>
            <Play />
            {p ? 'Restart endgame' : 'Start endgame'}
          </button>
        )}
        <small>
          Each move saves locally. Leave or pause to stop the engine. One game can be resumed, and takebacks
          mark it as assisted.
        </small>
      </section>
    </div>
  );
}

export function EndgameAcademy(props: TrainingProps) {
  const { s, target, navigate } = props;
  const [id, choose] = useState(endingById(target)?.id || endings[0].id),
    [view, mode] = useState(endingById(target) ? 'test' : 'study'),
    [attempt, again] = useState(0);
  const lesson = endingById(id)!;
  const stats = endings.map((l) => lessonProgress(s.practice, 'EndgameAcademy', l.id));
  const passed = stats.filter((s) => s.passed).length,
    index = endings.indexOf(lesson);
  const Component = view === 'study' ? Study : view === 'test' ? Recall : Live;
  return (
    <>
      <div className="pc-controls pc-lessons">
        <label>
          Endgame lesson
          <select value={id} onChange={(e) => choose(e.target.value)}>
            {[...new Set(endings.map((l) => l.group))].map((g) => (
              <optgroup key={g} label={g}>
                {endings
                  .filter((l) => l.group === g)
                  .map((l) => (
                    <option key={l.id} value={l.id}>
                      {stats[endings.indexOf(l)].passed ? '✓ ' : ''}
                      {l.title}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>
        <Segmented
          label="Lesson mode"
          value={view}
          onChange={mode}
          options={[
            { value: 'study', label: 'Study' },
            { value: 'test', label: 'Test' },
            { value: 'play', label: 'Play' },
          ]}
        />
      </div>
      <Component
        key={id + attempt}
        lesson={lesson}
        choose={choose}
        props={props}
        mode={mode}
        next={() => {
          choose(endings[(index + 1) % endings.length].id);
          mode('study');
          window.scrollTo(0, 0);
        }}
        reset={() => again(attempt + 1)}
      />
      <section className="card at-stack">
        <div className="six-between">
          <h2>Academy progress</h2>
          <b>
            {passed} / {endings.length} clean lessons
          </b>
        </div>
        <progress className="pc-progress" value={passed} max={endings.length} />
        <div className="six-row">
          {s.practice.play && view !== 'play' && (
            <button
              onClick={() => {
                choose(s.practice.play!.id);
                mode('play');
                window.scrollTo(0, 0);
              }}
            >
              Saved board · {endingById(s.practice.play.id)?.title}
            </button>
          )}
          <button onClick={() => navigate('Advanced', 'Endgames')}>
            Classic endgame drills <ArrowRight />
          </button>
        </div>
      </section>
    </>
  );
}
