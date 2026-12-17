import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlarmClock,
  ArrowRight,
  ChevronRight,
  ClipboardList,
  Crown,
  History,
  Maximize2,
  Play,
  RefreshCw,
  Swords,
  Target,
  Zap,
} from 'lucide-react';
import { Interactive } from './interactive-board';
import { Segmented } from './controls';
import {
  currentId,
  dailyQueue,
  pauseSession,
  presets,
  ratings,
  startSession,
  boardAt,
} from './tactics-model.mjs';
import {academyCards,courses,programCards} from './academy-model.mjs';
import { personalCards, studyCards } from './tactics-cards.mjs';
import { timerLeft } from './tal-model.mjs';
import { clockLabel } from './tal-match.mjs';
import { StudioBoard } from './tactics-board';
import type { State, TacticalCard, TacticalSession } from './types';
import './tactics.css';

const titles = { academy:'Grandmaster Academy',decision: 'Would Tal sacrifice?', tal: 'Play like Tal', personal: 'My mistakes' };
const choices = [
  ['all', 'All positions'],
  ['personal', 'My mistakes'],
  ['decision', 'Would Tal sacrifice?'],
  ['tal', 'Tal studies'],['academy','Academy studies'],
  ['due', 'Due now'],
  ['played', 'Saved lines'],
];
export const dueText = (at: number, now: number) =>
  at <= now
    ? 'Due now'
    : at - now < 3600000
      ? 'In ' + Math.ceil((at - now) / 60000) + ' min'
      : new Date(at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
type Props = {
  s: State;
  save: (s: State) => void;
  busy: boolean;
  target: string;
  navigate: (tab: string, target?:string) => void;
  saveStatus: string;
};
export function TacticalStudio({ s, save, busy, target, navigate, saveStatus }: Props) {
  const t = s.tactics,
    q = t.session;
  const personal = useMemo(
    () =>
      personalCards([...s.games, ...s.tal.rapid.flatMap((r) => (r.game ? [r.game] : []))], s.engineReports),
    [s.games, s.tal.rapid, s.engineReports],
  );
  const cards: TacticalCard[] = useMemo(() => [...personal, ...studyCards(), ...academyCards()], [personal]);
  const byId = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards]);
  const current = q ? byId.get(currentId(q)) : null;
  const [now, setNow] = useState(Date.now);
  const [minutes, setMinutes] = useState(15);
  const [filter, setFilter] = useState('all');
  const [goal, setGoal] = useState('');
  const [limit, setLimit] = useState(8);
  const [view, setView] = useState(!!current);
  const [notice, setNotice] = useState('');
  const init = useRef(false);
  const library = useRef<HTMLDivElement>(null);
  const daily = useMemo(
    () => dailyQueue(cards, t.reviews, s.advanced.puzzles, s.tal.records, now),
    [cards, t.reviews, s.advanced.puzzles, s.tal.records, now],
  );
  const actions = (session: TacticalSession | null) => {
    if (!busy) save({ ...s, tactics: { ...t, session } });
  };
  const top = () => window.scrollTo({ top: 0, behavior: 'auto' });
  function start(list: TacticalCard[], mode = 'drill', duration = 0) {
    if (!list.length || busy) return;
    if (
      q &&
      current &&
      !q.finished &&
      (q.moves.length || (!q.answer && (q.step || q.hinted)) || timerLeft(q.timer, Date.now())) &&
      !confirm('Replace this session? Finished lines and reviews will stay saved.')
    )
      return;
    actions(startSession(list, mode, duration, !!duration));
    setNotice('');
    setView(true);
    top();
  }
  useEffect(() => {
    if (init.current || busy) return;
    init.current = true;
    if (target) {
      const course=target.startsWith('course:')?courses.find(x=>x.id===target.split(':')[1]):undefined;
      const id=target.replace(/^course:[a-z]+:|^solve:/,'');
      const c=byId.get(id);
      const solve=!!course||target.startsWith('solve:');
      const list=course?programCards(course):cards.filter(p=>p.kind===c?.kind);
      const at=list.findIndex(x=>x.id===id);
      if(c&&at>=0) start([...list.slice(at),...list.slice(0,at)],solve?'drill':'play');
      else {
        setView(false);
        setNotice(
          'This position needs a matching engine report with a legal candidate. Analyze and save the completed game again.',
        );
      }
    }
  }, [busy]);
  useEffect(() => {
    if (view) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(id);
  }, [view]);
  const valid = useMemo(() => {
    if (!q || !current) return false;
    try {
      boardAt(current.fen, q.moves);
      if (q.answer?.move) boardAt(current.fen, [...current.moves.slice(0, q.step), q.answer.move]);
      return true;
    } catch {
      return false;
    }
  }, [q?.moves, current, q?.answer]);
  if (view && q && current && valid) {
    const order = q.order.filter((id) => byId.has(id));
    const session = order.length === q.order.length ? q : { ...q, order, index: order.indexOf(current.id) };
    return (
      <StudioBoard
        s={s}
        save={save}
        busy={busy}
        card={current}
        session={session}
        saveStatus={saveStatus}
        back={(finish) => {
          actions(finish ? null : pauseSession(session));
          setView(false);
          top();
        }}
      />
    );
  }
  const pending = daily.items[0];
  const selected = pending || cards[0];
  const chosen = cards.filter(
    (c) =>
      filter === 'all' ||
      c.kind === filter ||
      (filter === 'played' && t.attempts[c.id]?.length) ||
      (filter === 'due' && t.reviews[c.id]?.due <= now),
  );
  const practiced = cards.filter((c) => t.reviews[c.id]).length;
  const mastered = cards.filter((c) => t.reviews[c.id]?.grade === 'mastered').length;
  const decision = cards.filter((c) => c.kind === 'decision');
  const quick = daily.items.length ? daily.items : cards;
  const scenarios = goal ? cards.filter((c) => c.goal === goal) : personal.length ? personal : studyCards();
  function browse(key: string) {
    setFilter(key);
    setLimit(8);
    requestAnimationFrame(() => library.current?.scrollIntoView({ block: 'start' }));
  }
  return (
    <div className="ts-studio ts-home">
      <div className="ts-between ts-heading">
        <div>
          <span className="ts-kicker">
            <Zap /> Train
          </span>
          <h1>Tactical Studio</h1>
        </div>
        <button onClick={() => browse('played')}>
          <History /> Saved lines
        </button>
      </div>
      {target.startsWith('course:')&&<button onClick={()=>navigate('Academy',target.split(':')[1])}>Return to Academy</button>}
      {busy && <p role="status">Finishing sync before training…</p>}
      {notice && <p role="status">{notice}</p>}
      {q &&
        (valid && current ? (
          <div className="card ts-between ts-resume">
            <div>
              <span className="ts-kicker">Session saved</span>
              <h3>
                {q.mode === 'play' ? 'Play it out' : titles[current.kind]} · {current.title}
              </h3>
              <small>
                {q.index + 1} of {q.order.length}
                {q.timer ? ' · ' + clockLabel(timerLeft(q.timer, now)) + ' left' : ''}
              </small>
            </div>
            <button
              className="primary"
              disabled={busy}
              onClick={() => {
                setView(true);
                top();
              }}
            >
              <Play /> Resume
            </button>
          </div>
        ) : (
          <p className="card">
            The saved position is no longer available. Start another set or restore the matching game and
            report.
          </p>
        ))}
      <div className="ts-home-row">
        <section className="card ts-daily">
          <div className="ts-preview" aria-hidden="true">
            <Interactive fen={selected.fen} black={selected.fen.split(' ')[1] === 'b'} disabled />
          </div>
          <div className="ts-stack">
            <span className="ts-kicker">
              <ClipboardList /> Daily puzzle queue
            </span>
            <h2>
              {pending
                ? daily.items.length + ' ' + (daily.items.length === 1 ? 'position' : 'positions') + ' today'
                : 'Caught up for now'}
            </h2>
            <p>
              {daily.due.length} due · {daily.newCards.length} new
            </p>
            <small>
              {pending
                ? titles[selected.kind] +
                  ' · ' +
                  (selected.fen.split(' ')[1] === 'w' ? 'White' : 'Black') +
                  ' to move'
                : 'Free practice is always available.'}
            </small>
            {pending ? (
              <button disabled={busy} className="primary" onClick={() => start(daily.items)}>
                Start daily queue <ArrowRight />
              </button>
            ) : (
              <button onClick={() => browse('all')}>Browse positions</button>
            )}
          </div>
        </section>
        <section className="card ts-stack ts-quick">
          <span className="ts-kicker">
            <Maximize2 /> Training focus
          </span>
          <h2>Quick session</h2>
          <Segmented
            label="Session length"
            value={String(minutes)}
            options={presets.map((x) => ({ value: String(x), label: x + ' min' }))}
            onChange={(v) => setMinutes(+v)}
          />
          <button disabled={busy} onClick={() => start(quick, 'drill', minutes)}>
            <AlarmClock /> Start focus · {minutes} min
          </button>
        </section>
      </div>
      <div className="ts-features">
        <section className="card ts-stack">
          <span className="ts-kicker">
            <Swords /> Play it out
          </span>
          <h2>Try another line</h2>
          <p>
            {personal.length
              ? personal.length + ' of your positions are ready.'
              : 'Practise from a study, or save a Stockfish report to add your own mistakes.'}{' '}
            Play against Stockfish and compare your attempts.
          </p>
          <select aria-label="Practice goal" value={goal} onChange={(e) => setGoal(e.target.value)}>
            <option value="">{personal.length ? 'My mistakes' : 'All study positions'}</option>
            {['Find a defense', 'Convert an advantage', 'Find an alternative'].map((g) => (
              <option key={g} value={g}>
                {g} · {cards.filter((c) => c.goal === g).length}
              </option>
            ))}
          </select>
          <div className="ts-row">
            <button disabled={busy || !scenarios.length} onClick={() => start(scenarios, 'play')}>
              Play it out <ArrowRight />
            </button>
            <button
              className="ts-subtle"
              onClick={() => (personal.length ? browse('personal') : navigate('Engine'))}
            >
              {personal.length ? 'My mistakes' : 'Analyze a game'}
            </button>
          </div>
        </section>
        <section className="card ts-stack">
          <span className="ts-kicker">
            <Crown /> {decision.length} decisions · 5 plans
          </span>
          <h2>Would Tal sacrifice?</h2>
          <p>Choose a concrete move, then check the strongest reply. Some sacrifices are traps.</p>
          <div className="ts-row">
            <button disabled={busy} onClick={() => start(decision)}>
              Test your judgment <ArrowRight />
            </button>
            <button className="ts-subtle" onClick={() => browse('decision')}>
              Browse decisions
            </button>
          </div>
        </section>
      </div>
      <div className="card ts-stack ts-library" ref={library}>
        <div className="ts-between">
          <div>
            <h2>Practice library</h2>
            <small>
              {practiced} reviewed · {mastered} mastered · {cards.length} available
            </small>
          </div>
          <select
            aria-label="Filter practice library"
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setLimit(8);
            }}
          >
            {choices.map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        {chosen.slice(0, limit).map((c, i) => {
          const r = t.reviews[c.id],
            lines = t.attempts[c.id]?.length || 0;
          const list = () => [...chosen.slice(i), ...chosen.slice(0, i)];
          return (
            <div className="ts-lib-item" key={c.id}>
              <span className="ts-emblem">
                {c.kind === 'tal' ? <Crown /> : c.kind === 'personal' ? <Target /> : <Swords />}
              </span>
              <div>
                <h3>{c.title}</h3>
                <small>
                  {c.kind === 'personal' ? c.goal : titles[c.kind]} ·{' '}
                  {c.fen.split(' ')[1] === 'b' ? 'Black' : 'White'}
                  {lines ? ' · ' + lines + ' saved' : ''}
                </small>
              </div>
              <small className="ts-due">
                {r ? ratings[r.grade].label + ' · ' + dueText(r.due, now) : 'New'}
              </small>
              <div className="ts-row">
                <button disabled={busy} onClick={() => start(list())}>
                  Train
                </button>
                <button disabled={busy} onClick={() => start(list(), 'play')}>
                  Play it out <ChevronRight />
                </button>
              </div>
            </div>
          );
        })}
        {limit < chosen.length && <button onClick={() => setLimit(limit + 12)}>Show more</button>}
        {!chosen.length && (
          <p>
            {filter === 'personal'
              ? 'Save a Stockfish report on a completed game. Your moves with a loss of at least one pawn in evaluation and a legal alternative appear here.'
              : filter === 'played'
                ? 'Finish a Play it out line to compare attempts here.'
                : 'No reviews due right now.'}
          </p>
        )}
        <details>
          <summary>
            <RefreshCw /> How reviews work
          </summary>
          <p>
            Overdue positions come first, followed by up to ten new puzzles per day. Practice outside the
            queue also counts. A missed move or reveal returns in 10 minutes. Matches using a hint return in 1
            day. Independent matches return in 3 days, or choose Confident for 7 days or Mastered for 30.
            Playing a practice line leaves your schedule unchanged.
          </p>
        </details>
      </div>
    </div>
  );
}
