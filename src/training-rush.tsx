import React, { useEffect, useState, useMemo } from 'react';
import { Icon } from './ui-icon';
import { rushBook } from './rush-book.mjs';
import { Jump, MyPositions } from './training-tools';
import { beginPractice, ranked, topicsFor, label, cue, formats, transfer } from './rush-coach.mjs';
import { dailyPlan } from './rush-progress.mjs';
import { localDay } from './mentor-state.mjs';
import { Round } from './rush-round';
import './rush.css';

const origins = { personal: 'My games', study: 'Master games' };
const count = (n: number) => n + ' puzzle' + (n === 1 ? '' : 's');
function useToday() {
  const [day, set] = useState(() => localDay());
  useEffect(() => {
    const refresh = () => set(localDay());
    const t = setInterval(refresh, 30000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  return day;
}
export function Rush(props: any) {
  const { deck, lab, navigate, update } = props;
  const p = lab.rush,
    day = useToday();
  const [mode, choose] = useState('180'),
    [source, set] = useState(''),
    [tab, show] = useState('Play'),
    [focus, pick] = useState('');
  const [run, begin] = useState<any>(null);
  const pool = source || (deck.cards.length ? 'personal' : 'study');
  const { all, weak, mine, master, due, plan, today } = useMemo(() => {
    if (run) return { all: null, weak: [], mine: [], master: [], due: [], plan: null, today: [] };
    const weak = topicsFor(deck.cards, deck.samples || [], p.history);
    const mine = ranked(deck.cards, p, weak);
    const master = ranked(rushBook, p, []);
    const all = new Map<string, any>([...lab.misses, ...master, ...mine].map((c) => [c.id, c]));
    const missedIds = new Set(lab.misses.map((c) => c.id));
    const stats = new Map<string, any>(p.history.map((h) => [h.id, h]));
    const due = [...all.values()]
      .filter((c) => (stats.has(c.id) ? stats.get(c.id).due <= Date.now() : missedIds.has(c.id)))
      .sort((a, b) => (stats.get(a.id)?.due || 0) - (stats.get(b.id)?.due || 0));
    const plan = dailyPlan(p, [...mine, ...master]);
    const today = plan.ids.filter((id) => !plan.done.includes(id)).map((id) => all.get(id));
    return { all, weak, mine, master, due, plan, today };
  }, [deck, lab, day, run]);
  const cards = pool === 'personal' ? mine : master;
  const topic = weak.find((x) => x.tag === focus) || weak[0];
  const targets = topic ? mine.filter((c) => c.tags.includes(topic.tag)).slice(0, 10) : [];
  function start(list: any[], kind: string, origin = 'personal') {
    if (!list.length) return;
    if (kind === 'daily') update({ ...lab, rush: { ...p, daily: plan } });
    begin(beginPractice(list, kind, origin, p));
    Jump();
  }
  if (run)
    return (
      <Round
        key={run.key}
        {...props}
        initial={run}
        back={() => {
          begin(null);
          Jump();
        }}
        restart={(list: any[], kind: string) => {
          begin({ ...beginPractice(list, kind, 'personal', lab.rush), key: (run.key || 0) + 1 });
          Jump();
        }}
      />
    );
  const personalCount = plan.ids.filter((id) => id.startsWith('mine-')).length;
  const done = plan.done.length;
  return (
    <>
      <div className="lt-sub pr-top">
        <div className="lt-filters" role="group" aria-label="Puzzle Rush views">
          {['Play', 'Review', 'Progress'].map((t, i) => (
            <button key={t} aria-pressed={tab === t} onClick={() => show(t)}>
              <Icon name={['swing', 'history', 'chart'][i]} size={16} />
              {t}
              {i === 1 && due.length ? ' · ' + due.length : ''}
            </button>
          ))}
        </div>
        <button className="pr-rating" onClick={() => show('Progress')}>
          <Icon name="medal" size={17} /> Puzzle rating <strong>{p.rated ? p.rating : '—'}</strong>
        </button>
      </div>
      {tab === 'Play' ? (
        <div className="lt-split">
          <div className="lt-rail">
            <section className="card lt-pad">
              <span className="lt-over">Puzzle source</span>
              <div className="lt-filters" role="group" aria-label="Puzzle source">
                {Object.keys(origins).map((x) => (
                  <button key={x} aria-pressed={pool === x} onClick={() => set(x)}>
                    {origins[x]} · {x === 'personal' ? deck.cards.length : rushBook.length}
                  </button>
                ))}
              </div>
              {deck.processed ? (
                <small role="status">
                  Finding positions · {deck.processed} of {deck.n} games
                </small>
              ) : (
                <MyPositions {...{ deck, n: deck.cards.length, navigate }} />
              )}
              <span className="lt-over">Format &amp; personal best</span>
              <div className="lt-formats" role="group" aria-label="Rush format">
                {['180', '300', 'survival'].map((k) => {
                  const row = lab.records.find((r) => r.pool === pool && r.mode === k);
                  return (
                    <button key={k} aria-pressed={mode === k} onClick={() => choose(k)}>
                      <Icon name={k === 'survival' ? 'shield' : 'clock'} size={19} />
                      <b>{formats[k]}</b>
                      <span>
                        <b>{row ? row.score : '—'}</b>
                        <small>{row ? 'Best streak ' + row.combo : 'No record yet'}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
              <small>
                {mode === 'survival'
                  ? 'No clock. Three misses end the round.'
                  : 'Solve as many as you can. The clock runs in the background and pauses for Stockfish checks.'}{' '}
                Difficulty responds to your results.
              </small>
              <button
                className="primary"
                disabled={!cards.length || (!source && deck.pending)}
                onClick={() => start(cards, mode, pool)}
              >
                <Icon name="swing" size={18} /> Start {formats[mode].toLowerCase()} · {count(cards.length)}
              </button>
              <details>
                <summary>How answers are scored</summary>
                <p>
                  Play the saved line or find an alternative. Stockfish compares both resulting positions at
                  depth 13 on this device. A move within 0.35 pawns or better counts. A forced win by mate
                  must stay a forced mate. Follow the new line if the opponent replies.
                </p>
                <p>
                  Finish the line for one point. Skips count as misses. Choose End round to save early. Review
                  every answer at the end.
                </p>
              </details>
            </section>
            {due.length > 0 && (
              <button className="lt-row" onClick={() => show('Review')}>
                <span className="lt-mark">
                  <Icon name="history" />
                </span>
                <span>
                  <b>{count(due.length)} due</b>
                  <small>Revisit mistakes and scheduled positions</small>
                </span>
                <Icon name="chevron" />
              </button>
            )}
          </div>
          <div className="lt-rail">
            <section className="card lt-pad pr-today">
              <div className="lt-sub">
                <span className="lt-over">Today · 15–20 min</span>
                <Icon name="calendar" />
              </div>
              <h2>{done === 10 ? 'Daily practice complete' : 'Daily practice'}</h2>
              {deck.pending ? (
                <small>Preparing your session…</small>
              ) : (
                <>
                  <div className="lt-sub">
                    <b>
                      {done} / {plan.ids.length} attempted
                    </b>
                    <small>{plan.solved} unaided</small>
                  </div>
                  <progress aria-label="Daily practice" value={done} max={plan.ids.length} />
                  <small>
                    {personalCount ? personalCount + ' from your games' : 'No personal positions yet'}
                    {personalCount < 10 ? ' · ' + (10 - personalCount) + ' master puzzles' : ''}.{' '}
                    {done === 10
                      ? 'Come back tomorrow for a new set.'
                      : 'Take your time. You can leave and resume today.'}
                  </small>
                  {today.length > 0 && (
                    <button onClick={() => start(today, 'daily')}>
                      {done ? 'Resume daily practice' : 'Start daily practice'}{' '}
                      <Icon name="chevron" size={16} />
                    </button>
                  )}
                </>
              )}
            </section>
            <section className="card lt-pad">
              <div className="lt-sub">
                <span className="lt-over">Targeted practice</span>
                <Icon name="target" />
              </div>
              <h2>Weakness Hunter</h2>
              {topic ? (
                <>
                  <label className="pr-choice">
                    Focus
                    <select
                      aria-label="Choose weakness"
                      value={topic.tag}
                      onChange={(e) => pick(e.target.value)}
                    >
                      {weak.map((w, i) => (
                        <option key={w.tag} value={w.tag}>
                          {label(w.tag)}
                          {i ? '' : ' · Recommended'}
                        </option>
                      ))}
                    </select>
                  </label>
                  <small>
                    {count(topic.n)} · {topic.games} full games with this issue · {topic.misses} of{' '}
                    {topic.tries} attempts missed or assisted
                  </small>
                  <p>{cue(topic.tag)}</p>
                  <button onClick={() => start(targets, 'hunter')}>
                    Train {count(targets.length)} <Icon name="chevron" size={16} />
                  </button>
                </>
              ) : (
                <small>
                  {deck.pending
                    ? 'Checking your reports…'
                    : 'Analyze games to find recurring mistakes. A missed mate or a drop of at least one pawn can generate a personal puzzle.'}
                </small>
              )}
            </section>
          </div>
        </div>
      ) : tab === 'Review' ? (
        <Review {...{ due, all, lab, start, p, deck }} />
      ) : (
        <Progress {...{ weak, p, lab, deck, start, mine }} />
      )}
    </>
  );
}
function Review({ due, all, lab, start, p, deck }: any) {
  const upcoming = p.history.filter((h) => all.has(h.id) && h.due > Date.now()).sort((a, b) => a.due - b.due);
  function list(cards: any[]) {
    return (
      <div className="lt-scroll">
        {cards.map((c) => (
          <button key={c.id} onClick={() => start([all.get(c.id)], 'review')}>
            {c.source}
            {!c.id.startsWith('mine-') &&
              ' · ' + c.fen.split(' ')[5] + (c.fen.split(' ')[1] === 'b' ? '…' : '.')}
            <Icon name="chevron" size={16} />
          </button>
        ))}
      </div>
    );
  }
  return (
    <div className="lt-split">
      <section className="card lt-pad">
        <span className="lt-over">Spaced repetition</span>
        <h2>{count(due.length)} due</h2>
        <small>
          Misses return immediately. Assisted solves return tomorrow. Clean solves come back in 3, 7, 14 or 30
          days.
        </small>
        {deck.pending ? (
          <small>Checking your games…</small>
        ) : due.length ? (
          <>
            <button className="primary" onClick={() => start(due.slice(0, 20), 'review')}>
              Review {count(Math.min(due.length, 20))}
            </button>
            {list(due.slice(0, 100))}
          </>
        ) : (
          <p>You’re up to date.</p>
        )}
        {upcoming.length > 0 && (
          <>
            <h2>Coming up</h2>
            <div className="lt-scroll">
              {upcoming.slice(0, 12).map((h) => (
                <button key={h.id} onClick={() => start([all.get(h.id)], 'review')}>
                  <span>{all.get(h.id).source}</span>
                  <small>
                    {new Date(h.due).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </small>
                </button>
              ))}
            </div>
          </>
        )}
      </section>
      <section className="card lt-pad">
        <h2>Try again · {lab.misses.length}</h2>
        <small>Your last 100 missed or assisted puzzles stay here until you solve them unaided.</small>
        {lab.misses.length ? list(lab.misses) : <p>Your retry queue is clear.</p>}
      </section>
    </div>
  );
}
function Progress({ weak, p, lab, deck, start, mine }: any) {
  const [mode, change] = useState('rapid');
  const trained = weak.filter((w) => p.since[w.tag]);
  const solved = p.history.reduce((s, h) => s + h.wins, 0),
    n = p.history.reduce((s, h) => s + h.tries, 0);
  return (
    <>
      <div className="lt-summary pr-overview">
        {[
          [p.rated ? p.rating : '—', 'Puzzle rating'],
          [n ? Math.round((solved * 100) / n) + '%' : '—', 'Unaided'],
          [n, 'Attempts'],
          [p.history.filter((h) => h.days === 30).length, 'Mastered'],
        ].map(([a, b]) => (
          <div key={b}>
            <span className="lt-over">{b}</span>
            <strong>{a}</strong>
          </div>
        ))}
      </div>
      <small>
        Local practice estimate starting at 1,200. Only the first attempt on a new puzzle changes it. Hints
        and retries leave it unchanged. Independent of your Chess.com rating.
      </small>
      <div className="lt-split">
        <section className="card lt-pad">
          <span className="lt-over">From practice to play</span>
          <h2>Real-game progress</h2>
          <select
            aria-label="Time control for progress"
            value={mode}
            onChange={(e) => change(e.target.value)}
          >
            {['rapid', 'blitz', 'bullet', 'daily'].map((t) => (
              <option key={t} value={t}>
                {t[0].toUpperCase() + t.slice(1)}
              </option>
            ))}
          </select>
          <small>
            Errors per 100 of your moves in fully analyzed games. We compare up to 30 games before you first
            trained each theme with the same number of recent games after it. Themes can overlap.
          </small>
          {!trained.length && (
            <p>
              {deck.pending
                ? 'Loading games…'
                : 'Try a personal puzzle to start tracking. Then analyze games you play afterward.'}
            </p>
          )}
          {trained.map((w) => {
            const t = transfer(deck.samples || [], mode, p.since[w.tag], w.tag);
            const delta = t.after.rate - t.before.rate;
            return (
              <div key={w.tag} className="pr-metric">
                <b>{label(w.tag)}</b>
                <small>
                  First trained {new Date(p.since[w.tag]).toLocaleDateString()} · {w.tries - w.misses}/
                  {w.tries} unaided in practice
                </small>
                {t.n ? (
                  <>
                    <div className="pr-bars">
                      {[t.before, t.after].map((v, i) => (
                        <div key={i}>
                          <small>{i ? 'After' : 'Before'}</small>
                          <progress
                            aria-label={i ? 'After' : 'Before'}
                            value={v.rate}
                            max={Math.max(1, t.before.rate, t.after.rate)}
                          />
                          <b>{v.rate.toFixed(1)}</b>
                        </div>
                      ))}
                    </div>
                    <small>
                      {t.n} games each · {t.before.errors} errors in {t.before.moves} moves → {t.after.errors}{' '}
                      in {t.after.moves}.{' '}
                      {t.n < 5
                        ? 'Small sample.'
                        : Math.abs(delta) < 0.05
                          ? 'Steady.'
                          : Math.abs(delta).toFixed(1) + (delta < 0 ? ' fewer' : ' more') + ' per 100 moves.'}
                    </small>
                  </>
                ) : (
                  <small>
                    {t.prior} before · {t.later} after. Analyze at least one {mode} game on each side of this
                    date.
                  </small>
                )}
              </div>
            );
          })}
        </section>
        <div className="lt-rail">
          <section className="card lt-pad">
            <h2>Training priorities</h2>
            <small>Ranked by recurring game errors, available positions and practice misses.</small>
            {weak.map((w) => (
              <button
                key={w.tag}
                className="pr-focus"
                onClick={() => start(mine.filter((c) => c.tags.includes(w.tag)).slice(0, 10), 'hunter')}
              >
                <span>
                  {label(w.tag)}
                  <small>
                    {w.games} full games · {count(w.n)}
                  </small>
                </span>
                <Icon name="chevron" size={16} />
              </button>
            ))}
            {!weak.length && <small>Personal themes appear after analysis.</small>}
          </section>
          <section className="card lt-pad">
            <h2>Recent rounds</h2>
            {!lab.runs.length && <small>Finish a timed round or Survival to save a result.</small>}
            {lab.runs.slice(0, 5).map((x, i) => (
              <div className="lt-sub" key={i}>
                <span>
                  {origins[x.pool]} · {formats[x.mode]}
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
