import { Chess } from 'chess.js';
import { drills, motifs } from './tal-lessons.mjs';
import { drillData, uci } from './tal-model.mjs';
import { fingerprint, reportMatches } from './engine-model.mjs';
import { criticalMoves } from './advanced-model.mjs';

export const plans = ['Sacrifice material', 'Launch an attack', 'Improve the position', 'Defend', 'Simplify'];
const twin = '3r2k1/pp3ppp/8/8/8/3q4/PP2QPPP/4R1K1 ';

// Each plan has a specific candidate. The key is the teaching move among these
// five, never a claim that it is the only move or a prediction of Tal's style.
// A string without spaces identifies a position in the bundled study scores.
export const decisions = [
  [
    'gift',
    'gift',
    'Bxh7+ h5 O-O g3 dxc5',
    0,
    'Check the route from f3 to g5 and count the defenders of h7.',
    'The knight on d7 cannot cover h7. If the king takes the bishop, Ng5+ forces it to move and the queen can join on h5. Also examine the king declining the offer.',
  ],
  [
    'alarm',
    'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3',
    'b5 Nf6 Bc5 g6 d5',
    3,
    'Which pawn do the queen and bishop both attack?',
    'White threatens Qxf7 mate. Moving the g-pawn to g6 blocks the diagonal and attacks the queen. Nf6 attacks her too, but leaves the mating square open.',
  ],
  [
    'rook',
    'lift',
    'Rxh6+ Qh5 Rf3 Kh1 Rxa6',
    2,
    'The king has shelter for now. Find a route for the second rook.',
    'Rf3 brings the last rook towards the king via the third rank. The immediate Rxh6+ gives the knight on g8 a capture before the other rook can help.',
  ],
  [
    'reverse',
    twin + 'b - - 0 31',
    'Qd1 Qg3 Re8 h6 Qxe2',
    4,
    'Both back ranks are weak. Calculate to the end of the apparent queen trade.',
    'Take the queen. After Qxe2, Rxe2 allows Rd1+ followed by mate. The white rook cannot both recapture and guard the back rank.',
  ],
  [
    'air',
    '3r2k1/pp3ppp/8/8/4P3/8/1R3PPP/6K1 w - - 0 22',
    'Rd2 e5 Rb4 f4 Rxb7',
    3,
    'Try passing the move. What would Black do on the first rank?',
    'Rd1 would be mate. Moving the f-pawn gives your king f2 and supports e5. Grabbing b7 loses immediately. Other moves creating an escape may work too.',
  ],
  [
    'shell',
    'shield',
    'Nxh6+ Ne7+ Rfe1 Kh1 Bxb7',
    0,
    'Which capture removes a pawn with check and tempts the next one forward?',
    'Nxh6+ tears at the shelter. After gxh6 the queen can climb the g6 diagonal from c2. Calculate the king retreat as well as the capture.',
  ],
  [
    'centre',
    'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
    'Bxf7+ Ng5 c3 Kf1 Bd5',
    2,
    'Which pawn move prepares a supported d4?',
    'c3 prepares d4 against the bishop on c5. Bxf7+ drags out the king but no second white attacker can immediately join with a forcing move.',
  ],
  [
    'front',
    twin + 'w - - 0 31',
    'Qe8+ Qh5 Rd1 h3 Qxd3',
    0,
    'Look for a check that pulls the only back-rank defender off its file.',
    'Qe8+ forces Rxe8. The rook on e1 then delivers Rxe8 mate. The direct queen capture wins material but misses the forced finish.',
  ],
  [
    'counter',
    'counter',
    'Rxc3 f3 Re8 Kh8 Qxd2',
    1,
    'One pawn can attack both a queen and a bishop.',
    'The pawn on f3 forks e2 and g2. Black creates a threat while the queen on b2 is under attack. Compare the immediate queen exchange with the new passed pawn.',
  ],
  [
    'ladder',
    'entry',
    'Rxe3 Qa4+ Re2 h3 Qxa7',
    1,
    'Black threatens mate on g2. Keep the opponent answering checks.',
    'Qa4+ gives White a forcing attack before the queen on e4 can reach g2. Capturing the bishop with the rook allows Qxg2 mate.',
  ],
  [
    'guard',
    'rnbq1rk1/pp2bppp/4pn2/2pp4/3P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 1 8',
    'Bxh7+ Ng5 Bf4 g3 dxc5',
    4,
    'Does the king have to capture on h7? Trace the knight on f6.',
    'Black is a pawn ahead and the f6 knight covers h7. Bxh7+ can simply be met by Nxh7. Capturing on c5 recovers a pawn for now and reduces pressure on d4.',
  ],
  [
    'tempo',
    'tempo',
    'Qd8+ Bd6 Re1 Kb1 Rxd1',
    1,
    'Can the bishop move to safety while attacking something more valuable?',
    'Bd6 attacks the queen on c7 and keeps the bishop alive. Grabbing the knight on d1 first gives Black time to take the bishop on e7.',
  ],
];

