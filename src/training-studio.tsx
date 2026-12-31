import React, { useEffect, useMemo, useState } from 'react';
import { Icon } from './ui-icon';
import { reportMatches } from './engine-model.mjs';
import { labDefaults } from './lab-state.mjs';
import { defenseBook } from './defense-book.mjs';
import { strategyBook } from './strategy-book.mjs';
import { Lesson, Rate, Jump, MyPositions } from './training-tools';
import { Rush } from './training-rush';
import { Vision } from './training-vision';
import './training-studio.css';

const info = {
  Defense: ['shield', 'Defensive Training', 'Find a resource before you retreat.'],
  Strategy: ['book', 'Middlegame Strategy', 'Choose a plan, then play it on the board.'],
  Vision: ['grid', 'Visualization', 'See the position after the pieces disappear.'],
  Rush: ['swing', 'Puzzle Rush', 'Train on your own games and see which mistakes come up less often.'],
};
function usePositions(s: any, tab: string) {
  const [result, update] = useState<any>({ cards: [], pending: true });
  useEffect(() => {
    if (!['Defense', 'Rush'].includes(tab)) return;
    const games = s.games
      .filter((g: any) => g.pgn && reportMatches(s.engineReports?.[g.id], g.pgn))
      .sort((a: any, b: any) => b.end - a.end)
      .slice(0, tab === 'Defense' ? 100 : undefined);
    if (!games.length) {
      update({ cards: [], n: 0 });
      return;
    }
    let offset = 0;
    const cards: any[] = [],
      samples: any[] = [];
    let worker: Worker | undefined;
    // Batch PGNs and reports so even large archives don't block input on mobile.
    function send() {
      const batch = games.slice(offset, offset + 20);
      offset += batch.length;
      worker?.postMessage({
        games: batch,
        reports: Object.fromEntries(batch.map((g: any) => [g.id, s.engineReports[g.id]])),
      });
    }
    function failure() {
      update({
        cards: [],
        error: 'Your saved positions could not load. Check the offline cache and try again.',
      });
    }
    try {
      update({ cards: [], pending: true });
      worker = new Worker(new URL('./lab-worker.mjs', import.meta.url), { type: 'module' });
      worker.onmessage = (e) => {
        if (e.data.error) {
          failure();
          worker?.terminate();
          return;
        }
        cards.push(...e.data.cards);
        samples.push(...e.data.samples);
        if (offset < games.length) {
          update({ cards: [], pending: true, processed: offset, n: games.length });
          send();
          return;
        }
        update({ cards, samples, n: games.length });
        worker?.terminate();
      };
      worker.onerror = failure;
      send();
    } catch {
      failure();
    }
    return () => worker?.terminate();
  }, [tab, s.games, s.engineReports]);
  return result;
}
function Course(props: any) {
  const { tab, lab, deck, navigate } = props;
  const defense = tab === 'Defense';
  const cards: any[] = defense ? defenseBook : strategyBook;
  const own = useMemo(
    () => deck.cards.filter((c: any) => c.guard).map((c: any) => ({ ...c, line: c.line.split(' ')[0] })),
    [deck.cards],
  );
  const [filter, setFilter] = useState('All lessons'),
    [current, open] = useState<any>(null);
  const personal = filter === 'My games';
  const visible = personal ? own : filter === 'All lessons' ? cards : cards.filter((c) => c.group === filter);
  const attempts = lab.attempts.filter((a: any) => a.tab === tab);
  const played = lab.attempts.filter((x: any) => x.tab === 'Hold');
  const passed = new Set(attempts.filter((x: any) => x.clean).map((x: any) => x.id));
  const total = cards.filter((c) => passed.has(c.id)).length;
  const next = visible.find((c) => !passed.has(c.id)) || visible[0];
  function start(c: any) {
    open(c);
    Jump();
  }
  if (current) {
    const index = visible.findIndex((c) => c.id === current.id);
    return (
      <Lesson
        key={current.id}
        {...props}
        card={current}
        close={() => start(null)}
        next={index >= 0 && index < visible.length - 1 ? () => start(visible[index + 1]) : null}
        position={index >= 0 ? index + 1 + ' / ' + visible.length : ''}
      />
    );
  }
  const groups = [
    'All lessons',
    ...new Set<string>(cards.map((c) => c.group)),
    ...(defense ? ['My games'] : []),
  ];
  return (
    <>
      <div className="lt-summary">
        <div>
          <span className="lt-over">{defense ? 'Defensive success' : 'Plan & move accuracy'}</span>
          <Rate attempts={attempts} />
        </div>
        <div>
          <span className="lt-over">Lessons solved</span>
          <strong>
            {total} / {cards.length}
          </strong>
          <progress value={total} max={cards.length} />
        </div>
        {defense && played.length > 0 && (
          <div>
            <span className="lt-over">Live defense</span>
            <Rate attempts={played} />
          </div>
        )}
        {next && (
          <button className="primary" onClick={() => start(next)}>
            {visible.every((c) => passed.has(c.id))
              ? 'Practise again'
              : attempts.length
                ? 'Continue'
                : 'Start lesson'}{' '}
            <Icon name="chevron" size={17} />
          </button>
        )}
      </div>
      <div className="lt-filters" role="group" aria-label="Filter lessons">
        {groups.map((x) => (
          <button key={x} aria-pressed={filter === x} onClick={() => setFilter(x)}>
            {x}
            {x === 'My games' ? ' · ' + own.length : ''}
          </button>
        ))}
      </div>
      {personal && <MyPositions deck={deck} n={own.length} navigate={navigate} />}
      {personal && !own.length && !deck.pending && (
        <p className="card">
          No qualifying defensive mistakes yet. The coach looks for missed defenses in your latest 100
          analyzed games, including checks, threats to material and forced mates.
        </p>
      )}
      <div className="lt-list">
        {visible.map((c, i) => (
          <button className="lt-row" key={c.id} onClick={() => start(c)}>
            <span className={'lt-num' + (passed.has(c.id) ? ' lt-done' : '')}>
              {passed.has(c.id) ? (
                <>
                  <Icon name="check" />
                  <span className="lt-sr">Solved</span>
                </>
              ) : (
                String(i + 1).padStart(2, '0')
              )}
            </span>
            <span>
              <small>{personal ? c.source : c.group + (c.theme ? ' · ' + c.theme : '')}</small>
              <b>{c.title}</b>
            </span>
            <Icon name="chevron" size={17} />
          </button>
        ))}
      </div>
      <small>
        Success counts complete lines played without a hint or a wrong answer. A retry is a new attempt.
      </small>
    </>
  );
}
export default function TrainingStudio({ s, save, tab, navigate, busy }: any) {
  const [icon, title, intro] = info[tab];
  const deck = usePositions(s, tab);
  const lab = s.lab || labDefaults();
  const props = {
    tab,
    lab,
    deck,
    navigate,
    busy,
    update: (v: any) => {
      if (!busy) save({ ...s, lab: v });
    },
  };
  return (
    <fieldset className="lt" disabled={busy}>
      <div className="lt-head">
        <span className="lt-mark">
          <Icon name={icon} size={26} />
        </span>
        <div>
          <h1>{title}</h1>
          <p>{intro}</p>
        </div>
      </div>
      {tab === 'Rush' ? (
        <Rush {...props} />
      ) : tab === 'Vision' ? (
        <Vision {...props} />
      ) : (
        <Course {...props} />
      )}
    </fieldset>
  );
}
