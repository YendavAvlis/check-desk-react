import React, { useEffect, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { Interactive } from './interactive-board';
import { useTacticalEngine } from './tactics-engine';
import { formatEval } from './engine-model.mjs';
import { Icon } from './ui-icon';
import { topics } from './mentor-insights.mjs';

export function CoachBoard({ card, close, record, navigate, busy, focus, toggleFocus }: any) {
  const { row, kind, tag } = card;
  const convert = kind === 'convert',
    opening = kind === 'opening';
  const [full, setFull] = useState(false);
  const [moves, setMoves] = useState<string[]>([]),
    [answer, setAnswer] = useState(''),
    [revealed, setRevealed] = useState(false);
  const [last, setLast] = useState<string[]>([]),
    [paused, setPaused] = useState(false);
  const board = new Chess(row.fen);
  moves.forEach((m) => board.move(m));
  const fen = board.fen(),
    over = board.isGameOver(),
    mine = board.turn() === row.side;
  const wantsReply = convert && !mine && !over,
    checkpoint = convert && !full && mine && !over && moves.length === 10;
  const checkAlternative = !convert && !!answer;
  const findReply = opening && revealed && !row.choices?.length && !row.san;
  const need = !busy && !paused && (wantsReply || checkpoint || checkAlternative || findReply);
  const { results, error, retry } = useTacticalEngine(
    checkAlternative ? [row.fen, fen] : [fen],
    10,
    need,
    row.id + '-' + moves.join(' '),
  );
  const ev = results?.at(-1);
  const score = (e: any) => e?.value * (row.side === 'w' ? 1 : -1);
  const good = ev && (ev.kind === 'mate' ? score(ev) > 0 : score(ev) >= 150);
  const checked = useRef(false);
  const options = opening && row.choices?.length ? row.choices : [row.san].filter(Boolean);
  function play(uci: string) {
    const move = new Chess(fen).move(uci);
    setLast([move.from, move.to]);
    setMoves((v) => [...v, uci]);
    if (!convert) setAnswer(move.san);
  }
  function mark(result: string) {
    if (checked.current || busy) return;
    checked.current = true;
    record({ id: row.id, pattern: tag, result, at: Date.now() });
  }
  useEffect(() => {
    if (!convert || paused || busy) return;
    if (over) {
      mark(board.isCheckmate() ? (mine ? 'lost' : 'won') : 'draw');
      return;
    }
    if (!ev) return;
    if (checkpoint) {
      mark(good ? 'held' : 'retry');
      return;
    }
    if (wantsReply && ev.best) {
      const timer = setTimeout(() => play(ev.best), 230);
      return () => clearTimeout(timer);
    }
  }, [fen, ev, busy, paused]);
  const stock = results?.[0];
  let engineReply = '';
  if (opening && !options.length && stock?.best)
    try {
      engineReply = new Chess(row.fen).move(stock.best).san;
    } catch {}
  const matches = options.includes(answer) || (!options.length && stock?.best === moves[0]);
  const closeScore = stock?.kind === 'cp' && ev?.kind === 'cp' && score(stock) - score(ev) <= 50;
  const strong =
    board.isCheckmate() || (!over && ev?.kind === 'mate' && score(ev) > 0) || (!over && closeScore);
  useEffect(() => {
    if (!convert && answer && !busy && (ev || matches))
      mark(matches || ((!opening || !row.choices?.length) && strong) ? 'solved' : 'retry');
  }, [answer, ev, busy]);
  function reset() {
    checked.current = false;
    setMoves([]);
    setLast([]);
    setAnswer('');
    setRevealed(false);
    setPaused(false);
  }
  const done = over || (checkpoint && ev);
  const title = convert
    ? 'Keep the advantage'
    : opening
      ? 'Return to your preparation'
      : topics[tag]?.[0] || 'Find a stronger move';
  return (
    <section className="mc-play card stack">
      <div className="row-between">
        <button onClick={close}>
          <Icon name="close" size={16} /> End practice
        </button>
        <button onClick={toggleFocus}>{focus ? 'Exit focus' : 'Focus mode'}</button>
      </div>
      <div className="mc-grid">
        <div className="mc-board">
          <Interactive
            fen={fen}
            lastMove={last}
            black={row.side === 'b'}
            disabled={busy || over || paused || !mine || !!answer || revealed || !!checkpoint}
            onMove={play}
          />
        </div>
        <div className="stack">
          <div className="mc-kicker">
            {row.color} · vs {row.opponent} · Move {row.fen.split(' ')[5]}
          </div>
          <h2>{title}</h2>
          {convert ? (
            <>
              {!moves.length && (
                <div className="mc-next">
                  <button aria-pressed={!full} onClick={() => setFull(false)}>
                    Five moves
                  </button>
                  <button aria-pressed={full} onClick={() => setFull(true)}>
                    Play to finish
                  </button>
                </div>
              )}
              <p>
                {full
                  ? 'Play to checkmate or a draw against Stockfish at depth 10. Move repetition is counted from this position.'
                  : 'Play five moves against Stockfish at depth 10. Win by checkmate or keep at least a 1.5-pawn advantage at the checkpoint.'}
              </p>
              <div className="mc-indicator" role="status">
                {over
                  ? board.isCheckmate()
                    ? mine
                      ? 'Checkmated. Try another plan.'
                      : 'Checkmate. You converted!'
                    : 'Draw by the rules of this practice position.'
                  : paused
                    ? 'Practice paused'
                    : wantsReply
                      ? 'Stockfish is replying…'
                      : checkpoint
                        ? ev
                          ? (good ? 'Advantage held' : 'Advantage slipped') +
                            ' · White evaluation ' +
                            formatEval(ev)
                          : 'Checking your position…'
                        : row.color + ' to move · ' + (moves.length / 2 + 1) + (full ? '' : ' of 5')}
              </div>
              {!full && <progress max={5} value={Math.ceil(moves.length / 2)} />}
              {!done && (
                <button onClick={() => setPaused(!paused)}>
                  {paused ? 'Resume practice' : 'Pause practice'}
                </button>
              )}
            </>
          ) : (
            <>
              <p>
                {opening
                  ? row.owner === 'you'
                    ? 'Find a move from your prepared line.'
                    : 'Your opponent left the book. Choose your response.'
                  : 'Choose a move before looking at the original decision.'}
              </p>
              {opening && (
                <small>
                  {row.name} · {row.prefix.join(' ')}
                </small>
              )}
              {!answer && !revealed && (
                <button
                  disabled={busy}
                  onClick={() => {
                    setRevealed(true);
                    mark('revealed');
                  }}
                >
                  Reveal the idea
                </button>
              )}
              {answer && (
                <div className="mc-indicator" role="status">
                  {answer} ·{' '}
                  {matches
                    ? 'Matches the reference'
                    : !ev
                      ? 'Checking your alternative…'
                      : strong
                        ? 'Strong alternative'
                        : opening && row.choices?.length
                          ? 'Outside the prepared line'
                          : 'Compare the continuation'}
                </div>
              )}
              {answer && ev && (
                <small>
                  Stockfish depth 10 · White evaluation {formatEval(stock)} → {formatEval(ev)}.{' '}
                  {opening
                    ? row.choices?.length
                      ? 'This drill scores repertoire recall.'
                      : 'Compare with the engine recommendation.'
                    : 'A legal alternative within half a pawn also earns credit.'}
                </small>
              )}
              {(answer || revealed) && (
                <>
                  <strong>
                    {opening && row.choices?.length ? 'Prepared moves' : 'Stockfish line'} ·{' '}
                    {opening ? options.join(' / ') || engineReply || 'Searching…' : row.line.join(' ')}
                  </strong>
                  {row.explanation && <p>{row.explanation}</p>}
                  {!opening && (
                    <small>
                      You played {row.move} · Depth {row.depth} / {row.afterDepth}
                    </small>
                  )}
                </>
              )}
            </>
          )}
          {error && <button onClick={retry}>{error} Retry</button>}
          <div className="actions wrap">
            <button onClick={reset}>Restart position</button>
            <button onClick={() => navigate('Coach', JSON.stringify([row.gameId, row.ply]))}>
              Original game
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
