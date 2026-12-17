import { Chess } from 'chess.js';
import { classics } from './study-library.mjs';
import { studyCards } from './tactics-cards.mjs';

// Teaching targets are indexed by full move and the featured player's colour.
// All boards and replies are reconstructed from the scores in Master games.
const course = (id, name, focus, question, plan, games) => ({ id, name, focus, question, plan, games });
const game = (ref, black, opening, openingPlies, notes, exercises = []) => ({
  ref,
  black,
  opening,
  openingPlies,
  notes,
  exercises,
});
export const courses = [
  course(
    'tal',
    'Mikhail Tal',
    'Attacking creativity',
    'What will a material investment actually buy?',
    'Compare a forcing move with a quiet one. Name the file, diagonal or square that the sacrifice opens.',
    [
      game(
        'tal-3',
        false,
        'Open Sicilian',
        13,
        'Put the queen behind the bishop, then consider castling long. Count the tempi until each side reaches the other king.',
      ),
      game(
        'tal-8',
        true,
        'King’s Indian setup',
        14,
        'Develop the kingside and look for a central break before starting a wing attack.',
      ),
    ],
  ),
  course(
    'fischer',
    'Bobby Fischer',
    'Precision & calculation',
    'Which forcing reply did you leave out?',
    'Calculate the whole sequence before moving the first piece. Check the material and king safety at the end.',
    [
      game(
        'fischer-1956',
        true,
        'Grünfeld setup',
        12,
        'Invite a broad centre and pressure it with the g7 bishop. Look for attacks on the queen while developing.',
        [
          [
            11,
            'Queen chase',
            'Find a knight move that attacks the queen and draws it away from the centre.',
            'Use the knight on b6.',
            'Na4 gains time on the queen. Exchanging on c3 then clears the way to take e4.',
          ],
          [
            17,
            'Beyond the queen',
            'The queen on b6 is under attack. Which bishop move creates a threat?',
            'Retreat the bishop from g4 to attack c4.',
            'Be6 lets White take the queen. Bxc4+ begins a sequence of checks that gives Black time to recover material.',
            3,
          ],
        ],
      ),
      game(
        'fischer-1963',
        true,
        'Grünfeld fianchetto',
        12,
        'Mirror the fianchetto and use open files after the central exchange.',
        [
          [
            14,
            'A knight invasion',
            'Which advanced square prepares a knight capture on f2?',
            'Start with the knight on e5.',
            'Nd3 puts pressure on f2. After Qc2, Nxf2 draws the king out.',
          ],
          [
            19,
            'Clear a diagonal',
            'How can a pawn move uncover a long diagonal towards g2?',
            'Clear the d5 square.',
            'The d-pawn advances with tempo. After Nxd4 the bishop develops to b7 with check.',
          ],
        ],
      ),
    ],
  ),
  course(
    'kasparov',
    'Garry Kasparov',
    'Initiative & outposts',
    'Can the opponent afford one quiet move?',
    'Trace the next two threats before starting a combination. When a check runs out, look for a piece that can join.',
    [
      game(
        'kasparov-1999',
        false,
        'Pirc · Be3 and Qd2',
        11,
        'Build the bishop and queen battery before committing your king. Compare the central break with a kingside pawn push.',
        [
          [
            24,
            'Open the fourth rank',
            'How can the rook invest itself to open a route for the queen?',
            'Remove the pawn on d4.',
            'Rxd4! draws the c-pawn off its file. Re7+ joins the chase before White recaptures on d4.',
            3,
          ],
          [
            30,
            'Keep the chase alive',
            'Choose which attacker should take the bishop on b7.',
            'Keep your queen free to visit f6.',
            'The rook takes on b7. After the queen comes to c4, White takes on f6 and prepares more checks.',
          ],
        ],
      ),
      game(
        'kasparov-1985',
        true,
        'Sicilian · early e6',
        10,
        'Use e6 and Nc6 to challenge the centre. Follow the route of the knight once d5 opens.',
        [
          [
            16,
            'A lasting outpost',
            'Find a protected advanced square that limits the white pieces.',
            'Jump from b4 into the third rank.',
            'Nd3 cuts across White’s first rank and restricts the rooks. Black then gains another tempo against the bishop.',
          ],
          [
            33,
            'Two knights, one threat',
            'How can Black attack the queen even if White takes on d3?',
            'First move the knight from f6.',
            'Ne4 attacks the queen on d2. Qxd3 permits Nf2+, forking the king and queen.',
          ],
        ],
      ),
    ],
  ),
  course(
    'karpov',
    'Anatoly Karpov',
    'Restriction & planning',
    'Which move would free your opponent?',
    'Identify the opponent’s best exchange, prevent it, then improve the piece doing the least work.',
    [
      game(
        'karpov-nice',
        false,
        'Closed Ruy Lopez',
        13,
        'Protect e4 with the rook. Prepare c3 and d4 while keeping the light-squared bishop active.',
        [
          [
            24,
            'Seal the file',
            'How can White stop the opposing rooks from contesting the a-file?',
            'Use the bishop as a blockade.',
            'Ba7 interferes with the rook on a8. White can now reorganize behind the bishop without trading the heavy pieces.',
          ],
          [
            37,
            'Make room',
            'How can both rooks change ranks while staying on the a-file?',
            'Lift the front rook first.',
            'Ra3 frees a2 for its partner. The rooks can later support threats on the other wing.',
          ],
        ],
      ),
      game(
        'karpov-moscow',
        false,
        'Sicilian Dragon · long castle',
        13,
        'Support the centre with f3 and prepare the queen and bishop for a kingside attack.',
        [
          [
            19,
            'An extra defender',
            'Which rook can protect the third rank before the pawn advance?',
            'Start from d1.',
            'Rd3 adds lateral coverage before g5. The rook can return to the centre on d5.',
          ],
          [
            24,
            'Right moment to break',
            'Open a route to the king by attacking f6.',
            'Advance the central e-pawn.',
            'e5 creates pressure on f6. After the exchange, exf6 clears the way for Qxh7+.',
          ],
        ],
      ),
    ],
  ),
  course(
    'capablanca',
    'José Raúl Capablanca',
    'Endgames & simplicity',
    'Where should your king be three moves from now?',
    'Put the rook on an active file, identify the outside passer and make the enemy king choose between two tasks.',
    [
      game(
        'capablanca-1924',
        false,
        'Dutch Defense · Bg5',
        11,
        'Develop outside the pawn chain with Bg5. Prepare the centre without obstructing the c-pawn.',
        [
          [
            30,
            'The seventh rank',
            'Which entry square makes the rook most active?',
            'Use the open h-file.',
            'Rh7 targets the seventh rank and ties pieces down. The g-pawn now has support for its advance.',
          ],
          [
            35,
            'An active king',
            'The c3 pawn may fall. What is the shortest king route to the kingside?',
            'The first stop is on the g-file.',
            'Kg3 allows a check, but Kh4 brings the king alongside its own passer. The rook stays active.',
          ],
        ],
      ),
      game(
        'capablanca-1918',
        false,
        'Ruy Lopez · Marshall Attack',
        17,
        'Learn the central pawn capture and track Black’s attacking pieces before trying to keep the pawn.',
        [
          [
            15,
            'Central resistance',
            'A queen and knight threaten the kingside. How can the centre help?',
            'Clear d2 for the bishop.',
            'd4 opens the bishop on c1 and challenges the centre. After Nxf2 the rook moves to e2.',
          ],
          [
            30,
            'Create a passer',
            'Which capture creates a dangerous advanced pawn?',
            'Exchange the a-pawn onto the b-file.',
            'axb5 creates the potential for b6. The rook then joins from a6 to support the queenside advance.',
          ],
        ],
      ),
    ],
  ),
  course(
    'carlsen',
    'Magnus Carlsen',
    'Practical conversion',
    'Which small advantage can survive an exchange?',
    'Keep the rook active and improve the king. Create a second target when the opponent can hold the first.',
    [
      game(
        'carlsen-g5',
        false,
        'English to Semi-Slav',
        9,
        'Start on the flank, then occupy the centre with d4 and e4. Watch the checks on b4.',
        [
          [
            41,
            'Exchange into activity',
            'How can White remove the intruding rook and enter the ending with check?',
            'Capture on b3 before taking on e5.',
            'Rxb3 makes the bishop recapture. Rxe5+ then leaves White with an active rook and a tempo.',
          ],
          [
            52,
            'Outside runner',
            'Which pawn can run while Black collects e5?',
            'Choose the pawn farthest from the black king.',
            'a4 and a5 make the black king chase a distant threat. The rook can help from the seventh rank.',
          ],
        ],
      ),
      game(
        'carlsen-g6',
        true,
        'Berlin Defense',
        10,
        'Challenge e4 with the knight, develop the bishop actively and castle early against d3.',
        [
          [
            46,
            'Release the rook',
            'Where should the rook go before the f-pawn advances?',
            'Leave the seventh rank and protect the queenside.',
            'Rb6 protects b5 and prepares counterplay. When the white rook attacks c5, Black replies with f5.',
          ],
          [
            57,
            'Walk into the checks',
            'How can the king approach the passing pawns while escaping the rook check?',
            'Step towards the f-pawn.',
            'Kf4 and Ke3 put the king close to the promotion route. The advance of the f-pawn now comes with king support.',
          ],
        ],
      ),
    ],
  ),
  course(
    'petrosian',
    'Tigran Petrosian',
    'Defense & prophylaxis',
    'What is the opponent threatening next?',
    'Name the pawn break you want to prevent. Compare material with the value of a secure blockade.',
    [
      game(
        'petrosian-1953',
        true,
        'Nimzo-Indian Defense',
        12,
        'Use the bishop pin to influence e4. Challenge d4 before White can build a mobile centre.',
        [
          [
            25,
            'Block the centre',
            'How can Black control the light squares by giving up an exchange?',
            'Move the rook from e7 onto the bishop’s diagonal.',
            'Re6 blocks the e-pawn and clears e7 for the knight. Even if the rook falls, the knight can reach d5.',
          ],
          [
            29,
            'Invite a trade',
            'Which bishop move encourages the rook to give back the exchange?',
            'Look for a protected post on the third rank.',
            'Bd3 tempts Rxd3. After cxd3 the position simplifies and the queenside pawns become the next source of play.',
          ],
        ],
      ),
      game(
        'petrosian-1966',
        false,
        'Réti · double centre',
        13,
        'Prepare the kingside before committing to d4. Check how the d-pawn restricts the knight on c6.',
        [
          [
            21,
            'Control before material',
            'Should you save the rook or centralize the knight?',
            'The knight on d1 has a better square.',
            'Ne3 allows Bxf1. After Rxf1 the remaining rook has an active file and the knight controls important squares.',
          ],
          [
            24,
            'Remove the attacker',
            'How can White neutralize the knight on f4 and activate the bishop?',
            'Offer the last rook.',
            'Rxf4 removes the knight. After the black rook recaptures, Be6+ gains time and the white knight heads to e4.',
          ],
        ],
      ),
    ],
  ),
  course(
    'morphy',
    'Paul Morphy',
    'Development & open lines',
    'Which piece can join with tempo?',
    'Develop quickly, open the centre and keep the opposing king from finding safety. Count active pieces before offering material.',
    [
      game(
        'opera-1858',
        false,
        'Philidor · central break',
        9,
        'Strike d4 before Black consolidates. Bring the queen out only when it serves a concrete purpose.',
        [
          [
            10,
            'The uncastled king',
            'Which knight offer opens a diagonal with check?',
            'Use the knight from c3.',
            'Nxb5 removes a blocker. After cxb5 the bishop recaptures with check, keeping the black king in the centre.',
          ],
          [
            16,
            'Last defender',
            'How can you clear the d-file for the rook?',
            'Tempt the knight away from d7 with a queen check.',
            'Qb8+ forces the knight to capture. The rook then reaches d8 with mate.',
          ],
        ],
      ),
      game(
        'morphy-1857',
        true,
        'Four Knights · Bc5',
        10,
        'Use open central files while the bishops point towards the kingside.',
        [
          [
            17,
            'Open the g-file',
            'What sacrifice drags a pawn away from its defensive role?',
            'Look at the piece on f3.',
            'Qxf3 tempts the g-pawn to capture. The rook swings to g6 with check and the bishop joins on h3.',
            3,
          ],
          [
            22,
            'Change the bishop’s line',
            'Find the check that makes the king return to g1.',
            'Use the bishop on f3.',
            'Bg2+ drives the king back. Bh3+ keeps the initiative while the other bishop prepares to take on f2.',
          ],
        ],
      ),
    ],
  ),
];

