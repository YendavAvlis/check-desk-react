import React, { useEffect, useState } from 'react';
import { Icon } from './ui-icon';
import { Choice, Range } from './controls';
import { addGames, localDay, modes, moods, toggleTask, logAttempt } from './mentor-state.mjs';
import { ratingView } from './rating-sync.mjs';
import { topics, road } from './mentor-insights.mjs';
import { reportMatches } from './engine-model.mjs';
import { ClockChart } from './mentor-chart';
import { CoachBoard } from './mentor-board';
import { Break } from './mentor-home';
import './mentor.css';

const pages = [
  ['Today', 'calendar'],
  ['Patterns', 'target'],
  ['Clock', 'clock'],
  ['Conversion', 'flag'],
  ['Openings', 'branch'],
  ['Mindset', 'shield'],
  ['Roadmap', 'forecast'],
  ['Analysis', 'cpu'],
  ['Sync history', 'history'],
];
const pc = (n: number, d: number) => (d ? ((100 * n) / d).toFixed(0) + '%' : '—');
const rate = (x: any) => (x?.value != null ? x.value.toFixed(1) : '—');
const date = (seconds: number) =>
  new Date(seconds * 1000).toLocaleDateString('en-GB', { month: 'short', day: 'numeric' });
const name = (x: string) => x[0].toUpperCase() + x.slice(1);
const score = (x: number) => (x == null ? '—' : (x > 0 ? '+' : '') + (x / 100).toFixed(2));
const gamesText = (n: number) => n + (n === 1 ? ' game' : ' games');
const gap = (r: any) =>
  r.mate === 'allowed'
    ? 'Mate allowed'
    : r.mate === 'missed'
      ? 'Mate missed'
      : (r.loss / 100).toFixed(2) + ' drop';
