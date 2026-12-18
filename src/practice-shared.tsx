import React from 'react';
import { Chess } from 'chess.js';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { ANALYSIS_DEPTHS } from './engine-model.mjs';
import { BoardSurface } from './board-art';
export function Depth({
  depth,
  change,
  disabled = false,
}: {
  depth: number;
  change: (n: number) => void;
  disabled?: boolean;
}) {
  return (
    <label className="pc-depth">
      Search depth
      <select value={depth} disabled={disabled} onChange={(e) => change(+e.target.value)}>
        {ANALYSIS_DEPTHS.map((d) => (
          <option key={d} value={d}>
            {d}
          </option>
        ))}
      </select>
    </label>
  );
}
export function LineBoard({
  fen,
  moves,
  position,
  black = false,
}: {
  fen: string;
  moves: string[];
  position: number;
  black?: boolean;
}) {
  const board = new Chess(fen);
  let last;
  for (const token of moves.slice(0, position)) last = board.move(token);
  return (
    <BoardSurface
      chess={board}
      label={'Study position after ' + position + ' moves'}
      black={black}
      lastMove={last ? [last.from, last.to] : undefined}
    />
  );
}
export function Stepper({
  index,
  length,
  change,
}: {
  index: number;
  length: number;
  change: (n: number) => void;
}) {
  return (
    <div className="pc-step">
      <button aria-label="First position" disabled={!index} onClick={() => change(0)}>
        <ChevronsLeft />
      </button>
      <button aria-label="Previous move" disabled={!index} onClick={() => change(index - 1)}>
        <ChevronLeft />
      </button>
      <b aria-live="polite">
        {index} / {length}
      </b>
      <button aria-label="Next move" disabled={index === length} onClick={() => change(index + 1)}>
        <ChevronRight />
      </button>
      <button aria-label="Last position" disabled={index === length} onClick={() => change(length)}>
        <ChevronsRight />
      </button>
    </div>
  );
}
