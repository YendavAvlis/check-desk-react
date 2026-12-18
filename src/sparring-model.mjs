import { Chess } from 'chess.js';

export const levels = [
  { id: 'club', name: 'Club', depth: 6, budget: 95 },
  { id: 'advanced', name: 'Advanced', depth: 10, budget: 55 },
  { id: 'expert', name: 'Expert', depth: 14, budget: 25 },
];
export const blankAdaptive = () => ({ match: null, history: [], practice: {} });
export const playerSide = (color) => (color === 'White' ? 'w' : 'b');
export const sideName = (side) => (side === 'w' ? 'White' : 'Black');
export const maxPlies = 600;
export function boardAfter(moves) {
  const board = new Chess();
  for (const move of moves) board.move(move, { strict: true });
  return board;
}
export function matchOutcome(board, length) {
  if (board.isCheckmate()) return { result: board.turn() === 'w' ? '0-1' : '1-0', reason: 'Checkmate' };
  const reason = board.isStalemate()
    ? 'Stalemate'
    : board.isInsufficientMaterial()
      ? 'Insufficient material'
      : board.isThreefoldRepetition()
        ? 'Threefold repetition'
        : board.isDrawByFiftyMoves()
          ? 'Fifty-move rule'
          : length >= maxPlies
            ? 'Practice limit'
            : null;
  return reason ? { result: '1/2-1/2', reason } : null;
}

export function newSpar(id, color, style, level, moves = [], origin = 'Starting position') {
  if (
    !['White', 'Black'].includes(color) ||
    !['tal', 'classic'].includes(style) ||
    !levels.some((l) => l.id === level)
  )
    throw Error('Invalid sparring setup');
  const board = boardAfter(moves);
  if (matchOutcome(board, moves.length)) throw Error('This position has already ended.');
  return { id, color, style, level, origin, start: moves.length, moves: [...moves] };
}

function closeGame(progress, game, outcome, now) {
  const result = { ...game, ...outcome, at: now };
  return { ...progress, match: null, history: [result, ...progress.history].slice(0, 20) };
}

export function advanceSpar(progress, move, actor, now = Date.now()) {
  const m = progress.match;
  if (!m) throw Error('No active game');
  const b = boardAfter(m.moves);
  if (actor !== (b.turn() === playerSide(m.color) ? 'player' : 'engine')) throw Error('Wrong turn');
  const next = b.move(move);
  const match = { ...m, moves: [...m.moves, next.san] };
  const outcome = matchOutcome(b, match.moves.length);
  return outcome ? closeGame(progress, match, outcome, now) : { ...progress, match };
}
export function endSpar(progress, resign = false, now = Date.now()) {
  const m = progress.match;
  if (!m) throw Error('No active game');
  const result = resign ? (m.color === 'White' ? '0-1' : '1-0') : '*';
  return closeGame(progress, m, { result, reason: resign ? 'Resignation' : 'Stopped for review' }, now);
}
export function undoSpar(m) {
  const cut = m.moves.length - (m.moves.length % 2 === (m.color === 'White' ? 0 : 1) ? 2 : 1);
  return cut < m.start ? null : { ...m, moves: m.moves.slice(0, cut) };
}
export function sparPgn(m) {
  const board = boardAfter(m.moves),
    name = m.style === 'tal' ? 'Tal-style training partner' : 'Stockfish';
  board.header(
    'Event',
    'Chess Desk sparring',
    'White',
    m.color === 'White' ? 'Player' : name,
    'Black',
    m.color === 'Black' ? 'Player' : name,
    'Result',
    m.result || '*',
  );
  return board.pgn();
}

const values = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
function material(b, side) {
  return b
    .board()
    .flat()
    .reduce((s, p) => s + (p ? values[p.type] * (p.color === side ? 1 : -1) : 0), 0);
}
function nearKing(b, side) {
  const enemy = side === 'w' ? 'b' : 'w';
  const king = b
    .board()
    .flat()
    .find((p) => p?.color === enemy && p.type === 'k');
  if (!king) return 0;
  const file = king.square.charCodeAt(0),
    rank = Number(king.square[1]);
  let n = 0;
  for (let x = file - 1; x <= file + 1; x++)
    for (let y = rank - 1; y <= rank + 1; y++) {
      if (x >= 97 && x <= 104 && y >= 1 && y <= 8 && b.isAttacked(String.fromCharCode(x) + y, side)) n++;
    }
  return n;
}

