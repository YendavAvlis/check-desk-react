import React, { useState, useEffect } from 'react';
import { topics } from './mentor-insights.mjs';
import { localDay } from './mentor-state.mjs';
import { Icon } from './ui-icon';
import { readPoint, recoveryPoints } from './storage';
import './mentor.css';
export function Break({ s, stats }: any) {
  const h = stats?.habits;
  if (
    !s.mentor.breaks ||
    !h ||
    (!(h.streak >= 2) && !(h.n >= 4)) ||
    Date.now() - h.end * 1000 > 45 * 60000
  )
    return null;
  return (
    <div className="mc-break">
      <Icon name="clock" />
      <span>
        {h.streak >= 2 ? h.streak + ' recent losses in a row.' : h.n + ' games in this session.'} Take
        five minutes away from the board. Review one decision before playing again.
      </span>
    </div>
  );
}
export function CoachStrip({ s, insights, progress, navigate, mode }: any) {
  const m = s.mentor,
    trend = insights.patterns.find((p: any) => p.n > 0),
    today = m.days.find((x: any) => x.mode === mode && x.day === localDay());
  return (
    <div className="mc mc-home">
      <button className="mc-strip" onClick={() => navigate('Mentor')}>
        <span className="mc-symbol">
          <Icon name="target" size={22} />
        </span>
        <span>
          <small>Personal coach · {m.planMinutes} min</small>
          <strong>{trend ? topics[trend.tag][0] : 'Your plan for today'}</strong>
        </span>
        <span className="mc-trail">
          {today?.done.length || 0}/5 <Icon name="chevron" size={17} />
        </span>
      </button>
      {m.queue.length > 0 && (
        <button className="mc-queue-link" onClick={() => navigate('Mentor', 'Analysis')}>
          <Icon name="cpu" size={16} /> {m.queue.length} queued ·{' '}
          {m.paused ? 'Paused' : progress?.label || 'Waiting'}
        </button>
      )}
      <Break s={s} stats={insights.stats} />
    </div>
  );
}

export function Recovery({ s, restore, busy, notify, download }: any) {
  const [items, set] = useState<any>({ rows: [] });
  useEffect(() => {
    let live = true;
    recoveryPoints(s.user)
      .then((x) => {
        if (live) set(x);
      })
      .catch(() => set({ rows: [], warning: 'Snapshots unavailable' }));
    return () => {
      live = false;
    };
  }, [s]);
  async function usePoint(r: any, replace: boolean) {
    try {
      const data = await readPoint(r.key, s.user);
      if (!replace) {
        download('chess-desk-' + localDay(r.at) + '.json', JSON.stringify(data), 'application/json');
        return;
      }
      if (
        confirm(
          'Restore the snapshot from ' +
            new Date(r.at).toLocaleString() +
            '? This replaces current progress and preserves a pre-restore copy.',
        )
      ) {
        if (await restore(data)) notify('Recovery restored and verified.');
      }
    } catch (e: any) {
      notify(e.message);
    }
  }
  return (
    <section className="card stack mc">
      <h2>Automatic recovery</h2>
      <p>
        Up to three local copies of progress before the first save of each day. Export a JSON copy to
        keep it safe if you clear browser data.
      </p>
      {items.warning && <strong role="alert">{items.warning}</strong>}
      {!items.rows.length && <small>No automatic copies yet.</small>}
      {items.rows.map((r: any) => (
        <div key={r.key} className="mc-line">
          <span>
            {new Date(r.at).toLocaleString()} · {r.count} games
          </span>
          <div className="actions wrap">
            <button disabled={busy} onClick={() => usePoint(r, false)}>
              Export
            </button>
            <button disabled={busy} onClick={() => usePoint(r, true)}>
              Restore
            </button>
          </div>
        </div>
      ))}
    </section>
  );
}
