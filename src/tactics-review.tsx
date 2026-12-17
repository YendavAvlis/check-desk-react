import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  RotateCcw,
  Shield,
  Swords,
  Target,
  TrendingUp,
  Waypoints,
  X,
} from 'lucide-react';
import { formatEval } from './engine-model.mjs';
import { plans } from './tactics-cards.mjs';
import { lineSan, ratings } from './tactics-model.mjs';
import type { TacticalSession, TacticalCard, Tactics, EngineEval, TacticalAttempt } from './types';
import { Choice } from './controls';

export type Preview = { fen: string; moves: string[]; name: string; index: number };
const planIcons = [Swords, Target, TrendingUp, Shield, Waypoints];
export function Decision({
  card,
  onMove,
  disabled,
}: {
  card: TacticalCard;
  onMove: (m: string) => void;
  disabled: boolean;
}) {
  return (
    <div className="ts-decisions" role="group" aria-label="Choose a plan">
      {card.candidates!.map(({ san, move }, i) => {
        const Icon = planIcons[i];
        return (
          <button disabled={disabled} key={move} onClick={() => onMove(move)}>
            <Icon />
            <span>{plans[i]}</span>
            <b>{san}</b>
          </button>
        );
      })}
    </div>
  );
}

export function DrillResult({
  q,
  t,
  card,
  rate,
  preview,
}: {
  q: TacticalSession;
  t: Tactics;
  card: TacticalCard;
  rate: (grade: string) => void;
  preview: (v: Preview) => void;
}) {
  const a = q.answer!;
  const r = t.reviews[card.id];
  const ok = a.grade !== 'again';
  const schedule = ratings[r.grade];
  const tried = a.move ? lineSan(card.fen, [...card.moves.slice(0, q.step), a.move]).at(-1) : null;
  const decision = card.kind === 'decision';
  const reference = lineSan(card.fen, card.moves);
  return (
    <div className="ts-stack">
      <div className={'ts-verdict ' + (ok ? 'ts-good' : 'ts-again')} role="status">
        {ok ? <Check /> : <RotateCcw />}
        {ok
          ? decision
            ? 'Matched the plan'
            : 'Matched the reference'
          : !tried
            ? 'Reference revealed'
            : tried + ' differs from the reference'}
      </div>
      <div className="ts-stack ts-example">
        <span className="ts-kicker">
          {decision ? plans[card.key!] : card.kind !== 'personal' ? 'Study line' : 'Saved suggestion'}
        </span>
        <button
          className="ts-line"
          onClick={() =>
            preview({ name: 'Reference line', fen: card.fen, moves: card.moves, index: card.moves.length })
          }
        >
          {reference.join(' ')} <Eye />
        </button>
        <p>{card.lesson}</p>
        <small>
          {card.source}
          {decision ? ' · The plan is a teaching choice among five candidates.' : ''}
        </small>
      </div>
      <div>
        <b>
          {schedule.label} · {r.at === a.at ? 'Review in ' + schedule.period : 'Review updated'}
        </b>
        <small className="ts-block">Next review {new Date(r.due).toLocaleString()}</small>
      </div>
      {['clean', 'confident', 'mastered'].includes(a.grade) && a.at === r.at && (
        <div className="ts-rate" role="group" aria-label="Adjust review interval">
          {['clean', 'confident', 'mastered'].map((k) => (
            <button key={k} aria-pressed={r.grade === k} onClick={() => rate(k)}>
              {ratings[k].label}
              <small>{ratings[k].period}</small>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

type AnalysisLine = { name: string; fen: string; prefix: string[]; ev: EngineEval };
export function Analysis({
  lines,
  preview,
  bar,
  toggle,
}: {
  lines: AnalysisLine[];
  preview: (v: Preview) => void;
  bar: boolean;
  toggle: () => void;
}) {
  return (
    <div className="ts-stack ts-analysis">
      <small>
        White’s perspective · Positive values favor White. The suggested replies can change with depth.
      </small>
      {lines.map(({ name, fen, prefix, ev }) => {
        const moves = [...prefix, ...ev.pv.slice(0, 6)];
        const text = lineSan(fen, moves);
        return (
          <div className="ts-stack ts-scan" key={name}>
            <div className="ts-between">
              <b>{name}</b>
              <strong>{formatEval(ev)}</strong>
            </div>
            {text.length > 0 ? (
              <button
                className="ts-line"
                onClick={() =>
                  preview({
                    name,
                    fen,
                    moves: moves.slice(0, text.length),
                    index: Math.min(text.length, prefix.length + 1),
                  })
                }
              >
                {text.join(' ')} <Eye />
              </button>
            ) : (
              <small>End position</small>
            )}
          </div>
        );
      })}
      <Choice variant="switch" label="Evaluation bar" checked={bar} onChange={toggle} />
    </div>
  );
}

export function Comparison({
  attempts,
  preview,
}: {
  attempts: TacticalAttempt[];
  preview: (v: Preview) => void;
}) {
  if (!attempts.length) return null;
  return (
    <div className="ts-stack ts-compare">
      <div className="ts-between">
        <h3>Compare attempts</h3>
        <small>Last six · White’s score</small>
      </div>
      {attempts.map((r, i) => {
        const moves = lineSan(r.fen, r.moves);
        const side = r.fen.split(' ')[1];
        const delta =
          r.before.kind === 'cp' && r.after.kind === 'cp'
            ? (r.after.value - r.before.value) * (side === 'w' ? 1 : -1)
            : null;
        return (
          <button
            key={r.at}
            onClick={() =>
              preview({ name: 'Attempt ' + (attempts.length - i), fen: r.fen, moves: r.moves, index: 1 })
            }
          >
            <span className="ts-between">
              <b>
                {i === 0
                  ? 'Latest'
                  : new Date(r.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}{' '}
                · d{r.depth}
              </b>
              <strong>
                {formatEval(r.before)} → {formatEval(r.after)}
              </strong>
            </span>
            <span>
              {moves.slice(0, 4).join(' ')}
              {moves.length > 4 ? ' …' : ''}
            </span>
            <small>
              {r.result} · {r.moves.length} plies
              {delta !== null ? ' · ' + (delta > 0 ? '+' : '') + (delta / 100).toFixed(2) + ' for you' : ''}
            </small>
          </button>
        );
      })}
    </div>
  );
}

export function Playback({ v, update }: { v: Preview; update: (v: Preview | null) => void }) {
  const text = lineSan(v.fen, v.moves);
  return (
    <div className="ts-stack ts-playback">
      <div className="ts-between">
        <b>{v.name}</b>
        <button onClick={() => update(null)}>
          <X /> Back to board
        </button>
      </div>
      <p>
        {text.map((m, i) => (
          <button
            aria-current={v.index === i + 1 ? 'step' : undefined}
            key={i}
            onClick={() => update({ ...v, index: i + 1 })}
          >
            {m}
          </button>
        ))}
      </p>
      <div className="ts-between">
        <button disabled={v.index === 0} onClick={() => update({ ...v, index: v.index - 1 })}>
          <ArrowLeft /> Back
        </button>
        <b>
          {v.index} / {text.length}
        </b>
        <button disabled={v.index === text.length} onClick={() => update({ ...v, index: v.index + 1 })}>
          Forward <ArrowRight />
        </button>
      </div>
    </div>
  );
}
