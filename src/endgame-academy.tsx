import { parts } from './silman-course.mjs';
import { workbook, questionById } from './endgame-workbook.mjs';
import './silman.css';
import React, { useEffect, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { ArrowRight, BookOpen, Check, Cpu, Flag, Lightbulb, Play, RefreshCw, Undo2 } from 'lucide-react';
import { Segmented } from './controls';
import { course as endings, endingById } from './ending-lessons.mjs';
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

const Reader = React.lazy(() => import('./course-reader'));
type Prompt = (typeof workbook)[number];

function WorkbookBoard({
  item,
  props,
  read,
  next,
}: {
  item: Prompt;
  props: TrainingProps;
  read: (n: number) => void;
  next: () => void;
}) {
  const { s, save, busy } = props;
  const [moves, setMoves] = useState<string[]>([]),
    [shown, show] = useState(false),
    [pos, jump] = useState(0);
  const game = new Chess(item.fen);
  moves.forEach((m) => game.move(m));
  const last = game.history({ verbose: true }).at(-1);
  const mark = s.practice.workbook?.[item.id];
  const black = item.fen.split(' ')[1] === 'b';
  const ours = moveText(moves, black ? 1 : 0);
  function grade(value: 'solved' | 'retry') {
    save({ ...s, practice: { ...s.practice, workbook: { ...s.practice.workbook, [item.id]: value } } });
  }
  return (
    <div className="at-columns">
      <section className="card at-stack at-board">
        <div className="six-between">
          <b>
            {shown
              ? 'Reference line'
              : game.isCheckmate()
                ? 'Checkmate'
                : game.isDraw()
                  ? 'Draw'
                  : (game.turn() === 'w' ? 'White' : 'Black') + ' to move'}
          </b>
          <small>
            {item.title} · p. {item.page}
          </small>
        </div>
        {shown ? (
          <>
            <LineBoard fen={item.fen} moves={item.moves} position={pos} black={black} />
            <Stepper index={pos} length={item.moves.length} change={jump} />
          </>
        ) : (
          <>
            <Interactive
              black={black}
              fen={game.fen()}
              disabled={game.isGameOver() || moves.length >= 120}
              lastMove={last ? [last.from, last.to] : undefined}
              onMove={(m) => setMoves([...moves, game.move(m).san])}
            />
            <div className="six-row">
              <button onClick={() => setMoves(moves.slice(0, -1))} disabled={!moves.length}>
                <Undo2 />
                Undo
              </button>
              <button disabled={!moves.length} onClick={() => setMoves([])}>
                <RefreshCw />
                Reset board
              </button>
            </div>
          </>
        )}
        <div className="at-notation">
          {shown ? moveText(item.moves, black ? 1 : 0) : ours || 'Explore a line for both sides.'}
        </div>
      </section>
      <section className="card at-stack">
        <span className="six-label">
          <Flag /> {black ? 'Black' : 'White'} to start · {item.title}
        </span>
        <h2>{item.question}</h2>
        {!shown ? (
          <>
            <p>
              Play both sides or calculate in your head. When you’re ready, compare your idea with the reference
              and grade your attempt.
            </p>
            <button
              className="primary"
              onClick={() => {
                show(true);
                jump(1);
              }}
            >
              <Lightbulb />
              Reveal solution
            </button>
          </>
        ) : (
          <>
            <p className="at-tip">{item.explanation}</p>
            {ours && <div className="at-notation">Your line · {ours}</div>}
            <small>
              One illustrative continuation. Some lines show the mistake being tested. Other moves may work.
            </small>
            <div className="six-row">
              <button onClick={() => show(false)}>
                <Undo2 />
                Your board
              </button>
              <button onClick={() => read(item.answerPage)}>
                <BookOpen />
                Solution · p. {item.answerPage}
              </button>
            </div>
            <b>How did you do?</b>
            <div className="six-row">
              <button disabled={busy} aria-pressed={mark === 'retry'} onClick={() => grade('retry')}>
                <RefreshCw />
                Review again
              </button>
              <button disabled={busy} aria-pressed={mark === 'solved'} onClick={() => grade('solved')}>
                <Check />
                Solved
              </button>
            </div>
          </>
        )}
        <small role="status">
          {mark === 'solved' ? 'Marked solved' : mark === 'retry' ? 'In your review list' : 'Not yet graded'}
        </small>
        <button onClick={next} disabled={busy}>
          Next position <ArrowRight />
        </button>
      </section>
    </div>
  );
}

export function EndgameAcademy(props: TrainingProps) {
  const { s, target, navigate } = props;
  const key = 'silman-position:' + s.user;
  const [initial] = useState(() => {
    let previous = '';
    try {
      previous = localStorage.getItem(key) || '';
    } catch {}
    const task = endingById(target);
    const prompt = !task && questionById(previous);
    return {
      id:
        task?.id ||
        endingById(previous)?.id ||
        endings.find((l) => l.part === prompt?.part)?.id ||
        endings[0].id,
      page: task ? 'test' : prompt ? 'workbook' : 'study',
      q: prompt?.id,
    };
  });
  const [id, setId] = useState(initial.id),
    [view, mode] = useState(initial.page),
    [attempt, again] = useState(0),
    [reader, read] = useState(0),
    [qid, setQid] = useState(initial.q);
  const lesson = endingById(id)!;
  const part = parts[lesson.part - 1];
  const group = endings.filter((l) => l.part === part.id);
  const questions = workbook.filter((q) => q.part === part.id);
  const marks = s.practice.workbook || {};
  const item =
    questions.find((q) => q.id === qid) || questions.find((q) => marks[q.id] !== 'solved') || questions[0];
  const inBook = view === 'workbook' && !!item;
  const position = inBook ? item.id : id;
  useEffect(() => {
    try {
      localStorage.setItem(key, position);
    } catch {}
  }, [position, key]);
  const stats = endings.map((l) => lessonProgress(s.practice, 'EndgameAcademy', l.id));
  const complete = (l: Lesson) => stats[endings.indexOf(l)].passed;
  const passed = stats.filter((s) => s.passed).length;
  const review = workbook.filter((q) => marks[q.id] === 'retry');
  const solved = workbook.filter((q) => marks[q.id] === 'solved').length;
  const Component = view === 'test' ? Recall : view === 'play' ? Live : Study;
  const page = inBook ? item.page : lesson.page;
  function choose(v: string) {
    setId(v);
    if (endingById(v)?.part !== part.id) setQid(undefined);
  }
  function openQuestion(q: Prompt) {
    if (q.part !== part.id) setId(endings.find((l) => l.part === q.part)!.id);
    setQid(q.id);
    mode('workbook');
  }
  function selectPart(n: number) {
    const list = endings.filter((l) => l.part === n);
    const book = workbook.filter((q) => q.part === n);
    choose((list.find((l) => !complete(l)) || list[0]).id);
    if (inBook && book.length) openQuestion(book.find((q) => marks[q.id] !== 'solved') || book[0]);
    else mode('study');
  }
  const top = () => document.querySelector('.sc-overview')?.scrollIntoView({ block: 'start' });
  const revealSaved = () => {
    choose(s.practice.play!.id);
    mode('play');
    top();
  };
  return (
    <>
      <section className="card sc-overview">
        <div className="sc-row">
          <label className="sc-part">
            Course part
            <select value={part.id} onChange={(e) => selectPart(+e.target.value)}>
              {parts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id}. {p.title}
                </option>
              ))}
            </select>
          </label>
          <div className="sc-progress">
            <b>
              {group.filter(complete).length} / {group.length} lessons
            </b>
            <progress className="pc-progress" value={group.filter(complete).length} max={group.length} />
          </div>
          <button onClick={() => read(page)}>
            <BookOpen />
            Read p. {page}
          </button>
        </div>
        <div className="sc-path" role="group" aria-label="Nine parts">
          {parts.map((p) => (
            <button
              key={p.id}
              title={p.title}
              aria-label={'Part ' + p.id + ' · ' + p.title}
              aria-pressed={p === part}
              onClick={() => {
                if (p !== part) selectPart(p.id);
              }}
            >
              {p.id}
              {endings.filter((l) => l.part === p.id).every(complete) && <Check />}
            </button>
          ))}
        </div>
        <details key={part.id}>
          <summary>{part.level} · Reading guide</summary>
          <p>{part.summary}</p>
          <div className="six-row">
            {part.topics.map((t) => (
              <button key={t.page} onClick={() => read(t.page)}>
                {t.name} · {t.page}
              </button>
            ))}
          </div>
          <small>Reading links open your own PDF. Guided lessons and the workbook are built in.</small>
        </details>
      </section>
      <div className="pc-controls pc-lessons">
        {inBook ? (
          <label>
            Workbook position
            <select value={item.id} onChange={(e) => openQuestion(questionById(e.target.value)!)}>
              {parts
                .filter((p) => p.id !== 8)
                .map((p) => (
                  <optgroup key={p.id} label={'Part ' + p.id + ' · ' + p.title}>
                    {workbook
                      .filter((q) => q.part === p.id)
                      .map((q) => (
                        <option key={q.id} value={q.id}>
                          {marks[q.id] === 'solved' ? '✓ ' : marks[q.id] === 'retry' ? '↻ ' : ''}
                          {q.title} · p. {q.page} · {q.question}
                        </option>
                      ))}
                  </optgroup>
                ))}
            </select>
          </label>
        ) : (
          <label>
            Endgame lesson
            <select value={id} onChange={(e) => choose(e.target.value)}>
              {parts.map((p) => (
                <optgroup key={p.id} label={'Part ' + p.id + ' · ' + p.title}>
                  {endings
                    .filter((l) => l.part === p.id)
                    .map((l) => (
                      <option key={l.id} value={l.id}>
                        {complete(l) ? '✓ ' : ''}
                        {l.title}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </label>
        )}
        <Segmented
          label="Lesson mode"
          value={view}
          onChange={(v) => (v === 'workbook' ? openQuestion(item) : mode(v))}
          options={[
            { value: 'study', label: 'Study' },
            { value: 'test', label: 'Test' },
            { value: 'play', label: 'Play' },
            ...(questions.length ? [{ value: 'workbook', label: 'Workbook' }] : []),
          ]}
        />
      </div>
      {inBook ? (
        <WorkbookBoard
          key={item.id}
          item={item}
          props={props}
          read={read}
          next={() => {
            openQuestion(workbook[(workbook.indexOf(item) + 1) % workbook.length]);
            top();
          }}
        />
      ) : (
        <Component
          key={id + ':' + attempt}
          lesson={lesson}
          choose={choose}
          props={props}
          mode={mode}
          next={() => {
            choose(endings[(endings.indexOf(lesson) + 1) % endings.length].id);
            mode('study');
            top();
          }}
          reset={() => again(attempt + 1)}
        />
      )}
      <section className="card at-stack">
        <div className="six-between">
          <h2>Course progress</h2>
          <b>
            {passed} / {endings.length} clean tests
          </b>
        </div>
        <progress className="pc-progress" value={passed} max={endings.length} />
        <div className="six-between">
          <b>
            Workbook · {solved} / {workbook.length} positions solved
          </b>
          {review.length > 0 && (
            <button
              onClick={() => {
                openQuestion(review.find((q) => q !== item) || review[0]);
                top();
              }}
            >
              <RefreshCw />
              Review list · {review.length}
            </button>
          )}
        </div>
        <progress className="pc-progress" value={solved} max={workbook.length} />
        <small>
          85 tests and 40 tactics. Part 4, Test 12 has three boards. Part 8 uses guided master games. Workbook
          grades are self-assessed.
        </small>
        <div className="six-row">
          {s.practice.play && view !== 'play' && (
            <button onClick={revealSaved}>Saved board · {endingById(s.practice.play.id)?.title}</button>
          )}
          {!inBook && (
            <button
              onClick={() => {
                const next = endings.find((l) => !complete(l) && l !== lesson);
                if (next) {
                  choose(next.id);
                  mode('study');
                  top();
                }
              }}
              disabled={!endings.some((l) => !complete(l) && l !== lesson)}
            >
              Next unfinished lesson <ArrowRight />
            </button>
          )}
          <button onClick={() => navigate('Advanced', 'Endgames')}>
            Classic endgame drills <ArrowRight />
          </button>
        </div>
        <small>
          Based on Jeremy Silman, Silman’s Complete Endgame Course (Siles Press, 2007). Chess Desk provides
          adapted exercises and explanations. Printed page links refer to the original edition.
        </small>
      </section>
      {reader > 0 && (
        <React.Suspense fallback={<p role="status">Opening reader…</p>}>
          <Reader start={reader} close={() => read(0)} user={s.user} />
        </React.Suspense>
      )}
    </>
  );
}
