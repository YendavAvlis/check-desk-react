import { Chess } from 'chess.js';
import { openingBook } from './opening-book.mjs';
import { dueStatus } from './repertoire-model.mjs';

export const italianExtension = {
  name: 'Italian Game',
  color: 'White',
  id: 'italian',
  match: 'Italian',
  against: '1…e5',
  lines: [
    {
      name: 'Early d6 · Central challenge',
      turn: 4,
      line: '1. e4 e5 2. Nf3 Nc6 3. Bc4 d6 4. d4 exd4 5. Nxd4',
      notes:
        'Black has spent a tempo supporting e5. Use it to open the centre with d4 and develop the knight on d4.',
    },
  ],
};
export const families = [...openingBook, italianExtension];
export const pools = [
  { id: 'italian-mix', label: 'Italian & Evans', color: 'White', ids: ['italian', 'evans'] },
  { id: 'vienna-mix', label: 'Vienna Gambit & System', color: 'White', ids: ['vienna-gambit', 'vienna-system'] },
  ...openingBook.map((f) => ({ id: f.id, label: f.name, color: f.color, ids: [f.id] })),
  {
    id: 'black-mix',
    label: 'All Black openings',
    color: 'Black',
    ids: openingBook.filter((f) => f.color === 'Black').map((f) => f.id),
  },
  {
    id: 'tal-mix',
    label: 'Tal’s seven defences',
    color: 'Black',
    ids: openingBook.filter((f) => f.color === 'Black' && !['modern', 'pirc', 'norwegian', 'pterodactyl', 'tiger'].includes(f.id)).map((f) => f.id),
  },
  { id: 'jobava-centre', label: 'Jobava · c7 and the centre', color: 'White', ids: ['jobava'], chapters: [1,2,4] },
  { id: 'jobava-bishop', label: 'Jobava · …Bf5 and …c6', color: 'White', ids: ['jobava'], chapters: [3,5] },
  { id: 'jobava-indian', label: 'Jobava · …g6 and …Bb4', color: 'White', ids: ['jobava'], chapters: [6,7] },
  { id: 'jobava-games', label: 'Jobava · Model games', color: 'White', ids: ['jobava'], chapters: [8] },
  { id: 'pirc-classical', label: 'Pirc · Setup & Classical', color: 'Black', ids: ['pirc'], chapters: [1, 2] },
  { id: 'pirc-150', label: 'Pirc · 150 Attack', color: 'Black', ids: ['pirc'], chapters: [3] },
  { id: 'pirc-austrian', label: 'Pirc · Austrian Attack', color: 'Black', ids: ['pirc'], chapters: [4] },
  { id: 'pirc-chinese', label: 'Pirc · Chinese Attack', color: 'Black', ids: ['pirc'], chapters: [5] },
  { id: 'pirc-bc4', label: 'Pirc · Early Bc4', color: 'Black', ids: ['pirc'], chapters: [6] },
  { id: 'pterodactyl-replies', label: 'Pterodactyl · 4.c4 or 4.dxc5', color: 'Black', ids: ['pterodactyl'], chapters: [2, 3] },
  { id: 'norwegian-setup', label: 'Norwegian Rat · Setup & mainline', color: 'Black', ids: ['norwegian'], chapters: [1, 2, 3, 9] },
  { id: 'norwegian-gambit', label: 'Norwegian Gambit · 4.Be2', color: 'Black', ids: ['norwegian'], chapters: [4] },
  { id: 'norwegian-f4', label: 'Norwegian Rat · 4.Nc3 and 5.f4', color: 'Black', ids: ['norwegian'], chapters: [5] },
  { id: 'norwegian-games', label: 'Norwegian Rat · Model games', color: 'Black', ids: ['norwegian'], chapters: [6, 7, 8] },
  ...[
    ['austrian', 'Austrian & Pirc', [1, 2]],
    ['dragon', 'Flexible Dragon', [3, 4]],
    ['hippo', 'Hippo & Classical', [5, 6]],
    ['bishops', 'Bg5 & Bc4', [7, 8]],
    ['other', 'Fianchetto, c3 & sidelines', [9, 10, 11]],
    ['averbakh', 'Averbakh', [12]],
  ].map(([id, title, chapters]) => ({
    id: 'tiger-' + id, label: 'Tiger · ' + title, color: 'Black', ids: ['tiger'], chapters,
  })),
  { id: 'modern-e4', label: 'Modern · 1.e4', color: 'Black', ids: ['modern'], starts: ['e4'] },
  { id: 'modern-d4', label: 'Modern · 1.d4', color: 'Black', ids: ['modern'], starts: ['d4'] },
  { id: 'modern-flank', label: 'Modern · 1.c4 and 1.Nf3', color: 'Black', ids: ['modern'], starts: ['c4', 'Nf3'] },
];
let cached;
export function bookRows() {
  if (!cached)
    cached = families.flatMap((f) =>
      f.lines.map((branch) => {
        // The shipped, numbered SAN is checked by strict replay in the test suite.
        const moves = branch.line.replace(/\d+\.\s*/g, '').split(' ');
        return { family: f, branch, moves, key: f.color + ':' + moves.join(' ') };
      }),
    );
  return cached;
}
export function mastery(record) {
  // Five clean attempts are needed to reach 100%. Empty slots carry no credit.
  return 20 * (record?.history || []).slice(-5).filter((a) => a.perfect).length;
}
export function inPool(pool, row) {
  return pool.ids.includes(row.family.id)
    && (!pool.starts || pool.starts.includes(row.moves[0]))
    && (!pool.chapters || pool.chapters.includes(row.branch.chapter));
}
export function poolRows(id, index, now = Date.now()) {
  const pool = pools.find((f) => f.id === id) || pools[0];
  return bookRows()
    .filter((row) => inPool(pool, row))
    .map((row) => {
      const record = index.get(row.key)?.record;
      const status = dueStatus(record, row.key, now);
      return { ...row, mastery: mastery(record), record, status };
    });
}
export function branches(rows, history) {
  const compatible = rows.filter((r) => history.every((move, i) => r.moves[i] === move));
  const choices = [...new Set(compatible.map((r) => r.moves[history.length]).filter(Boolean))];
  return { choices, compatible, completed: compatible.find((r) => r.moves.length === history.length) };
}
// Give each distinct reply a chance. The weakest continuation under that
// reply sets its weight, so a popular line never crowds out a rare defence.
export function replyFor(rows, history, random = Math.random) {
  const { choices, compatible } = branches(rows, history);
  if (!choices.length) return null;
  const weights = choices.map((move) =>
    Math.max(
      ...compatible
        .filter((r) => r.moves[history.length] === move)
        .map((r) => 1 + (100 - r.mastery) / 50 + (r.status === 'Due' ? 2 : 0)),
    ),
  );
  let n = random() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < choices.length; i++) {
    n -= weights[i];
    if (n < 0) return choices[i];
  }
  return choices.at(-1);
}
export function playRound(rows, history, side, random = Math.random) {
  const moves = [...history];
  const { completed, choices } = branches(rows, moves);
  if (!choices.length && !completed) throw Error('Unexpected opening position');
  // Some short beginner lines are also prefixes of the deeper lines.
  if (completed && (!choices.length || random() < 0.22)) return { moves, completed };
  if ((moves.length % 2 === 0 ? 'White' : 'Black') !== side) {
    const reply = replyFor(rows, moves, random);
    if (reply) moves.push(reply);
  }
  return { moves, completed: undefined };
}
export function moveText(moves, offset = 0) {
  return moves
    .map((m, i) => {
      const ply = i + offset,
        number = Math.floor(ply / 2) + 1;
      return (ply % 2 === 0 ? number + '. ' : i === 0 ? number + '… ' : '') + m;
    })
    .join(' ');
}

