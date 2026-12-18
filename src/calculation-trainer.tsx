import React, { useMemo, useState } from 'react';
import { Brain, Lightbulb, Eye, EyeOff, ChevronRight, ArrowRight, RefreshCw, Check, Cpu } from 'lucide-react';
import {
  examples,
  personalLines,
  readLine,
  tokens,
  moveLabel,
  questions,
  compareLine,
  materialTrace,
  variation,
} from './calculation-model.mjs';
import { formatEval } from './engine-model.mjs';
import { useTacticalEngine } from './tactics-engine';
import { logAttempt, lessonProgress } from './practice-model.mjs';
import { moveText } from './adaptive-book.mjs';
import { Depth, LineBoard, Stepper } from './practice-shared';
import { Segmented } from './controls';
import type { TrainingProps } from './types';
type Card = ReturnType<typeof examples>[number];
type Parsed = ReturnType<typeof readLine>;
function Comparison({
  card,
  line,
  answers,
  assisted,
  next,
  reset,
}: {
  card: Card;
  line: Parsed;
  answers: string[];
  assisted: boolean;
  next: () => void;
  reset: () => void;
}) {
  const moves = line.moves.map((m) => m.san),
    length = moves.length;
  const [depth, setDepth] = useState(10),
    [view, viewAs] = useState('mine'),
    [index, jump] = useState(length);
  const { results, error, retry } = useTacticalEngine(line.positions, depth, true, 'calculate-' + card.id);
  const rows = results ? compareLine(line.moves, results) : [];
  const engine = results ? variation(card.fen, results[0].pv, length) : [];
  const shown = view === 'mine' ? moves : view === 'study' ? card.moves.slice(0, length) : engine;
  const material = materialTrace(card.fen, shown);
  const quiz = questions(line),
    score = quiz.filter((q, i) => q.answer === answers[i]).length;
  const risky = rows.findIndex((r) => r.risk);
  const offset = (Number(card.fen.split(' ')[5]) - 1) * 2 + Number(line.moves[0].color === 'b');
  const switchTo = (v: string) => {
    viewAs(v);
    jump(0);
  };
  return (
    <div className="at-columns">
      <section className="card at-stack at-board">
        <div className="six-between">
          <h2>Replay the position</h2>
          <small>{card.group}</small>
        </div>
        <Segmented
          label="Replay line"
          value={view}
          onChange={switchTo}
          options={[
            { value: 'mine', label: 'Your line' },
            { value: 'study', label: 'Study line' },
            ...(engine.length ? [{ value: 'engine', label: 'Stockfish' }] : []),
          ]}
        />
        <LineBoard fen={card.fen} moves={shown} position={index} black={line.moves[0].color === 'b'} />
        <Stepper index={index} change={jump} length={shown.length} />
        <div className="at-notation">{moveText(shown, offset)}</div>
        <div className="six-between">
          <small>Material change for {line.moves[0].color === 'w' ? 'White' : 'Black'}</small>
          <b>
            {material[index] > 0 ? '+' : ''}
            {material[index]} {Math.abs(material[index]) === 1 ? 'point' : 'points'}
          </b>
        </div>
        <small>
          {view === 'study'
            ? card.source
            : view === 'engine'
              ? 'Stockfish’s principal variation at depth ' + depth
              : 'Your submitted moves'}
        </small>
        <div className="six-row">
          <button onClick={reset}>
            <RefreshCw />
            Retry
          </button>
          <button className="primary" onClick={next}>
            Next position <ArrowRight />
          </button>
        </div>
      </section>
      <div className="at-stack">
        <section className="card at-stack">
          <span className="six-label">
            <Brain />
            Visualisation · {assisted ? 'With hint' : 'Unassisted'}
          </span>
          <h2>
            {score} / {quiz.length} correct
          </h2>
          <div className="pc-answers">
            {quiz.map((q, i) => (
              <div key={i}>
                <small>{q.label}</small>
                <b>
                  {answers[i] === q.answer ? (
                    <>
                      <Check /> {q.answer}
                    </>
                  ) : (
                    <>
                      <s>{answers[i]}</s> → {q.answer}
                    </>
                  )}
                </b>
              </div>
            ))}
          </div>
          <p>{card.lesson}</p>
          <small>
            The score measures how well you pictured your line. Other continuations may also work.
          </small>
        </section>
        <section className="card at-stack">
          <div className="six-between">
            <h2>
              <Cpu /> Stockfish
            </h2>
            <Depth
              depth={depth}
              change={(v) => {
                setDepth(v);
                if (view === 'engine') switchTo('mine');
              }}
            />
          </div>
          {error ? (
            <>
              <p role="alert">{error}</p>
              <button onClick={retry}>Retry comparison</button>
            </>
          ) : !results ? (
            <p role="status">Checking both sides of your line…</p>
          ) : (
            <>
              <div className="at-tip">
                <b>
                  {formatEval(results[0])} → {formatEval(results.at(-1))}
                </b>{' '}
                · White evaluation
                <p>
                  {risky < 0
                    ? 'No large drop found at this depth.'
                    : (line.moves[risky].color === line.moves[0].color
                        ? 'Recheck your move '
                        : 'Test a stronger defence against your idea at ') +
                      moveLabel(line.moves[risky].before) +
                      line.moves[risky].san +
                      '. Try ' +
                      rows[risky].best +
                      '.'}
                </p>
              </div>
              <div className="pc-evals">
                <small>Played</small>
                <small>Engine</small>
                <small>Assessment</small>
              </div>
              {rows.map((r, i) => (
                <button
                  className="pc-evals"
                  key={i}
                  aria-pressed={view === 'mine' && index === i + 1}
                  onClick={() => {
                    viewAs('mine');
                    jump(i + 1);
                  }}
                >
                  <b>
                    {moveLabel(line.moves[i].before)} {moves[i]}
                  </b>
                  <span>{r.best}</span>
                  <span>{r.label}</span>
                </button>
              ))}
              <small>
                Select a move to replay it. Losses are in centipawns for the side that moved. Each position is
                searched separately.
              </small>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
function Round({
  card,
  length,
  props,
  reset,
  next,
}: {
  card: Card;
  length: number;
  props: TrainingProps;
  reset: () => void;
  next: () => void;
}) {
  const [line, setLine] = useState<Parsed>(),
    [text, setText] = useState(''),
    [error, setError] = useState(''),
    [hidden, hide] = useState(false),
    [hint, help] = useState(false),
    [answers, setAnswers] = useState<string[]>([]),
    [done, finish] = useState(false);
  const quiz = line ? questions(line) : [];
  const black = card.fen.split(' ')[1] === 'b',
    side = black ? 'Black' : 'White';
  const stats = lessonProgress(props.s.practice, 'Calculate', card.id);
  function check() {
    try {
      setLine(readLine(card.fen, text, length));
      setAnswers([]);
      setError('');
    } catch (e) {
      setError((e as Error).message);
    }
  }
  function submit() {
    if (!line || done || props.busy || !quiz.every((_, i) => answers[i])) return;
    const { s, save } = props;
    save({
      ...s,
      practice: logAttempt(
        s.practice,
        'Calculate',
        card.id,
        quiz.filter((q, i) => q.answer === answers[i]).length,
        quiz.length,
        hint,
      ),
    });
    finish(true);
  }
  if (done && line)
    return <Comparison card={card} line={line} answers={answers} assisted={hint} next={next} reset={reset} />;
  const count = tokens(text).length;
  return (
    <div className="at-columns">
      <section className="card at-stack at-board">
        <div className="six-between">
          <b>
            {side} to move · Move {card.fen.split(' ')[5]}
          </b>
          <button onClick={() => hide(!hidden)}>
            {hidden ? (
              <>
                <Eye />
                Show position
              </>
            ) : (
              <>
                <EyeOff />
                Hide position
              </>
            )}
          </button>
        </div>
        {hidden ? (
          <div className="pc-mask">
            <Brain />
            <h3>Picture the position</h3>
            <small>{side} to move</small>
          </div>
        ) : (
          <LineBoard fen={card.fen} moves={[]} position={0} black={black} />
        )}
        <small>
          {card.source} · {stats.runs} completed
        </small>
      </section>
      <div className="at-stack">
        <section className="card at-stack">
          <span className="six-label">
            <Brain />
            {line ? 'Step 2 of 2 · Recall' : 'Step 1 of 2 · Calculation'}
          </span>
          <h2>{line ? 'Picture the final position' : card.group}</h2>
          {!line ? (
            <>
              <p className="pc-prompt">{card.prompt}</p>
              <p>
                Calculate both sides without moving the pieces. Look for checks, captures and threats. Count
                each side’s move as one.
              </p>
              <label>
                Your line · {length} moves
                <textarea
                  value={text}
                  maxLength={125}
                  autoCapitalize="off"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="Enter notation or coordinates"
                  onChange={(e) => {
                    setText(e.target.value);
                    setError('');
                  }}
                />
              </label>
              <div className="six-between">
                <small>Examples include Nf3, Bxf7+ and e2e4.</small>
                <b>
                  {count} / {length}
                </b>
              </div>
              {error && (
                <p role="alert" className="at-tip">
                  {error}
                </p>
              )}
              <div className="six-row">
                <button disabled={hint} onClick={() => help(true)}>
                  <Lightbulb />
                  Hint
                </button>
                <button className="primary" disabled={!text.trim()} onClick={check}>
                  Visualise position
                  <ChevronRight />
                </button>
              </div>
              {hint && (
                <div className="at-stack at-tip">
                  <p>{card.hint}</p>
                  <button
                    onClick={() => {
                      setText(card.moves.slice(0, length).join(' '));
                      setError('');
                    }}
                  >
                    Fill in study line
                  </button>
                </div>
              )}
            </>
          ) : (
            <>
              <p>
                Classify your first move and identify what occupies each square after your last move. The
                board stays at the start.
              </p>
              <div className="pc-grid">
                {quiz.map((q, i) => (
                  <label key={i}>
                    {q.label}
                    <select
                      value={answers[i] || ''}
                      onChange={(e) => {
                        const a = answers.slice();
                        a[i] = e.target.value;
                        setAnswers(a);
                      }}
                    >
                      <option value="">Choose…</option>
                      {q.options.map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
              <div className="six-row">
                <button onClick={() => setLine(undefined)}>Edit line</button>
                <button
                  className="primary"
                  disabled={props.busy || quiz.some((_, i) => !answers[i])}
                  onClick={submit}
                >
                  Check & compare <Cpu />
                </button>
              </div>
            </>
          )}
        </section>
        <aside className="at-tip">
          <b>Calculation habit</b>
          <p>
            {line
              ? 'Track every capture and every square left empty.'
              : 'After each candidate, ask what your opponent could play if they refused the sacrifice.'}
          </p>
        </aside>
      </div>
    </div>
  );
}
export function Calculation(props: TrainingProps) {
  const cards = useMemo(
    () => [...examples(), ...personalLines(props.s.games, props.s.engineReports)],
    [props.s.games, props.s.engineReports],
  );
  const [id, choose] = useState(props.target || cards[0].id),
    [length, setLength] = useState(3),
    [round, refresh] = useState(0);
  const card = cards.find((c) => c.id === id) || cards[0],
    n = Math.min(length, card.moves.length);
  function next() {
    choose(cards[(cards.indexOf(card) + 1) % cards.length].id);
    refresh(round + 1);
    window.scrollTo(0, 0);
  }
  return (
    <>
      <div className="pc-controls">
        <label>
          Calculation position
          <select value={card.id} onChange={(e) => choose(e.target.value)}>
            {cards.map((c, i) => (
              <option key={c.id} value={c.id}>
                {i + 1}. {c.source.endsWith(c.group) ? c.group : c.group + ' · ' + c.source}
              </option>
            ))}
          </select>
        </label>
        <label>
          Line length
          <select value={n} onChange={(e) => setLength(+e.target.value)}>
            {[3, 4, 5, 6, 7]
              .filter((v) => v <= card.moves.length)
              .map((v) => (
                <option key={v} value={v}>
                  {v} moves
                </option>
              ))}
          </select>
        </label>
      </div>
      {card.id !== id && <p role="status">That saved line is unavailable. Choose another position.</p>}
      <Round
        key={card.id + '-' + n + '-' + round}
        card={card}
        length={n}
        props={props}
        reset={() => refresh(round + 1)}
        next={next}
      />
    </>
  );
}
