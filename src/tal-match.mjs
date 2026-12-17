import { Chess } from 'chess.js';

export const LIMIT = 30;
export const BASE_MS = 600000;
export const seconds = (ms) => Math.ceil(Math.max(0, ms) / 1000);
export const clockLabel = (ms) => {
  const t = seconds(ms);
  return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
};
export function newMatch(id, color, depth, now = Date.now()) {
  return { id, color, depth, moves: [], left: [BASE_MS, BASE_MS], since: now };
}
export function matchBoard(match) {
  const board = new Chess();
  for (const san of match.moves) board.move(san, { strict: true });
  return board;
}
export function clocks(match, now) {
  const left = [...match.left],
    active = match.moves.length % 2;
  if (match.since !== null) left[active] = Math.max(0, left[active] - Math.max(0, now - match.since));
  return left;
}
export function pauseMatch(match, now = Date.now()) {
  return { ...match, left: clocks(match, now), since: null };
}
export function validMatch(m) {
  if (
    !m ||
    typeof m.id !== 'string' ||
    !/^tal-local-[\w.-]{1,90}$/.test(m.id) ||
    !['White', 'Black'].includes(m.color) ||
    ![3, 6, 10].includes(m.depth) ||
    !Array.isArray(m.moves) ||
    m.moves.length > 2000 ||
    !m.moves.every((x) => typeof x === 'string' && x.length <= 10) ||
    !Array.isArray(m.left) ||
    m.left.length !== 2 ||
    !m.left.every((x) => Number.isInteger(x) && x >= 0 && x <= BASE_MS) ||
    !(m.since === null || (Number.isSafeInteger(m.since) && m.since > 0))
  )
    return false;
  try {
    return !matchBoard(m).isGameOver();
  } catch {
    return false;
  }
}
function finish(m, board, winner, reason, now) {
  const result = !winner ? 'draw' : winner === m.color ? 'win' : 'loss';
  const opponent = 'Stockfish · depth ' + m.depth;
  board.header(
    'Event',
    'Tal practice 10+0',
    'Date',
    new Date(now).toISOString().slice(0, 10).replaceAll('-', '.'),
    'White',
    m.color === 'White' ? 'You' : opponent,
    'Black',
    m.color === 'Black' ? 'You' : opponent,
    'TimeControl',
    '600',
    'Result',
    !winner ? '1/2-1/2' : winner === 'White' ? '1-0' : '0-1',
    'Termination',
    reason,
  );
  return {
    game: {
      id: m.id,
      end: Math.floor(now / 1000),
      mode: 'rapid',
      time: '600',
      color: m.color,
      opponent,
      result,
      reason,
      opening: 'Tal practice · ' + reason,
      eco: '',
      rating: null,
      oppRating: null,
      accuracy: null,
      pgn: board.pgn(),
    },
  };
}
// Reconstruct the complete position history so repetitions survive pause/reload.
export function advanceMatch(m, action, now = Date.now()) {
  const board = matchBoard(m),
    current = board.turn() === 'w' ? 0 : 1;
  const left = clocks(m, now);
  const other = current === 0 ? 'Black' : 'White';
  if (left[current] <= 0) {
    const pieces = board
      .board()
      .flat()
      .filter((p) => p && p.color !== board.turn() && p.type !== 'k');
    const draw = pieces.length === 0 || (pieces.length === 1 && ['n', 'b'].includes(pieces[0].type));
    return finish(m, board, draw ? null : other, draw ? 'Timeout, insufficient material' : 'Timeout', now);
  }
  if (action === 'resign')
    return finish(m, board, m.color === 'White' ? 'Black' : 'White', 'Resignation', now);
  if (m.since === null || action === 'tick') return { match: m };
  const move = board.move(action);
  const next = { ...m, left, moves: [...m.moves, move.san], since: now };
  if (board.isCheckmate()) return finish(next, board, current === 0 ? 'White' : 'Black', 'Checkmate', now);
  if (board.isDraw())
    return finish(
      next,
      board,
      null,
      board.isStalemate()
        ? 'Stalemate'
        : board.isThreefoldRepetition()
          ? 'Repetition'
          : board.isInsufficientMaterial()
            ? 'Insufficient material'
            : 'Fifty moves',
      now,
    );
  if (next.moves.length >= 2000) return finish(next, board, null, 'Practice move limit', now);
  return { match: next };
}
export function includeGame(tal, game, local = false) {
  if (
    tal.rapid.length >= LIMIT ||
    tal.rapid.some((r) => r.id === game.id) ||
    game.mode !== 'rapid' ||
    (!local && tal.match)
  )
    return tal;
  return {
    ...tal,
    match: local ? null : tal.match,
    rapid: [...tal.rapid, local ? { id: game.id, game } : { id: game.id }],
  };
}