export const traps = [
  {
    id: 'shilling',
    title: 'The poisoned e5 pawn',
    setup: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Nd4',
    mistake: 'Nxe5',
    punish: 'Qg5 Nxf7 Qxg2 Rf1 Qxe4+ Be2 Nf3#',
    safe: 'Nxd4 exd4 O-O',
    why: 'The queen hits e5 and g2 together. If the knight chases the rook on h8, Black can attack the exposed king.',
    avoid:
      'Exchange the advanced knight first. After the pawn recaptures, castle and prepare to challenge d4.',
  },
  {
    id: 'pin',
    title: 'An expensive queen',
    setup: '1. e4 e5 2. Nf3 d6 3. Bc4 Bg4 4. Nc3 g6 5. Nxe5',
    mistake: 'Bxd1',
    punish: 'Bxf7+ Ke7 Nd5#',
    safe: 'dxe5 Qxg4',
    why: 'Taking the queen gives White two forcing moves. The bishop on f7 drives the king to e7, where the other knight delivers mate.',
    avoid: 'Capture the e5 knight. White can take the bishop on g4, but the mating attack has gone.',
  },
  {
    id: 'liver',
    title: 'The exposed king on f7',
    setup: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 d5 5. exd5',
    mistake: 'Nxd5',
    punish: 'Nxf7 Kxf7 Qf3+ Ke6 Nc3',
    safe: 'Na5 Bb5+ c6 dxc6 bxc6',
    why: 'The sacrifice draws the king out. Qf3+ attacks d5, and Nc3 brings another attacker to that square.',
    avoid:
      'Attack the c4 bishop with the knight on a5. Answer the bishop check with c6 and gain time to develop.',
  },
  {
    id: 'elephant',
    title: 'The apparent pin',
    setup: '1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. Bg5 Nbd7 5. cxd5 exd5',
    mistake: 'Nxd5',
    punish: 'Nxd5 Bxd8 Bb4+ Qd2 Bxd2+ Kxd2 Kxd8',
    safe: 'e3 Be7 Nf3',
    why: 'The bishop check on b4 forces the queen to block. Black recovers the queen and emerges a piece ahead for a pawn.',
    avoid: 'Support the centre and develop the kingside. The pin on f6 does not win the pawn.',
  },
  {
    id: 'vienna-gambit',
    title: 'Vienna Gambit · Two knights under fire',
    setup: '1. e4 e5 2. Nc3 Nf6 3. f4',
    mistake: 'Nc6',
    punish: 'fxe5 Nxe5 d4 Ng6 e5',
    safe: 'd5 fxe5 Nxe4',
    why: 'After the exchange on e5, d4 drives back the first knight. The e-pawn then attacks the knight on f6. White gains space with each threat.',
    avoid: 'Challenge e4 with d5 immediately. If White takes on e5, the f6-knight can take on e4.',
  },
  {
    id: 'vienna-system',
    title: 'Vienna System · The h4 check',
    setup: '1. e4 e5 2. Nc3 Nc6 3. Bc4 Bc5 4. d3 d6',
    mistake: 'f4',
    punish: 'Bxg1 Rxg1 Qh4+',
    safe: 'Nge2 Nf6 O-O',
    why: 'Moving the f-pawn opens the bishop’s route to g1 and the queen’s diagonal to e1. After the rook recaptures, White loses kingside castling rights and faces a check.',
    avoid: 'Move the g1-knight to e2 and castle. Keep f2 occupied while the king stays on e1 and Black’s queen can reach h4.',
  },
  {
    id: 'modern-f7',
    title: 'Modern Defence · The f7 warning',
    setup: '1. e4 g6 2. d4 Bg7 3. Nc3 d6 4. Bc4 a6 5. Qf3',
    mistake: 'b5',
    punish: 'Qxf7+',
    safe: 'e6 Nge2 b5',
    why: 'The queen on f3 and bishop on c4 both aim at f7. Qxf7+ forces the king to d7 and costs Black castling rights.',
    avoid: 'Block the diagonal with …e6 before expanding on the queenside.',
  },
  {
    id: 'jobava-queen',
    title: 'Jobava London · The queen raid',
    setup: '1. d4 d5 2. Nc3 Nf6 3. Bf4 c5 4. e3 e6 5. Nb5',
    mistake: 'Qa5+',
    punish: 'b4 Qxb4+ c3 Qb2 Rb1 Qxa2 Nc7+',
    safe: 'Na6 c3 Be7',
    why: 'White blocks with b4 and then c3, attacking the queen twice. If the queen keeps taking pawns, Nc7+ forks the king and the a8-rook. The bishop on f4 guards c7.',
    avoid: 'Cover c7 with …Na6 first. After c3, develop the bishop to e7 to prepare castling.',
    url: 'https://lichess.org/study/u9MrHDFP/FHFCMMZh',
  },
  {
    id: 'jobava-fork',
    title: 'Jobava London · Recover the queen',
    setup: '1. d4 Nf6 2. Nc3 d5 3. Bf4 c5 4. e3 cxd4 5. exd4',
    mistake: 'Nc6',
    punish: 'Nb5 e5 Bxe5 Nxe5 dxe5 Ng4 Qxd5 Qxd5 Nc7+ Kd7 Nxd5',
    safe: 'a6 Bd3 Nc6',
    why: 'The early knight move permits Nb5. In this line White takes on d5 with the queen because Nc7+ forks the king on e8 and the queen on d5. After the king moves, Nxd5 recovers the queen.',
    avoid: 'Play …a6 before …Nc6. Removing the b5-square prevents the fork in this sequence.',
    url: 'https://lichess.org/study/u9MrHDFP/P73xA2Sk',
  },
  {
    id: 'pirc-g5',
    title: 'Pirc Defence · The knight escapes',
    setup: '1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. Be2 Bg7 5. g4 d5',
    mistake: 'g5',
    punish: 'Nxe4 Nxe4 dxe4',
    safe: 'e5 Ne4 Nxe4',
    why: 'The g-pawn chases the knight, but e4 is available. After the knights trade, the d5-pawn recaptures on e4 and Black has won a central pawn.',
    avoid: 'Advance e5 to save the pawn and attack f6 at the same time. If the knight jumps to e4, White can exchange it without surrendering the e-pawn.',
    url: 'https://lichess.org/study/ymPbIxwI/H3vohCIF',
  },
];
export function trapLine(trap, defend) {
  const b = new Chess();
  b.loadPgn(trap.setup, { strict: true });
  if (!defend) b.move(trap.mistake, { strict: true });
  const setup = b.history(),
    color = b.turn() === 'w' ? 'White' : 'Black';
  const moves = (defend ? trap.safe : trap.punish).split(' ');
  return { setup, moves, color, key: 'trap-' + trap.id + (defend ? '-avoid' : '-punish') };
}

