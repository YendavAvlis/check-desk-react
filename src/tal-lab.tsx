import React, { useEffect, useMemo, useState } from 'react';
import { arc, pie, scaleLinear } from 'd3';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Crown,
  Play,
  Pause,
  RotateCcw,
  Plus,
  BookOpen,
} from 'lucide-react';
import { Board } from './board';
import { bookKey, repertoireTarget, repertoireIndex } from './opening-practice-model.mjs';
import { Choice } from './controls';
import { Icon } from './ui-icon';
import { uid } from './model.mjs';
import {
  blocks,
  dayKey,
  daily,
  toggleTimer,
  timerLeft,
  setBlock,
  activeWeek,
  toggleWeek,
  totalMinutes,
  repertoireEntry,
} from './tal-model.mjs';
import { drills, priorityGames, motifs, weeks, lines, principles, books } from './tal-lessons.mjs';
import { talGames } from './tal-games.mjs';
import { clockLabel, pauseMatch } from './tal-match.mjs';
import { Practice, type PickDrill, type TalProps } from './tal-practice';
import { Rapid } from './tal-rapid';
import type { Game, State, TalProgress } from './types';
import './tal.css';

type Props = {
  s: State;
  save: (s: State) => void;
  busy: boolean;
  navigate: (tab: string, section?: string) => void;
  review: (game: Game) => void;
};
const sections = ['Today', 'Positions', 'Playbook', '12 weeks', 'Rapid 30'];
const icons = ['target', 'grid', 'book', 'calendar', 'clock'];

function ProgressRing({ done, minutes }: { done: boolean[]; minutes: number }) {
  const arcs = pie<(typeof blocks)[number]>()
    .sort(null)
    .value((d) => d.minutes)
    .padAngle(0.068)(blocks);
  const path = arc<(typeof arcs)[number]>().innerRadius(28).outerRadius(34).cornerRadius(2);
  return (
    <div className="tal-ring" role="img" aria-label={minutes + ' of ' + totalMinutes + ' minutes logged'}>
      <svg viewBox="-36 -36 72 72" aria-hidden="true">
        {arcs.map((a, i) => (
          <path key={i} d={path(a) || ''} fill={done[i] ? 'var(--green)' : 'var(--border)'} />
        ))}
      </svg>
      <b>
        {minutes}
        <small>min</small>
      </b>
    </div>
  );
}

function Routine({
  s,
  save,
  busy,
  change,
}: {
  s: State;
  save: Props['save'];
  busy: boolean;
  change: (v: string) => void;
}) {
  const [now, setNow] = useState(Date.now),
    date = dayKey(new Date(now));
  const progress = daily(s.sessions, date),
    timer = s.tal.timer?.date === date ? s.tal.timer : null;
  const [focus, setFocus] = useState<number | null>(null);
  const index = focus ?? timer?.index ?? Math.max(0, progress.next);
  const left = timerLeft(timer, now),
    running = !!timer && timer.since !== null && left > 0;
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, running ? 500 : 15000);
    window.addEventListener('focus', tick);
    return () => {
      clearInterval(id);
      window.removeEventListener('focus', tick);
    };
  }, [timer, running]);
  useEffect(() => setFocus(null), [date]);
  function toggle(i: number) {
    const at = Date.now();
    if (
      timer &&
      timer.index !== i &&
      left > 0 &&
      !confirm('Replace the current countdown? Completed study entries will stay in your history.')
    )
      return;
    setNow(at);
    setFocus(i);
    save({ ...s, tal: { ...s.tal, timer: toggleTimer(timer, dayKey(new Date(at)), i, at) } });
  }
  return (
    <section className="card tal-panel tal-routine" id="tal-routine">
      <div className="tal-between">
        <div>
          <div className="tal-meta">
            {new Date(now).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' })}
          </div>
          <h2>Daily routine</h2>
          <small>
            {progress.done.filter(Boolean).length} of 5 blocks · {totalMinutes} min
          </small>
        </div>
        <ProgressRing done={progress.done} minutes={progress.minutes} />
      </div>
      <div className="tal-blocks">
        {blocks.map((b, i) => {
          const active = timer?.index === i;
          const action = active && running ? 'Pause' : active && left ? 'Resume' : 'Start';
          return (
            <div
              className={'tal-block ' + (progress.done[i] ? 'is-done' : index === i ? 'is-focus' : '')}
              key={i}
            >
              <Choice
                label={b.title}
                description={active ? clockLabel(left) + ' left' : b.minutes + ' min'}
                disabled={busy}
                checked={progress.done[i]}
                onChange={(checked) => {
                  const next = setBlock(s, dayKey(), i, checked);
                  save(next);
                  setFocus(null);
                  setNow(Date.now());
                }}
              />
              {!progress.done[i] && (
                <button
                  className="tal-icon"
                  aria-label={action + ' ' + b.title}
                  title={action + ' timer'}
                  disabled={busy}
                  onClick={() => toggle(i)}
                >
                  {active && running ? <Pause /> : active && !left ? <RotateCcw /> : <Play />}
                </button>
              )}
            </div>
          );
        })}
      </div>
      {timer && left === 0 && <b role="status">Time’s up. Check {blocks[timer.index].title} to log it.</b>}
      {progress.next === -1 ? (
        <div className="tal-coach">All five blocks complete. Your hour is in Study history.</div>
      ) : (
        <div className="tal-coach">
          <b>{blocks[index].title}</b>
          <p>{blocks[index].help}</p>
          {index !== 1 && (
            <button className="tal-flat" onClick={() => change(index >= 3 ? 'Rapid 30' : 'Positions')}>
              {index >= 3 ? 'Rapid 30' : 'Browse positions'} <ArrowRight />
            </button>
          )}
        </div>
      )}
      <small>Check a block to log its minutes in Study history. Uncheck it to undo.</small>
    </section>
  );
}

