import { Chess } from 'chess.js';
import { bookRows, moveText } from './adaptive-book.mjs';
import { fingerprint, moveLoss, reportMatches } from './engine-model.mjs';

export const positionId = (fen) => fen.split(' ').slice(0, 4).join(' ');
const start = positionId(new Chess().fen());
const minimum = {
  norwegian: 4, // 1.e4 g6 also starts other Modern lines.
  pirc: 4, // Require 1.e4 d6 2.d4 Nf6 or an equivalent position.
  jobava: 5,
  tiger: 4,
  modern: 4, // Wait for the bishop on g7.
  italian: 5,
  evans: 7,
  'vienna-system': 3, // 1.e4 e5 2.Nc3
  'vienna-gambit': 5, // 2...Nf6 3.f4
  sicilian: 2,
  pterodactyl: 6, // 3…Bg7 before exchanging on d4 defines the move order.
  ruy: 5,
  caro: 2,
  'kings-indian': 6,
  benoni: 6,
  nimzo: 6,
  qgd: 6,
};
function replay(pgn) {
  if (typeof pgn !== 'string' || !pgn.trim()) return [];
  try {
    const b = new Chess();
    b.loadPgn(pgn);
    const moves = b.history({ verbose: true }).slice(0, 30);
    return moves.length && positionId(moves[0].before) === start ? moves : [];
  } catch {
    return [];
  }
}

// Positions, including castling and en passant rights, can be reached by
// more than one move order. A leaf is the end of coverage, never a mistake.
export function openingGraph(repertoire = []) {
  const graph = { White: new Map(), Black: new Map() };
  const labels = new Map();
  function add(color, label, pgn, family = '') {
    if (!['White', 'Black'].includes(color)) return;
    const side = graph[color];
    function node(fen) {
      const id = positionId(fen);
      if (!side.has(id)) side.set(id, { moves: new Set(), label: '' });
      return side.get(id);
    }
    const line = replay(pgn);
    let whiteCentre = false;
    let tigerLabel = label;
    // Bf4 may come first. Wait for both pieces so a regular London start stays unclassified.
    let knightOnC3 = false, bishopOnF4 = false;
    for (const [i, m] of line.entries()) {
      node(m.before).moves.add(m.san);
      const after = node(m.after);
      // Wait for the central pawn moves when a recorded game starts with
      // 1.c4 or 1.Nf3. A flank opening alone does not identify the defence.
      if (m.color === 'w' && m.piece === 'p' && m.to === (family === 'sicilian' ? 'e4' : 'd4'))
        whiteCentre = true;
      if (family === 'tiger' && m.color === 'b') {
        if (i === 5 && m.san === 'c5' && !whiteCentre) tigerLabel = 'Sicilian Defence';
        if (i <= 7 && m.san === 'Nf6' && whiteCentre) tigerLabel = 'Pirc Defence';
      }
      if (family === 'jobava' && m.color === 'w') {
        if (m.piece === 'n' && m.to === 'c3') knightOnC3 = true;
        if (m.piece === 'b' && m.to === 'f4') bishopOnF4 = true;
      }
      if (family) {
        if (
          i + 1 >= minimum[family] &&
          // Later positions also occur in the Accelerated Dragon. Keep the name earned at move three.
          (family !== 'pterodactyl' || i + 1 === minimum.pterodactyl) &&
          (family !== 'jobava' || (whiteCentre && knightOnC3 && bishopOnF4)) &&
          (!['sicilian', 'kings-indian', 'nimzo', 'qgd', 'benoni'].includes(family) || whiteCentre)
        ) {
          // The Norwegian 3.Nc3 d6 sideline transposes to the existing Pirc position.
          const key = positionId(m.after);
          if (family === 'tiger') {
            if (!labels.has(key)) labels.set(key, tigerLabel);
          } else if (family !== 'norwegian' || !labels.has(key)) labels.set(key, label);
        }
      } else if (i + 1 === line.length && i >= 2 && !after.label) {
        after.label = label;
      }
    }
  }
  // Tiger is a course, not an opening name. Preserve existing Pirc labels at
  // shared positions and identify the two ...c5 transpositions only after ...c5.
  for (const { family, branch } of bookRows()) {
    if (family.id === 'tiger') {
      add(family.color, 'Modern Defence', branch.line, 'tiger');
    } else add(family.color, family.name, branch.line, family.id);
  }
  for (const opening of repertoire) {
    for (const l of [opening, ...(opening.variants || [])]) add(opening.color, opening.name, l.line);
  }
  return { graph, labels };
}
export function describeGame(game, book) {
  const moves = replay(game.pgn);
  if (!moves.length) return null;
  const side = book.graph[game.color];
  const player = game.color === 'White' ? 'w' : 'b';
  const turns = [];
  let name = '',
    exit = null,
    covered = 0;
  for (const [i, m] of moves.entries()) {
    const node = side.get(positionId(m.before)),
      after = side.get(positionId(m.after));
    const known = !!node?.moves.has(m.san);
    const label = book.labels.get(positionId(m.after)) || after?.label;
    if (label && (book.labels.has(positionId(m.after)) || !name)) name = label;
    const gap = !exit && i >= 2 && covered >= 2 && node?.moves.size > 0 && !known && !after;
    if (gap) exit = { ply: i, owner: m.color === player ? 'you' : 'opponent', san: m.san };
    if (known || after) covered++;
    if (m.color === player)
      turns.push({
        ply: i,
        fen: m.before,
        played: m.san,
        gap: !!gap,
        choices: node ? [...node.moves] : [],
        prefix: moves.slice(0, i).map((x) => x.san),
      });
  }
  const fallback = game.opening?.trim() || 'Unclassified';
  return {
    id: game.id,
    color: game.color,
    opponent: game.opponent,
    mode: game.mode,
    result: game.result,
    end: game.end,
    name: name || fallback,
    turns,
    exit,
    covered,
    plies: moves.length,
    fromBook: !!name,
  };
}
export function describeGames(games, repertoire) {
  const book = openingGraph(repertoire);
  const rows = games.map((g) => describeGame(g, book)).filter(Boolean);
  return { rows, skipped: games.length - rows.length };
}
function engineMove(fen, ev) {
  const move = ev?.best || ev?.pv?.[0];
  if (!move) return '';
  try {
    return new Chess(fen).move(move).san;
  } catch {
    return '';
  }
}
export function measureGame(row, report, pgn) {
  const match = reportMatches(report, pgn) ? report : null;
  const drills = [];
  let measured = 0,
    accurate = 0;
  for (const turn of row.turns) {
    const { ply, fen, played, gap, choices } = turn;
    const before = match?.positions[ply],
      after = match?.positions[ply + 1];
    const cp = moveLoss(before, after, row.color === 'White' ? 'w' : 'b');
    const sign = row.color === 'White' ? 1 : -1;
    const mateSlip =
      before &&
      after &&
      ((after.kind === 'mate' &&
        sign * after.value < 0 &&
        !(before.kind === 'mate' && sign * before.value < 0)) ||
        (before.kind === 'mate' &&
          sign * before.value > 0 &&
          !(after.kind === 'mate' && sign * after.value > 0)));
    if (cp !== null) {
      measured++;
      if (cp < 50) accurate++;
    }
    const loss = mateSlip || cp >= 50;
    if (!gap && !loss) continue;
    const suggestion = loss ? engineMove(fen, before) : '';
    const solutions =
      suggestion && suggestion !== played ? [suggestion] : choices.filter((s) => s !== played);
    if (!solutions.length) continue;
    const kind = mateSlip ? 'Mate swing' : loss ? 'Engine loss' : 'Book recall';
    const key = 'game-' + fingerprint([row.color, positionId(fen), played].join('|'));
    drills.push({
      ...turn,
      key,
      kind,
      cp,
      solutions,
      engine: !!suggestion && suggestion !== played,
      game: row.id,
      opponent: row.opponent,
      name: row.name,
      color: row.color,
      end: row.end,
      depth: match?.depth,
    });
  }
  return {
    ...row,
    measured,
    accurate,
    drills,
    depth: match?.depth,
    complete: !!match && match.positions.length > row.plies,
  };
}

