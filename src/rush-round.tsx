import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Chess } from 'chess.js';
import { Icon } from './ui-icon';
import { advance, expired, lineOf } from './lab-model.mjs';
import { addMiss, recordRun, remember } from './lab-state.mjs';
import {
  adjust,
  alternative,
  checkDepth,
  competitive,
  cue,
  describeMove,
  formats,
  label,
  lineLesson,
} from './rush-coach.mjs';
import { changeInterval, practiceResult } from './rush-progress.mjs';
import { useTacticalEngine } from './tactics-engine';
import { Jump, Position, Replay } from './training-tools';

function clock(s: number) {
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}
function statusTitle(item: any) {
  if (item.skip) return 'Skipped';
  if (!item.pass) return 'Missed';
  if (item.hint) return 'Solved with a hint';
  if (item.alt) return 'Correct · alternative accepted';
  return 'Correct';
}
function Signal({ item, compact = false }: any) {
  const tone = item.skip || (item.pass && item.hint) ? 'help' : item.pass ? 'good' : 'miss';
  return (
    <div role="status" className={'pr-signal ' + tone + (compact ? ' compact' : '')}>
      <Icon name={item.skip ? 'history' : item.pass ? 'check' : 'mistake'} size={compact ? 18 : 23} />
      <div>
        <b>
          {compact ? 'Previous puzzle · ' : ''}
          {statusTitle(item)}
          {item.pass && !item.hint ? ' · +1' : ''}
        </b>
        <p>
          {item.skip
            ? 'Try ' + item.ref + '.'
            : item.pass
              ? item.description
              : (item.reply ? 'After ' + item.san + ', ' + item.reply : item.san + ' falls short.') +
                ' Try ' +
                item.ref +
                '.'}
        </p>
      </div>
    </div>
  );
}
function Marker({ line, ply, item, path }: any) {
  const m = line[ply - 1];
  if (!m || ply !== (path === 'ref' ? item.index + 1 : item.played.length)) return null;
  const good = path === 'ref' || item.pass;
  const black = item.card.fen.split(' ')[1] === 'b';
  const col = m.to.charCodeAt(0) - 97,
    row = 8 - Number(m.to[1]);
  return (
    <span
      aria-hidden="true"
      className={'pr-pin ' + (good ? 'good' : 'miss')}
      style={{
        left: ((black ? 7 - col : col) + 0.8) * 12.5 + '%',
        top: ((black ? 7 - row : row) + 0.22) * 12.5 + '%',
      }}
    >
      <Icon name={good ? 'small' : 'close'} size={16} />
    </span>
  );
}
function Feedback({ item, lab, update, retry, navigate, showBoard = false, hideAction = false }: any) {
  const [path, choose] = useState(item.skip ? 'ref' : 'tried');
  const [ply, go] = useState(item.skip ? item.index + 1 : item.played.length);
  const line = path === 'tried' ? item.tried : item.reference;
  const { card } = item;
  const entry = lab.rush.history.find((h) => h.id === card.id);
  function toggle(which: string) {
    choose(which);
    go(which === 'ref' ? item.index + 1 : item.played.length);
  }
  const tracked = entry?.last === item.time;
  return (
    <div className={showBoard ? 'lt-split pr-review' : 'lt-rail'}>
      <div className="lt-play">
        <Signal item={item} />
        {!item.skip && (!item.pass || item.alt) && (
          <div className="lt-filters" role="group" aria-label="Compare continuations">
            <button aria-pressed={path === 'tried'} onClick={() => toggle('tried')}>
              Your line · {item.choice || item.san}
            </button>
            <button aria-pressed={path === 'ref'} onClick={() => toggle('ref')}>
              Reference · {item.ref}
            </button>
          </div>
        )}
        <div className="pr-diagram">
          <Position card={card} line={line} ply={ply} play={() => {}} locked={true} />
          <Marker {...{ item, ply, line, path }} />
        </div>
        <Replay line={line} ply={ply} set={go} />
        {path === 'tried' && item.tried.length > item.played.length && (
          <small>
            Moves after {item.san} show Stockfish’s continuation. Tap a move to see it on the board.
          </small>
        )}
        {showBoard && !hideAction && (
          <button onClick={retry}>
            <Icon name="sync" size={17} />
            Retry puzzle
          </button>
        )}
      </div>
      <div className="lt-rail">
        <div className="lt-idea">
          <b>{item.pass ? 'Why it works' : 'What to look for'}</b>
          {item.reason && <p>{item.reason}</p>}
          {!item.pass && <p>{item.better}</p>}
          {item.scores && (
            <small>
              {item.scores} · Depth {checkDepth}
            </small>
          )}
          <p>{item.pass ? item.lesson : cue(card.tags?.[0])}</p>
          {card.why && (
            <details>
              <summary>In your original game{card.played ? ' · ' + card.played : ''}</summary>
              <p>{card.why}</p>
            </details>
          )}
          <small>{card.source}</small>
        </div>
        {tracked && (
          <div className="pr-schedule">
            <div className="lt-sub">
              <b>
                {entry.days
                  ? 'Review ' +
                    new Date(entry.due).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
                  : 'Ready to retry'}
              </b>
              {item.delta !== 0 && (
                <small>
                  Puzzle rating {item.delta > 0 ? '+' : ''}
                  {item.delta}
                </small>
              )}
            </div>
            {item.pass && !item.hint ? (
              <>
                <small>How did that feel?</small>
                <div className="lt-filters">
                  {[3, 7, 14].map((days, i) => (
                    <button
                      key={days}
                      aria-pressed={days === entry.days}
                      onClick={() => update({ ...lab, rush: changeInterval(lab.rush, card.id, days) })}
                    >
                      {['Hard', 'Good', 'Easy'][i]} · {days}d
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <small>
                {item.pass
                  ? 'Try again tomorrow without a hint.'
                  : 'This position is in Review. Try the line again before you finish.'}
              </small>
            )}
          </div>
        )}
        {showBoard && !hideAction && card.gameId && (
          <button onClick={() => navigate('Coach', JSON.stringify([card.gameId, card.ply]))}>
            Original game <Icon name="win" size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
function Results({ run, items, lab, update, back, restart, navigate, previous }: any) {
  const [selected, set] = useState(items.length - 1);
  const misses = items.filter((x) => !x.pass || x.hint);
  const best = competitive(run.mode) && run.score > (previous?.score || 0);
  const item = items[selected];
  const practice = !competitive(run.mode);
  return (
    <>
      <div className="card lt-pad">
        <div className="lt-sub">
          <span className="lt-over">
            {formats[run.mode]} · {run.score} unaided / {run.index}
          </span>
          <button onClick={back}>{practice ? 'Back to Rush' : 'New round'}</button>
        </div>
        <h2 role="status">
          {run.reason}
          {best ? ' · New personal best' : ''}
        </h2>
        <small>
          Best streak {run.combo} · {run.misses} missed
          {run.index - run.score - run.misses
            ? ' · ' + (run.index - run.score - run.misses) + ' assisted'
            : ''}
          {competitive(run.mode) ? ' · Record ' + Math.max(previous?.score || 0, run.score) : ''}
        </small>
        {!!misses.length && (
          <button
            className="primary"
            onClick={() =>
              restart(
                misses.map((x) => x.card),
                'review',
              )
            }
          >
            {misses.length === 1 ? 'Review a miss' : 'Retry ' + misses.length + ' puzzles'}
          </button>
        )}
        {items.length > 1 && (
          <div className="pr-results" role="group" aria-label="Review each puzzle">
            {items.map((x, i) => (
              <button
                key={i}
                aria-label={'Puzzle ' + (i + 1) + ' · ' + statusTitle(x)}
                aria-pressed={selected === i}
                className={x.pass ? (x.hint ? 'help' : 'good') : 'miss'}
                onClick={() => set(i)}
              >
                <Icon name={x.pass ? 'check' : 'mistake'} size={16} />
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
      {item && (
        <Feedback
          key={selected}
          {...{ item, lab, update, navigate }}
          retry={() => restart([item.card], 'retry')}
          showBoard
        />
      )}
    </>
  );
}
export function Round({ initial, lab, update, busy, back, restart, navigate }: any) {
  const [run, setRun] = useState(initial);
  const [ply, setPly] = useState(0);
  const [branch, setBranch] = useState<any>(null);
  const [hint, setHint] = useState(false);
  const [pending, check] = useState<any>(null);
  const [now, tick] = useState(Date.now);
  const [items, record] = useState<any[]>([]);
  const [show, setShow] = useState(false);
  const start = useRef(Date.now());
  const submitted = useRef(0);
  const locked = useRef(false);
  const judged = useRef<any>(null);
  const card = run.deck[run.index];
  const line = useMemo(
    () => (card ? lineOf(branch ? { ...card, line: branch.moves.join(' ') } : card) : []),
    [card, branch],
  );
  const [previous] = useState(() =>
    lab.records.find((r) => r.pool === initial.pool && r.mode === initial.mode),
  );
  const timed = !!run.until;
  const prior = items.at(-1);
  const turn = ply % 2 === 0;
  const reading = show && !run.reason;
  const training = !competitive(run.mode);
  const seconds = timed ? Math.max(0, Math.ceil((run.until - (pending?.at ?? now)) / 1000)) : null;
  const { results, error, retry } = useTacticalEngine(
    pending ? [pending.refFen, pending.m.after] : [],
    checkDepth,
    !!pending && !busy,
    run.index + '/' + ply + '/' + pending?.at,
  );
  useEffect(() => {
    if (!timed || run.reason || pending) return;
    const refresh = () => tick(Date.now());
    refresh();
    const t = setInterval(refresh, 200);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [timed, run.reason, pending]);
  useEffect(() => {
    if (!pending && !busy && !run.reason && !locked.current && expired(run, now)) end();
  }, [now, busy, run, pending]);
  useEffect(() => {
    if (turn || busy || run.reason || reading) return;
    const t = setTimeout(() => setPly((x) => x + 1), 450);
    return () => clearTimeout(t);
  }, [ply, busy, run.reason, reading]);
  useEffect(() => {
    if (!pending && !reading && turn) locked.current = false;
  }, [run.index, turn, pending, reading, ply]);
  function resume() {
    const time = Date.now();
    const elapsed = pending ? time - pending.at : 0;
    start.current += elapsed;
    check(null);
    tick(time);
    return { ...run, until: timed ? run.until + elapsed : null };
  }
  function end() {
    if (busy || run.reason || pending) return;
    locked.current = true;
    const next = advance(run, null);
    if (competitive(next.mode)) update(recordRun(lab, next));
    setRun(next);
    Jump();
  }
  function finish(active: any, item: any) {
    const time = Date.now();
    const clean = item.pass && !hint;
    // Grade at the time of input, even if rendering or engine work crossed the deadline.
    let next = advance(active, clean, submitted.current);
    if (item.pass && hint) next = { ...next, misses: active.misses };
    const rush = practiceResult(
      lab.rush,
      card,
      { pass: item.pass, hint, seconds: (time - start.current) / 1000, mode: active.mode },
      time,
    );
    let saved = { ...lab, rush };
    if (!clean) saved = addMiss(saved, card);
    if (['review', 'retry'].includes(run.mode))
      saved = remember(saved, 'Review', card.id, clean, card.rank || 1, time);
    else if (clean) saved = { ...saved, misses: saved.misses.filter((x) => x.id !== card.id) };
    if (next.reason && competitive(next.mode)) saved = recordRun(saved, next);
    update(saved);
    record((old) => [...old, { ...item, card, time, hint, delta: rush.rating - lab.rush.rating }]);
    setRun(adjust(next, clean));
    setPly(0);
    setBranch(null);
    setHint(false);
    setShow(!timed && !next.reason);
    start.current = time;
    if (next.reason || !timed) Jump();
  }
  function decide(active: any, m: any, decision: any) {
    const prefix = line.slice(0, ply).map((x) => x.uci);
    const played = [...prefix, m.lan];
    const accepted = decision.ok;
    const rest = decision.extra ?? line.slice(ply + 1).map((x) => x.uci);
    const isAlt = !!decision.alt;
    if (accepted && rest.length) {
      if (isAlt)
        setBranch({
          moves: [...played, ...rest],
          reason: decision.reason,
          scores: decision.scores,
          san: m.san,
          at: ply,
          reference: line,
        });
      setRun(active);
      setPly(ply + 1);
      return;
    }
    const tried = lineOf({ ...card, line: [...prefix, ...(decision.path || [m.lan])].join(' ') });
    const earlier = accepted && !isAlt ? branch : null;
    const reference = earlier?.reference || line;
    const index = earlier?.at ?? ply;
    const ref = reference[index];
    const explanation = describeMove(new Chess(index ? reference[index - 1].fen : card.fen).move(ref.uci));
    finish(active, {
      pass: accepted,
      alt: (isAlt && accepted) || !!earlier,
      played,
      tried,
      reference,
      index,
      san: m.san,
      choice: earlier?.san,
      lesson: accepted ? lineLesson(card, played) : null,
      ref: ref.san,
      better: explanation,
      description: describeMove(m),
      reply: decision.reply || '',
      reason: earlier ? earlier.san + ' accepted. ' + earlier.reason : decision.reason,
      scores: earlier?.scores || decision.scores,
    });
  }
  useEffect(() => {
    if (!pending || !results || busy || judged.current === pending) return;
    judged.current = pending;
    const active = resume();
    const decision = alternative(pending.fen, pending.m.lan, results, line.length - ply - 1);
    decide(active, pending.m, { ...decision, alt: true });
  }, [results, pending, busy]);
  function play(uci: string) {
    if (!turn || busy || pending || reading || run.reason || locked.current) return;
    const at = Date.now();
    if (expired(run, at)) return end();
    submitted.current = at;
    locked.current = true;
    const fen = ply ? line[ply - 1].fen : card.fen;
    const b = new Chess(fen),
      m = b.move(uci);
    if (uci === line[ply].uci) decide(run, m, { ok: true });
    else if (b.isCheckmate())
      decide(run, m, { ok: true, alt: true, extra: [], reason: 'You found another checkmate.' });
    else check({ at, fen, m, refFen: line[ply].fen });
  }
  function skip() {
    if (busy || pending || !turn || locked.current) return;
    submitted.current = Date.now();
    if (expired(run, submitted.current)) return end();
    locked.current = true;
    const ref = line[ply],
      b = new Chess(ply ? line[ply - 1].fen : card.fen);
    finish(run, {
      skip: true,
      pass: false,
      played: [],
      reference: line,
      index: ply,
      ref: ref.san,
      better: describeMove(b.move(ref.uci)),
    });
  }
  if (run.reason) return <Results {...{ run, items, lab, update, back, restart, navigate, previous }} />;
  const left = run.deck.length - run.index;
  const stats = (
    <div className="lt-summary lt-score">
      {[
        [
          timed ? 'Time' : training ? 'Left' : 'Lives',
          timed ? clock(seconds) : training ? left : 3 - run.misses,
        ],
        ['Solved', run.score],
        ['Missed', run.misses],
        ['Streak', run.streak],
      ].map(([k, v]) => (
        <div key={k}>
          <span className="lt-over">{k}</span>
          <strong>{v}</strong>
        </div>
      ))}
    </div>
  );
  function nextPuzzle() {
    start.current = Date.now();
    setShow(false);
    Jump();
  }
  if (reading)
    return (
      <>
        {stats}
        <div className="lt-sub">
          <button onClick={end}>End round</button>
          <button className="primary" onClick={nextPuzzle}>
            Next puzzle <Icon name="chevron" size={16} />
          </button>
        </div>
        <Feedback key={prior.time} {...{ item: prior, lab, update, navigate }} showBoard hideAction />
        <button className="primary pr-continue" onClick={nextPuzzle}>
          Continue to next puzzle <Icon name="chevron" size={16} />
        </button>
      </>
    );
  const pendingLine = pending
    ? [...line.slice(0, ply), { fen: pending.m.after, from: pending.m.from, to: pending.m.to }]
    : line;
  const side = card.fen.split(' ')[1] === 'w' ? 'White' : 'Black';
  return (
    <>
      {stats}
      <div className="lt-split lt-live">
        <div className="lt-play">
          <div className="lt-sub">
            <b>{pending ? 'Checking ' + pending.m.san : !turn ? 'Opponent’s turn' : side + ' to move'}</b>
            <small>
              Level {card.rank || 1} · {Math.min(Math.floor(ply / 2) + 1, Math.ceil(line.length / 2))} /{' '}
              {Math.ceil(line.length / 2)} moves
            </small>
          </div>
          <div className={'pr-board' + (pending ? ' checking' : '')}>
            <Position
              key={card.id}
              card={card}
              line={pendingLine}
              ply={pending ? ply + 1 : ply}
              play={play}
              locked={busy || !!pending || !turn || seconds === 0}
            />
          </div>
          {pending ? (
            <div role="status" className="lt-idea">
              <b>{error ? 'Move unscored' : 'Stockfish is comparing moves…'}</b>
              <p>
                {error || 'Checking ' + pending.m.san + ' at depth ' + checkDepth + '.'}
                {timed ? ' Clock paused.' : ''}
              </p>
              <div className="lt-actions">
                {error && <button onClick={retry}>Retry analysis</button>}
                {error && <button onClick={() => setRun(resume())}>Take back · no penalty</button>}
              </div>
            </div>
          ) : ply > 0 ? (
            <div role="status" className="pr-signal good compact">
              <Icon name="check" />
              <span>
                <b>
                  {branch && branch.at === (turn ? ply - 2 : ply - 1)
                    ? branch.san + ' accepted'
                    : line[turn ? ply - 2 : ply - 1].san + ' is right'}
                </b>{' '}
                · {turn ? 'After ' + line[ply - 1].san + ', find the follow-up.' : 'Watch the reply…'}
              </span>
            </div>
          ) : timed && prior ? (
            <Signal item={prior} compact />
          ) : (
            <small role="status">
              {training
                ? 'Take your time. Read the feedback after each puzzle.'
                : 'Finish the line for one point.'}
            </small>
          )}
          {hint && (
            <div className="lt-idea" role="status">
              Look for a move from {line[turn ? ply : ply + 1]?.from}. A hinted solve returns tomorrow.
            </div>
          )}
          <div className="lt-sub">
            {training && (
              <button disabled={!!pending || !turn || hint} onClick={() => setHint(true)}>
                Hint
              </button>
            )}
            <button disabled={!!pending || !turn || seconds === 0} onClick={skip}>
              Skip · miss
            </button>
            <button disabled={!!pending} onClick={end}>
              End round
            </button>
          </div>
        </div>
        <div className="card lt-pad">
          <span className="lt-over">
            {formats[run.mode]} · {card.gameId || card.id.startsWith('mine-') ? 'My games' : 'Master games'}
          </span>
          <h2>
            Puzzle {run.index + 1} of {run.deck.length}
          </h2>
          <progress aria-label="Round progress" value={run.index} max={run.deck.length} />
          <small>{card.source}</small>
          {training && card.tags && <small>{label(card.tags[0])}</small>}
          <small>
            {run.mode === 'daily'
              ? 'Completed puzzles are saved as you go.'
              : 'End the round to review your answers before leaving.'}
          </small>
        </div>
      </div>
    </>
  );
}