function Positions({
  tal,
  pick,
  busy,
  navigate,
}: {
  tal: TalProgress;
  pick: PickDrill;
  busy: boolean;
  navigate: Props['navigate'];
}) {
  const [filter, setFilter] = useState('all'),
    [theme, setTheme] = useState('all');
  const filtered = drills.filter(
    (d) =>
      (theme === 'all' || d.motif === +theme) &&
      (filter === 'all' ||
        (filter === 'focus' && priorityGames.some((v) => talGames[v - 1] === d.game)) ||
        (filter === 'review' && !tal.records[d.id]?.clean) ||
        (filter === 'black' && d.game.black)),
  );
  const clean = drills.filter((d) => tal.records[d.id]?.clean).length;
  return (
    <div className="tal-panel">
      <section className="card tal-panel">
        <div className="tal-between">
          <h2>Position library</h2>
          <b>
            {clean} / {drills.length} matched unaided
          </b>
        </div>
        <p>
          Recreate the recorded line, including the follow-up. Hints, reveals and other legal moves count as
          assisted. Other moves can be equally good.
        </p>
        <div className="tal-pair">
          <label>
            Collection
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">All positions</option>
              <option value="focus">Five priority games</option>
              <option value="black">Play as Black</option>
              <option value="review">Still to match unaided</option>
            </select>
          </label>
          <label>
            Tactical theme
            <select value={theme} onChange={(e) => setTheme(e.target.value)}>
              <option value="all">All themes</option>
              {motifs.map(([name], i) => (
                <option key={i} value={i}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="tal-between">
          <small>15 master games · 2 illustrative studies</small>
          <button className="tal-flat" onClick={() => navigate('Advanced', 'Library')}>
            All master games <ArrowRight />
          </button>
        </div>
      </section>
      <div className="tal-catalog">
        {filtered.map((d) => {
          const r = tal.records[d.id];
          return (
            <button key={d.id} className="tal-entry" disabled={busy} onClick={() => pick(d.id)}>
              <span className="tal-between">
                <span className="tal-meta">
                  {d.game.black ? 'Black' : 'White'} · Move {Math.floor(d.start / 2) + 1}
                </span>
                {r?.clean ? <CheckCircle2 /> : <ChevronRight />}
              </span>
              <strong>{d.game.title}</strong>
              <span>{motifs[d.motif][0]}</span>
              <small>
                {d.turns} {d.turns === 1 ? 'move' : 'moves'} ·{' '}
                {r ? r.clean + ' unaided / ' + r.runs + (r.runs === 1 ? ' attempt' : ' attempts') : 'New'}
              </small>
            </button>
          );
        })}
      </div>
      {!filtered.length && (
        <p className="card">No matches for this combination. Try a different collection or theme.</p>
      )}
    </div>
  );
}

function Playbook({ s, save, busy, navigate, pick }: Omit<Props, 'review'> & { pick: PickDrill }) {
  const [lineIndex, setLine] = useState(0),
    opening = lines[lineIndex];
  const book = useMemo(() => repertoireIndex(s.repertoire), [s.repertoire]);
  const saved = book.get(bookKey(opening.color, opening));
  const variations: Record<string, string> = {
    'Italian Game': 'italian',
    'Evans Gambit': 'evans',
    'Vienna Gambit': 'vienna-gambit',
    'Vienna System': 'vienna-system',
    'Sicilian Dragon': 'sicilian:Dragon',
    'King’s Indian Defence': 'kings-indian',
  };
  return (
    <div className="tal-panel">
      <section className="card tal-panel">
        <div className="tal-meta">Opening repertoire</div>
        <h2>Build an attacking position</h2>
        <p>
          Try the Italian, Evans Gambit or either Vienna opening as White. As Black, try the Sicilian
          against e4 and the King’s Indian against d4.
        </p>
        <div className="tal-pair">
          <div className="tal-panel">
            <label>
              Choose a line
              <select value={lineIndex} onChange={(e) => setLine(+e.target.value)}>
                {lines.map((l, i) => (
                  <option key={l.name} value={i}>
                    {l.color} · {l.name}
                  </option>
                ))}
              </select>
            </label>
            <h3>{opening.name}</h3>
            <small>
              {opening.color} · Difficulty {opening.difficulty} / 5
            </small>
            <b className="tal-coach">{opening.line}</b>
            <p>{opening.notes}</p>
            {variations[opening.name] && (
              <button onClick={() => navigate('Openings', variations[opening.name])}>
                <BookOpen /> Practice variations
              </button>
            )}
            {saved ? (
              <button onClick={() => navigate('Repertoire', repertoireTarget(saved))}>
                <CheckCircle2 /> Practice in repertoire
              </button>
            ) : (
              <button
                disabled={busy}
                className="primary"
                onClick={() => save({ ...s, repertoire: [...s.repertoire, repertoireEntry(opening, uid())] })}
              >
                <Plus /> Add to repertoire
              </button>
            )}
          </div>
          <Board pgn={opening.line} black={opening.color === 'Black'} />
        </div>
      </section>
      <div className="tal-pair">
        <section className="card tal-panel">
          <div className="tal-meta">Thinking habits</div>
          <h2>Before you move</h2>
          {principles.map(([key, text]) => (
            <div key={key} className="tal-point">
              <b>{key}</b>
              <p>{text}</p>
            </div>
          ))}
        </section>
        <section className="card tal-panel">
          <div className="tal-meta">Tactics</div>
          <h2>Practice a pattern</h2>
          {motifs.map(([name, definition], i) => (
            <button
              key={i}
              className="tal-pattern"
              disabled={busy}
              onClick={() => pick(drills.find((d) => d.motif === i)!.id)}
            >
              <span>
                <b>{name}</b>
                <small>{definition}</small>
              </span>
              <ChevronRight />
            </button>
          ))}
          <a href="https://lichess.org/training/themes" target="_blank" rel="noreferrer">
            More puzzle themes on Lichess ↗
          </a>
        </section>
      </div>
      <section className="card tal-panel">
        <h2>
          <BookOpen size={18} /> Reading list
        </h2>
        {books.map(([book, author, task]) => (
          <div key={book} className="tal-point">
            <b>{book}</b> · {author}
            <p>{task}</p>
          </div>
        ))}
      </section>
    </div>
  );
}

function Program({
  s,
  tal,
  busy,
  update,
  pick,
  change,
}: { s: State; pick: PickDrill; change: (x: string) => void } & TalProps) {
  const current = activeWeek(tal);
  const days = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - 6 + i);
        return {
          label: d.toLocaleDateString(undefined, { weekday: 'short' }),
          minutes: daily(s.sessions, dayKey(d)).minutes,
        };
      }),
    [s.sessions],
  );
  const y = scaleLinear().domain([0, totalMinutes]).range([0, 74]);
  return (
    <div className="tal-panel">
      <div className="tal-pair card tal-plan">
        <div className="tal-panel">
          <div className="tal-meta">Self-paced program</div>
          <h2>{current ? 'Week ' + current.week + ' · ' + current.title : 'Program complete'}</h2>
          <p>{current?.goal || 'Revisit positions you have yet to match unaided.'}</p>
          <progress aria-label="Weeks completed" max={12} value={tal.weeks.length} />
          <small>
            {tal.weeks.length} / 12 weeks complete · Check each week when you finish its assignment.
          </small>
        </div>
        <div>
          <b>Last 7 days · {days.reduce((sum, r) => sum + r.minutes, 0)} minutes</b>
          <svg
            className="tal-chart"
            viewBox="0 0 350 125"
            role="img"
            aria-label={days.map((r) => r.label + ' ' + r.minutes + ' minutes').join(', ')}
          >
            {days.map((r, i) => (
              <g key={i} transform={'translate(' + (25 + i * 50) + ',0)'}>
                <rect x="-12" y="25" height="74" width="24" rx="5" fill="var(--border)" />
                <rect
                  x="-12"
                  y={99 - y(r.minutes)}
                  height={y(r.minutes)}
                  width="24"
                  rx="5"
                  fill="var(--green)"
                />
                <text y="16">{r.minutes}</text>
                <text y="119">{r.label}</text>
              </g>
            ))}
          </svg>
        </div>
      </div>
      <div className="tal-catalog">
        {weeks.map((w) => (
          <section className={'card tal-panel tal-week ' + (w === current ? 'is-current' : '')} key={w.week}>
            <div className="tal-meta">
              Week {String(w.week).padStart(2, '0')}
              {w === current ? ' · Current' : ''}
            </div>
            <h2>{w.title}</h2>
            <p>{w.goal}</p>
            <div>
              <button disabled={busy} className="tal-flat" onClick={() => pick(w.drill)}>
                Try position <ArrowRight />
              </button>
              {w.week >= 9 && (
                <button className="tal-flat" onClick={() => change(w.week < 11 ? 'Playbook' : 'Rapid 30')}>
                  {w.week < 11 ? 'Openings' : 'Journal'} <ChevronRight />
                </button>
              )}
            </div>
            <Choice
              label={'Complete week ' + w.week}
              checked={tal.weeks.includes(w.week)}
              disabled={busy}
              onChange={() => update(toggleWeek(tal, w.week))}
            />
          </section>
        ))}
      </div>
    </div>
  );
}

