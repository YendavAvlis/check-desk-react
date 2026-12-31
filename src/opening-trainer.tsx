import React, { useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { BoardSurface, PieceArt, useBoardPrefs } from './board-art';
import type { replay } from './chess';
type Parsed = NonNullable<ReturnType<typeof replay>>;
const turnAt = (p: Parsed, i: number) => p.fens[i].split(' ')[1];
export function questions(p: Parsed, side: string) {
  return p.moves.filter((_, i) => turnAt(p, i) === side).length;
}
function nextTurn(p: Parsed, i: number, side: string) {
  while (i < p.moves.length && turnAt(p, i) !== side) i++;
  return i;
}
export function Trainer({
  line,
  black,
  busy,
  onComplete,
  startPly = 0,
  onFull,
  onNext,
  onContinue,
  tip,
}: {
  line: { data: Parsed | null };
  startPly?: number;
  onFull?: () => void;
  onNext?: () => void;
  onContinue?: () => void;
  tip?: string;
  black: boolean;
  busy: boolean;
  onComplete: (a: { questions: number; errors: number; hints: number }) => void;
}) {
  const prefs = useBoardPrefs();
  const p = line.data!,
    side = black ? 'b' : 'w',
    skipped = p.moves.slice(0, startPly).filter((_, i) => turnAt(p, i) === side).length,
    total = questions(p, side) - skipped,
    [at, setAt] = useState(() => nextTurn(p, startPly, side)),
    [from, setFrom] = useState(''),
    [promotion, setPromotion] = useState<{ from: string; to: string } | null>(null),
    [errors, setErrors] = useState(0),
    [hints, setHints] = useState(0),
    [hint, setHint] = useState(false),
    [msg, setMsg] = useState(''),
    [saved, setSaved] = useState(false),
    [flip, setFlip] = useState(black);
  const locked = useRef(false);
  const chess = new Chess(p.fens[at]),
    done = at === p.moves.length,
    expected = p.moves[at],
    hintedMove = hint && !done ? new Chess(p.fens[at]).move(expected) : null,
    previous = at > 0 ? new Chess(p.fens[at - 1]).move(p.moves[at - 1]) : null,
    answered = p.moves.slice(0, at).filter((_, i) => turnAt(p, i) === side).length - skipped;
  const legal = from && !done ? chess.moves({ square: from as any, verbose: true }) : [],
    targets = new Set<string>(legal.map((m) => m.to));

  function tryMove(f: string, t: string, prom?: string) {
    if (done || busy) return;
    let move;
    try {
      move = chess.move({ from: f, to: t, promotion: prom as any });
    } catch {
      setMsg('Illegal move. Choose a highlighted legal destination.');
      return;
    }
    if (!move) {
      setMsg('Illegal move.');
      return;
    }
    setFrom('');
    setPromotion(null);
    if (move.san !== expected) {
      setErrors((x) => x + 1);
      setMsg(`${move.san} is legal. Try the move from this variation.`);
      return;
    }
    const next = nextTurn(p, at + 1, side);
    setAt(next);
    setHint(false);
    setMsg(
      `Correct · ${move.san}${next > at + 1 ? ' · opponent plays ' + p.moves.slice(at + 1, next).join(' ') : ''}.`,
    );
  }
  function click(square: string) {
    if (done || busy || promotion) return;
    const piece = chess.get(square as any);
    if (piece?.color === side) {
      setFrom(from === square ? '' : square);
      return;
    }
    if (!from || !targets.has(square)) {
      setMsg('Select your piece, then a highlighted destination.');
      return;
    }
    const choices = legal.filter((m) => m.to === square);
    if (choices.some((m) => m.promotion)) {
      setPromotion({ from, to: square });
      return;
    }
    tryMove(from, square);
  }
  function restart() {
    setAt(nextTurn(p, startPly, side));
    setErrors(0);
    setHints(0);
    setHint(false);
    setFrom('');
    setPromotion(null);
    setMsg('');
    setSaved(false);
    locked.current = false;
  }
  return (
    <div className="stack">
      <div className="row-between">
        <b>
          {done ? 'Line completed' : `${black ? 'Black' : 'White'} to move · ${answered}/${total} recalled`}
        </b>
        <small>
          {errors} wrong · {hints} hints
        </small>
      </div>
      <progress aria-label="Decisions completed" max={Math.max(1, total)} value={answered} />
      <BoardSurface
        chess={chess}
        black={flip}
        selected={from}
        arrowKeys
        lastMove={previous ? [previous.from, previous.to] : undefined}
        previousFen={previous?.before}
        targets={[...targets]}
        legalMoves={done ? [] : chess.moves({ verbose: true })}
        disabled={busy || done || !!promotion}
        onSelect={click}
        onDrop={(f: string, t: string, choices: any[]) => {
          if (done || busy || promotion) return;
          if (choices.some((m) => m.promotion)) {
            setPromotion({ from: f, to: t });
            return;
          }
          tryMove(f, t);
        }}
        extraClass="trainer-board"
        label="Opening practice board"
      />
      {promotion && (
        <div className="actions wrap">
          {['q', 'r', 'b', 'n'].map((k) => (
            <button key={k} disabled={busy} onClick={() => tryMove(promotion.from, promotion.to, k)}>
              <PieceArt code={side + k} set={prefs.pieceSet} />
              Promote {k.toUpperCase()}
            </button>
          ))}
          <button onClick={() => setPromotion(null)}>Cancel</button>
        </div>
      )}
      <p className="notice" role="status">
        {hintedMove ? (
          <>
            <b>
              Expected move · {expected} ({hintedMove.from} → {hintedMove.to})
            </b>
            {msg && <span> {msg}</span>}
          </>
        ) : (
          msg ||
          (previous
            ? 'After ' + (black ? 'White’s ' : 'Black’s ') + previous.san + ' · Find the next move.'
            : 'Play your move. The opponent replies automatically.')
        )}
      </p>
      <div className="actions wrap">
        <button
          disabled={done || busy || hint || !!promotion}
          onClick={() => {
            setMsg('');
            setHint(true);
            setHints((x) => x + 1);
          }}
        >
          Reveal hint
        </button>
        <button onClick={() => setFlip((x) => !x)}>Flip board</button>
        <button disabled={busy} onClick={restart}>
          Restart attempt
        </button>
      </div>
      {done && (
        <div className="card stack">
          <b>{errors || hints ? 'Completed with help or mistakes' : 'Perfect recall!'}</b>
          {tip && <p>{tip}</p>}
          {startPly > 0 ? (
            <>
              <small>Key position complete. Practice the full line to schedule a review.</small>
              <button className="primary" onClick={onFull} disabled={busy}>
                Try full line
              </button>
            </>
          ) : (
            <>
              <small>
                {total} decisions · {errors} wrong attempts · {hints} revealed hints.{' '}
                {errors || hints
                  ? 'Next review in 10 minutes.'
                  : 'Next review scheduled using your perfect streak.'}
              </small>
              <button
                className="primary"
                disabled={saved || busy || !total}
                onClick={() => {
                  if (locked.current) return;
                  locked.current = true;
                  onComplete({ questions: total, errors, hints });
                  setSaved(true);
                }}
              >
                {saved ? 'Attempt saved ✓' : 'Save attempt & schedule review'}
              </button>
            </>
          )}
          {onContinue && <button onClick={onContinue}>Continue against Stockfish</button>}
          {onNext && (
            <button disabled={busy} onClick={onNext}>
              Next variation
            </button>
          )}
        </div>
      )}
    </div>
  );
}
