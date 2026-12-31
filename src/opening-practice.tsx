import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Check, Crown, ExternalLink, GitBranch, Plus, Shuffle } from 'lucide-react';
import { mastery } from './adaptive-book.mjs';
import { Board } from './board';
import { Segmented } from './controls';
import { replay } from './chess';
import { tigerBook, tigerChapters } from './tiger-book.mjs';
import { modernBook, modernChapters } from './modern-book.mjs';
import { jobavaBook, jobavaChapters } from './jobava-book.mjs';
import { norwegianBook, norwegianChapters } from './norwegian-book.mjs';
import { pterodactylBook, pterodactylChapters } from './pterodactyl-book.mjs';
import { pircBook, pircChapters } from './pirc-book.mjs';
import { GuidedStudy } from './modern-study';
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
const courses = new Map([
  [pterodactylBook.id, { book: pterodactylBook, chapters: pterodactylChapters }],
  [norwegianBook.id, { book: norwegianBook, chapters: norwegianChapters }],
  [pircBook.id, { book: pircBook, chapters: pircChapters }],
  [tigerBook.id, { book: tigerBook, chapters: tigerChapters }],
  [modernBook.id, { book: modernBook, chapters: modernChapters }],
  [jobavaBook.id, { book: jobavaBook, chapters: jobavaChapters }],
] as const);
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
        <button onClick={() => navigate('Openings', tigerBook.id)}>{tigerBook.name}</button>
        <button onClick={() => navigate('Openings', 'pirc')}>Pirc Defence</button>
        <button onClick={() => navigate('Openings', 'norwegian')}>Norwegian Rat</button>
        <button onClick={() => navigate('Openings', pterodactylBook.id)}>{pterodactylBook.name}</button>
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
  const [mode, setMode] = useState(courses.has(initialId) ? 'study' : 'full');
  const [recallTurn, setRecallTurn] = useState<number | null>(null);
  const board = useRef<HTMLElement>(null);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  const { color, lines } = family;
  const black = color === 'Black';
  const branch = lines[index];
  const course = courses.get(family.id);
  const lesson = course?.book.lines[index];
  const keyTurn = recallTurn ?? branch.turn;
  const data = useMemo(() => replay(branch.line), [branch.line]);
  const saved = useMemo(() => repertoireIndex(s.repertoire), [s.repertoire]);
  const details = lines.map((l) => {
    const key = bookKey(color, l);
    const entry = saved.get(key);
    return { entry, status: dueStatus(entry?.record, key, now) };
  });
  const { entry, status } = details[index];
  const missing = lines.filter((_, i) => !details[i].entry);
  const chapterMissing = lesson ? course.book.lines.filter((l, i) =>
    l.chapter === lesson.chapter && !details[i].entry) : [];
  const practiced = details.filter((d) => d.entry?.record).length;
  const due = details.filter((d) => d.status === 'Due').length;

  function choose(f: typeof family) {
    setFamily(f);
    setRecallTurn(null);
    if (courses.has(f.id)) setMode('study');
    setIndex(0);
  }
  function selectLine(i: number) {
    setRecallTurn(null);
    setIndex(i);
  }
  function begin(i: number) {
    selectLine(i);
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
            <GitBranch /> {lesson ? family.name : black ? 'From Tal’s games' : 'White repertoire'}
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
          <select value={index} onChange={(e) => selectLine(+e.target.value)}>
            {lines.map((l, i) => (
              <option key={l.name} value={i}>
                {course && 'Ch. ' + course.book.lines[i].chapter + ' · '}
                {l.name}
              </option>
            ))}
          </select>
        </label>
        <button
          aria-label="Shuffle variations"
          title="Another variation in this opening"
          onClick={() =>
            selectLine((index + 1 + Math.floor(Math.random() * (lines.length - 1))) % lines.length)
          }
        >
          <Shuffle />
          <span>Shuffle</span>
        </button>
      </div>

      <div className="op-columns">
        <section className="card op-board" ref={board} aria-label="Training board">
          <Segmented
            label="Practice mode"
            value={mode}
            options={modes}
            onChange={(v) => {
              setRecallTurn(null);
              setMode(v);
            }}
          />
          {mode === 'study' && lesson && data ? (
            <GuidedStudy
              key={family.id + '-' + index}
              lesson={lesson}
              color={color}
              lastLesson={index === lines.length - 1}
              data={data}
              practice={(turn) => {
                setRecallTurn(turn);
                setMode('key');
                board.current?.scrollIntoView({ block: 'start' });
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
                startPly={mode === 'key' ? startPly(color, { turn: keyTurn }) : 0}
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
              ? 'Start at move ' + keyTurn + '. Only full lines count toward your review schedule.'
              : mode === 'full'
                ? 'Follow this variation. Saving a completed attempt adds the line to your repertoire and schedules a review.'
                : lesson
                  ? 'Study at your own pace. To schedule a review, finish a full line and save the attempt.'
                  : 'Step through the moves or play the line, then try it from memory.'}
          </small>
        </section>
        <div className="op-side">
          <section className="card op-info">
            <span className="six-label">
              {black && !lesson ? <Crown /> : <BookOpen />}
              {lesson
                ? 'Chapter ' + lesson.chapter + ' / ' + course.chapters.length + ' · ' + lesson.title
                : (black ? 'Tal as Black' : 'Play as White') + ' · ' + family.name}
            </span>
            <h2>{branch.name}</h2>
            <p>{lesson?.focus || family.plan}</p>
            {family.id === 'pterodactyl' && (
              <small>
                Sicilian Defence · Play Black in tnyquist’s study.
                {lesson?.chapter === 3 && ' Replay includes White’s final reply.'}
              </small>
            )}
            {family.id === 'norwegian' && (
              <small>
                Play Black in The Norwegian Rat.{' '}
                {lesson && lesson.chapter >= 6 && lesson.chapter <= 8
                  ? 'This is a complete game. Replay it to see the finish, or start from a decision below the board.'
                  : 'Follow the study’s moves. Other choices may be playable.'}
              </small>
            )}
            {family.id === 'pirc' && (
              <small>
                Play Black in SirDillyMoves’ study. Some branches demonstrate risks. The trainer follows the
                study’s moves.
              </small>
            )}
            {family.id === 'jobava' && (
              <small>Follow the study line from the White side. Other moves may also be playable.</small>
            )}
            {family.id === 'tiger' && (
              <small>
                Original Black drills based on <cite>The Modern Tiger</cite> by Tiger Hillarp Persson.
                Game numbers refer to the 2014 book. Saved lines go into Modern Defence.
              </small>
            )}
            {family.id === 'modern' && (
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
              {family.id === 'pterodactyl' && lesson?.chapter === 1 && (
                <button onClick={() => navigate('Openings', 'sicilian:Dragon · Yugoslav Attack')}>
                  <GitBranch /> Compare Tal’s Dragon
                </button>
              )}
              {family.id === 'sicilian' && branch.name === 'Dragon · Yugoslav Attack' && (
                <button onClick={() => navigate('Openings', pterodactylBook.id)}>
                  <GitBranch /> Try the Pterodactyl
                </button>
              )}
              {family.id === 'norwegian' && lesson?.chapter === 1 && (
                <button onClick={() => navigate('Openings', 'modern')}>
                  <GitBranch /> Compare the Modern
                </button>
              )}
              {family.id === 'norwegian' && branch.name === 'Transpose to the Pirc' && (
                <button onClick={() => navigate('Openings', 'pirc')}>
                  <GitBranch /> Compare the Pirc setup
                </button>
              )}
              {family.id === 'norwegian' && lesson?.chapter === 9 && (
                <button onClick={() => begin(norwegianBook.lines.findIndex((l) => l.chapter === 4))}>
                  <GitBranch /> Continue the gambit
                </button>
              )}
              {family.id === 'modern' && (
                <button onClick={() => navigate('Openings', 'tiger')}>
                  <GitBranch /> Study The Modern Tiger
                </button>
              )}
              {family.id === 'tiger' && (
                <button onClick={() => navigate('Openings', 'modern')}>
                  <GitBranch /> First Steps in the Modern
                </button>
              )}
              {family.id === 'tiger' && lesson?.chapter === 2 && (
                <button onClick={() => navigate('Adaptive', 'pirc-austrian')}>
                  <Shuffle /> Mix Austrian Pirc replies
                </button>
              )}
              {family.id === 'modern' && index === 0 && (
                <button onClick={() => navigate('Openings', 'norwegian')}>
                  <GitBranch /> Try 2…Nf6
                </button>
              )}
              {family.id === 'pirc' && lesson?.chapter === 1 && (
                <button onClick={() => navigate('Openings', 'norwegian:Transpose to the Pirc')}>
                  <GitBranch /> Compare the Norwegian Rat
                </button>
              )}
              {family.id === 'pirc' && lesson?.chapter === 1 && (
                <button onClick={() => navigate('Openings', 'modern:Classical · A route into the Pirc')}>
                  <GitBranch /> Compare the Modern move order
                </button>
              )}
              {family.id === 'modern' && branch.name === 'Classical · A route into the Pirc' && (
                <button onClick={() => navigate('Openings', 'pirc')}>
                  <GitBranch /> Study the Pirc move order
                </button>
              )}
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
              <h3>{course ? 'Course progress' : 'Variations'}</h3>
              <small>
                {practiced} / {lines.length} practiced{due > 0 ? ' · ' + due + ' due' : ''}
              </small>
            </div>
            {lesson && (
              <div className="modern-chapters">
                <progress value={practiced} max={lines.length} aria-label="Lines practiced" />
                <label>
                  <span>Chapter</span>
                  <select
                    value={lesson.chapter}
                    onChange={(e) => begin(course.book.lines.findIndex((l) => l.chapter === +e.target.value))}
                  >
                    {course.chapters.map((chapter) => {
                      const done = details.filter(
                        (d, i) => d.entry?.record && course.book.lines[i].chapter === chapter.number,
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
                  (!lesson || course.book.lines[i].chapter === lesson.chapter) && (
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
            {family.id === 'tiger' && lesson && (
              <button
                disabled={busy || !chapterMissing.length}
                onClick={() => storeLines(chapterMissing)}
              >
                <Plus /> Add chapter {lesson.chapter} to repertoire
              </button>
            )}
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
