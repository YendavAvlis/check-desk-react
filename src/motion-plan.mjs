import { Chess } from 'chess.js';

// Accept only an exact legal transition. Trainers often deliver both plies
// in one React commit, including captures where the first mover vanishes.
const ply = (fen) => {
  const fields = fen.split(' ');
  return Number(fields[5]) * 2 + Number(fields[1] === 'b');
};
// Two capture/recapture pairs can end in the same FEN. Prefer the exact
// intermediate position, then use the actual reply if only its squares are
// known. Without enough evidence, skip the animation instead of guessing.
function trace(board, target, remaining, via, last) {
  const side = board.turn();
  let found = null;
  for (const row of board.board())
    for (const piece of row) {
      if (!piece || piece.color !== side || target.get(piece.square)?.color === side) continue;
      if (remaining === 1 && last && piece.square !== last.slice(0, 2)) continue;
      for (const m of board.moves({ square: piece.square, verbose: true })) {
        if (remaining === 1) {
          if ((!last || m.to === last.slice(2)) && m.after === target.fen()) return [m];
          continue;
        }
        if (via && m.after !== via) continue;
        const tail = trace(new Chess(m.after), target, 1, '', last);
        if (!tail) continue;
        if (found) return null;
        found = [m, ...tail];
        if (via) return found;
      }
    }
  return found;
}

export function motionPlan(from, to, { forward = {}, backward = {} } = {}) {
  const delta = ply(to) - ply(from);
  if (!delta || Math.abs(delta) > 2) return [];
  const back = delta < 0;
  const { via = '', last = '' } = back ? backward : forward;
  const start = new Chess(back ? to : from);
  const finish = new Chess(back ? from : to);
  // Reject unrelated study positions before trying to reconstruct a reply.
  // One ply can change up to four squares (castling).
  const a = start.board().flat(),
    b = finish.board().flat();
  const changed = a.filter((p, i) => p?.color !== b[i]?.color || p?.type !== b[i]?.type).length;
  if (!changed || changed > 4 * Math.abs(delta)) return [];
  const moves = trace(start, finish, Math.abs(delta), via, Math.abs(delta) === 2 ? last : '');
  if (!moves) return [];
  return (back ? moves.reverse() : moves).map((m) => {
    const paths = [[m.from, m.to]];
    if (m.isKingsideCastle()) paths.push(['h' + m.from[1], 'f' + m.from[1]]);
    if (m.isQueensideCastle()) paths.push(['a' + m.from[1], 'd' + m.from[1]]);
    return {
      back,
      before: back ? m.after : m.before,
      after: back ? m.before : m.after,
      paths: paths.map(([a, b]) => (back ? [b, a] : [a, b])),
      taken: m.isEnPassant() ? m.to[0] + m.from[1] : m.captured ? m.to : '',
      promotion: !!m.promotion,
      check: /[+#]$/.test(m.san),
      mate: m.san.endsWith('#'),
    };
  });
}

export function cell(square, flipped) {
  const x = square.charCodeAt(0) - 97,
    y = 8 - Number(square[1]);
  return flipped ? [7 - x, 7 - y] : [x, y];
}