export function TalLab({ s, save, busy, navigate, review }: Props) {
  const tal = s.tal;
  const [section, setSection] = useState(tal.match ? 'Rapid 30' : 'Today');
  const [generation, setGeneration] = useState(0);
  const week = activeWeek(tal);
  const update = (next: TalProgress) => {
    if (!busy) save({ ...s, tal: next });
  };
  const change = (value: string) => {
    if (tal.match && section === 'Rapid 30' && value !== section && !busy)
      update({ ...tal, match: pauseMatch(tal.match) });
    setSection(value);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };
  const pick = (id: string) => {
    if (busy) return;
    update({ ...tal, position: id });
    setGeneration((v) => v + 1);
    change('Today');
  };
  const props = { tal, update, busy };
  return (
    <div className="tal">
      <div className="tal-between tal-heading">
        <div>
          <div className="tal-meta">
            <Crown size={16} /> Attack training
          </div>
          <h1>Play like Tal</h1>
        </div>
        <button onClick={() => navigate('Spar')}>
          <Crown size={17} /> {s.adaptive.match ? 'Resume sparring' : 'Start Tal sparring'}
        </button>
        <button className="tal-weeklink" onClick={() => change('12 weeks')}>
          {week ? 'Week ' + week.week + ' of 12' : '12 weeks complete'}
          {week && <span>· {week.title}</span>} <ChevronRight />
        </button>
      </div>
      <div className="tal-nav" role="group" aria-label="Tal training sections">
        {sections.map((v, i) => (
          <button key={v} aria-pressed={section === v} onClick={() => change(v)}>
            <Icon name={icons[i]} size={17} />
            <span>{v}</span>
          </button>
        ))}
      </div>
      {section === 'Today' && (
        <div className="tal-columns">
          <Practice key={tal.position + generation} {...props} pick={pick} />
          <div className="tal-panel tal-right">
            <Routine s={s} save={save} busy={busy} change={change} />
            <button
              className="card tal-challenge"
              disabled={busy}
              onClick={() => navigate('Tactics', 't:' + tal.position)}
            >
              <span className="tal-meta">Tactical Studio</span>
              <b>Play this position against Stockfish</b>
              <ChevronRight />
            </button>
            <button className="card tal-challenge" onClick={() => change('Rapid 30')}>
              <span className="tal-meta">Rapid 30</span>
              <b>{tal.match ? 'Resume practice' : tal.rapid.length + ' / 30 games'}</b>
              <progress max={30} value={tal.rapid.length} aria-label="Challenge games" />
              <ChevronRight />
            </button>
          </div>
        </div>
      )}
      {section === 'Positions' && <Positions tal={tal} pick={pick} busy={busy} navigate={navigate} />}
      {section === 'Playbook' && <Playbook s={s} save={save} busy={busy} navigate={navigate} pick={pick} />}
      {section === '12 weeks' && <Program s={s} {...props} pick={pick} change={change} />}
      {section === 'Rapid 30' && (
        <Rapid
          onCoach={(id) => navigate('Coach', JSON.stringify([id, 0]))}
          s={s}
          save={save}
          {...props}
          review={review}
        />
      )}
    </div>
  );
}
