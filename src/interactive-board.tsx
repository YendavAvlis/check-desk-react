import React, { useState, useMemo, useEffect } from 'react';
import { Chess } from 'chess.js';
import { BoardSurface, PieceArt, useBoardPrefs } from './board-art';
import { uci } from './advanced-model.mjs';

export function Interactive({
  fen,
  black = false,
  disabled = false,
  onMove,
  lastMove,
}: {
  fen: string;
  lastMove?: string[];
  black?: boolean;
  disabled?: boolean;
  onMove?: (m: string) => void;
}) {
  const prefs = useBoardPrefs(),
    [selected, setSelected] = useState(''),
    [promos, setPromos] = useState<string[]>([]);
  useEffect(() => {
    setSelected('');
    setPromos([]);
  }, [fen]);
  const c = useMemo(() => new Chess(fen), [fen]);
  const all = c.moves({ verbose: true }),
    legal = all.filter((m) => m.from === selected);
  function choose(choices: any[]) {
    if (disabled || !onMove || promos.length) return;
    const options = choices.map(uci);
    if (options.length > 1) setPromos(options);
    else if (options.length === 1) {
      setSelected('');
      onMove(options[0]);
    }
  }
  function click(sq: string) {
    if (disabled || !onMove || promos.length) return;
    const p = c.get(sq as any);
    if (p?.color === c.turn()) {
      setSelected(sq === selected ? '' : sq);
      return;
    }
    choose(legal.filter((m) => m.to === sq));
  }
  return (
    <div className="stack">
      <BoardSurface
        arrowKeys
        chess={c}
        lastMove={lastMove}
        black={black}
        selected={selected}
        targets={legal.map((m) => m.to)}
        legalMoves={all}
        onSelect={onMove ? click : undefined}
        onDrop={(f: string, t: string, choices: any[]) => choose(choices)}
        disabled={disabled || !onMove || !!promos.length}
        extraClass="advanced-board"
        label="Interactive chess position. Use arrow keys to move and Enter to select."
      />
      {promos.length > 0 && (
        <div className="actions wrap promotion-art">
          {promos.map((m) => (
            <button
              key={m}
              disabled={disabled}
              onClick={() => {
                setPromos([]);
                setSelected('');
                onMove?.(m);
              }}
            >
              <PieceArt code={c.turn() + m[4]} set={prefs.pieceSet} />
              Promote to {m[4].toUpperCase()}
            </button>
          ))}
          <button onClick={() => setPromos([])}>Cancel</button>
        </div>
      )}
    </div>
  );
}
