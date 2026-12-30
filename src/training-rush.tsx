import React, { useEffect, useState, useMemo, useRef } from 'react';
import { advance, expired, startRun, lineOf } from './lab-model.mjs';
import { addMiss, recordRun } from './lab-state.mjs';
import { rushBook } from './rush-book.mjs';
import { Jump, Lesson, Position, MyPositions } from './training-tools';

import { Icon } from './ui-icon';
const titles = { '180': '3 minutes', '300': '5 minutes', survival: 'Survival' };
const origins = { personal: 'My games', study: 'Master games' };
const clock = (s: number) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
function Record({ row }: any) {
  return (
    <span>
      <b>{row ? row.score : '—'}</b>
      <small>{row ? 'Best streak ' + row.combo : 'No record yet'}</small>
    </span>
  );
}
export function Rush(props: any) {
  const { deck, lab, navigate } = props;
  const [mode, choose] = useState('180'),
    [source, set] = useState(''),
    [run, begin] = useState<any>(null),
    [miss, review] = useState<any>(null);
  const pool = source || (deck.cards.length ? 'personal' : 'study');
  const cards = pool === 'personal' ? deck.cards : rushBook;
  function start() {
    if (!cards.length) return;
    begin(startRun(cards, mode, pool));
    Jump();
  }
  function back() {
    begin(null);
    review(null);
    Jump();
  }
  if (miss) return <Lesson {...props} tab="Review" card={miss} close={back} />;
  if (run) return <Round {...props} initial={run} back={back} review={review} />;
  return (
    <>
      <div className="lt-split">
        <div className="card lt-pad">
          <span className="lt-over">Puzzle source</span>
          <div className="lt-filters" role="group" aria-label="Puzzle source">
            {Object.keys(origins).map((x) => (
              <button key={x} aria-pressed={pool === x} onClick={() => set(x)}>
                {origins[x]} · {x === 'personal' ? deck.cards.length : rushBook.length}
              </button>
            ))}
          </div>
          <MyPositions {...{ deck, n: deck.cards.length, navigate }} />
          <span className="lt-over">Format & personal best</span>
          <div className="lt-formats" role="group" aria-label="Rush format">
            {Object.keys(titles).map((k) => (
              <button key={k} aria-pressed={mode === k} onClick={() => choose(k)}>
                <Icon name={k === 'survival' ? 'shield' : 'clock'} size={19} />
                <b>{titles[k]}</b>
                <Record row={lab.records.find((r: any) => r.pool === pool && r.mode === k)} />
              </button>
            ))}
          </div>
          <p>
            {mode === 'survival'
              ? 'No clock. Three misses end the round.'
              : 'Solve as many as possible before time runs out. The clock keeps running if you switch apps.'}{' '}
            Match the Stockfish line to score. Other moves may be playable. Each puzzle appears once per
            round.
          </p>
          <button disabled={!cards.length || (!source && deck.pending)} className="primary" onClick={start}>
            <Icon name="swing" size={18} /> Start {titles[mode].toLowerCase()} · {cards.length}{' '}
            {cards.length === 1 ? 'puzzle' : 'puzzles'}
          </button>
          <small>
            {pool === 'personal'
              ? 'From your latest 100 analyzed games, using saved lines.'
              : 'Stockfish lines from the included master games.'}{' '}
            Longer lines and quiet moves appear later. Records are separate for each source.
          </small>
        </div>
        <div className="lt-rail">
          <section className="card lt-pad">
            <div className="lt-sub">
              <h2>Try again</h2>
              <strong>{lab.misses.length}</strong>
            </div>
            <small>
              Missed puzzles from both sources stay here until you solve them without help. Keeps the last
              100.
            </small>
            {lab.misses.length ? (
              <div className="lt-scroll">
                {lab.misses.map((x: any) => (
                  <button
                    key={x.id}
                    onClick={() => {
                      review(x);
                      Jump();
                    }}
                  >
                    {x.source} · {x.fen.split(' ')[5]}
                    {x.fen.split(' ')[1] === 'b' ? '…' : '.'} <Icon name="chevron" size={16} />
                  </button>
                ))}
              </div>
            ) : (
              <p>Your review queue is clear.</p>
            )}
          </section>
          <section className="card lt-pad">
            <h2>Recent rounds</h2>
            {!lab.runs.length && <small>Finish a round to save your first result.</small>}
            {lab.runs.slice(0, 5).map((x: any, i: number) => (
              <div className="lt-sub" key={i}>
                <span>
                  {origins[x.pool]} · {titles[x.mode]}
                  <small>
                    {new Date(x.at).toLocaleDateString()} · {x.misses} missed
                  </small>
                </span>
                <b>{x.score} solved</b>
              </div>
            ))}
          </section>
        </div>
      </div>
    </>
  );
}
function Round({ initial, update, busy, lab, back, review }: any) {
  const [run, setRun] = useState(initial),
    [ply, setPly] = useState(0),
    [now, tick] = useState(Date.now),
    [feedback, show] = useState('');
  const crossed = useRef(false),
    index = run.index,
    card = run.deck[index];
  const line = useMemo(() => (card ? lineOf(card) : []), [card]);
  const seconds = run.until === null ? null : Math.max(0, Math.ceil((run.until - now) / 1000));
  const reply = ply % 2 === 1;
  const earned = run.streak > 1;
  const [previous] = useState(() =>
    lab.records.find((r: any) => r.mode === initial.mode && r.pool === initial.pool),
  );
  function submit(success: boolean | null) {
    if (busy || run.reason || crossed.current) return;
    crossed.current = true;
    const next = advance(run, success);
    const failed = next.misses > run.misses;
    let saved = failed ? addMiss(lab, card) : lab;
    if (next.reason) saved = recordRun(saved, next);
    if (saved !== lab) update(saved);
    setRun(next);
    setPly(0);
    show(failed ? 'Miss · saved for review' : success ? 'Solved · +1' : '');
  }
  useEffect(() => {
    crossed.current = false;
  }, [index]);
  useEffect(() => {
    if (!run.until || run.reason) return;
    const interval = setInterval(() => tick(Date.now()), 175);
    const sync = () => tick(Date.now());
    document.addEventListener('visibilitychange', sync);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [run.reason, run.until]);
  useEffect(() => {
    if (!busy && !run.reason && expired(run, now)) submit(null);
  }, [now, busy, run]);
  useEffect(() => {
    if (!reply || busy || run.reason) return;
    const timer = setTimeout(() => setPly((p) => p + 1), 340);
    return () => clearTimeout(timer);
  }, [reply, busy, run.reason, index, ply]);
  function play(move: string) {
    if (reply || run.reason || busy) return;
    if (expired(run, Date.now())) return submit(null);
    if (line[ply].uci !== move) return submit(false);
    if (ply === line.length - 1) return submit(true);
    setPly(ply + 1);
    show('');
  }
  const stats = (
    <div className="lt-summary lt-score">
      {[
        [
          run.reason ? 'Best streak' : run.until ? 'Time' : 'Lives',
          run.reason ? run.combo : run.until ? clock(seconds) : 3 - run.misses,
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
  if (run.reason)
    return (
      <div className="card lt-pad">
        <span className="lt-over">
          {origins[run.pool]} · {titles[run.mode]}
        </span>
        <h2 role="status">
          {run.reason}
          {run.score > (previous?.score || 0) ? ' · New personal best' : ''}
        </h2>
        {stats}
        <p>
          Personal best · {Math.max(previous?.score || 0, run.score)} solved. {lab.misses.length}{' '}
          {lab.misses.length === 1 ? 'puzzle' : 'puzzles'} waiting for review.
        </p>
        <div className="lt-actions">
          <button className="primary" onClick={back}>
            New round
          </button>
          {lab.misses.length > 0 && <button onClick={() => review(lab.misses[0])}>Review a miss</button>}
        </div>
      </div>
    );
  return (
    <div className="lt-split lt-live">
      <div className="lt-play">
        {stats}
        <div className="lt-sub">
          <b>{(card.fen.split(' ')[1] === 'w') !== reply ? 'White' : 'Black'} to move</b>
          <small>
            Level {card.rank} · {1 + Math.floor(ply / 2)} / {Math.ceil(line.length / 2)} moves
          </small>
        </div>
        <Position key={card.id} {...{ card, line, ply, play }} locked={busy || seconds === 0 || reply} />
        <div className="lt-sub">
          <div className="lt-status" role="status">
            {reply ? 'Replying…' : feedback + (earned ? ' · ' + run.streak + ' in a row' : '')}
          </div>
          <button onClick={() => submit(false)} disabled={reply || seconds === 0}>
            Skip · miss
          </button>
        </div>
      </div>
      <div className="card lt-pad">
        <span className="lt-over">
          {origins[run.pool]} · {titles[run.mode]}
        </span>
        <h2>
          Puzzle {index + 1} of {run.deck.length}
        </h2>
        <progress value={index} max={run.deck.length} />
        <p>{card.source}</p>
        <small>Play the reference line. Finish here to save your score before leaving the screen.</small>
        <button onClick={() => submit(null)}>End round</button>
      </div>
    </div>
  );
}