// Compare only legal root moves from the same completed MultiPV iteration.
// A material offer must appear in the engine's concrete continuation.
export function attackingFeatures(fen, pv) {
  const b = new Chess(fen),
    side = b.turn(),
    initial = material(b, side),
    covered = nearKing(b, side);
  const m = b.move(pv[0]),
    tags = [];
  let force = 0;
  if (b.isCheckmate()) return { san: m.san, force: 100, tags: ['Checkmate'] };
  if (b.inCheck()) {
    force += 22;
    tags.push('Check');
  }
  const pressure = nearKing(b, side) - covered;
  if (pressure > 0) {
    force += pressure * 8;
    tags.push('King pressure');
  }
  if (m.isCapture()) {
    force += 5;
    tags.push('Capture');
  }
  if (m.piece === 'p' && ['e4', 'e5', 'd4', 'd5'].includes(m.to)) {
    force += 3;
    tags.push('Central break');
  }
  if (['n', 'b'].includes(m.piece) && ['1', '8'].includes(m.from[1])) {
    force += 3;
    tags.push('Development');
  }
  const targets = b
    .board()
    .flat()
    .filter(
      (p) =>
        p &&
        p.color !== side &&
        values[p.type] > values[m.piece] &&
        b.attackers(p.square, side).includes(m.to),
    );
  if (targets.length) {
    force += 10;
    tags.push('Threat to ' + targets[0].square);
  }
  if (pv.length >= 3) {
    const reply = b.move(pv[1]);
    const down = material(b, side) < initial;
    b.move(pv[2]);
    if (
      reply.isCapture() &&
      down &&
      material(b, side) < initial &&
      (b.inCheck() || nearKing(b, side) > covered)
    ) {
      force += 32;
      tags.unshift('Material offer for activity');
    }
  }
  return { san: m.san, force, tags };
}
export function rankOptions(fen, lines, level = 'advanced') {
  const b = new Chess(fen),
    sign = b.turn() === 'w' ? 1 : -1;
  const budget = levels.find((l) => l.id === level)?.budget ?? 0;
  const rows = [];
  for (const ev of lines) {
    if (!ev?.pv?.length || rows.some((r) => r.move === ev.pv[0])) continue;
    try {
      const score =
        ev.kind === 'mate' ? Math.sign(ev.value) * sign * (100000 - Math.abs(ev.value)) : ev.value * sign;
      rows.push({ ...ev, ...attackingFeatures(fen, ev.pv), move: ev.pv[0], score });
    } catch {
      /* never select an illegal or malformed continuation */
    }
  }
  if (!rows.length) throw Error('No playable engine candidates');
  rows.sort((a, b) => b.score - a.score);
  const top = rows[0];
  return rows.map((r) => {
    const loss = top.score - r.score;
    const viable = top.kind === 'mate' ? loss === 0 : r.kind === 'cp' && loss <= budget;
    return { ...r, loss, viable, weight: r.force - loss * 0.24 };
  });
}
export function selectReply(ranked, style) {
  if (style === 'classic') return ranked[0];
  return ranked.filter((r) => r.viable).sort((a, b) => b.weight - a.weight)[0];
}

export function recordDrill(progress, key, clean, now = Date.now()) {
  const past = progress.practice[key];
  const item = {
    at: now,
    runs: (past?.runs || 0) + 1,
    clean: (past?.clean || 0) + Number(clean),
    streak: clean ? (past?.streak || 0) + 1 : 0,
  };
  const practice = Object.fromEntries(
    Object.entries({ ...progress.practice, [key]: item })
      .sort((a, b) => b[1].at - a[1].at)
      .slice(0, 500),
  );
  return { ...progress, practice };
}

function validGame(m, archived) {
  if (
    !m ||
    typeof m.id !== 'string' ||
    !m.id ||
    m.id.length > 120 ||
    typeof m.origin !== 'string' ||
    m.origin.length > 180 ||
    !['White', 'Black'].includes(m.color) ||
    !['classic', 'tal'].includes(m.style) ||
    !levels.some((l) => l.id === m.level) ||
    !Array.isArray(m.moves) ||
    m.moves.length > maxPlies ||
    !Number.isInteger(m.start) ||
    m.start < 0 ||
    m.start > m.moves.length
  )
    return false;
  const b = new Chess();
  for (const san of m.moves) {
    if (
      typeof san !== 'string' ||
      san.length > 10 ||
      b.isGameOver() ||
      b.move(san, { strict: true }).san !== san
    )
      return false;
  }
  const outcome = matchOutcome(b, m.moves.length);
  if (!archived) return !outcome;
  if (!Number.isFinite(m.at) || m.at < 0) return false;
  if (outcome) return m.result === outcome.result && m.reason === outcome.reason;
  return (
    (m.result === '*' && m.reason === 'Stopped for review') ||
    (m.reason === 'Resignation' && m.result === (m.color === 'White' ? '0-1' : '1-0'))
  );
}
export function validateAdaptive(data) {
  if (data === undefined) return blankAdaptive();
  try {
    const { match, history, practice } = data;
    if (
      (match === null || validGame(match, false)) &&
      Array.isArray(history) &&
      history.length <= 20 &&
      history.every((g) => validGame(g, true)) &&
      new Set(history.map((g) => g.id)).size === history.length &&
      (!match || !history.some((g) => g.id === match.id)) &&
      practice &&
      typeof practice === 'object' &&
      !Array.isArray(practice) &&
      Object.keys(practice).length <= 500 &&
      Object.entries(practice).every(
        ([k, r]) =>
          /^(trap|game)-[a-zA-Z0-9:-]{1,100}$/.test(k) &&
          r &&
          [r.runs, r.streak, r.clean, r.at].every((x) => Number.isSafeInteger(x) && x >= 0) &&
          r.runs > 0 &&
          r.clean <= r.runs &&
          r.streak <= r.clean,
      )
    )
      return data;
  } catch {}
  throw Error('Invalid adaptive chess training backup');
}