let studies;
export function studyCards() {
  if (studies) return studies;
  const tal = drills.map((d) => {
    const line = drillData(d).line;
    return {
      id: 't:' + d.id,
      kind: 'tal',
      title: motifs[d.motif][0],
      source: d.game.title,
      fen: line[0].before,
      moves: line.map(uci),
      hint: d.hint,
      prompt: d.prompt,
      lesson: d.lesson,
      ref: d.id,
    };
  });
  const choices = decisions.map(([id, origin, options, key, hint, lesson], i) => {
    const study = tal.find((t) => t.ref === origin);
    const fen = study?.fen || origin;
    const candidates = options
      .split(' ')
      .map((san) => ({ san, move: uci(new Chess(fen).move(san, { strict: true })) }));
    return {
      id: 'd:' + id,
      kind: 'decision',
      title: 'Decision ' + String(i + 1).padStart(2, '0'),
      source: study?.source || 'Illustrative position',
      goal: ['alarm', 'air', 'guard'].includes(id)
        ? 'Find a defense'
        : ['front', 'reverse', 'ladder', 'shell'].includes(id)
          ? 'Convert an advantage'
          : 'Find an alternative',
      fen,
      moves: [candidates[key].move],
      candidates,
      key,
      hint,
      lesson,
      prompt: 'Choose a plan and its move. Look for the strongest reply.',
    };
  });
  // Mix the two sources even on an installation without saved reports.
  studies = tal.flatMap((t, i) => (choices[i] ? [choices[i], t] : [t]));
  return studies;
}

export function personalId(row) {
  return 'p:' + fingerprint(row.id) + ':' + fingerprint(row.fen);
}
export function personalCard(row) {
  try {
    const board = new Chess(row.fen);
    if (board.isGameOver()) return null;
    const move = board.move(row.best);
    if (uci(move) !== row.best || move.san === row.played) return null;
    const relative = row.before.value * (move.color === 'w' ? 1 : -1);
    return {
      id: personalId(row),
      kind: 'personal',
      ref: row.id,
      gameId: row.game.id,
      title: 'vs ' + row.game.opponent + ' · ' + move.before.split(' ')[5] + (move.color === 'b' ? '…' : '.'),
      source: row.game.opening,
      fen: row.fen,
      moves: [row.best],
      played: row.played,
      goal:
        relative >= 150
          ? 'Convert an advantage'
          : relative <= -100
            ? 'Find a defense'
            : 'Find an alternative',
      loss: row.loss,
      prompt: 'Find the move from your saved Stockfish report.',
      hint: 'Try the piece on ' + move.from + '.',
      lesson:
        'In the game you played ' +
        row.played +
        '. The saved line at depth ' +
        row.depth +
        ' starts with ' +
        move.san +
        '. Other moves may work too.',
    };
  } catch {
    return null;
  }
}
// A stale or partial report is usable only for its matching, evaluated plies.
export function personalCards(games, reports = {}) {
  const rows = [];
  for (const g of games) {
    const r = reports[g.id];
    if (!g.pgn || !reportMatches(r, g.pgn)) continue;
    try {
      const c = new Chess();
      c.loadPgn(g.pgn);
      const h = c.history({ verbose: true });
      if (!h.length) continue;
      const data = { moves: h.map((m) => m.san), fens: [h[0].before, ...h.map((m) => m.after)] };
      rows.push(...criticalMoves(g, r, data));
    } catch {
      continue;
    }
  }
  return rows
    .sort((a, b) => b.loss - a.loss)
    .map(personalCard)
    .filter(Boolean);
}
