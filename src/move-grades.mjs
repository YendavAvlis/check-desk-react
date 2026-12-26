import { Chess } from 'chess.js';
import { formatEval } from './engine-model.mjs';

// Chess Desk's own review rules. The score is a bounded comparison scale,
// not a player's win probability or an accuracy percentage.
export const marks = {
  Brilliant: '!!',
  Great: '!',
  Best: '★',
  Excellent: '✓',
  Good: '+',
  Inaccuracy: '?!',
  Mistake: '?',
  Miss: '×',
  Blunder: '??',
  Forced: '→',
};
const value = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const name = { n: 'knight', b: 'bishop', r: 'rook', q: 'queen' };
const uci = (ev) => ev?.best || ev?.pv?.[0];
const score = (ev, side, turn) => {
  const v = (side === 'w' ? 1 : -1) * ev.value;
  if (ev.kind === 'mate') return v === 0 ? Number(side !== turn) : Number(v > 0);
  return 1 / (1 + Math.exp(-v / 240));
};

// Only count a legal capture of the moved piece. Subtract both the initial
// material gain and any immediate recapture, including underpromotions.
function offer(move) {
  const cost = value[move.piece] - (value[move.captured] || 0);
  if (cost < 2 || move.promotion || move.san.endsWith('#')) return null;
  const board = new Chess(move.after);
  if (!board.isAttacked(move.to, board.turn())) return null;
  for (const take of board.moves({ verbose: true })) {
    if (take.to !== move.to || !take.captured) continue;
    const next = new Chess(take.after);
    const recapture = next.moves({ verbose: true }).some((m) => m.to === move.to && m.captured);
    if (cost - (recapture ? value[take.promotion || take.piece] : 0) >= 2) return take.san;
  }
  return null;
}

export function gradeMove(move, before, after, previous = undefined) {
  if (!move || !before || !after) return null;
  const side = move.color;
  const other = side === 'w' ? 'b' : 'w';
  const start = score(before, side, side);
  const finish = score(after, side, other);
  const drop = Math.max(0, start - finish);
  const board = new Chess(move.before);
  const options = board.moves({ verbose: true });
  const first = options.find((m) => m.lan === uci(before));
  const matched = first?.lan === move.lan;
  const label = move.before.split(' ')[5] + (side === 'w' ? '. ' : '… ') + move.san;
  const result = (grade, reason) => ({
    grade,
    reason,
    label,
    side,
    best: first?.san || '',
    matched,
    before: formatEval(before),
    after: formatEval(after),
  });
  if (options.length === 1) return result('Forced', 'There was only one legal move.');
  if (matched) {
    const second = before.runnerUp;
    const alt = second && options.find((m) => m.lan === second.best && m.lan !== first.lan);
    const alternative = alt && second.depth === before.depth ? score(second, side, side) : null;
    // A mating sacrifice can itself create a large top score. Check whether
    // a quieter alternative was already winning before rewarding it.
    if (
      drop <= 0.025 &&
      start >= 0.43 &&
      finish >= 0.43 &&
      (start < 0.88 || (alternative !== null && alternative < 0.7))
    ) {
      const take = offer(move);
      if (take)
        return result(
          'Brilliant',
          'The ' +
            name[move.piece] +
            ' can be taken with ' +
            take +
            ', but Stockfish still prefers this sacrifice.',
        );
    }
    if (
      alternative !== null &&
      start >= 0.4 &&
      drop <= 0.04 &&
      start - alternative >= 0.18 &&
      alternative < 0.7
    ) {
      return result(
        'Great',
        'A critical choice. The next best move, ' +
          alt.san +
          ', scores ' +
          formatEval(second) +
          ' for White instead of ' +
          formatEval(before) +
          '.',
      );
    }
    return result(
      'Best',
      move.san.endsWith('#')
        ? 'Checkmate.'
        : drop > 0.08
          ? 'Stockfish chose this move. Its evaluation changed on the next search. Try a deeper review.'
          : 'This was Stockfish’s first choice.',
    );
  }
  if (move.san.endsWith('#')) return result('Best', 'Checkmate.');
  const missedMate = before.kind === 'mate' && start === 1 && after.kind !== 'mate';
  const gift = previous && start >= 0.73 && start - score(previous, side, other) >= 0.15;
  if ((missedMate || gift) && finish <= 0.6 && finish >= 0.34 && drop >= 0.14)
    return result(
      'Miss',
      missedMate
        ? 'A forced mate was available. The winning edge is gone.'
        : 'The last reply gave you a winning chance. This move let it slip.',
    );
  if (after.kind === 'mate' && finish === 0 && before.kind === 'cp')
    return result('Blunder', 'This move allows a forced checkmate.');
  if (drop >= 0.25)
    return result(
      'Blunder',
      finish < 0.3 ? 'The opponent now has a decisive advantage.' : 'A decisive advantage slipped away.',
    );
  if (drop >= 0.12) return result('Mistake', 'This move gave the opponent a significant improvement.');
  if (drop >= 0.055) return result('Inaccuracy', 'A more precise move would have kept a better position.');
  if (after.kind === 'mate' && finish === 0) return result('Good', 'The position was already a forced loss.');
  if (missedMate)
    return result('Good', 'The engine no longer sees the forced mate, but the position is still favorable.');
  if (drop >= 0.02) return result('Good', 'Playable, with a small concession.');
  return result('Excellent', 'This move kept almost all of the engine’s evaluation.');
}
