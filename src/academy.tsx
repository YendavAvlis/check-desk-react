import React, { useEffect, useState } from 'react';
import { arc } from 'd3';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Crown,
  ExternalLink,
  GraduationCap,
  Plus,
  RefreshCw,
  Swords,
} from 'lucide-react';
import { Interactive } from './interactive-board';
import { Board } from './board';
import { Choice, Segmented } from './controls';
import { courses, openings, programGames, progress, sameLine } from './academy-model.mjs';
import { uid } from './model.mjs';
import type { State } from './types';
type Props = {
  s: State;
  save: (s: State) => void;
  busy: boolean;
  navigate: (tab: string, arg?: string) => void;
  target: string;
};
const masterName = (c: (typeof courses)[number]) => c.name.split(' ').at(-1);
function Ring({ n, total }: { n: number; total: number }) {
  const draw = arc<any>().innerRadius(29).outerRadius(34).startAngle(0).cornerRadius(3);
  return (
    <div className="acad-ring" aria-label={n + ' of ' + total + ' independent matches'}>
      <svg viewBox="-36 -36 72 72" aria-hidden="true">
        <circle r="31.5" fill="none" stroke="var(--border)" strokeWidth="5" />
        {n > 0 && <path d={draw.endAngle((2 * Math.PI * n) / total)({})!} fill="var(--green)" />}
      </svg>
      <b>
        {n}/{total}
      </b>
    </div>
  );
}
export function Academy({ s, save, busy, navigate, target }: Props) {
  const [selected, pick] = useState(target || s.academy.active),
    [tab, change] = useState('practice');
  const [notes, edit] = useState<Record<string, string>>({});
  const [current, show] = useState(0),
    [now, refresh] = useState(Date.now);
  const course = courses.find((c) => c.id === selected);
  useEffect(() => {
    const timer = setInterval(() => refresh(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  function select(id: string) {
    pick(id);
    change('practice');
    show(0);
    window.scrollTo(0, 0);
    if (!busy && id) save({ ...s, academy: { ...s.academy, active: id } });
  }
  const heading = (
    <div className="six-title">
      <span className="six-label">
        <GraduationCap /> Train
      </span>
      <h1>Grandmaster Academy</h1>
    </div>
  );
  if (!course)
    return (
      <div className="cd6 academy">
        {heading}
        <p>Choose a master. Predict their moves, replay the games and practise the openings.</p>
        <div className="acad-catalog">
          {courses.map((c) => {
            const p = progress(s, c, now);
            return (
              <button className="acad-card" key={c.id} onClick={() => select(c.id)}>
                <span className="acad-cover" aria-hidden="true">
                  <span className="acad-monogram">
                    {c.name
                      .split(' ')
                      .map((w) => w[0])
                      .join('')}
                  </span>
                  <Crown />
                </span>
                <span className="acad-copy">
                  <b>{c.name}</b>
                  <span>{c.focus}</span>
                  <small>
                    {p.clean} / {p.total} independent · {p.read} / 2 games
                  </small>
                  <progress value={p.clean} max={p.total} aria-label={masterName(c) + ' exercise progress'} />
                  <span className="acad-open">
                    {p.due ? p.due + ' due' : p.runs || p.read ? 'Continue' : 'Start program'}{' '}
                    <ChevronRight />
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  const p = progress(s, course, now),
    next = p.next?.card || p.status[0].card;
  const games = programGames(course),
    game = games[current],
    line = openings(course)[current];
  const savedNote = s.advanced.study[game.id] || '';
  const note = notes[game.id] ?? savedNote;
  const saveNote = () =>
    save({ ...s, advanced: { ...s.advanced, study: { ...s.advanced.study, [game.id]: note } } });
  const train = (id: string) => navigate('Tactics', 'course:' + course.id + ':' + id);
  const mark = (checked: boolean) => {
    const read = s.academy.read.filter((id) => id !== game.id);
    save({ ...s, academy: { active: course.id, read: checked ? [...read, game.id] : read } });
  };
  const o = s.repertoire.find((item) => sameLine(item, line));
  const pickGame = (
    <label>
      Model game
      <select value={current} onChange={(e) => show(+e.target.value)}>
        {games.map((g, i) => (
          <option key={g.id} value={i}>
            {g.title}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <div className="cd6 academy">
      <div className="six-between">
        <button className="six-link" onClick={() => select('')}>
          <ArrowLeft /> All masters
        </button>
        <select aria-label="Master program" value={course.id} onChange={(e) => select(e.target.value)}>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <section className="card six-tinted six-stack">
        <div className="six-between">
          <div className="six-title">
            <span className="six-label">
              <Crown /> {course.focus}
            </span>
            <h1>{course.name}</h1>
            <p>{course.question}</p>
          </div>
          <Ring n={p.clean} total={p.total} />
        </div>
        <div className="acad-stats">
          <span>
            <b>
              {p.clean}/{p.total}
            </b>
            Independent
          </span>
          <span>
            <b>{p.due}</b>Due now
          </span>
          <span>
            <b>{p.read}/2</b>Games studied
          </span>
          <span>
            <b>{p.added}/2</b>Lines saved
          </span>
        </div>
      </section>
      <div className="acad-tabs">
        <Segmented
          label="Program sections"
          value={tab}
          onChange={change}
          options={[
            { value: 'practice', label: 'Exercises' },
            { value: 'games', label: 'Games' },
            { value: 'openings', label: 'Openings' },
          ]}
        />
      </div>
      {tab === 'practice' ? (
        <>
          <section className="card acad-feature">
            <div className="acad-preview" aria-hidden="true">
              <Interactive disabled fen={next.fen} black={next.fen.split(' ')[1] === 'b'} />
            </div>
            <div className="six-stack">
              <span className="six-label">
                <Swords /> {p.next ? 'Next exercise' : 'All matched independently'}
              </span>
              <h2>{next.title}</h2>
              <p>{course.plan}</p>
              <small>
                {p.runs} attempts · {p.assisted} to retry · {next.source}
              </small>
              <div className="six-row">
                <button className="primary" disabled={busy} onClick={() => train(next.id)}>
                  {p.next ? 'Train position' : 'Train again'} <ArrowRight />
                </button>
                {course.id === 'tal' && <button onClick={() => navigate('Tal')}>Full Tal program</button>}
              </div>
            </div>
          </section>
          <section className="card six-stack acad-exercises">
            <h2>Practice positions</h2>
            {p.status.map(({ card, matched, seen, ready }, i) => (
              <button key={card.id} className="six-jump" disabled={busy} onClick={() => train(card.id)}>
                <span>
                  <b>
                    {i + 1}. {card.title}
                  </b>
                  <small>
                    {card.source} · {card.fen.split(' ')[1] === 'w' ? 'White' : 'Black'} to play
                  </small>
                </span>
                <span>
                  {ready ? 'Review due' : matched ? 'Independent' : seen ? 'Retry' : 'New'} <ChevronRight />
                </span>
              </button>
            ))}
            <small>
              Independent means you matched the most recent reference line unaided. Completed positions join
              the Tactical Studio review schedule.
            </small>
          </section>
        </>
      ) : tab === 'games' ? (
        <section className="card six-cols acad-replay">
          <div className="six-stack">
            {pickGame}
            <h2>{game.theme}</h2>
            <p>{game.title}</p>
            <p>{course.plan}</p>
            <Choice
              variant="check"
              label="Mark game studied"
              checked={s.academy.read.includes(game.id)}
              disabled={busy}
              onChange={mark}
            />
            <label>
              Study notes
              <textarea
                rows={4}
                value={note}
                onChange={(e) => edit({ ...notes, [game.id]: e.target.value })}
                placeholder="What did you see before the critical move?"
              />
            </label>
            <button disabled={busy || note === savedNote} onClick={saveNote}>
              {note && note === savedNote ? 'Saved in Master games' : 'Save study notes'}
            </button>
            <a href={game.source} target="_blank" rel="noopener noreferrer">
              Game source <ExternalLink />
            </a>
            {course.id === 'tal' && <button onClick={() => navigate('Tal')}>Explore all 15 Tal games</button>}
          </div>
          <Board pgn={game.pgn} black={course.games[current].black} />
        </section>
      ) : (
        <section className="card six-cols acad-replay">
          <div className="six-stack">
            {pickGame}
            <span className="six-label">
              <BookOpen /> Play as {line.color}
            </span>
            <h2>{line.name}</h2>
            <b>{line.line}</b>
            <p>{line.notes}</p>
            {o ? (
              <>
                <span className="six-label">
                  <Check /> In your repertoire
                </span>
                <button onClick={() => navigate('Repertoire', o.id)}>
                  <RefreshCw /> Practise this line
                </button>
              </>
            ) : (
              <button
                className="primary"
                disabled={busy}
                onClick={() => save({ ...s, repertoire: [...s.repertoire, { ...line, id: uid() }] })}
              >
                <Plus /> Add to repertoire
              </button>
            )}
          </div>
          <Board pgn={line.line} black={line.color === 'Black'} />
        </section>
      )}
    </div>
  );
}
