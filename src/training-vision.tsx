import React, { useState, useEffect } from 'react';
import { BoardSurface } from './board-art';
import { Choice } from './controls';
import { exercises, challenge, markSquares, nextLevel } from './vision-model.mjs';
import { remember } from './lab-state.mjs';
import { Icon } from './ui-icon';
import { Rate, Jump } from './training-tools';
export function Vision({ lab, update, busy }: any) {
  const [kind, select] = useState('squares'),
    [fixed, setLevel] = useState(0),
    [black, flip] = useState(false),
    [timed, timer] = useState(true);
  const [q, set] = useState<any>(null),
    [serial, bump] = useState(0);
  const attempts = lab.attempts.filter((a: any) => a.tab === 'Vision' && a.id === kind);
  const level = fixed || nextLevel(attempts, kind),
    title = exercises.find((x) => x[0] === kind)[1];
  function begin() {
    bump((x) => x + 1);
    set({ ...challenge(kind, level), level });
    Jump();
  }
  if (q)
    return (
      <Question
        key={serial}
        {...{ q, black, kind, timed, title, busy, level }}
        next={begin}
        close={() => {
          set(null);
          Jump();
        }}
        result={(ok: boolean) => update(remember(lab, 'Vision', kind, ok, q.level))}
      />
    );
  return (
    <div className="lt-split">
      <div className="lt-rail" role="group" aria-label="Visualization exercises">
        {exercises.map(([id, name, body], i) => (
          <button className="lt-row" key={id} aria-pressed={kind === id} onClick={() => select(id)}>
            <span className="lt-num">{'0' + (i + 1)}</span>
            <span>
              <b>{name}</b>
              <small>{body}</small>
            </span>
            <Icon name={kind === id ? 'check' : 'chevron'} size={18} />
          </button>
        ))}
      </div>
      <div className="card lt-pad">
        <span className="lt-over">Practice settings</span>
        <h2>{title}</h2>
        <div className="lt-summary">
          <div>
            <span className="lt-over">Accuracy</span>
            <Rate attempts={attempts} />
          </div>
          <div>
            <span className="lt-over">Level</span>
            <strong>{level} / 3</strong>
          </div>
        </div>
        <div className="lt-filters" role="group" aria-label="Difficulty">
          {['Auto', 'Level 1', 'Level 2', 'Level 3'].map((x, i) => (
            <button key={x} aria-pressed={fixed === i} onClick={() => setLevel(i)}>
              {x}
            </button>
          ))}
        </div>
        <small>Auto moves you up after three consecutive correct exercises at the same level.</small>
        <Choice variant="switch" label="Black at the bottom" checked={black} onChange={flip} />
        {['memory', 'vanish'].includes(kind) && (
          <Choice
            variant="switch"
            label="Timed preview"
            checked={timed}
            onChange={timer}
            description="Turn off to study the diagram at your own pace."
          />
        )}
        <button className="primary" onClick={begin}>
          Start exercise <Icon name="chevron" />
        </button>
      </div>
    </div>
  );
}
function Question({ q, kind, title, timed, black, next, close, result, level, busy }: any) {
  const [study, show] = useState(!!q.preview),
    [until] = useState(() => Date.now() + (q.seconds || 0) * 1000);
  const [left, tick] = useState(q.seconds),
    [squares, place] = useState<string[]>([]),
    [done, finish] = useState(false),
    [step, setStep] = useState(0);
  const blind = kind === 'blind',
    reading = blind && step < q.history.length;
  const shown = done ? q.end : study ? q.preview : q.start;
  useEffect(() => {
    if (!study || !timed) return;
    const t = setInterval(() => {
      const s = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      tick(s);
      if (!s) show(false);
    }, 150);
    return () => clearInterval(t);
  }, [study, timed, until]);
  const prompt = q.question[squares.length];
  const ok = markSquares(q, squares);
  function pick(square: string) {
    if (study || done || reading || busy) return;
    if (q.anyOrder && squares.includes(square)) {
      place(squares.filter((s) => s !== square));
      return;
    }
    const chosen = [...squares, square];
    place(chosen);
    if (chosen.length === q.targets.length) {
      finish(true);
      result(markSquares(q, chosen));
    }
  }
  const instructions = study
    ? 'Study the diagram'
    : done
      ? ok
        ? 'Correct'
        : 'Compare the squares'
      : reading
        ? 'Visualize from the starting position'
        : prompt;
  return (
    <>
      <div className="lt-sub">
        <button onClick={close}>
          <Icon name="close" size={15} /> Exercises
        </button>
        <small>
          {title} · Level {q.level}
        </small>
      </div>
      <div className="lt-split">
        <div className="lt-play">
          {q.history && (
            <div className="lt-steps">
              {q.history.map((m: string, i: number) => (
                <b key={i}>
                  {blind && !done && step !== i
                    ? '•'
                    : (q.start.turn() === 'w' ? i % 2 === 0 : i % 2 === 1)
                      ? m
                      : '…' + m}
                </b>
              ))}
            </div>
          )}
          <h2 role="status">
            {instructions}
            {study && timed ? ' · ' + left + 's' : ''}
          </h2>
          {reading && (
            <button className="primary" onClick={() => setStep(step + 1)}>
              {step + 1 === q.history.length ? 'Answer question' : 'Next move'}
            </button>
          )}
          <div className={'lt-board ' + (!done && kind === 'squares' ? 'lt-blank' : '')}>
            <BoardSurface
              key={done ? 'answer' : study ? 'preview' : 'challenge'}
              chess={shown}
              arrowKeys
              black={black}
              lastMove={done ? q.targets : q.anyOrder ? squares : []}
              label={instructions}
              onSelect={pick}
              extraClass="advanced-board"
              disabled={done || reading || study}
            />
          </div>
          <div className="lt-sub">
            <small>{black ? 'Black' : 'White'} at bottom</small>
            {study ? (
              <button className="primary" onClick={() => show(false)}>
                Hide pieces
              </button>
            ) : done ? (
              <button className="primary" onClick={next}>
                Next exercise · Level {level}
              </button>
            ) : (
              <small>
                {reading
                  ? 'Move ' + (step + 1) + ' of ' + q.history.length
                  : 'Answer ' + (squares.length + 1) + ' of ' + q.targets.length}
              </small>
            )}
          </div>
        </div>
        <div className="card lt-pad">
          {done ? (
            <>
              <span className="lt-over">Answer key</span>
              <p>{q.why}</p>
              {q.anyOrder ? (
                <p>
                  Missing · {q.targets.join(', ')}
                  <br />
                  Selected · {squares.join(', ')}
                </p>
              ) : (
                q.targets.map((s: string, i: number) => (
                  <div key={i} className="lt-sub">
                    <span>{q.question[i]}</span>
                    <b>{s === squares[i] ? '✓ ' + s : squares[i] + ' → ' + s}</b>
                  </div>
                ))
              )}
              {q.source && <small>{q.source}</small>}
            </>
          ) : (
            <>
              <span className="lt-over">{title}</span>
              <p>
                {
                  {
                    squares:
                      'Tap the named squares in order. Use the board orientation to find the first rank.',
                    vanish:
                      'Remember all occupied squares. Then select the squares that became empty in any order.',
                    memory:
                      'Remember each piece and its square. Place them in the order requested. Your answers stay hidden until the end.',
                    blind:
                      'Start from the normal chess position. Read each move, then advance without moving any pieces. You will be asked to locate one piece.',
                    calculate:
                      'Play the line in your head. Tap the destination of the requested capture on the original diagram. The board stays still until you answer.',
                  }[kind]
                }
              </p>
              {squares.length > 0 && (
                <button onClick={() => place(squares.slice(0, -1))}>Undo selection</button>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
