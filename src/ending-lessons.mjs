import { createCourse } from './silman-course.mjs';
// Original teaching positions. Each pair gives one player decision and, when
// present, one illustrative defence. The live board accepts other plans.
function lesson(id, group, title, goal, short, idea, steps) {
  const fen = short + ' - - 0 1';
  const moves = steps.flatMap(([line]) => line.split(' '));
  return {
    id,
    group,
    title,
    goal,
    fen,
    idea,
    moves,
    steps: steps.map(([, why]) => why),
    color: short.endsWith('w') ? 'White' : 'Black',
  };
}
export const endings = [
  lesson(
    'ladder',
    'Mating patterns',
    'The rook ladder',
    'win',
    '4k3/8/8/8/8/R7/1R6/4K3 w',
    'Use one rook to take away a rank and the other to deliver mate. Keep the rooks far from the king.',
    [
      ['Ra7 Kd8', 'Cut off the seventh rank with the a-rook. The king can only move along the back rank.'],
      ['Rb8#', 'The second rook checks along the eighth rank. The first rook closes all three exits.'],
    ],
  ),
  lesson(
    'queen',
    'Mating patterns',
    'Bring the king closer',
    'win',
    '8/8/8/8/4q3/4k3/8/6K1 b',
    'The queen can restrict the king alone. To finish, bring your own king close enough to protect the mating square.',
    [
      ['Kf3 Kh2', 'Approach on f3. The black king now protects g2.'],
      ['Qg4 Kh1', 'The queen on g4 cuts off the g-file and controls h3. The king has one square.'],
      ['Qg2#', 'The queen covers the escape squares and the king on f3 protects her.'],
    ],
  ),
  lesson(
    'bishops',
    'Mating patterns',
    'Two bishops in the corner',
    'win',
    '7k/8/5K2/8/4BB2/8/8/8 w',
    'Opposite-coloured bishops can cover neighbouring diagonals. Use the king to hold the edge.',
    [
      ['Kg6 Kg8', 'Stop the king escaping down the h-file.'],
      ['Bh6 Kh8', 'The bishop on h6 covers f8, sending the king back.'],
      ['Bg7+ Kg8', 'Drive the king onto the light square g8.'],
      ['Bd5#', 'The bishop on d5 checks along the diagonal. Its partner guards f8 and h8.'],
    ],
  ),
  lesson(
    'tempo',
    'Pawn technique',
    'Save a pawn tempo',
    'win',
    '4k3/8/4K3/8/4P3/8/8/8 w',
    'Use a spare pawn move to pass the turn. Keep the king ahead of the pawn until the path is clear.',
    [
      ['e5 Kf8', 'The pawn advances while your king holds the opposition. Black must step aside.'],
      ['Kd7 Kf7', 'Enter on the other side and control the promotion square.'],
      ['e6+ Kf6', 'Push with check to gain a tempo.'],
      ['e7 Kf7', 'The king protects the pawn on the seventh rank.'],
      ['e8=Q+', 'Promote on a square protected by your king.'],
    ],
  ),
  lesson(
    'square',
    'Pawn technique',
    'Catch the runner',
    'draw',
    '8/8/4k3/1P6/8/8/8/7K b',
    'Count the three steps to promotion. Your king can reach the pawn by moving diagonally towards the promotion square.',
    [
      ['Kd6 b6', 'Move closer to both the pawn and its target.'],
      ['Kc6 b7', 'Keep the pawn within one diagonal step.'],
      ['Kxb7', 'Remove the last pawn. The bare kings draw immediately.'],
    ],
  ),
  lesson(
    'breakthrough',
    'Pawn technique',
    'Three against three',
    'win',
    '7k/ppp5/8/PPP5/8/8/8/7K w',
    'Offer two pawns to create a single unstoppable passer. Look for the defender that has left its file.',
    [
      ['b6 axb6', 'Offer the middle pawn. In this line the a-pawn leaves its post.'],
      [
        'c6 bxa5',
        'Offer the other flank pawn and attack b7. If the first capture came from c7, consider the mirror idea with a6.',
      ],
      ['cxb7 Kg7', 'Cross onto the b-file. The black king is too far away.'],
      ['b8=Q', 'Promote before the enemy pawns can become a threat.'],
    ],
  ),
  lesson(
    'underpromotion',
    'Pawn technique',
    'Avoid the stalemate',
    'win',
    '8/k1P5/2K5/8/8/8/8/8 w',
    'A queen on c8 would cover b7 and the eighth rank while your king covers b6. Leave one flight square instead.',
    [
      ['c8=R Ka6', 'Choose a rook. Black can still move to a6, so the game continues.'],
      ['Ra8#', 'The rook checks on the a-file. Your king controls every adjacent b-file square.'],
    ],
  ),
  lesson(
    'fork',
    'Minor pieces',
    'Trade down to a draw',
    'draw',
    '6k1/8/2r5/3N4/5K2/8/8/8 w',
    'When the opponent has the only rook, a fork can remove all mating material.',
    [
      ['Ne7+ Kf7', 'The knight attacks g8 and c6. Black must answer the check first.'],
      ['Nxc6', 'Capture the rook. A lone knight cannot mate a bare king.'],
    ],
  ),
  lesson(
    'corner',
    'Minor pieces',
    'The wrong bishop',
    'draw',
    'k7/8/PK6/8/8/8/8/6B1 b',
    'Black wants the promotion corner. The dark-squared bishop cannot control a8, a light square.',
    [
      ['Kb8 a7+', 'Stay beside the corner. White tries to promote with check.'],
      [
        'Ka8',
        'Block the pawn. White cannot force the king away from a8. After Ka6 the position is stalemate.',
      ],
    ],
  ),
  lesson(
    'blockade',
    'Minor pieces',
    'Blockade with a bishop',
    'draw',
    '8/8/6k1/8/5K2/8/1P6/7b b',
    'Move the bishop towards the file of the passed pawn. Stop it on a square of the bishop’s colour.',
    [
      ['Bd5 b4', 'Centralise the bishop. White advances two squares.'],
      ['Bc4 Ke4', 'Cover b5 from c4 as the king approaches.'],
      ['Bb5', 'Stand in front of the pawn. It cannot capture straight ahead.'],
    ],
  ),
  lesson(
    'bridge',
    'Rook endings',
    'Build a bridge',
    'win',
    '1K6/1P3k2/8/8/8/8/r7/3R4 w',
    'Your king blocks its own pawn. Prepare a rook shield on the fourth rank before stepping out into the checks.',
    [
      ['Rd4 Ke7', 'Reserve the fourth rank for the rook. The d-file also cuts off the black king.'],
      ['Kc7 Rc2+', 'Leave the promotion square. Expect checks from behind.'],
      ['Kb6 Rb2+', 'Keep contact with the pawn and move towards the shield.'],
      ['Kc6 Rc2+', 'Approach the rook without abandoning the pawn.'],
      ['Kb5 Rb2+', 'The attacking rook is now checking from the b-file.'],
      ['Rb4 Rxb4+', 'Interpose the rook where your king can recapture.'],
      ['Kxb4 Kd7', 'The last enemy rook disappears. Black cannot stop promotion.'],
      ['b8=Q', 'Complete the conversion.'],
    ],
  ),
  lesson(
    'sixth',
    'Rook endings',
    'Hold the sixth rank',
    'draw',
    '4k3/8/r7/4PK2/8/8/8/7R b',
    'Keep the white king off the sixth rank until the pawn advances. Then check from behind.',
    [
      ['Rb6 Rh7', 'Keep the rook on the sixth rank. The white king cannot cross.'],
      ['Ra6 e6', 'Wait for the pawn to advance. It can no longer shelter its king from rear checks.'],
      ['Ra1 Kf6', 'Move to the back of the pawn with checking distance.'],
      ['Rf1+', 'Check from behind. Keep the black king near e8 and the rook at a distance.'],
    ],
  ),
  lesson(
    'lastcheck',
    'Rook endings',
    'Check before capturing',
    'draw',
    '1R6/8/8/8/8/8/2K4p/6k1 w',
    'The pawn is one step away. Set up a check along the promotion rank and exchange the new queen.',
    [
      ['Kc3 h1=Q', 'Keep the first rank clear. In this example Black chooses a queen.'],
      ['Rb1+ Kh2', 'Check the king and line up the queen behind it.'],
      ['Rxh1+ Kxh1', 'Trade the rook for the queen. Both sides have only their king left.'],
    ],
  ),
];
export const course = createCourse(endings, lesson);
export const endingById = (id) => course.find((e) => e.id === id);
