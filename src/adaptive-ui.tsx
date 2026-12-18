import React, { useState } from 'react';
import { Chess } from 'chess.js';
import { ArrowRight, BarChart3, GitBranch, Crown, Cpu, RefreshCw } from 'lucide-react';
import { Interactive } from './interactive-board';
import { boardAfter } from './sparring-model.mjs';
import { moveText, explainReply } from './adaptive-book.mjs';
import { useTacticalEngine } from './tactics-engine';
import { formatEval, moveLoss } from './engine-model.mjs';
import type { TrainingProps } from './types';
import './adaptive.css';

export function TrainingHeading({ page, navigate }: { page: string; navigate: TrainingProps['navigate'] }) {
  const pages = [
    { id: 'Adaptive', label: 'Adaptive openings', icon: GitBranch },
    { id: 'Performance', label: 'Opening performance', icon: BarChart3 },
    { id: 'Spar', label: 'Tal sparring', icon: Crown },
  ];
  const here = pages.find((p) => p.id === page)!;
  return (
    <div className="six-title six-between at-heading">
      <div>
        <span className="six-label">
          <here.icon />
          Adaptive chess training
        </span>
        <h1>{here.label}</h1>
      </div>
      <div className="six-row">
        {pages
          .filter((p) => p.id !== page)
          .map((p) => (
            <button key={p.id} onClick={() => navigate(p.id)}>
              <p.icon />
              {p.label}
            </button>
          ))}
      </div>
    </div>
  );
}

export function PracticeBoard({
  moves,
  color,
  disabled,
  onMove,
  flipped = false,
}: {
  moves: string[];
  color: string;
  disabled: boolean;
  onMove?: (uci: string) => void;
  flipped?: boolean;
}) {
  const b = boardAfter(moves);
  const last = b.undo();
  const fen = last?.after || b.fen();
  return (
    <Interactive
      fen={fen}
      black={(color === 'Black') !== flipped}
      disabled={disabled}
      lastMove={last ? [last.from, last.to] : undefined}
      onMove={onMove}
    />
  );
}

export function continuation(fen: string, pv: string[], limit = 6) {
  const b = new Chess(fen),
    start = (b.moveNumber() - 1) * 2 + Number(b.turn() === 'b'),
    moves: string[] = [];
  for (const lan of pv.slice(0, limit)) {
    try {
      moves.push(b.move(lan).san);
    } catch {
      break;
    }
  }
  return moveText(moves, start);
}

export function PlayOn({
  navigate,
  color,
  moves,
  origin,
  style = 'classic',
}: {
  navigate: TrainingProps['navigate'];
  color: string;
  moves: string[];
  origin: string;
  style?: string;
}) {
  if (boardAfter(moves).isGameOver()) return null;
  return (
    <button
      className="at-play-on"
      onClick={() => navigate('Spar', JSON.stringify({ moves, color, style, origin: origin.slice(0, 150) }))}
    >
      {style === 'tal' ? <Crown /> : <Cpu />}
      {style === 'tal' ? 'Spar from here' : 'Continue against Stockfish'}
      <ArrowRight />
    </button>
  );
}

export function Alternative({ fen, move }: { fen: string; move: string }) {
  const [depth, setDepth] = useState(10);
  const board = new Chess(fen),
    played = board.move(move);
  const { results, error, retry } = useTacticalEngine([fen, board.fen()], depth, true, 'book-' + move);
  const before = results?.[0],
    after = results?.[1];
  const loss = moveLoss(before, after, played.color);
  const pv = after ? continuation(board.fen(), after.pv, 5) : '';
  const best = before ? continuation(fen, before.pv, 4) : '';
  const side = played.color === 'w' ? 1 : -1;
  const text =
    after?.kind === 'mate'
      ? after.value * side > 0
        ? 'You have a forced mate.'
        : 'The opponent has a forced mate.'
      : before?.kind === 'mate'
        ? 'The forced mate evaluation changed.'
        : before?.best === played.lan
          ? 'Stockfish also chose your move.'
          : loss === null
            ? 'Check the continuation.'
            : loss < 50
              ? 'A playable alternative at this depth.'
              : 'This move gives up about ' +
                (loss / 100).toFixed(2) +
                ' pawns of evaluation. Compare the two continuations.';
  return (
    <div className="at-tip at-stack" role="status">
      <div className="six-between">
        <b>{played.san} · Outside the line</b>
        <select aria-label="Alternative depth" value={depth} onChange={(e) => setDepth(+e.target.value)}>
          {[8, 10, 12, 14, 16, 19].map((d) => (
            <option key={d} value={d}>
              Depth {d}
            </option>
          ))}
        </select>
      </div>
      {error ? (
        <>
          <p>{error}</p>
          <button onClick={retry}>
            <RefreshCw /> Retry analysis
          </button>
        </>
      ) : !results ? (
        <p>Stockfish is checking your move…</p>
      ) : (
        <>
          <p>
            {text} {explainReply(board.fen(), after?.pv)}
          </p>
          <small>
            White evaluation {formatEval(before)} → {formatEval(after)}
          </small>
          {pv && (
            <div>
              <small>After {played.san}</small>
              <p className="at-notation">{pv}</p>
            </div>
          )}
          {best && (
            <div>
              <small>Engine line</small>
              <p className="at-notation">{best}</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
