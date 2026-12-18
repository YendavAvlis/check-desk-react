import { Chess } from 'chess.js';
import { drills, motifs } from './tal-lessons.mjs';
import { criticalMoves } from './advanced-model.mjs';
import { fingerprint, moveLoss, reportMatches } from './engine-model.mjs';
import { replay } from './chess.ts';

const pieceNames = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
export const occupants = [
  'Empty',
  ...['White', 'Black'].flatMap((s) => Object.values(pieceNames).map((n) => s + ' ' + n)),
];
export const moveKinds = ['Check', 'Capture', 'Check and capture', 'Neither'];
let catalog;
export function examples() {
  if (!catalog) {
    catalog = drills.map((d) => {
      const board = new Chess();
      board.loadPgn(d.game.pgn);
      const steps = board.history({ verbose: true }).slice(d.start, d.start + 7);
      return {
        id: d.id,
        fen: steps[0].before,
        source: d.game.title,
        group: motifs[d.motif][0],
        moves: steps.map((m) => m.san),
        prompt: d.prompt,
        hint: d.hint,
        lesson: d.lesson,
      };
    });
    catalog.sort((a, b) => Number(b.id === 'gift') - Number(a.id === 'gift'));
  }
  return catalog;
}

// Saved reports are optional. Never trust a PV until it replays legally.
export function variation(fen, pv, limit = 7) {
  const b = new Chess(fen),
    moves = [];
  for (const token of pv.slice(0, limit)) {
    if (b.isGameOver()) break;
    try {
      const m = b.move(token);
      if (m.lan !== token) break;
      moves.push(m.san);
    } catch {
      break;
    }
  }
  return moves;
}
export function personalLines(games, reports = {}) {
  const rows = [];
  for (const game of games
    .filter((g) => g.pgn && reports[g.id])
    .sort((a, b) => b.end - a.end)
    .slice(0, 12)) {
    const r = reports[game.id];
    if (!reportMatches(r, game.pgn)) continue;
    const data = replay(game.pgn);
    if (!data) continue;
    for (const row of criticalMoves(game, r, data)) {
      const moves = variation(row.fen, row.pv);
      if (moves.length < 3 || row.best !== row.pv[0] || moves[0] === row.played) continue;
      const id = 'game-' + fingerprint(row.id + '|' + row.fen);
      rows.push({
        id,
        fen: row.fen,
        source: ('vs ' + game.opponent + ' · move ' + row.fen.split(' ')[5]).slice(0, 120),
        group: 'My games',
        moves,
        loss: row.loss,
        prompt: 'Revisit this decision from your game. Calculate a candidate and the strongest reply.',
        hint: 'The saved engine choice starts from ' + row.best.slice(0, 2) + '.',
        lesson:
          'You played ' +
          row.played +
          '. Your saved depth ' +
          r.depth +
          ' report estimated a loss of ' +
          row.loss +
          ' centipawns. Compare your new line with that report.',
      });
    }
  }
  return rows.sort((a, b) => b.loss - a.loss).slice(0, 18);
}
export function tokens(text) {
  return text
    .trim()
    .replace(/\d+\s*(?:\.{1,3}|…)/g, ' ')
    .split(/[\s,]+/)
    .filter(Boolean);
}
export function moveLabel(fen) {
  const [, side, , , , n] = fen.split(' ');
  return n + (side === 'w' ? '.' : '…');
}
export function readLine(fen, text, length) {
  if (!Number.isInteger(length) || length < 3 || length > 7) throw Error('Select between 3 and 7 moves.');
  const items = tokens(text);
  if (items.length !== length)
    throw Error('Enter ' + length + ' individual moves, counting both sides. You have ' + items.length + '.');
  const b = new Chess(fen),
    moves = [],
    positions = [fen];
  for (const [i, raw] of items.entries()) {
    if (b.isGameOver()) throw Error('The game has already ended before move ' + (i + 1) + '.');
    const clean = raw
      .replace(/^0-0-0/, 'O-O-O')
      .replace(/^0-0/, 'O-O')
      .replace(/[!?]+$/, '');
    // Match against legal moves so an ambiguous piece or an incorrect check mark
    // cannot be silently accepted by the permissive PGN parser.
    const m = b
      .moves({ verbose: true })
      .find((m) => m.lan === clean || m.san === clean || m.san.replace(/[+#]$/, '') === clean);
    if (!m)
      throw Error(
        'Move ' +
          (i + 1) +
          ' (' +
          raw.slice(0, 24) +
          ') is illegal or ambiguous for ' +
          (b.turn() === 'w' ? 'White' : 'Black') +
          '. Use SAN or the start and end squares.',
      );
    b.move(m.san, { strict: true });
    moves.push(m);
    positions.push(b.fen());
  }
  return { moves, positions };
}
export function questions(line) {
  const b = new Chess(line.positions.at(-1));
  const squares = [
    ...new Set([
      line.moves[0].to,
      line.moves.at(-1).to,
      line.moves[Math.floor(line.moves.length / 2)].from,
      ...line.moves.flatMap((m) => [m.to, m.from]),
    ]),
  ].slice(0, 3);
  const first = line.moves[0],
    check = /[+#]$/.test(first.san),
    capture = !!first.captured;
  const kind = check ? (capture ? 2 : 0) : capture ? 1 : 3;
  return [
    { label: 'Your first move', options: moveKinds, answer: moveKinds[kind] },
    ...squares.map((sq) => {
      const p = b.get(sq);
      return {
        label: 'Square ' + sq,
        options: occupants,
        answer: p ? (p.color === 'w' ? 'White ' : 'Black ') + pieceNames[p.type] : 'Empty',
      };
    }),
  ];
}
export function compareLine(moves, scores) {
  return moves.map((m, i) => {
    const before = scores[i],
      after = scores[i + 1];
    const best = variation(m.before, before.pv, 1)[0] || before.best;
    const exact = m.lan === before.best;
    const loss = moveLoss(before, after, m.color);
    const sign = m.color === 'w' ? 1 : -1;
    const missed =
      (before.kind === 'mate' &&
        before.value * sign > 0 &&
        !(after.kind === 'mate' && after.value * sign > 0)) ||
      (after.kind === 'mate' &&
        after.value * sign < 0 &&
        !(before.kind === 'mate' && before.value * sign < 0));
    return {
      best,
      exact,
      loss,
      label: exact ? 'Top choice' : missed ? 'Mate swing' : loss === null ? 'Mate line' : loss + ' cp',
      risk: !exact && (missed || loss >= 50),
    };
  });
}

// Material change from the first player's perspective, separate from the engine
// score. Include promotions even when the move also captures a piece.
export function materialTrace(fen, moves) {
  const points = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  const b = new Chess(fen),
    side = b.turn(),
    trace = [0];
  for (const token of moves) {
    const m = b.move(token);
    const gain = (m.captured ? points[m.captured] : 0) + (m.promotion ? points[m.promotion] - 1 : 0);
    trace.push(trace.at(-1) + (m.color === side ? gain : -gain));
  }
  return trace;
}