export function explainReply(fen, pv) {
  if (!pv?.length) return '';
  const names = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
  try {
    const b = new Chess(fen),
      m = b.move(pv[0]);
    if (b.isCheckmate()) return m.san + ' ends the game immediately.';
    if (m.captured)
      return (
        m.san + ' takes your ' + names[m.captured] + ' on ' + m.to + (b.inCheck() ? ' with check.' : '.')
      );
    if (b.inCheck()) return m.san + ' gives check, forcing you to answer before continuing your plan.';
    const target = b
      .board()
      .flat()
      .find(
        (p) =>
          p &&
          p.color !== m.color &&
          ['q', 'r', 'b', 'n'].includes(p.type) &&
          b.attackers(p.square, m.color).includes(m.to),
      );
    if (target)
      return (
        m.san +
        ' attacks your ' +
        names[target.type] +
        ' on ' +
        target.square +
        '. Check whether it needs protection.'
      );
    if (m.isKingsideCastle() || m.isQueensideCastle())
      return m.san + ' moves the king to safety and brings a rook closer to the centre.';
    if (['d4', 'e4', 'd5', 'e5'].includes(m.to))
      return m.san + ' contests the centre. Check what changes on the adjacent files.';
    return 'Compare the position after ' + m.san + ' with the engine line before choosing your plan.';
  } catch {
    return '';
  }
}