const byGame = new Map(classics.map((g) => [g.id, g]));
const indexed = new Map();
function history(id) {
  if (!indexed.has(id)) {
    const c = new Chess();
    c.loadPgn(byGame.get(id).pgn);
    indexed.set(id, c.history({ verbose: true }));
  }
  return indexed.get(id);
}
export const programGames = (course) => course.games.map((g) => byGame.get(g.ref));
export function openings(course) {
  return course.games.map((g) => {
    const prefix = history(g.ref).slice(0, g.openingPlies);
    const line = prefix.map((m, i) => (i % 2 ? '' : i / 2 + 1 + '. ') + m.san).join(' ');
    return {
      name: g.opening,
      color: g.black ? 'Black' : 'White',
      against: g.black ? prefix[0].san : prefix[1].san,
      match: g.opening.split(' · ')[0],
      line,
      notes: g.notes,
      level: 0,
    };
  });
}
export const sameLine = (a, b) =>
  a.color === b.color &&
  typeof a.line === 'string' &&
  typeof b.line === 'string' &&
  a.line.replace(/\d+\.|\s+/g, '') === b.line.replace(/\d+\.|\s+/g, '');
let catalog;
export function academyCards() {
  if (!catalog)
    catalog = courses.flatMap((course) =>
      course.games.flatMap((g) =>
        g.exercises.map(([move, title, prompt, hint, lesson, count = 2]) => {
          const start = 2 * (move - 1) + Number(g.black),
            line = history(g.ref).slice(start, start + 2 * count - 1);
          return {
            id: 'a:' + g.ref + '-' + move,
            master: course.id,
            kind: 'academy',
            title,
            ref: g.ref,
            source: byGame.get(g.ref).title,
            fen: line[0].before,
            moves: line.map((m) => m.lan),
            prompt,
            hint,
            lesson,
          };
        }),
      ),
    );
  return catalog;
}
export function programCards(course) {
  return course.id === 'tal'
    ? studyCards().filter((c) => c.kind === 'tal')
    : academyCards().filter((c) => c.master === course.id);
}
export const blankAcademy = () => ({ active: '', read: [] });
export function validateAcademy(a) {
  if (a === undefined) return blankAcademy();
  if (
    !a ||
    !(a.active === '' || courses.some((c) => c.id === a.active)) ||
    !Array.isArray(a.read) ||
    new Set(a.read).size !== a.read.length ||
    !a.read.every((id) => courses.some((c) => c.games.some((g) => g.ref === id)))
  )
    throw Error('Invalid academy progress');
  return { active: a.active, read: a.read };
}
export function progress(s, course, now = Date.now()) {
  const cards = programCards(course);
  let runs = 0,
    clean = 0,
    due = 0,
    assisted = 0;
  const status = cards.map((card) => {
    const review = s.tactics.reviews[card.id],
      legacy = card.kind === 'tal' ? s.tal.records[card.ref] : null;
    const matched = review ? review.streak > 0 : !!legacy?.clean;
    runs += Math.max(review?.count || 0, legacy?.runs || 0);
    clean += Number(matched);
    if (!matched && (review || legacy)) assisted++;
    const ready = review?.due <= now;
    due += Number(ready);
    return { card, matched, ready, review, seen: !!(review || legacy) };
  });
  const next = status.find((x) => x.ready) || status.find((x) => !x.matched);
  const read = course.games.filter((g) => s.academy.read.includes(g.ref)).length;
  const added = openings(course).filter((line) => s.repertoire.some((r) => sameLine(r, line))).length;
  return { status, runs, clean, assisted, due, next, read, added, total: cards.length };
}
