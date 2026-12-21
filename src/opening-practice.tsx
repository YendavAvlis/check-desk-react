import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Check, Crown, ExternalLink, GitBranch, Plus, Shuffle } from 'lucide-react';
import { mastery } from './adaptive-book.mjs';
import { Board } from './board';
import { Segmented } from './controls';
import { replay } from './chess';
import { modernBook, modernChapters } from './modern-book.mjs';
import { ModernStudy } from './modern-study';
import { Trainer } from './opening-trainer';
import { openingBook } from './opening-book.mjs';
import {
  bookKey,
  repertoireTarget,
  repertoireIndex,
  saveBookLines,
  startPly,
} from './opening-practice-model.mjs';
import { dueStatus } from './repertoire-model.mjs';
import { uid } from './model.mjs';
import type { State } from './types';
import './opening-practice.css';

type Navigate = (tab: string, section?: string) => void;
type Props = {
  s: State;
  save: (s: State) => void;
  busy: boolean;
  target: string;
  navigate: Navigate;
};
const sides = [
  { value: 'White', label: 'White' },
  { value: 'Black', label: 'Black' },
];
const modes = [
  { value: 'full', label: 'Full line' },
  { value: 'key', label: 'Key position' },
  { value: 'study', label: 'Study' },
];

export function OpeningShortcuts({ navigate }: { navigate: Navigate }) {
  return (
    <section className="card op-shortcuts">
      <b>
        <GitBranch size={19} /> Opening practice
      </b>
      <div className="actions wrap">
        {openingBook
          .filter((f) => f.color === 'White')
          .map((f) => (
            <button key={f.id} onClick={() => navigate('Openings', f.id)}>
              {f.name}
            </button>
          ))}
        <button onClick={() => navigate('Openings', 'modern')}>Modern Defence</button>
        <button onClick={() => navigate('Openings', 'sicilian')}>Tal as Black</button>
      </div>
    </section>
  );
}

