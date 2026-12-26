import {Grade} from './move-review';
import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Cpu,
  GraduationCap,
  Lightbulb,
  Puzzle,
  Swords,
  Target,
} from 'lucide-react';
import { Choice, Segmented } from './controls';
import { Interactive } from './interactive-board';
import { EngineLab } from './engine-lab';
import { coaching, classify, lessonFor } from './coach-model.mjs';
import { reportMatches, formatEval } from './engine-model.mjs';
import { personalId } from './tactics-cards.mjs';
import { Chess } from 'chess.js';
import { lineSan } from './tactics-model.mjs';
import { scoreText } from './coach-brief';
import { courses } from './academy-model.mjs';
import { date } from './model.mjs';
import type { Game, State } from './types';

type Nav = (tab: string, section?: string) => void;
type Props = {
  s: State;
  save: (s: State) => void;
  busy: boolean;
  navigate: Nav;
  target: string;
  review: (g: Game) => void;
};
const label = (g: Game) => date(g.end) + ' · ' + g.opponent + ' · ' + g.color + ' · ' + g.result;
const study = (r: any) => personalId({ id: r.practiceId, fen: r.fen });
function Position({ r, black }: { r: any; black: boolean }) {
  const [branch, setBranch] = useState('actual'),
    [index, seek] = useState(0);
  const line = branch === 'actual' ? r.actual : r.line.map((m) => m.move);
  const b = new Chess(r.fen);
  for (const move of line.slice(0, index)) b.move(move);
  const last = b.history({ verbose: true }).at(-1);
  return (
    <div className="six-stack six-position">
      <Segmented
        label="Compare continuations"
        options={[
          { value: 'actual', label: 'Played' },
          { value: 'suggested', label: 'Stockfish' },
        ]}
        value={branch}
        disabled={!r.best}
        onChange={(v) => {
          setBranch(v);
          seek(0);
        }}
      />
      <Interactive fen={b.fen()} disabled black={black} lastMove={last ? [last.from, last.to] : undefined} />
      <div className="six-between">
        <button aria-label="Previous coach move" disabled={!index} onClick={() => seek(index - 1)}>
          <ChevronLeft />
        </button>
        <button className="six-link" onClick={() => seek(0)}>
          {index ? 'Reset position' : 'Before ' + r.number + r.played}
        </button>
        <button aria-label="Next coach move" disabled={index === line.length} onClick={() => seek(index + 1)}>
          <ChevronRight />
        </button>
      </div>
      <div className="six-line">
        {lineSan(r.fen, line).map((m, i) => (
          <button key={i} aria-pressed={i + 1 === index} onClick={() => seek(i + 1)}>
            {m}
          </button>
        ))}
      </div>
      <small>{branch === 'actual' ? 'Game continuation' : 'Saved engine line'} · Up to six half-moves</small>
    </div>
  );
}
function coachPoint(target: string) {
  try {
    const parts = JSON.parse(target);
    if (Array.isArray(parts) && typeof parts[0] === 'string') return parts;
  } catch {}
  return ['', 0];
}
export function CoachLab({ s, save, busy, navigate, target, review }: Props) {
  const [initial, requested] = coachPoint(target);
  const games = useMemo(
    () =>
      [...s.games, ...s.tal.rapid.flatMap((e) => (e.game ? [e.game] : []))]
        .filter((g) => g.pgn)
        .sort((a, b) => b.end - a.end),
    [s.games, s.tal.rapid],
  );
  const reports = s.engineReports || {};
  const [chosen, choose] = useState(initial);
  const [only, setOnly] = useState(false),
    [analyze, openEngine] = useState(false);
  const [selected, select] = useState<number>(requested);
  const [savedLesson, confirmLesson] = useState('');
  const withReport = useMemo(
    () => games.filter((g) => reportMatches(reports[g.id], g.pgn) && reports[g.id].positions.length > 1),
    [games, reports],
  );
  const list = only ? withReport : games;
  const game = list.find((g) => g.id === chosen) || withReport[0] || list[0];
  const report = game && reports[game.id];
  const data = useMemo(() => coaching(game, report), [game, report]);
  const example = data.played.find((row) => row.ply === selected && !row.covered);
  const r = example ? undefined : data.rows.find((row) => row.ply === selected) || data.key;
  const advice = lessonFor(r);
  const change = (id: string) => {
    choose(id);
    select(0);
    openEngine(false);
    confirmLesson('');
  };
  const title = (
    <div className="six-title">
      <span className="six-label">
        <GraduationCap /> Review
      </span>
      <h1>Post-game Coach</h1>
    </div>
  );
  if (!games.length)
    return (
      <div className="cd6">
        {title}
        <section className="card six-stack">
          <h2>Start with a completed game</h2>
          <p>
            Import a PGN, sync your games, or finish an offline Rapid 30 game. Analyze it with Stockfish to
            see your first lesson.
          </p>
          <div className="six-row">
            <button className="primary" onClick={() => navigate('Settings')}>
              Import a game
            </button>
            <button onClick={() => navigate('Tal')}>Play like Tal</button>
          </div>
        </section>
      </div>
    );
  const note = r
    ? r.number + r.played + (r.best && !r.ref ? ' · Compare ' + r.line[0].san : '') + ' — ' + advice.text
    : '';
  const old = s.reviews[game?.id];
  const append = () => {
    if (!note || busy || old?.lesson?.includes(note)) return;
    const value = {
      notes: '',
      critical: '',
      tags: [],
      phase: r.phase,
      reviewed: false,
      ...old,
      lesson: [old?.lesson, note].filter(Boolean).join('\n'),
      updated: Date.now(),
    };
    save({ ...s, reviews: { ...s.reviews, [game.id]: value } });
    confirmLesson(note);
  };
  return (
    <div className="cd6 coach-page">
      {title}
      <section className="card six-filter">
        <label>
          Completed game
          <select value={game?.id || ''} onChange={(e) => change(e.target.value)} disabled={!list.length}>
            {list.map((g) => (
              <option key={g.id} value={g.id}>
                {label(g)}
                {g.id.startsWith('tal-local-') ? ' · Practice' : ''}
                {withReport.includes(g) ? ' · Analyzed' : ''}
              </option>
            ))}
          </select>
        </label>
        <Choice
          label={'Analyzed only · ' + withReport.length}
          variant="switch"
          checked={only}
          onChange={(v) => {
            setOnly(v);
            change('');
          }}
          disabled={!withReport.length && !only}
        />
      </section>
      {!game ? (
        <p>No saved reports. Turn off the filter and choose a game.</p>
      ) : (
        <>
          <div className="six-between">
            <div>
              <h2>{game.opening || 'Game review'}</h2>
              <small>
                {game.mode} · {label(game)}
                {game.id.startsWith('tal-local-') ? ' · Unrated practice' : ''}
              </small>
            </div>
            <div className="six-row">
              <button onClick={() => review(game)} disabled={busy}>
                Self-review
              </button>
              <button
                className={r ? '' : 'primary'}
                aria-expanded={analyze}
                onClick={() => openEngine(!analyze)}
              >
                <Cpu />
                {analyze ? 'Close analysis' : 'Open Stockfish'}
              </button>
            </div>
          </div>
          {analyze && (
            <EngineLab
              key={game.id}
              initialGameId={game.id}
              games={[game]}
              reports={reports}
              busy={busy}
              onReview={review}
              onSave={(id, report) => {
                if (busy) return;
                save({ ...s, engineReports: { ...reports, [id]: report } });
                openEngine(false);
                select(0);
              }}
            />
          )}
          {example && !analyze && (
            <section className="card six-cols">
              <Position
                key={JSON.stringify([game.id, example.ply])}
                r={example}
                black={game.color === 'Black'}
              />
              <div className="six-stack">
                <span className="six-label">From your games · {example.phase}</span>
                <h2>
                  {example.number}
                  {example.played}
                </h2>
                <p>
                  This move is outside the saved analysis. Analyze the game through this move to compare it
                  with Stockfish.
                </p>
                {data.key && <button onClick={() => select(0)}>Open analyzed moves</button>}
              </div>
            </section>
          )}
          {!r && !example && !analyze && (
            <div className="card six-stack">
              <h2>
                {data.status === 'stale'
                  ? 'Refresh this report'
                  : data.status === 'unreadable'
                    ? 'Game score unavailable'
                    : 'Analyze your moves'}
              </h2>
              <p>
                {data.status === 'stale'
                  ? 'This report belongs to a different game score or engine version. '
                  : data.status === 'unreadable'
                    ? 'Reimport a complete, legal PGN for this game. '
                    : ''}
                Open Stockfish, choose Analyze game and save the report. Evaluating one position cannot show
                how your move changed the score.
              </p>
            </div>
          )}
          {r && !analyze && (
            <>
              <div className="six-between six-coverage">
                <b>
                  {data.status === 'full' ? 'Full game' : 'Partial report'} · Depth {data.depth}
                </b>
                <span>
                  {data.covered} / {data.plies} half-moves · {data.rows.length} / {data.own} of your moves
                </span>
              </div>
              {requested > 0 && game.id === initial && !data.rows.some((x) => x.ply === requested) && (
                <p>This example is outside the saved report. Analyze more moves for a coach comparison.</p>
              )}
              <div className="six-cols">
                <section className="card six-stack">
                  <label>
                    Inspect your move
                    <select value={r.ply} onChange={(e) => select(+e.target.value)}>
                      {data.rows.map((x) => (
                        <option key={x.ply} value={x.ply}>
                          {x.number}
                          {x.played} · {x.rating.grade} · {classify(x)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <Position
                    key={JSON.stringify([game.id, r.ply, report.at])}
                    r={r}
                    black={game.color === 'Black'}
                  />
                </section>
                <section className="six-stack">
                  <div className="card six-stack six-tinted" aria-live="polite">
                    <span className="six-label">
                      <Target />
                      {r === data.issues[0]
                        ? 'Largest setback'
                        : r === data.good
                          ? 'What worked'
                          : 'Move review'}{' '}
                      · {r.phase}
                    </span>
                    <h2>
                      {r.number}
                      {r.played} <Grade item={r.rating}/> · {classify(r)}
                    </h2>
                    <p>{r.rating.reason}</p>
                    <div className="six-score">
                      {formatEval(r.before)} <ArrowRight /> {formatEval(r.after)} <small>White’s score</small>
                    </div>
                    <p>
                      {r.loss !== null && r.loss > 0 ? scoreText(r) + '. ' : ''}
                      {r.best && !r.ref
                        ? 'Stockfish preferred ' +
                          r.line[0].san +
                          (r.line[1] ? ' with ' + r.line[1].san + ' as the expected reply' : '') +
                          '.'
                        : r.ref
                          ? r.issue
                            ? 'You chose the engine’s first move. Analyze deeper before treating the change as a mistake.'
                            : 'You chose the engine’s first move.'
                          : 'No verified continuation in the saved report.'}
                    </p>
                    {r.practiceId && (
                      <button className="primary" onClick={() => navigate('Tactics', study(r))}>
                        <Swords /> Play it out
                      </button>
                    )}
                  </div>
                  <div className="card six-stack">
                    <span className="six-label">
                      <Lightbulb /> Lesson for this move
                    </span>
                    <p>{advice.text}</p>
                    <button disabled={busy || !!old?.lesson?.includes(note)} onClick={append}>
                      <ClipboardCheck />
                      {savedLesson === note || old?.lesson?.includes(note)
                        ? 'Added to self-review'
                        : 'Add lesson to self-review'}
                    </button>
                  </div>
                  <div className="card six-stack">
                    <h3>What to revisit</h3>
                    {!data.issues.length && <p>No major setback detected in these moves.</p>}
                    {data.issues[0] && (
                      <button className="six-jump" onClick={() => select(data.issues[0].ply)}>
                        Largest setback · {data.issues[0].number}
                        {data.issues[0].played}
                        <ArrowRight />
                      </button>
                    )}
                    {data.missed && (
                      <button className="six-jump" onClick={() => select(data.missed.ply)}>
                        Missed opportunity · {data.missed.number}
                        {data.missed.line[0].san}
                        <ArrowRight />
                      </button>
                    )}
                    {data.good && (
                      <button className="six-jump" onClick={() => select(data.good.ply)}>
                        {data.good.ref ? 'Matched Stockfish' : 'What worked'} · {data.good.number}
                        {data.good.played}
                        <ArrowRight />
                      </button>
                    )}
                    {!data.missed && <small>No distinct missed move supported by this report.</small>}
                  </div>
                </section>
              </div>
              <section className="card six-stack">
                <span className="six-label">
                  <Puzzle /> Recommended practice
                </span>
                <h2>{data.drills.length ? 'Replay your critical decisions' : 'Study the idea'}</h2>
                <div className="six-row">
                  {data.drills.map((m) => (
                    <button key={m.ply} onClick={() => navigate('Tactics', 'solve:' + study(m))}>
                      Retry {m.number} <ArrowRight />
                    </button>
                  ))}
                  <button onClick={() => navigate('Academy', advice.master)}>
                    <BookOpen />
                    {courses.find((c) => c.id === advice.master)?.name} ·{' '}
                    {courses.find((c) => c.id === advice.master)?.focus}
                  </button>
                  <button onClick={() => navigate('DNA')}>Personal Chess DNA</button>
                </div>
                <small>
                  Local rules use only your analyzed moves. Mate transitions take priority over pawn losses.
                  Suggested lines can change at a greater depth.
                </small>
              </section>
            </>
          )}
        </>
      )}
    </div>
  );
}
