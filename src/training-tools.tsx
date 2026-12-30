import React, { useEffect, useState, useMemo, useRef } from 'react';
import { Chess } from 'chess.js';
import { Icon } from './ui-icon';
import { Interactive } from './interactive-board';
import { lineOf } from './lab-model.mjs';
import { HoldPosition } from './training-defense';
import { remember } from './lab-state.mjs';
export const Jump = () => window.scrollTo({ top: 0, behavior: 'auto' });
export function Rate({ attempts }: any) {
  const n = attempts.filter((x: any) => x.clean).length;
  return (
    <>
      <strong>{attempts.length ? Math.round((100 * n) / attempts.length) + '%' : '—'}</strong>
      <small>
        {n} of {attempts.length} attempts
      </small>
    </>
  );
}
export function Position({ card, line, ply, play, locked }: any) {
  const prev = line[ply - 1];
  return (
    <div className="lt-board">
      <Interactive
        fen={prev?.fen || card.fen}
        black={card.fen.split(' ')[1] === 'b'}
        disabled={locked || ply % 2 === 1 || ply === line.length}
        lastMove={prev ? [prev.from, prev.to] : []}
        onMove={play}
      />
    </div>
  );
}
export function Replay({ line, ply, set }: any) {
  return (
    <div className="lt-steps" role="group" aria-label="Replay reference line">
      <button aria-pressed={ply === 0} onClick={() => set(0)}>
        Start
      </button>
      {line.map((m: any, i: number) => (
        <button key={i} aria-pressed={ply === i + 1} onClick={() => set(i + 1)}>
          {m.san}
        </button>
      ))}
    </div>
  );
}
export function Lesson({ card, tab, update, lab, close, next, position, navigate, busy }: any) {
  const [repeat, restart] = useState(0),
    [live, set] = useState(false);
  if (live)
    return (
      <HoldPosition
        {...{ card, lab, busy, update }}
        close={() => {
          set(false);
          Jump();
        }}
      />
    );
  return (
    <LessonRun
      {...{ card, tab, update, lab, close, next, position, navigate, busy }}
      key={repeat}
      challenge={() => {
        set(true);
        Jump();
      }}
      reset={() => restart(repeat + 1)}
    />
  );
}
function LessonRun({
  card,
  tab,
  update,
  lab,
  close,
  next,
  position,
  navigate,
  busy,
  reset,
  challenge,
}: any) {
  const [ply, setPly] = useState(0),
    [miss, setMiss] = useState(''),
    [hint, setHint] = useState(false),
    [result, setResult] = useState(''),
    [plan, setPlan] = useState(''),
    [wrongPlan, tried] = useState(false);
  const line = useMemo(() => lineOf(card), [card]);
  const first = useRef(true);
  const order = useMemo(
    () => (Math.random() > 0.5 ? [card.plan, card.other] : [card.other, card.plan]),
    [card],
  );
  const isPlan = !!card.plan,
    ready = !isPlan || plan === card.plan;
  const reply = ply % 2 === 1 && !result && ply < line.length;
  useEffect(() => {
    if (!reply || busy) return;
    const t = setTimeout(() => {
      setPly(ply + 1);
      if (ply + 1 === line.length) complete();
    }, 500);
    return () => clearTimeout(t);
  }, [ply, busy, reply]);
  function log(clean: boolean) {
    if (!first.current || busy) return;
    first.current = false;
    update(remember(lab, tab, card.id, clean));
  }
  function complete() {
    const clean = first.current;
    log(true);
    setResult(clean ? 'Solved' : 'Completed with help');
  }
  function play(u: string) {
    if (!ready || result || reply || busy || !line[ply]) return;
    if (u !== line[ply].uci) {
      const b = new Chess(line[ply - 1]?.fen || card.fen);
      setMiss(b.move(u).san + ' is outside this line. Try a different move.');
      log(false);
      return;
    }
    setMiss('');
    setPly(ply + 1);
    if (ply + 1 === line.length) complete();
  }
  const turn = (line[ply - 1]?.fen || card.fen).split(' ')[1] === 'b' ? 'Black' : 'White';
  const personal = card.gameId;
  const prompt = card.prompt || 'Recall the full reference line. The other side replies automatically.';
  const shown = !!result;
  return (
    <>
      <div className="lt-sub">
        <button onClick={close}>
          <Icon name="close" size={16} />
          {tab === 'Review' ? 'Back to Rush' : 'Lessons'}
        </button>
        <small>
          {position && position + ' · '}
          {card.source || card.group}
        </small>
      </div>
      <div className="lt-split lt-lesson">
        <div className="lt-goal">
          <span className="lt-over">{card.theme || card.group || 'Missed puzzle'}</span>
          <h2>{card.title || 'Play the line again'}</h2>
          {!shown && <p>{prompt}</p>}
        </div>
        <div className="lt-play">
          <div className="lt-sub">
            <b>
              {turn}
              {shown ? ' · Replay' : ' to move'}
            </b>
            <small>
              {shown
                ? result
                : reply
                  ? 'Replying…'
                  : ready
                    ? 'Move ' + (Math.floor(ply / 2) + 1) + ' of ' + Math.ceil(line.length / 2)
                    : 'Choose a plan'}
            </small>
          </div>
          <Position {...{ line, card, ply, play }} locked={shown || !ready || busy} />
          {shown ? (
            <Replay line={line} ply={ply} set={setPly} />
          ) : (
            <div className="lt-status" role="status">
              {miss ||
                (reply
                  ? 'Opponent is replying…'
                  : ply
                    ? line
                        .slice(0, ply)
                        .map((m: any) => m.san)
                        .join(' ')
                    : ready
                      ? 'Play your move on the board.'
                      : 'The board unlocks after you choose a plan.')}
            </div>
          )}
        </div>
        <div className="lt-pad card">
          {!shown ? (
            <>
              {isPlan && !ready && (
                <div className="lt-options">
                  {order.map((s: string, i) => (
                    <button
                      key={s}
                      disabled={wrongPlan && s === card.other}
                      onClick={() => {
                        setPlan(s);
                        if (s !== card.plan) {
                          tried(true);
                          log(false);
                        }
                      }}
                    >
                      <span>{i ? 'B' : 'A'}</span>
                      {s}
                    </button>
                  ))}
                </div>
              )}
              {wrongPlan && <p role="status">{card.feedback}</p>}
              {isPlan && ready && (
                <div className="lt-idea">
                  <b>{card.plan}</b>
                  <p>Now play the plan. The other side follows one example line.</p>
                </div>
              )}
              {hint && (
                <div className="lt-idea" role="status">
                  {card.hint && ply === 0 ? card.hint : 'Look at the piece on ' + line[ply]?.from + '.'}
                </div>
              )}
              <div className="lt-actions">
                {!hint && ready && (
                  <button
                    disabled={reply}
                    onClick={() => {
                      log(false);
                      setHint(true);
                    }}
                  >
                    Hint
                  </button>
                )}
                <button
                  disabled={reply}
                  onClick={() => {
                    log(false);
                    setPly(0);
                    setResult('Reference line');
                  }}
                >
                  Show line
                </button>
              </div>
              <small>
                {personal
                  ? 'Match the first move in your saved Stockfish report.'
                  : 'This exercise scores the teaching line.'}{' '}
                Other moves can also work.
              </small>
            </>
          ) : (
            <>
              <div role="status" className="lt-idea">
                <b>{result}</b>
                <p>
                  {card.why || 'Step through the moves under the board, then try it again from memory.'}
                </p>
              </div>
              {card.plan && <strong>{card.plan}</strong>}
              <div className="lt-actions">
                <button onClick={reset}>Retry</button>
                <button className="primary" onClick={next || close}>
                  {next ? 'Next lesson' : tab === 'Review' ? 'Back to Rush' : 'Finish'}
                </button>
              </div>
              {personal && (
                <button onClick={() => navigate('Coach', JSON.stringify([card.gameId, card.ply]))}>
                  Original game
                </button>
              )}
            </>
          )}
          {tab === 'Defense' && (
            <button onClick={challenge}>
              <Icon name="shield" size={18} /> Defend against Stockfish
            </button>
          )}
          {card.start && (
            <details>
              <summary>How to reach this position</summary>
              <p>
                {card.start
                  .split(' ')
                  .map((s: string, i: number) => (i % 2 ? '' : i / 2 + 1 + '. ') + s)
                  .join(' ')}
              </p>
            </details>
          )}
        </div>
      </div>
    </>
  );
}

export function MyPositions({ deck, n, navigate }: any) {
  return (
    <div className="lt-sub">
      <span>
        {deck.pending
          ? 'Finding positions…'
          : deck.error ||
            (deck.n
              ? n +
                (n === 1 ? ' position' : ' positions') +
                ' from ' +
                deck.n +
                (deck.n === 1 ? ' matching report.' : ' matching reports.')
              : 'Analyze a completed game to unlock personal drills.')}
      </span>
      <button onClick={() => navigate('Mentor', 'Analysis')}>
        Analyze games <Icon name="win" size={15} />
      </button>
    </div>
  );
}
