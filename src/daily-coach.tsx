import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarCheck,
  Check,
  ChevronRight,
  CircleCheck,
  Clock,
  Flame,
  ListChecks,
  Notebook,
  Target,
} from 'lucide-react';
import { scaleLinear } from 'd3';
import { dayKey } from './training-model.mjs';
import {
  beginDay,
  budgets,
  currentStreak,
  finished,
  focuses,
  markTask,
  planFor,
  saveDay,
} from './practice-model.mjs';
import { dailyPlan, lastWeek, coachingEvidence } from './daily-model.mjs';
import { Choice } from './controls';
import type { TrainingProps, CoachDay, Practice } from './types';

function History({ progress, date }: { progress: Practice; date: string }) {
  const days = lastWeek(progress, date),
    scale = scaleLinear().domain([0, 1]).range([0, 56]);
  const streak = currentStreak(progress.days, date);
  const sum = days.reduce((n, d) => n + d.done, 0);
  const label = (date: string) =>
    new Date(date + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short' });
  return (
    <section className="card at-stack pc-week">
      <div className="six-between">
        <h2>Last 7 days</h2>
        <span className="six-label">
          <Flame />
          {streak} {streak === 1 ? 'day' : 'days'} in a row
        </span>
      </div>
      <div className="pc-bars">
        {days.map((d) => {
          const h = scale(d.total ? d.done / d.total : 0);
          return (
            <div key={d.date} data-today={d.date === date}>
              <small>{d.total ? d.done + '/' + d.total : '—'}</small>
              <svg
                width="100%"
                height={62}
                viewBox="0 0 28 62"
                role="img"
                aria-label={d.date + ' · ' + d.done + ' of ' + d.total + ' tasks completed'}
              >
                <rect x={3} y={3} width={22} height={56} rx={6} fill="var(--six-tint)" />
                {h > 0 && (
                  <rect
                    x={3}
                    y={59 - h}
                    width={22}
                    height={h}
                    rx={Math.min(6, h / 2)}
                    fill={d.complete ? 'var(--green)' : 'var(--gold)'}
                  />
                )}
              </svg>
              <small>{label(d.date)}</small>
            </div>
          );
        })}
      </div>
      <small>
        {sum} {sum === 1 ? 'task' : 'tasks'} completed this week. Complete a full day to extend your streak.
      </small>
      {days.some((d) => planFor(progress, d.date)?.note) && (
        <details>
          <summary>Recent reflections</summary>
          {days.map((d) => {
            const note = planFor(progress, d.date)?.note;
            return note ? (
              <p key={d.date}>
                <b>{d.date}</b> · {note}
              </p>
            ) : null;
          })}
        </details>
      )}
    </section>
  );
}
const taskKind: Record<string, string> = {
  Calculate: 'Calculation',
  EndgameAcademy: 'Endgame',
  Repertoire: 'Review due',
  Adaptive: 'Opening',
  Coach: 'Game review',
  Tactics: 'Tactics',
};
function Schedule({ props, date }: { props: TrainingProps; date: string }) {
  const { s, busy, save, navigate } = props;
  const p = s.practice;
  const active = planFor(p, date) as CoachDay | undefined;
  const [minutes, setMinutes] = useState(p.minutes),
    [focus, setFocus] = useState(p.focus),
    [note, setNote] = useState(active?.note || '');
  const evidence = useMemo(
    () => coachingEvidence(s),
    [s.games, s.reviews, s.engineReports, s.repertoire, s.tactics.reviews, date],
  );
  const plan: CoachDay = useMemo(
    () => active || dailyPlan(s, minutes, focus, Date.now(), evidence),
    [active, minutes, focus, evidence, p, date],
  );
  const done = plan.tasks.filter((t) => t.done).length,
    next = plan.tasks.find((t) => !t.done),
    complete = finished(plan);
  const remaining = plan.tasks.filter((t) => !t.done).reduce((v, t) => v + t.minutes, 0);
  function commit(practice: Practice) {
    if (!busy && dayKey() === date) save({ ...s, practice });
  }
  function launch(i: number) {
    if (busy || date !== dayKey()) return;
    const t = plan.tasks[i];
    if (active && note.trim() !== active.note) commit(saveDay(p, { ...active, note: note.trim() }));
    navigate(t.tab, t.target);
  }
  return (
    <div className="pc-daily at-columns">
      <div className="at-stack">
        <section className="card at-stack pc-today">
          <div className="six-between">
            <span className="six-label">
              <CalendarCheck />
              {new Date(date + 'T12:00:00').toLocaleDateString(undefined, {
                weekday: 'long',
                day: 'numeric',
                month: 'short',
              })}
            </span>
            <span className="pc-time">
              <Clock />
              {plan.minutes} min
            </span>
          </div>
          <h2>
            {complete ? 'Today’s plan complete' : active ? 'Up next · ' + next?.title : 'A session for today'}
          </h2>
          {!active ? (
            <>
              <p>Choose your time and focus. Start to save this plan for the rest of today.</p>
              <div className="pc-grid">
                <label>
                  Time available
                  <select value={minutes} onChange={(e) => setMinutes(+e.target.value)}>
                    {budgets.map((m) => (
                      <option key={m} value={m}>
                        {m} minutes
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Focus
                  <select value={focus} onChange={(e) => setFocus(e.target.value)}>
                    {focuses.map((f) => (
                      <option key={f}>{f}</option>
                    ))}
                  </select>
                </label>
              </div>
              <button className="primary" disabled={busy} onClick={() => commit(beginDay(p, plan))}>
                <ListChecks />
                Start today’s plan
              </button>
            </>
          ) : (
            <>
              <div className="six-between">
                <b>
                  {done} / {plan.tasks.length} completed
                </b>
                <small>{remaining} planned minutes left</small>
              </div>
              <progress className="pc-progress" max={plan.tasks.length} value={done} />
              {next ? (
                <button className="primary" disabled={busy} onClick={() => launch(plan.tasks.indexOf(next))}>
                  Continue training
                  <ArrowRight />
                </button>
              ) : (
                <p>Take a moment to record one lesson. Your next plan will use today’s results.</p>
              )}
            </>
          )}
        </section>
        <section className="card at-stack">
          <div className="six-between">
            <h2>{active ? 'Today’s exercises' : 'Session preview'}</h2>
            <small>{plan.focus}</small>
          </div>
          {plan.tasks.map((t, i) => (
            <div key={t.tab + t.target} className={'pc-task' + (t.done ? ' pc-done' : '')}>
              <span className="pc-number">{t.done ? <Check /> : i + 1}</span>
              <div className="pc-task-body">
                <div className="six-between">
                  <span className="six-label">{taskKind[t.tab]}</span>
                  <small>{t.minutes} min</small>
                </div>
                <h3>{t.title}</h3>
                <p>{t.reason}</p>
                {active && (
                  <div className="six-between pc-actions">
                    <Choice
                      label={t.done ? 'Completed' : 'Mark done'}
                      checked={t.done}
                      disabled={busy}
                      onChange={(v) => commit(markTask(p, date, i, v))}
                    />
                    <button disabled={busy} aria-label={'Open ' + t.title} onClick={() => launch(i)}>
                      {t.done ? 'Repeat' : 'Open'}
                      <ChevronRight />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
          {active && (
            <small>
              Saved exercise results count automatically. Use Mark done for work you completed separately.
            </small>
          )}
        </section>
      </div>
      <div className="at-stack">
        <History progress={p} date={date} />
        {active && (
          <section className="card at-stack">
            <span className="six-label">
              <Notebook />
              Daily reflection
            </span>
            <label>
              What will you remember next time?
              <textarea
                rows={3}
                maxLength={400}
                value={note}
                placeholder="One idea from today’s session"
                onChange={(e) => setNote(e.target.value)}
              />
            </label>
            <button
              disabled={busy || note.trim() === active.note}
              onClick={() => commit(saveDay(p, { ...active, note: note.trim() }))}
            >
              {note.trim() === active.note && active.note ? (
                <>
                  <CircleCheck />
                  Reflection saved
                </>
              ) : (
                'Save reflection'
              )}
            </button>
          </section>
        )}
        <section className="card at-stack">
          <span className="six-label">
            <Target />
            How the coach chooses
          </span>
          <p>
            {evidence.recent
              ? 'Your last ' +
                evidence.recent +
                ' ' +
                (evidence.recent === 1 ? 'game includes' : 'games include') +
                ' ' +
                evidence.reviewed +
                ' completed ' +
                (evidence.reviewed === 1 ? 'review.' : 'reviews.')
              : 'Start with the built-in exercises. Your game reviews and saved analysis will help tailor the next plan.'}
          </p>
          <div className="pc-evidence">
            <span>Due opening lines</span>
            <b>{evidence.openings.length}</b>
            <span>Due study positions</span>
            <b>{evidence.due.length}</b>
            <span>Personal calculation lines</span>
            <b>{evidence.personal.length}</b>
          </div>
          <small>
            Suggestions use your recent results, positions due for review and the focus you choose. Plans
            change at local midnight. Your separate training plan stays intact.
          </small>
          <button onClick={() => navigate('Training')}>
            Training plan <ArrowRight />
          </button>
        </section>
      </div>
    </div>
  );
}
export function DailyCoach(props: TrainingProps) {
  const [date, update] = useState(() => dayKey());
  useEffect(() => {
    const tick = () => update(dayKey());
    const interval = setInterval(tick, 15000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);
  return <Schedule key={date} props={props} date={date} />;
}
