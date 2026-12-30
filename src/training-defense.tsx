import React, { useEffect, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { Interactive } from './interactive-board';
import { Icon } from './ui-icon';
import { useTacticalEngine } from './tactics-engine';
import { heldPosition } from './lab-model.mjs';
import { remember } from './lab-state.mjs';
import { formatEval } from './engine-model.mjs';

export function HoldPosition({ card, lab, busy, update, close }: any) {
  const [moves, put] = useState<string[]>([]);
  const [attempt, reset] = useState(0);
  const logged = useRef(false);
  const game = new Chess(card.fen),
    side = game.turn();
  const line = moves.map((move) => game.move(move));
  const fen = game.fen(),
    mine = game.turn() === side,
    over = game.isGameOver();
  const checkpoint = moves.length === 8 && !over;
  const { results, error, retry } = useTacticalEngine(
    checkpoint ? [card.fen, fen] : [fen],
    10,
    !busy && !over && (!mine || checkpoint),
    card.id + '/' + attempt + '/' + moves.join(' '),
  );
  const done = over || (checkpoint && !!results);
  const success = over ? game.isDraw() || !mine : done && heldPosition(results[0], results[1], side);
  useEffect(() => {
    if (busy) return;
    if (done) {
      if (!logged.current) {
        logged.current = true;
        update(remember(lab, 'Hold', card.id, success));
      }
      return;
    }
    if (!mine && results?.[0]?.best) {
      const reply = results[0].best;
      const t = setTimeout(() => put((prev) => [...prev, reply]), 280);
      return () => clearTimeout(t);
    }
  }, [done, results, busy, mine, fen, attempt]);
  const prev = line.at(-1);
  return (
    <>
      <div className="lt-sub">
        <button onClick={close}>
          <Icon name="close" size={17} /> Back to lesson
        </button>
        <small>{card.title}</small>
      </div>
      <div className="lt-split">
        <div className="lt-play">
          <div className="lt-sub">
            <b>{side === 'w' ? 'White' : 'Black'} · You</b>
            <span role="status">
              {done
                ? over
                  ? game.isDraw()
                    ? 'Draw'
                    : mine
                      ? 'Checkmated'
                      : 'Checkmate'
                  : success
                    ? 'Position held'
                    : 'Advantage conceded'
                : error
                  ? 'Analysis paused'
                  : checkpoint
                    ? 'Checking position…'
                    : mine
                      ? 'Your move'
                      : 'Stockfish is replying…'}
            </span>
          </div>
          <div className="lt-board">
            <Interactive
              fen={fen}
              black={side === 'b'}
              lastMove={prev ? [prev.from, prev.to] : []}
              disabled={!mine || busy || done || checkpoint}
              onMove={(uci) => put([...moves, uci])}
            />
          </div>
          <div className="lt-steps">
            {line.map((m, i) => (
              <b key={i}>
                {m.color === 'b' ? '…' : ''}
                {m.san}
              </b>
            ))}
          </div>
        </div>
        <div className="card lt-pad">
          <span className="lt-over">Live defense · Depth 10</span>
          <h2>Hold for four moves</h2>
          <progress value={Math.ceil(moves.length / 2)} max={4} />
          <p>
            Play any legal line against Stockfish. Win, draw, or keep the evaluation within one pawn of your
            starting position. An equal or better position also counts. Avoid a forced mate against you.
          </p>
          {done && (
            <div className="lt-idea">
              <b>{success ? 'Successful defense' : 'Try a new defense'}</b>
              {checkpoint && results && (
                <p>
                  White evaluation · {formatEval(results[0])} → {formatEval(results[1])}
                </p>
              )}
            </div>
          )}
          {error && <button onClick={retry}>{error} Retry analysis</button>}
          <button
            onClick={() => {
              logged.current = false;
              put([]);
              reset((n) => n + 1);
            }}
          >
            Restart defense
          </button>
          <small>
            Each finished attempt is tracked separately from lesson accuracy. Repetition starts from the
            diagram.
          </small>
        </div>
      </div>
    </>
  );
}
