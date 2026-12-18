import { Chess } from 'chess.js';
import { ENGINE, fingerprint, reportMatches } from './engine-model.mjs';

// Opening scans stop after Black's 15th move. Keep longer reports intact and
// extend short, matching reports at their original depth.
export async function scanOpening(game, previous, engine, depth, progress, active) {
  const b = new Chess();
  b.loadPgn(game.pgn);
  const moves = b.history({ verbose: true }).slice(0, 30);
  if (!moves.length) throw Error('Missing opening moves');
  const fens = [moves[0].before, ...moves.map((m) => m.after)];
  const existing = reportMatches(previous, game.pgn) ? previous : null;
  if (existing && existing.positions.length >= fens.length) return existing;
  const positions = existing ? [...existing.positions] : [];
  const searchDepth = existing?.depth || depth;
  for (let i = positions.length; i < fens.length; i++) {
    if (!active()) throw Error('Stopped');
    progress(i + 1, fens.length, searchDepth);
    const board = new Chess(fens[i]);
    const ev = board.isCheckmate()
      ? { kind: 'mate', value: board.turn() === 'w' ? -1 : 1, pv: [], depth: 0 }
      : board.isDraw()
        ? { kind: 'cp', value: 0, depth: 0, pv: [] }
        : await engine.evaluate(fens[i], searchDepth, () => {});
    if (!active()) throw Error('Stopped');
    if (!board.isGameOver() && !board.moves({ verbose: true }).some((m) => m.lan === ev.best))
      throw Error('Missing engine move');
    positions.push(ev);
  }
  return { engine: ENGINE, signature: fingerprint(game.pgn), depth: searchDepth, at: Date.now(), positions };
}
