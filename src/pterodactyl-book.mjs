// Black's three lines from tnyquist's Lichess study. All coaching is original.
// The alternate move order is a Chess Desk replay, separate from scored practice.
const study = 'https://lichess.org/study/xx4SSf6K/';
const setup = '1. e4 c5 2. Nf3 g6 3. d4 Bg7';

export const pterodactylChapters = [
  {
    number: 1,
    title: 'Fundamentals',
    url: study + 'K6nK5fGt',
    focus:
      'How can Black put two attackers on d4 while keeping the c-pawn on the board? Watch the diagonal from g7 to d4.',
    lessons: [
      {
        name: 'Two attackers on d4',
        line: setup,
        notes:
          'The c5-pawn and g7-bishop both attack d4. Watch White’s fourth move. Pushing c4 leaves the pawn on d4, while dxc5 opens the diagonal to b2.',
        turn: 1,
        question: 'Which reply to 1.e4 attacks d4 from the queenside?',
        options: ['e5', 'c5', 'g6'],
        answer: 1,
        explain: 'Find a pawn that can attack d4 from the c-file.',
        hints: {
          e5: 'The e-pawn also attacks d4. Look on the other side of that square for the Sicilian move.',
          g6: 'This prepares the bishop, but it leaves d4 untouched. Start with the queenside pawn.',
        },
        feedback: '1…c5 puts a pawn on the flank where it can trade for White’s central d-pawn.',
        followUps: [
          {
            turn: 2,
            question: 'White develops the knight. Which pawn move makes room for the bishop on g7?',
            options: ['d6', 'Nc6', 'g6'],
            answer: 2,
            explain: 'Clear the square directly in front of the g8-knight.',
            hints: {
              d6: 'This opens the diagonal for the c8-bishop. Look for a way to develop the other bishop.',
              Nc6: 'The knight adds pressure to d4, but the g7-pawn still blocks the bishop’s route.',
            },
            feedback:
              '2…g6 frees g7 for the f8-bishop. The knight stays on g8 so the diagonal through f6 remains open.',
          },
          {
            turn: 3,
            question: 'After 3.d4, which move adds a second attacker along the long diagonal?',
            options: ['Bg7', 'cxd4', 'Nf6'],
            answer: 0,
            explain: 'Keep the tension on d4 and use the square you just cleared.',
            hints: {
              cxd4: 'That exchange is common in the Sicilian. Here Black leaves the pawn on c5 and develops a piece.',
              Nf6: 'The knight attacks e4 and would block the bishop’s view of d4.',
            },
            feedback:
              '3…Bg7 is the key move. Trace g7–f6–e5–d4 and count the attackers again. The next chapters show two different replies.',
          },
        ],
      },
    ],
  },
  {
    number: 2,
    title: '4.c4 · Maróczy Bind',
    url: study + '4EqFB4tz',
    focus:
      'White’s c4- and e4-pawns both control d5. Look at what happens to the d4-square when Black exchanges pawns.',
    lessons: [
      {
        name: 'Challenge the centre after 4.c4',
        line: setup + ' 4. c4 cxd4 5. Nxd4 Nc6',
        notes:
          'After 5…Nc6, the knight on c6 and bishop on g7 both attack the d4-knight. Use the Accelerated Dragon replay to compare the two routes to this position.',
        comparison: {
          title: 'Accelerated Dragon',
          line: '1. e4 c5 2. Nf3 Nc6 3. d4 cxd4 4. Nxd4 g6 5. c4 Bg7',
          notes:
            'Here the knight develops on move two and the bishop on move five. Both routes end in the same Maróczy Bind with White to move. Look for the white pawns on c4 and e4, the black knight on c6 and the bishop on g7.',
        },
        turn: 4,
        question: 'Which exchange draws White’s f3-knight onto the g7-bishop’s diagonal?',
        options: ['Nc6', 'cxd4', 'd6'],
        answer: 1,
        explain: 'Trade the c-pawn for the white pawn on d4.',
        hints: {
          Nc6: 'The knight will be useful there. First invite White’s knight to recapture on d4.',
          d6: 'That supports the c5-pawn. Look for a capture that makes White choose how to recapture.',
        },
        feedback:
          '4…cxd4 removes White’s d-pawn. In the study White plays 5.Nxd4, placing the knight in the bishop’s line of sight.',
        followUps: [
          {
            turn: 5,
            question: 'Which developing move attacks the d4-knight without blocking the bishop?',
            options: ['Nf6', 'd6', 'Nc6'],
            answer: 2,
            explain: 'Bring the queenside knight into play with an attack on d4.',
            hints: {
              Nf6: 'The knight on f6 attacks e4 and gets in the way of the g7-bishop.',
              d6: 'The pawn covers e5 and c5. Find a knight move that targets d4 directly.',
            },
            feedback:
              '5…Nc6 puts two attackers on d4. White still controls d5 with two pawns. Replay both move orders to see the transposition.',
          },
        ],
      },
    ],
  },
  {
    number: 3,
    title: 'Western · Rhamphorhynchus',
    url: study + 'AyBsNXOs',
    focus:
      'With 4.dxc5 White takes your c-pawn. The d-pawn has left d2 empty. Look for a way to use that gap before you try to recover the pawn.',
    lessons: [
      {
        name: 'Find the check after 4.dxc5',
        line: setup + ' 4. dxc5 Qa5+',
        replayLine: setup + ' 4. dxc5 Qa5+ 5. c3',
        notes:
          'The queen on a5 checks along b4–c3–d2–e1 and attacks the pawn on c5. White plays 5.c3 to block the check. The study ends here.',
        turn: 4,
        question: 'Which move checks the king and attacks the c5-pawn at the same time?',
        options: ['Qc7', 'Qa5+', 'Na6'],
        answer: 1,
        explain: 'Use the empty c7-square to reach the a5–e1 diagonal.',
        hints: {
          Qc7: 'The queen targets c5 from c7, but White can move freely. Look farther along the same diagonal for a check.',
          Na6: 'The knight attacks c5 but gives White time to react. Look for a forcing queen move.',
        },
        feedback:
          '4…Qa5+ uses the empty d2-square to check the king on e1. The queen also attacks c5 along the fifth rank. Replay the line to see White block with 5.c3.',
      },
    ],
  },
];

export const pterodactylBook = {
  id: 'pterodactyl',
  name: 'Hyperaccelerated Pterodactyl',
  color: 'Black',
  against: '1.e4',
  match: 'Pterodactyl',
  plan: 'Play the Sicilian with an early …g6 and …Bg7. Read White’s fourth move before deciding whether to take on d4 or give check.',
  lines: pterodactylChapters.flatMap(({ number, title, focus, url, lessons }) =>
    lessons.map((lesson) => ({
      ...lesson,
      chapter: number,
      title,
      focus,
      url,
      source: 'Lichess · ' + title + ' · tnyquist',
    })),
  ),
};