export function OpeningPractice({ s, save, busy, target, navigate }: Props) {
  const [initialId, initialLine = ''] = target.split(':');
  const [family, setFamily] = useState(() => openingBook.find((f) => f.id === initialId) || openingBook[0]);
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      family.lines.findIndex((l) => l.name.startsWith(initialLine)),
    ),
  );
  const [mode, setMode] = useState(initialId === 'modern' ? 'study' : 'full');
  const board = useRef<HTMLElement>(null);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  const { color, lines } = family;
  const black = color === 'Black';
  const branch = lines[index];
  const modern = family.id === 'modern' ? modernBook.lines[index] : null;
  const data = useMemo(() => replay(branch.line), [branch.line]);
  const saved = useMemo(() => repertoireIndex(s.repertoire), [s.repertoire]);
  const details = lines.map((l) => {
    const key = bookKey(color, l);
    const entry = saved.get(key);
    return { entry, status: dueStatus(entry?.record, key, now) };
  });
  const { entry, status } = details[index];
  const missing = lines.filter((_, i) => !details[i].entry);
  const practiced = details.filter((d) => d.entry?.record).length;
  const due = details.filter((d) => d.status === 'Due').length;

  function choose(f: typeof family) {
    setFamily(f);
    if (f.id === 'modern') setMode('study');
    setIndex(0);
  }
  function begin(i: number) {
    setIndex(i);
    board.current?.scrollIntoView({ block: 'start' });
  }
  function storeLines(
    selection: typeof lines,
    attempt?: { questions: number; errors: number; hints: number },
  ) {
    if (busy) return;
    const repertoire = saveBookLines(s.repertoire, family, selection, uid, attempt);
    if (repertoire !== s.repertoire) save({ ...s, repertoire });
  }
  return (
    <div className="cd6 op-practice">
      <div className="six-between six-title">
        <div>
          <span className="six-label">
            <GitBranch /> {modern ? 'Modern Defence' : black ? 'From Tal’s games' : 'White repertoire'}
          </span>
          <h1>Opening practice</h1>
        </div>
        <Segmented
          label="Practice side"
          value={color}
          options={sides}
          onChange={(side) => choose(openingBook.find((f) => f.color === side)!)}
        />
      </div>

      <div className="op-pickers">
        <label>
          <span>Opening</span>
          <select
            value={family.id}
            onChange={(e) => choose(openingBook.find((f) => f.id === e.target.value)!)}
          >
            {openingBook
              .filter((f) => f.color === color)
              .map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.lines.length})
                </option>
              ))}
          </select>
        </label>
        <label>
          <span>Variation</span>
          <select value={index} onChange={(e) => setIndex(+e.target.value)}>
            {lines.map((l, i) => (
              <option key={l.name} value={i}>
                {modern && 'Ch. ' + modernBook.lines[i].chapter + ' · '}
                {l.name}
              </option>
            ))}
          </select>
        </label>
        <button
          aria-label="Shuffle variations"
          title="Another variation in this opening"
          onClick={() =>
            setIndex((index + 1 + Math.floor(Math.random() * (lines.length - 1))) % lines.length)
          }
        >
          <Shuffle />
          <span>Shuffle</span>
        </button>
      </div>

      <div className="op-columns">
        <section className="card op-board" ref={board} aria-label="Training board">
          <Segmented label="Practice mode" value={mode} options={modes} onChange={setMode} />
          {mode === 'study' && modern && data ? (
            <ModernStudy
              key={index}
              lesson={modern}
              data={data}
              practice={() => {
                setMode('key');
                begin(index);
              }}
              next={() => begin((index + 1) % lines.length)}
            />
          ) : mode === 'study' ? (
            <>
              <Board pgn={branch.line} black={black} />
              <div className="op-tip">
                <b>{branch.name}</b>
                <p>{branch.notes}</p>
                <button
                  className="primary"
                  onClick={() => {
                    setMode('key');
                    begin(index);
                  }}
                >
                  Practice from move {branch.turn}
                  <ArrowRight />
                </button>
              </div>
            </>
          ) : (
            data && (
              <Trainer
                key={family.id + '-' + index + '-' + mode}
                line={{ data }}
                black={black}
                busy={busy}
                startPly={mode === 'key' ? startPly(color, branch) : 0}
                onComplete={(a) => storeLines([branch], a)}
                onFull={() => {
                  setMode('full');
                  begin(index);
                }}
                onNext={() => begin((index + 1) % lines.length)}
                onContinue={() =>
                  navigate(
                    'Spar',
                    JSON.stringify({ moves: data.moves, color, style: 'classic', origin: branch.name }),
                  )
                }
                tip={branch.notes}
              />
            )
          )}
          <small className="op-footnote">
            {mode === 'key'
              ? 'Start at move ' + branch.turn + '. Only full lines count toward your review schedule.'
              : mode === 'full'
                ? 'Follow this variation. Saving a completed attempt adds the line to your repertoire and schedules a review.'
                : modern
                  ? 'Study at your own pace. To schedule a review, finish a full line and save the attempt.'
                  : 'Step through the moves or play the line, then try it from memory.'}
          </small>
        </section>
        <div className="op-side">
          <section className="card op-info">
            <span className="six-label">
              {black && !modern ? <Crown /> : <BookOpen />}
              {modern
                ? 'Chapter ' + modern.chapter + ' / ' + modernChapters.length + ' · ' + modern.title
                : (black ? 'Tal as Black' : 'Play as White') + ' · ' + family.name}
            </span>
            <h2>{branch.name}</h2>
            <p>{modern?.focus || family.plan}</p>
            {modern && (
              <small>
                Original drills for readers of <cite>First Steps: The Modern</cite> by Cyrus Lakdawala.
              </small>
            )}
            <div className="six-row">
              <button
                onClick={() => navigate('Adaptive', family.id === 'italian' ? 'italian-mix' : family.id)}
              >
                <Shuffle />
                Mix replies
              </button>
              {family.id.startsWith('vienna-') && (
                <button onClick={() => navigate('Adaptive', 'vienna-mix')}>
                  <GitBranch />
                  Mix both Vienna openings
                </button>
              )}
              <button onClick={() => navigate('Performance')}>View performance</button>
            </div>
            <a href={branch.url} target="_blank" rel="noreferrer" title="Open source online">
              {branch.source}
              <ExternalLink />
            </a>
            {entry?.record && (
              <small role="status">
                {entry.record.perfect} perfect / {entry.record.attempts} saved · {mastery(entry.record)}%
                mastery ·{' '}
                {status === 'Due'
                  ? 'Review due'
                  : 'Review ' +
                    new Date(entry.record.due).toLocaleString(undefined, {
                      day: 'numeric',
                      month: 'short',
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
              </small>
            )}
            {entry ? (
              <button onClick={() => navigate('Repertoire', repertoireTarget(entry))}>
                <Check /> In repertoire <ArrowRight />
              </button>
            ) : (
              <button disabled={busy} onClick={() => storeLines([branch])}>
                <Plus /> Add this line to repertoire
              </button>
            )}
          </section>
          <section className="card op-library">
            <div className="six-between">
              <h3>{modern ? 'Course progress' : 'Variations'}</h3>
              <small>
                {practiced} / {lines.length} practiced{due > 0 ? ' · ' + due + ' due' : ''}
              </small>
            </div>
            {modern && (
              <div className="modern-chapters">
                <progress value={practiced} max={lines.length} aria-label="Lines practiced" />
                <label>
                  <span>Chapter</span>
                  <select
                    value={modern.chapter}
                    onChange={(e) => begin(modernBook.lines.findIndex((l) => l.chapter === +e.target.value))}
                  >
                    {modernChapters.map((chapter) => {
                      const done = details.filter(
                        (d, i) => d.entry?.record && modernBook.lines[i].chapter === chapter.number,
                      ).length;
                      return (
                        <option key={chapter.number} value={chapter.number}>
                          {chapter.number}. {chapter.title} ({done}/{chapter.lessons.length})
                        </option>
                      );
                    })}
                  </select>
                </label>
              </div>
            )}
            <div className="op-list">
              {lines.map(
                (l, i) =>
                  (!modern || modernBook.lines[i].chapter === modern.chapter) && (
                    <button
                      key={l.name}
                      aria-current={i === index ? 'true' : undefined}
                      onClick={() => begin(i)}
                    >
                      <span>{String(i + 1).padStart(2, '0')}</span>
                      <span>{l.name}</span>
                      {details[i].status === 'Due' ? (
                        <strong>Due</strong>
                      ) : details[i].entry?.record ? (
                        <Check aria-label="Practiced" />
                      ) : null}
                    </button>
                  ),
              )}
            </div>
            <button disabled={!missing.length || busy} onClick={() => storeLines(missing)}>
              {missing.length ? (
                <>
                  <Plus />
                  Add {missing.length === lines.length ? 'all ' : ''}
                  {missing.length} {missing.length === 1 ? 'line' : 'lines'} to repertoire
                </>
              ) : (
                <>
                  <Check /> All lines in repertoire
                </>
              )}
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
