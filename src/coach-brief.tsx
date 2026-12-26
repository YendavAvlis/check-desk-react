import {Grade} from './move-review';
import React, { useMemo } from 'react';
import { ArrowRight, GraduationCap } from 'lucide-react';
import type { Game, EngineReport } from './types';
import { coaching, classify } from './coach-model.mjs';
import { formatEval } from './engine-model.mjs';

export const point = (id: string, ply = 0) => JSON.stringify([id, ply]);
export const scoreText = (row: any) =>
  row.loss === null ? 'Mate sequence' : (row.loss / 100).toFixed(2) + ' pawns lost in evaluation';
export function Brief({
  game,
  report,
  saved,
  open,
}: {
  game: Game;
  report: EngineReport;
  saved: boolean;
  open?: (id: string) => void;
}) {
  const model = useMemo(() => coaching(game, report), [game, report]);
  const r = model.key;
  if (!r) return null;
  return (
    <section className="cd6 card six-brief" aria-label="Coach summary">
      <div className="six-between">
        <span className="six-label">
          <GraduationCap /> Post-game coach
        </span>
        <small>
          {model.status === 'partial' ? 'Partial analysis' : 'Full game'} · {model.rows.length} of your moves
        </small>
      </div>
      <h3>
        {r.number}
        {r.played} <Grade item={r.rating}/> · {classify(r)}
      </h3>
      <p>
        {formatEval(r.before)} → {formatEval(r.after)} for White.{' '}
        {r.best && !r.ref ? 'Compare ' + r.line[0].san + '. ' : ''}
        {model.lesson.text}
      </p>
      {saved && open ? (
        <button className="six-link" onClick={() => open(game.id)}>
          Review with coach <ArrowRight />
        </button>
      ) : (
        !saved && <small>Save this report to keep the analysis available in Post-game Coach.</small>
      )}
    </section>
  );
}