export function performance(rows) {
  const groups = new Map(),
    queue = new Map(),
    departures = new Map();
  for (const row of rows) {
    const id = JSON.stringify([row.name, row.color]);
    if (!groups.has(id))
      groups.set(id, {
        id,
        name: row.name,
        color: row.color,
        games: 0,
        win: 0,
        loss: 0,
        draw: 0,
        measured: 0,
        accurate: 0,
        own: 0,
        opponent: 0,
        errors: 0,
      });
    const g = groups.get(id);
    g.games++;
    g[row.result]++;
    g.measured += row.measured;
    g.accurate += row.accurate;
    if (row.exit) {
      const e = row.exit;
      if (e.owner === 'you') g.own++;
      else g.opponent++;
      const label = moveText([e.san], e.ply);
      const k = JSON.stringify([id, e.owner, label]);
      if (!departures.has(k))
        departures.set(k, { name: row.name, color: row.color, owner: e.owner, label, count: 0 });
      departures.get(k).count++;
    }
    for (const d of row.drills) {
      if (d.kind !== 'Book recall') g.errors++;
      if (!queue.has(d.key)) queue.set(d.key, { ...d, count: 0 });
      const group = queue.get(d.key);
      if (
        (group.kind === 'Book recall' && d.kind !== 'Book recall') ||
        (d.kind === group.kind && d.end > group.end)
      )
        Object.assign(group, d);
      group.count++;
    }
  }
  const ranking = [...groups.values()].map((g) => ({
    ...g,
    rate: g.win / g.games,
    accuracy: g.measured ? g.accurate / g.measured : null,
  }));
  ranking.sort((a, b) => b.games - a.games || b.rate - a.rate || a.name.localeCompare(b.name));
  return {
    ranking,
    departures: [...departures.values()].sort((a, b) => b.count - a.count),
    queue: [...queue.values()].sort(
      (a, b) =>
        b.count - a.count ||
        Number(a.kind === 'Book recall') - Number(b.kind === 'Book recall') ||
        (b.cp || 0) - (a.cp || 0) ||
        b.end - a.end,
    ),
  };
}
