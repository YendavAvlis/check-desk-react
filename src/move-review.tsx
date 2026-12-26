import React, { useMemo, useState } from 'react';
import type { Move } from 'chess.js';
import { ListFilter } from 'lucide-react';
import type { EngineEval } from './types';
import { marks, gradeMove } from './move-grades.mjs';
import './move-review.css';

export type Verdict = ReturnType<typeof gradeMove>;

// Drafts append immutable positions. Reuse earlier verdicts while a long game runs.
export function useGrades(moves: Move[] | undefined, positions: EngineEval[]) {
  const cache = useMemo(
    () => new WeakMap<EngineEval, { before: EngineEval; previous: EngineEval; move: Move; grade: Verdict }>(),
    [moves],
  );
  return useMemo(
    () =>
      (moves || []).slice(0, Math.max(positions.length - 1, 0)).map((move, i) => {
        const before = positions[i],
          after = positions[i + 1],
          previous = positions[i - 1];
        const hit = cache.get(after);
        if (hit && hit.before === before && hit.previous === previous && hit.move === move) return hit.grade;
        const grade = gradeMove(move, before, after, previous);
        cache.set(after, { before, previous, move, grade });
        return grade;
      }),
    [moves, positions, cache],
  );
}

export function Grade({ item, compact = false }: { item: Verdict; compact?: boolean }) {
  if (!item) return null;
  return (
    <span className="mr-grade" data-grade={item.grade} title={item.grade}>
      <span className="mr-dot" aria-hidden="true">
        {marks[item.grade]}
      </span>
      {!compact && item.grade}
    </span>
  );
}

export function MoveSummary({
  items,
  color,
  select,
  pos,
  paired,
}: {
  items: Verdict[];
  color: string;
  select: (ply: number) => void;
  pos: number;
  paired: boolean;
}) {
  const [side, setSide] = useState('both');
  const [filter, setFilter] = useState('');
  const rows = items
    .map((item, i) => ({ item, ply: i + 1 }))
    .filter(({ item }) => side === 'both' || item.side === side);
  const hits = rows.filter(({ item }) => item.grade === filter);
  return (
    <section className="card mr-summary" aria-label="Move quality">
      <div className="row-between">
        <div>
          <h2>Move quality</h2>
          <small>
            {rows.length} rated {rows.length === 1 ? 'move' : 'moves'}
          </small>
        </div>
        <div className="mr-sides" role="group" aria-label="Player">
          {['Both', 'White', 'Black'].map((s, i) => {
            const id = ['both', 'w', 'b'][i];
            return (
              <button
                key={id}
                aria-pressed={id === side}
                onClick={() => {
                  setSide(id);
                  setFilter('');
                }}
              >
                {s}
                {s === color ? ' · You' : ''}
              </button>
            );
          })}
        </div>
      </div>
      <div className="mr-counts">
        {Object.entries(marks).map(([grade, mark]) => {
          const n = rows.filter(({ item }) => item.grade === grade).length;

          return (
            <button
              key={grade}
              data-grade={grade}
              aria-pressed={filter === grade}
              disabled={!n}
              onClick={() => setFilter(filter === grade ? '' : grade)}
            >
              <span className="mr-dot" aria-hidden="true">
                {mark}
              </span>
              <span>{grade}</span>
              <b>{n}</b>
            </button>
          );
        })}
      </div>
      {filter ? (
        <div className="mr-hits" role="group" aria-label={filter + ' moves'}>
          <strong>{filter}</strong>
          {hits.map(({ item, ply }) => (
            <button key={ply} aria-pressed={pos === ply} onClick={() => select(ply)}>
              {item.label}
            </button>
          ))}
          <button onClick={() => setFilter('')}>Clear</button>
        </div>
      ) : (
        <small className="mr-hint">
          <ListFilter size={15} aria-hidden="true" />
          Choose a category, then a move to see it on the board.
        </small>
      )}
      <details>
        <summary>How Chess Desk rates moves</summary>
        <p>
          Each rating compares two consecutive Stockfish evaluations from the mover’s side. Depth can change a
          verdict. These are local estimates.
        </p>
        <p>
          <b>Brilliant</b> rewards a top choice that offers material while keeping a sound position.{' '}
          <b>Great</b> identifies a critical first choice with a much weaker second option. <b>Best</b>{' '}
          matches the engine or delivers mate. <b>Forced</b> means there was only one legal move.
        </p>
        <p>
          <b>Excellent</b> and <b>Good</b> keep most of the evaluation. <b>Inaccuracy</b>, <b>Mistake</b> and{' '}
          <b>Blunder</b> mark increasing losses. <b>Miss</b> flags a lost winning chance after an opponent’s
          error or a missed forced mate.
        </p>
        {!paired && <p>Run Analyze game again to compare two choices for Great moves in older reports.</p>}
      </details>
    </section>
  );
}

export function MoveDetail({ item, back }: { item: Verdict; back: () => void }) {
  return (
    <div className="mr-detail" data-grade={item.grade} aria-live="polite">
      <div className="row-between">
        <strong>
          {item.label} <Grade item={item} />
        </strong>
        <small>
          White {item.before} → {item.after}
        </small>
      </div>
      <p>{item.reason}</p>
      {item.best && !item.matched && <button onClick={back}>Before move · Compare {item.best}</button>}
    </div>
  );
}