function Stats({ rows }: any) {
  return (
    <div className="mc-numbers">
      {rows.map(([title, value]: any) => (
        <div key={title}>
          <small>{title}</small>
          <b>{value}</b>
        </div>
      ))}
    </div>
  );
}
function NoReports({ go }: any) {
  return (
    <div className="mc-empty">
      <Icon name="cpu" />
      <p>
        Analyze a completed game to see your decisions here. The coach uses only saved positions from
        matching reports.
      </p>
      <button onClick={() => go('Analysis')}>Open analysis queue</button>
    </div>
  );
}
function Analysis({ s, change, progress, games, navigate }: any) {
  const m = s.mentor,
    byId = React.useMemo(() => new Map(s.games.map((g: any) => [g.id, g])), [s.games]),
    eligible = games.filter(
      (g: any) => g.pgn && !reportMatches(s.engineReports[g.id], g.pgn) && !m.queue.includes(g.id),
    );
  const [picked, pick] = useState('');
  const current = byId.get(m.queue[0]) as any;
  function enqueue(rows: any[]) {
    change(addGames(m, rows, s.engineReports, true));
  }
  return (
    <div className="mc-grid">
      <section className="card stack">
        <div className="row-between">
          <h2>Analysis queue</h2>
          <strong>{m.queue.length} pending</strong>
        </div>
        {m.queue.length > 0 ? (
          <>
            <div className="mc-indicator" role="status">
              {m.paused ? 'Paused' : progress?.label || 'Waiting for the coach or home screen'}
              {current ? ' · vs ' + current.opponent : ''}
            </div>
            {progress?.n > 0 && <progress value={progress.i} max={progress.n} />}
            <div className="actions wrap">
              <button className="primary" onClick={() => change({ paused: !m.paused })}>
                {m.paused ? 'Resume analysis' : 'Pause analysis'}
              </button>
              <button onClick={() => change({ queue: m.queue.slice(1) })}>Skip game</button>
              <button
                onClick={() => {
                  if (confirm('Clear pending games? Saved reports will stay.')) change({ queue: [] });
                }}
              >
                Clear queue
              </button>
            </div>
          </>
        ) : (
          <p>Ready for completed games. Newest imports go first in each batch.</p>
        )}
        <div className="mc-line">
          <label>
            Unanalyzed games in this sample
            <select value={picked} onChange={(e) => pick(e.target.value)}>
              <option value="">Select a game</option>
              {eligible.map((g: any) => (
                <option value={g.id} key={g.id}>
                  {date(g.end)} · {g.opponent} · {g.result}
                </option>
              ))}
            </select>
          </label>
          <button
            disabled={!eligible.some((g: any) => g.id === picked)}
            onClick={() => {
              enqueue(eligible.filter((g: any) => g.id === picked));
              pick('');
            }}
          >
            Add game
          </button>
        </div>
        <button disabled={!eligible.length} onClick={() => enqueue(eligible)}>
          Queue sample · {eligible.length} games
        </button>
        {m.queue.slice(0, 6).map((id: string, i: number) => {
          const g: any = byId.get(id);
          return (
            <div className="mc-line" key={id}>
              <span>
                {i + 1}. {g?.opponent || 'Missing game'}
              </span>
              <small>
                {g?.mode} · {g && date(g.end)}
              </small>
            </div>
          );
        })}
        {m.failed.map((f: any, i: number) => (
          <div className="mc-line" key={i}>
            <span>
              {(byId.get(f.id) as any)?.opponent} · {f.reason}
            </span>
            <button
              onClick={() => {
                const g = byId.get(f.id);
                if (g) enqueue([g]);
              }}
            >
              Retry
            </button>
          </div>
        ))}
        <button onClick={() => navigate('Engine')}>Manual Stockfish analysis</button>
      </section>
      <section className="card stack">
        <h2>On-device analysis</h2>
        <Choice
          variant="switch"
          label="Analyze new games automatically"
          checked={m.auto}
          onChange={(auto) => change({ auto })}
          description="Queue new Chess.com games after sync. Existing games can be queued above."
        />
        <Choice
          variant="switch"
          label="Battery saver"
          checked={m.saver}
          onChange={(saver) => change({ saver })}
          description="Depth 8 with one line and short rests. Turn off for depth 12 and two lines where possible."
        />
        <Choice
          variant="switch"
          label="Recheck critical moves at depth 19"
          checked={m.deep}
          onChange={(deep) => change({ deep })}
          description="Revisit both sides of up to three evaluation drops. This can take several minutes."
        />
        <p>
          One game runs at a time while Home or Personal coach is visible. Leaving the screen pauses
          work. The queue resumes from local checkpoints, normally every four positions.
        </p>
        <small>
          Reports save automatically at completion. Changing search settings restarts the current game.
          Existing reports are preserved. Use manual analysis to replace one.
        </small>
      </section>
    </div>
  );
}
function Moments({ rows, open, navigate, tag }: any) {
  if (!rows.length)
    return <p>No qualifying drops here. Try another time class or analyze more games.</p>;
  return (
    <div className="mc-list">
      {rows.map((r: any) => (
        <div className="mc-item" key={r.id}>
          <div className="mc-line">
            <div>
              <small>
                {date(r.end)} · {r.color} vs {r.opponent}
              </small>
              <strong>
                {r.move} · {gap(r)}
              </strong>
            </div>
            <button onClick={() => open(r, 'retry', tag || r.tags[0])} disabled={!r.best}>
              Retry move
            </button>
          </div>
          <details>
            <summary>Why this move?</summary>
            <p>{r.explanation}</p>
            <small>
              {r.phase} · Depth {r.depth} / {r.afterDepth}
            </small>
            <button onClick={() => navigate('Coach', JSON.stringify([r.gameId, r.ply]))}>
              See game
            </button>
          </details>
        </div>
      ))}
    </div>
  );
}
function Patterns({ patterns, go, open, navigate }: any) {
  const [selected, set] = useState('');
  const p = patterns.find((x: any) => x.tag === selected) || patterns[0];
  const trained = patterns.filter((x: any) => x.practice.length);
  if (!p)
    return (
      <>
        <p>Patterns appear after a drop of one pawn or more, a missed mate or an allowed mate.</p>
        <NoReports go={go} />
      </>
    );
  const correct = p.practice.filter((x: any) => ['held', 'won', 'solved'].includes(x.result)).length;
  return (
    <div className="mc-grid">
      <section className="card stack">
        <h2>Recurring decisions</h2>
        <p>
          Ranked by games affected. One move can appear in several groups. Compare mistakes per 100
          analyzed turns across equal groups of games, earlier → recent.
        </p>
        {patterns.map((x: any) => (
          <button
            key={x.tag}
            className="mc-pattern"
            aria-pressed={x.tag === p.tag}
            onClick={() => set(x.tag)}
          >
            <span>
              <b>{topics[x.tag][0]}</b>
              <small>
                {x.rows.length} moves · {gamesText(x.n)}
              </small>
            </span>
            <span>
              {rate(x.prior)} → {rate(x.recent)}
            </span>
          </button>
        ))}
        <small>
          At least one pawn lost or a change in forced mate. Exposed pieces are attacked and undefended
          or attacked by a cheaper piece. A flag is a prompt to investigate.
        </small>
        {trained.length > 0 && (
          <>
            <h3>Training effectiveness</h3>
            <small>
              Errors per 100 turns before → after first practice. Select a group to check its sample.
            </small>
            {trained.map((item: any) => (
              <button className="mc-pattern" key={item.tag} onClick={() => set(item.tag)}>
                <span>
                  {topics[item.tag][0]}
                  <small>{item.practice.length} attempts</small>
                </span>
                <span>
                  {rate(item.before)} → {rate(item.after)}
                </span>
              </button>
            ))}
          </>
        )}
      </section>
      <section className="card stack">
        <h2>{topics[p.tag][0]}</h2>
        <p>{topics[p.tag][1]}</p>
        <Moments rows={p.rows.slice(0, 10)} open={open} navigate={navigate} tag={p.tag} />
        <h3>After practice</h3>
        <Stats
          rows={[
            ['Attempts', p.practice.length],
            ['Solved or held', correct],
            ['Games per period', p.recent.games],
          ]}
        />
        {p.practice.length ? (
          <>
            <p>Errors per 100 turns before and after your first drill in this group.</p>
            <Stats
              rows={[
                ['Before · ' + p.before.games + ' games', rate(p.before)],
                ['After · ' + p.after.games + ' games', rate(p.after)],
              ]}
            />
            <small>
              {Math.min(p.before.games, p.after.games) < 5
                ? 'Too few games for a stable comparison. '
                : ''}
              Changes can reflect different opponents and analysis depths.
            </small>
          </>
        ) : (
          <small>Complete a drill to start comparing your later games with this sample.</small>
        )}
      </section>
    </div>
  );
}
function Clock({ data, open, navigate }: any) {
  const rows = data.flatMap((g: any) => g.timing.map((r: any) => ({ ...r, g }))),
    measured = rows.filter((r: any) => r.measured);
  const [id, set] = useState('');
  const timed = data.filter((g: any) => g.timing.length),
    game = timed.find((g: any) => g.id === id) || timed[0];
  if (!game)
    return (
      <section className="card stack">
        <h2>No usable clocks in this sample</h2>
        <p>
          Use a completed live game with a base time, optional increment and PGN [%clk] timestamps. Gaps,
          daily games and unsupported time controls are skipped.
        </p>
      </section>
    );
  const rushed = measured.filter((r: any) => r.error && r.quick),
    low = measured.filter((r: any) => r.error && r.low);
  return (
    <section className="card stack">
      <h2>Where your time went</h2>
      <Stats
        rows={[
          ['Games with clocks', timed.length],
          ['Fast errors', rushed.length],
          ['Low-time errors', low.length],
        ]}
      />
      <p>
        A fast error took 3 seconds or less outside pressure. Pressure begins at 10% of the initial
        clock, capped at one minute. Errors need a matching engine report.
      </p>
      <div className="mc-numbers">
        {['Opening', 'Middlegame', 'Endgame'].map((x) => {
          const a = rows.filter((r: any) => r.phase === x);
          return (
            <div key={x}>
              <small>
                {x} · {a.length} moves
              </small>
              <b>
                {a.length
                  ? (a.reduce((v: number, r: any) => v + r.spent, 0) / a.length).toFixed(1) + 's'
                  : '—'}
              </b>
            </div>
          );
        })}
      </div>
      {rushed.length > 0 && (
        <>
          <h3>Where a longer look could help</h3>
          <Moments
            rows={rushed.slice(0, 3).map((r: any) => r.g.issues.find((x: any) => x.ply === r.ply))}
            open={open}
            navigate={navigate}
            tag="rush"
          />
        </>
      )}
      <label>
        Clock timeline
        <select value={game.id} onChange={(e) => set(e.target.value)}>
          {timed.map((g: any) => (
            <option key={g.id} value={g.id}>
              {date(g.end)} · {g.color} vs {g.opponent}
            </option>
          ))}
        </select>
      </label>
      <small>
        Remaining time in seconds, including increments. Evaluation in pawns from your side. A dash means
        a missing score or mate.
      </small>
      <ClockChart rows={game.timing} key={game.id} />
      <div className="mc-time">
        <div>
          <strong>Move</strong>
          <strong>Spent</strong>
          <strong>Left</strong>
          <strong>Evaluation</strong>
        </div>
        {game.timing.map((r: any) => (
          <div key={r.ply} className={r.error ? 'mc-error' : ''}>
            <b>{r.move}</b>
            <span>{r.spent.toFixed(1)}s</span>
            <span>
              {Math.round(r.left)}s<progress value={r.left} max={Math.max(r.left, r.base)} />
            </span>
            <span>
              {score(r.score)} → {score(r.after)}
            </span>
          </div>
        ))}
      </div>
      <button onClick={() => navigate('Coach', JSON.stringify([game.id, 0]))}>Review this game</button>
    </section>
  );
}
function Conversion({ data, open, go }: any) {
  const wins = data.filter((g: any) => g.win),
    count = (result: string) => wins.filter((g: any) => g.result === result).length;
  return (
    <section className="card stack">
      <h2>Turn advantages into wins</h2>
      <Stats
        rows={[
          ['Games ahead', wins.length],
          ['Won', count('win')],
          ['Conversion', pc(count('win'), wins.length)],
        ]}
      />
      <p>
        {count('draw')} drawn · {count('loss')} lost. A game qualifies once you had a two-pawn advantage
        or forced mate on your turn. The actual result determines conversion. Partial reports can miss
        opportunities.
      </p>
      {wins.length ? (
        [...wins]
          .sort((a, b) => Number(a.result === 'win') - Number(b.result === 'win'))
          .map((g) => (
            <div className="mc-line" key={g.id}>
              <span>
                <strong>
                  {g.color} vs {g.opponent} · {g.result}
                </strong>
                <small>
                  {date(g.end)} · Before {g.win.move} ·{' '}
                  {g.win.score == null ? 'Mate' : score(g.win.score) + ' pawns'}
                </small>
              </span>
              <button onClick={() => open(g.win, 'convert', 'finish')}>Play advantage</button>
            </div>
          ))
      ) : (
        <>
          <p>No qualifying positions in the current sample.</p>
          <button onClick={() => go('Analysis')}>Analyze more games</button>
        </>
      )}
    </section>
  );
}
function Openings({ stats, open, navigate }: any) {
  return (
    <section className="card stack">
      <div className="row-between">
        <h2>Repertoire gaps</h2>
        <button onClick={() => navigate('Repertoire')}>Edit repertoire</button>
      </div>
      <p>
        First departure from known positions in your saved lines and the built-in book, through move 15.
        Repeated positions, losses and engine errors in your response raise the priority. Leaving a line
        can be sound.
      </p>
      {!stats.gaps.length && <p>No departures found. Add lines or study the opening families below.</p>}
      {stats.gaps.map((g: any) => (
        <div className="mc-item" key={g.id}>
          <div className="mc-line">
            <span>
              <strong>
                {g.name} · {g.color}
              </strong>
              <small>
                {g.owner === 'you' ? 'You played' : 'Opponent played'} {g.move} · {gamesText(g.n)} ·{' '}
                {g.losses} losses · {g.errors} flagged decisions
              </small>
            </span>
            <button onClick={() => open(g, 'opening', 'opening')}>Practice reply</button>
          </div>
          <small>{g.prefix.join(' ')}</small>
        </div>
      ))}
      <div className="actions wrap">
        <button onClick={() => navigate('Performance')}>Opening performance</button>
        <button onClick={() => navigate('Openings')}>Opening practice</button>
      </div>
    </section>
  );
}
function Mindset({ s, change, stats, games }: any) {
  const m = s.mentor,
    [id, pick] = useState(''),
    game = games.find((g: any) => g.id === id) || games[0];
  const current = m.checkins.find((x: any) => x.id === game?.id);
  const [mood, setMood] = useState(current?.mood || moods[0]),
    [focus, setFocus] = useState(current?.focus || 3);
  useEffect(() => {
    setMood(current?.mood || moods[0]);
    setFocus(current?.focus || 3);
  }, [game?.id, current]);
  const [saved, show] = useState('');
  const recorded = m.checkins.filter((x: any) => games.some((g: any) => g.id === x.id));
  return (
    <div className="mc-grid">
      <section className="card stack">
        <h2>How did playing feel?</h2>
        <p>Optional. Check-ins stay with your game data, including backups.</p>
        {game ? (
          <>
            <label>
              Completed game
              <select
                value={game.id}
                onChange={(e) => {
                  pick(e.target.value);
                  show('');
                }}
              >
                {games.map((g: any) => (
                  <option key={g.id} value={g.id}>
                    {date(g.end)} · {g.opponent} · {g.result}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Mood
              <select
                value={mood}
                onChange={(e) => {
                  setMood(e.target.value);
                  show('');
                }}
              >
                {moods.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              Concentration · {focus}/5
              <Range
                min="1"
                max="5"
                step="1"
                value={focus}
                onChange={(e) => {
                  setFocus(+e.target.value);
                  show('');
                }}
              />
            </label>
            <button
              className="primary"
              onClick={() => {
                change({
                  checkins: [
                    { id: game.id, mood, focus, at: Date.now() },
                    ...m.checkins.filter((r: any) => r.id !== game.id),
                  ],
                });
                show('Check-in saved');
              }}
            >
              Save check-in
            </button>
            {current && (
              <button
                onClick={() => {
                  change({ checkins: m.checkins.filter((r: any) => r.id !== game.id) });
                  show('Check-in removed');
                }}
              >
                Remove check-in
              </button>
            )}
            <small role="status">{saved}</small>
          </>
        ) : (
          <p>Sync a completed game to add a check-in.</p>
        )}
        <Choice
          variant="switch"
          label="Suggest a break"
          checked={m.breaks}
          onChange={(breaks) => change({ breaks })}
          description="After two consecutive losses or four games in a recent session."
        />
        <Break s={s} stats={stats} />
        {recorded.length > 0 && (
          <p>
            {recorded.length} check-ins · Average concentration{' '}
            {(recorded.reduce((n: number, x: any) => n + x.focus, 0) / recorded.length).toFixed(1)}/5.{' '}
            {current?.focus <= 2
              ? 'Consider a short untimed lesson before your next game.'
              : 'Try a brief reset between games.'}
          </p>
        )}
      </section>
      <section className="card stack">
        <h2>Playing habits</h2>
        <p>
          Score counts a win as one and a draw as half. Sessions use gaps up to 45 minutes between game
          ends. End times are local and imported PGNs may be approximate.
        </p>
        {Object.entries(stats.habits.groups).map(([k, v]: any) => (
          <div className="mc-line" key={k}>
            <span>
              {k}
              <small>{gamesText(v.n)}</small>
            </span>
            <strong>{pc(v.points, v.n)}</strong>
          </div>
        ))}
        {moods.map((x) => {
          const linked = games.filter((g: any) =>
            recorded.some((r: any) => r.id === g.id && r.mood === x),
          );
          return linked.length ? (
            <div className="mc-line" key={x}>
              <span>
                {x}
                <small>{linked.length} check-ins</small>
              </span>
              <strong>
                {pc(
                  linked.reduce(
                    (n: number, g: any) => n + (g.result === 'win' ? 1 : g.result === 'draw' ? 0.5 : 0),
                    0,
                  ),
                  linked.length,
                )}
              </strong>
            </div>
          ) : null;
        })}
        <small>Small samples fluctuate. These comparisons cannot explain a loss on their own.</small>
      </section>
    </div>
  );
}

function Roadmap({ s, mode, patterns, navigate, go, focus }: any) {
  const r = ratingView(s, mode),
    p = patterns.find((x: any) => x.n > 0);
  const value = r.value || 0;
  return (
    <section className="card stack">
      <h2>Your improvement roadmap</h2>
      {!focus && (
        <>
          <div className="mc-line">
            <strong>
              {name(mode)} · {value || '—'}
            </strong>
            <span>Goal {s.target}</span>
          </div>
          {value > 0 && <progress max={Math.max(value, s.target)} value={value} />}
          <small>
            {r.label}
            {value ? ' · ' + Math.max(0, s.target - value) + ' points to goal' : ''}
          </small>
        </>
      )}
      <div className="mc-indicator">
        {p ? topics[p.tag][1] : 'Analyze a game to personalize the next focus.'}
      </div>
      {p && (
        <>
          <h3>Next practice block · {topics[p.tag][0]}</h3>
          <p>
            Review three examples, then look for the same pattern in your next five analyzed games.
            Compare errors per 100 decisions after practice.
          </p>
          <Stats
            rows={[
              ['Drills', p.practice.length + ' / 3'],
              ['Later games', (p.after?.games || 0) + ' / 5'],
              ['Errors per 100', rate(p.after)],
            ]}
          />
          <button onClick={() => go('Patterns')}>
            {p.after?.games >= 5 ? 'Check training results' : 'Review this pattern'}
          </button>
        </>
      )}
      <p>
        Suggested training bands, adjusted by recurring decisions. Every topic is available at any level.
      </p>
      {road(value, s.target, p?.tag).map((x: any) => (
        <div className={'mc-line mc-step ' + (x.now ? 'mc-now' : '')} key={x.goal}>
          <Icon name={x.done ? 'check' : x.now ? 'target' : 'pending'} size={17} />
          <span>
            <strong>
              {!focus && x.goal + ' · '}
              {x.name}
              {x.now ? ' · Current focus' : ''}
            </strong>
            <small>{x.action}</small>
          </span>
          <button onClick={() => (x.now && p ? go('Patterns') : navigate(x.route))}>
            {x.now && p ? 'My drills' : 'Train'}
          </button>
        </div>
      ))}
      <button onClick={() => navigate('Settings')}>Edit goal</button>
    </section>
  );
}
function Today({ s, mode, stats, patterns, change, go, navigate, open, focus }: any) {
  const [selectedGame, selectGame] = useState('');
  const measured = stats.data.filter((g: any) => g.measured),
    shown = measured.find((g: any) => g.id === selectedGame) || measured[0];
  const m = s.mentor,
    day = localDay(),
    p = patterns.find((x: any) => x.n > 0),
    latest = measured[0],
    done = m.days.find((x: any) => x.day === day && x.mode === mode)?.done || [],
    conversion =
      stats.data.find((g: any) => g.win && g.result !== 'win') || stats.data.find((g: any) => g.win),
    practice =
      p?.rows.find(
        (r: any) => r.best && !m.attempts.some((x: any) => x.id === r.id && x.result === 'solved'),
      ) || p?.rows.find((r: any) => r.best),
    gap = stats.gaps[0];
  const tasks = [
    [
      'review',
      latest ? 'Review ' + latest.opponent : 'Analyze a completed game',
      () =>
        latest
          ? navigate('Coach', JSON.stringify([latest.id, latest.issues[0]?.ply || 0]))
          : go('Analysis'),
    ],
    [
      'pattern',
      p ? topics[p.tag][0] : 'Tactical warm-up',
      () => (practice ? open(practice, 'retry', p.tag) : navigate('Tactics')),
    ],
    [
      'opening',
      gap ? (gap.name.startsWith('Line after') ? gap.name : 'Revisit ' + gap.name) : 'Opening practice',
      () => (gap ? open(gap, 'opening', 'opening') : navigate('Openings')),
    ],
    ['ending', 'Endgame course', () => navigate('EndgameAcademy')],
    [
      'conversion',
      conversion ? 'Convert an advantage' : 'Calculate a line',
      () => (conversion ? open(conversion.win, 'convert', 'finish') : navigate('Calculate')),
    ],
  ] as const;
  const minutes =
    m.planMinutes === 15 ? [3, 4, 3, 3, 2] : m.planMinutes === 45 ? [8, 13, 8, 8, 8] : [5, 10, 5, 5, 5];
  return (
    <>
      <Break s={s} stats={stats} />
      <div className="mc-grid">
        <section className="card stack">
          <div className="row-between">
            <h2>Today’s practice</h2>
            <select
              aria-label="Coach session length"
              value={m.planMinutes}
              onChange={(e) => change({ planMinutes: +e.target.value })}
            >
              {[15, 30, 45].map((n) => (
                <option value={n} key={n}>
                  {n} min
                </option>
              ))}
            </select>
          </div>
          <progress max={5} value={done.length} />
          <small>{done.length}/5 complete · Mark each task after practice.</small>
          {tasks.map(([key, title, act], i) => (
            <div key={key} className="mc-plan">
              <Choice
                label={title}
                description={minutes[i] + ' min'}
                checked={done.includes(key)}
                onChange={() => change(toggleTask(m, day, mode, key))}
              />
              <button aria-label={'Start ' + title} onClick={act}>
                <Icon name="chevron" />
              </button>
            </div>
          ))}
          <button onClick={() => navigate('Daily')}>Detailed daily coach</button>
        </section>
        <section className="card stack">
          <div className="mc-kicker">Next game objective</div>
          <h2>{p ? topics[p.tag][0] : 'Check the reply'}</h2>
          <p>
            {p
              ? topics[p.tag][1]
              : 'Before committing to a move, name the strongest check, capture or threat your opponent has.'}
          </p>
          {p && (
            <small>
              {p.rows.length} {p.rows.length===1?'decision':'decisions'} flagged in {gamesText(p.n)}.{' '}
              {p.n < 2 ? 'One game is an early signal.' : 'Start by replaying the position.'}
            </small>
          )}
          <button className="primary" onClick={() => tasks[1][2]()}>
            {practice ? 'Try the position' : 'Open Tactical Studio'}
          </button>
          <h3>Key moments</h3>
          {shown ? (
            <>
              <select
                aria-label="Game for key moments"
                value={shown.id}
                onChange={(e) => selectGame(e.target.value)}
              >
                {measured.map((g: any) => (
                  <option key={g.id} value={g.id}>
                    {date(g.end)} · {g.color} vs {g.opponent}
                  </option>
                ))}
              </select>
              <small>
                {shown.measured} turns analyzed ·{' '}
                {shown.status === 'full' ? 'Full report' : 'Partial report'}
              </small>
              <Moments rows={shown.issues.slice(0, 3)} open={open} navigate={navigate} />
            </>
          ) : (
            <NoReports go={go} />
          )}
        </section>
      </div>
    </>
  );
}
function History({ s, navigate, mode }: any) {
  const r = ratingView(s, mode);
  return (
    <section className="card stack">
      <h2>Sync history</h2>
      <p>
        {navigator.onLine ? 'Network available' : 'Offline'} · Last full sync{' '}
        {s.lastSync ? new Date(s.lastSync).toLocaleString() : 'not recorded'}
      </p>
      <strong>
        {name(mode)} · {r.label}
      </strong>
      <p>
        Archive values come from completed rated games. Official bests and achievements use official
        records only.
      </p>
      {!s.mentor.sync.length && <p>Your next sync will appear here.</p>}
      {s.mentor.sync.map((x: any, i: number) => (
        <div key={i} className="mc-item">
          <strong>
            {new Date(x.at).toLocaleString()} · {name(x.mode)} · {name(x.kind)}
          </strong>
          <p>{x.message}</p>
        </div>
      ))}
      <button onClick={() => navigate('Settings')}>Backups and recovery</button>
    </section>
  );
}
export default function Mentor({
  s,
  save,
  mode,
  setMode,
  count,
  setCount,
  navigate,
  progress,
  insights,
  busy,
  focus,
  toggleFocus,
  target,
  playing,
  setPlaying,
}: any) {
  const [page, go] = useState(pages.some((p) => p[0] === target) ? target : 'Today');
  useEffect(() => {
    if (pages.some((p) => p[0] === target)) go(target);
  }, [target]);
  const { games, patterns, stats } = insights;
  const change = (patch: any) => {
    if (!busy) save({ ...s, mentor: { ...s.mentor, ...patch } });
  };
  const open = (row: any, kind: string, tag: string) => {
    setPlaying({ row, kind, tag, mode });
    window.scrollTo(0, 0);
  };
  const props = {
    s,
    mode,
    patterns,
    stats,
    change,
    go,
    open,
    navigate,
    progress,
    games,
    focus,
    data: stats?.data,
  };
  const countReports = games.filter((g: any) => reportMatches(s.engineReports[g.id], g.pgn)).length;
  if (playing)
    return (
      <div className="mc">
        <CoachBoard
          card={playing}
          navigate={navigate}
          close={() => setPlaying(null)}
          record={(entry: any) => change(logAttempt(s.mentor, { ...entry, mode: playing.mode }))}
          busy={busy}
          focus={focus}
          toggleFocus={toggleFocus}
        />
      </div>
    );
  const components: any = {
    Today: Today,
    Patterns: Patterns,
    Clock: Clock,
    Conversion: Conversion,
    Openings: Openings,
    Mindset: Mindset,
    Roadmap: Roadmap,
    Analysis: Analysis,
    'Sync history': History,
  };
  const View = components[page] || Today;
  return (
    <fieldset className="mc mc-panel" disabled={busy}>
      <div className="mc-top">
        <div>
          <div className="mc-kicker">Training · {name(mode)}</div>
          <h1>Personal coach</h1>
        </div>
        <button aria-pressed={focus} onClick={toggleFocus}>
          <Icon name="target" size={16} />
          {focus ? 'Exit focus' : 'Focus mode'}
        </button>
      </div>
      <div className="mc-filters">
        <select aria-label="Coach time class" value={mode} onChange={(e) => setMode(e.target.value)}>
          {modes.map((x) => (
            <option key={x} value={x}>
              {name(x)}
            </option>
          ))}
        </select>
        <select aria-label="Coach sample" value={count} onChange={(e) => setCount(+e.target.value)}>
          {[10, 20, 50, 100].map((x) => (
            <option key={x} value={x}>
              Last {x} games
            </option>
          ))}
        </select>
      </div>
      <div className="mc-tabs" role="group" aria-label="Personal coach tools">
        {pages.map(([label, icon]) => (
          <button key={label} aria-pressed={page === label} onClick={() => go(label)}>
            <Icon name={icon} size={15} />
            {label}
          </button>
        ))}
      </div>
      <div className="mc-line mc-coverage">
        <small>
          {countReports}/{games.length} games with matching reports ·{' '}
          {stats?.data?.reduce((a: number, g: any) => a + g.measured, 0) ?? '…'} analyzed turns
        </small>
        <button onClick={() => go('Analysis')}>
          <Icon name="cpu" size={15} />
          {s.mentor.queue.length ? 'Queue · ' + s.mentor.queue.length : 'Analyze games'}
        </button>
      </div>
      {page === 'Analysis' || page === 'Sync history' || stats?.data ? (
        <View {...props} />
      ) : (
        <div role="status" className="card">
          {stats?.error || 'Checking your games…'}
        </div>
      )}
    </fieldset>
  );
}
