// Original Chess Desk exercises. Numbers refer to the chapter starts in
// the publisher's public contents. No book games, diagrams or annotations are bundled.
export const modernChapters = [
  {
    number: 1,
    page: 18,
    title: 'Be3 and the kingside attack',
    focus:
      'Read the pawn moves around White’s king. A pawn storm and a knight transfer call for different responses.',
    lessons: [
      {
        name: 'Pseudo-Dragon · The h-pawn',
        turn: 7,
        line: '1. e4 g6 2. d4 Bg7 3. Nc3 d6 4. Be3 a6 5. Qd2 b5 6. f3 Nd7 7. h4 h5',
        question: 'White wants h5 next. Which reply blocks that pawn and controls g4?',
        options: ['…Ngf6', '…h5'],
        answer: 1,
        explain: 'The knight develops but still allows h5. Look for a way to take that square away.',
        notes:
          'Fix the h4-pawn with …h5. Now a white pawn on g4 could be taken by your h-pawn. Watch the weakened g5-square before deciding where to castle.',
      },
      {
        name: 'Pseudo-Lopez · The knight tour',
        turn: 8,
        line: '1. e4 g6 2. d4 Bg7 3. Nc3 d6 4. Be3 a6 5. Bd3 b5 6. Nge2 Nd7 7. O-O Bb7 8. Ng3 c5 9. d5 Ngf6',
        question:
          'White spent two moves bringing a knight to g3. How can you use that time to attack d4 with a pawn?',
        options: ['…c5', '…Ngf6'],
        answer: 0,
        explain: 'The knight would attack e4. Which of your pawns could attack d4 from the c-file?',
        notes:
          'Challenge d4 with …c5 while White’s knight is away from the centre. After d5 closes the diagonal of your b7-bishop, develop the g8-knight to f6 and pressure e4.',
      },
    ],
  },
  {
    number: 2,
    page: 45,
    title: 'Classical development',
    focus:
      'White develops both knights before committing the central pawns. Compare pressure from the wings with a quick transition to the Pirc.',
    lessons: [
      {
        name: 'Classical · The long diagonal',
        turn: 6,
        line: '1. e4 g6 2. d4 Bg7 3. Nc3 d6 4. Nf3 a6 5. Be2 b5 6. O-O Bb7 7. Re1 Nd7',
        question: 'Which bishop can you develop with an immediate attack on e4?',
        options: ['The bishop on g7', 'The bishop on c8'],
        answer: 1,
        explain: 'The g7-bishop looks towards d4 along f6 and e5. Trace the other long diagonal.',
        notes:
          'The b-pawn has vacated b7. Put your c8-bishop there, aiming through c6 and d5 at e4. After White protects the pawn with Re1, …Nd7 prepares a central break.',
      },
      {
        name: 'Classical · A route into the Pirc',
        turn: 4,
        line: '1. d4 g6 2. e4 Bg7 3. Nc3 d6 4. Nf3 Nf6 5. Be2 O-O 6. O-O Bg4 7. Be3 Nc6',
        question:
          'White began with d4, then built an e4–d4 centre. Which move reaches a Classical Pirc position?',
        options: ['…Nf6', '…a6'],
        answer: 0,
        explain: 'The a-pawn prepares …b5 and keeps the knight at home. The Pirc develops it early.',
        notes:
          'Play …Nf6 to attack e4 and make kingside castling possible. Once both kings are safe, …Bg4 puts pressure on the f3-knight and …Nc6 adds an attacker to d4.',
      },
    ],
  },
  {
    number: 3,
    page: 60,
    title: 'The early Bg5',
    focus:
      'White aims a bishop through e7 towards your queen. Compare a queenside build-up with an immediate attack on the centre.',
    lessons: [
      {
        name: 'Bg5 · Prepare the flank',
        turn: 4,
        line: '1. e4 g6 2. d4 Bg7 3. Nc3 d6 4. Bg5 c6 5. Qd2 b5 6. a3 Nd7',
        question: 'Which pawn move supports …b5 and also clears a route from d8 to a5?',
        options: ['…a6', '…c6'],
        answer: 1,
        explain: 'Both moves support b5. The queen still needs the c7-square to leave d8 along the diagonal.',
        notes:
          'Use …c6 to clear c7 and support …b5. White’s queen on d2 backs the bishop. After a3, bring the b8-knight to d7 and keep …e5 available.',
      },
      {
        name: 'Bg5 · Recover the pawn',
        turn: 5,
        line: '1. e4 g6 2. d4 Bg7 3. Nc3 d6 4. Bg5 c5 5. dxc5 Qa5 6. Qd2 Qxc5',
        question:
          'White took on c5. From which square can the queen attack that pawn and pin the knight on c3?',
        options: ['a5', 'b6'],
        answer: 0,
        explain: 'From b6 there is pressure on c5, but the queen does not look down the diagonal to e1.',
        notes:
          'Play …Qa5. The line a5–b4–c3–d2–e1 pins the knight. White interposes the queen on d2, and …Qxc5 recovers the pawn while attacking the bishop on g5.',
      },
    ],
  },
  {
    number: 4,
    page: 72,
    title: 'The bishop on c4',
    focus:
      'Check how many pieces attack f7. Sometimes a single pawn move can secure the king and help a knight develop.',
    lessons: [
      {
        name: 'Bc4 · Block the diagonal',
        turn: 4,
        line: '1. e4 g6 2. d4 Bg7 3. Nc3 d6 4. Bc4 e6 5. Nf3 Ne7 6. O-O O-O',
        question: 'Which move cuts the bishop’s path to f7 and frees e7 for the g8-knight?',
        options: ['…Nf6', '…e6'],
        answer: 1,
        explain: 'The knight would attack e4 but the c4-bishop would still see f7.',
        notes:
          'Play …e6 to block c4–d5–e6–f7. Develop with …Ne7 and castle. The knight on e7 leaves the g7-bishop’s diagonal open and supports a later …d5.',
      },
      {
        name: 'Bc4 · Danger on f7',
        turn: 5,
        line: '1. e4 g6 2. d4 Bg7 3. Nc3 d6 4. Bc4 a6 5. Qf3 e6 6. Nge2 b5',
        question: 'The queen has just arrived on f3. What must you address before driving back the bishop?',
        options: ['A check on f7', 'A fork on c7'],
        answer: 0,
        explain: 'Check the point where the queen’s file and the bishop’s diagonal meet.',
        notes:
          'After 5…b5? 6.Qxf7+ forces 6…Kd7 and Black loses castling rights. Block the bishop with 5…e6. After 6.Nge2, …b5 attacks the bishop with support from a6.',
      },
    ],
  },
  {
    number: 5,
    page: 86,
    title: 'White fianchettos',
    focus:
      'Mirrored bishops can hide very different knight positions. Decide which knight belongs on e7 by looking at White’s d-pawn.',
    lessons: [
      {
        name: 'Fianchetto · Retreat with purpose',
        turn: 6,
        line: '1. e4 g6 2. d4 Bg7 3. Nc3 d6 4. g3 Nc6 5. Be3 e5 6. d5 Nce7',
        question: 'White has pushed d5. Which knight is under attack?',
        options: ['The g8-knight', 'The c6-knight'],
        answer: 1,
        explain: 'A white pawn on d5 attacks c6 and e6. Trace its captures before you develop.',
        notes:
          'Retreat the c6-knight with …Nce7. Both knights can reach e7, so the starting file matters. The knight now supports a future …f5 against White’s e4-pawn.',
      },
      {
        name: 'Fianchetto · Keep the pressure',
        turn: 6,
        line: '1. e4 g6 2. d4 Bg7 3. g3 d6 4. Bg2 Nc6 5. Ne2 e5 6. c3 Nge7',
        question:
          'White used c3 to support d4. Which knight can go to e7 while keeping the other one aimed at d4?',
        options: ['The c6-knight', 'The g8-knight'],
        answer: 1,
        explain: 'The c6-knight already attacks d4. Moving it would remove that pressure.',
        notes:
          'Choose …Nge7. The knight on c6 and pawn on e5 both attack d4. The g8-knight clears the way to castle without blocking your f-pawn.',
      },
    ],
  },
  {
    number: 6,
    page: 99,
    title: 'The c3 centre',
    focus:
      'White reinforces d4 with a pawn instead of developing a knight to c3. Find a way to challenge that pawn chain.',
    lessons: [
      {
        name: 'C3 centre · Prepare …e5',
        turn: 6,
        line: '1. e4 g6 2. d4 Bg7 3. Nf3 d6 4. c3 Nf6 5. Bd3 O-O 6. O-O Nbd7 7. Re1 e5',
        question: 'Which knight move gives the e5-square a second defender alongside the d6-pawn?',
        options: ['…Nbd7', '…Na6'],
        answer: 0,
        explain: 'A knight on a6 covers c5. Count the attackers and defenders of e5 instead.',
        notes:
          'Develop the b8-knight to d7. It backs the e5 push and can recapture there. When White plays Re1, …e5 immediately questions the d4-pawn.',
      },
      {
        name: 'C3 centre · Attack the base',
        turn: 6,
        line: '1. e4 g6 2. d4 Bg7 3. Nf3 d6 4. c3 Nf6 5. Nbd2 O-O 6. Be2 c5',
        question:
          'White has put a knight on d2. Which break attacks d4 and could open the c-file for your rook?',
        options: ['…e5', '…c5'],
        answer: 1,
        explain: 'Both pawns can attack d4, but only one starts on the c-file.',
        notes:
          'Play …c5. If White trades on c5 or you exchange on d4, look for a rook on the c-file after developing the b8-knight. Watch for a white e5 push before exchanging.',
      },
    ],
  },
  {
    number: 7,
    page: 114,
    title: 'Austrian Attack',
    focus:
      'White has added f4 to a broad centre. Decide whether to delay the king’s knight or prepare a direct strike at d4.',
    lessons: [
      {
        name: 'Austrian · Space on both wings',
        turn: 5,
        line: '1. e4 g6 2. d4 Bg7 3. Nc3 d6 4. f4 a6 5. Nf3 b5 6. Bd3 Bb7 7. O-O Nd7',
        question: 'Which advance builds on …a6 and opens b7 for your bishop?',
        options: ['…b5', '…e5'],
        answer: 0,
        explain: 'The e-pawn can contest the centre, but it cannot clear b7.',
        notes:
          'Play …b5, then …Bb7. The bishop attacks e4 and your g8-knight is still at home, so e5 cannot chase it. Develop the other knight to d7 before committing the king.',
      },
      {
        name: 'Austrian · Leave c6 clear',
        turn: 6,
        line: '1. e4 g6 2. d4 Bg7 3. Nc3 d6 4. f4 Nf6 5. Nf3 O-O 6. Bd3 Na6 7. O-O c5',
        question:
          'You have reached a Pirc by developing the knight to f6. Which route supports …c5 without blocking the c-pawn?',
        options: ['…Na6', '…Nc6'],
        answer: 0,
        explain: 'A knight on c6 would stand in front of the pawn you want to advance.',
        notes:
          'Play …Na6. The knight guards c5, so the c-pawn can challenge d4 after White castles. Before making the break, always check whether e5 would chase your f6-knight.',
      },
    ],
  },
  {
    number: 8,
    page: 136,
    title: 'Dzindzi-Indian',
    focus:
      'Exchanging the g7-bishop changes the pawn structure and weakens your own dark squares. Know what you gain before making the trade.',
    lessons: [
      {
        name: 'Dzindzi · Double the c-pawns',
        turn: 4,
        line: '1. d4 g6 2. c4 Bg7 3. Nc3 c5 4. d5 Bxc3+ 5. bxc3 f5 6. Nf3 Nf6',
        question:
          'White pushed d5 and opened the long diagonal. Which move gives check and changes White’s pawn structure?',
        options: ['…Bxc3+', '…d6'],
        answer: 0,
        explain:
          'Pushing the d-pawn leaves the c3-knight on the board. Look through d4 towards the king on e1.',
        notes:
          'After …Bxc3+ and bxc3, White has pawns on c3 and c4. Play …f5 to contest e4, then …Nf6. You have given up a key defender, so check the dark squares around your king.',
      },
      {
        name: 'Dzindzi · Decline the second pawn',
        turn: 7,
        line: '1. d4 g6 2. c4 Bg7 3. Nc3 c5 4. d5 Bxc3+ 5. bxc3 f5 6. e4 fxe4 7. f3 d6',
        question:
          'White offers another pawn with f3. Which move prepares …e5 and opens the c8-bishop’s diagonal?',
        options: ['…exf3', '…d6'],
        answer: 1,
        explain:
          'Taking on f3 would let a white piece recapture with development. Find a move that helps two black pieces work together.',
        notes:
          'Choose …d6. The d-pawn now supports e5 and vacates d7 for the c8-bishop. White can regain the pawn on e4. Your priority is to mobilise your pieces while the position opens.',
      },
    ],
  },
  {
    number: 9,
    page: 158,
    title: 'Averbakh centre',
    focus:
      'Take on the broad c4–d4–e4 centre with …e5. Watch whether White advances the d-pawn or opens the d-file.',
    lessons: [
      {
        name: 'Averbakh · A route to c5',
        turn: 5,
        line: '1. d4 g6 2. c4 Bg7 3. Nc3 d6 4. e4 e5 5. d5 a5 6. Bd3 Na6 7. Nge2 Nc5',
        question: 'After d5, which move hinders White’s b4 and leaves a6 free for a knight?',
        options: ['…a5', '…a6'],
        answer: 0,
        explain: 'A pawn on a6 would occupy the very square your knight needs.',
        notes:
          'Use …a5 to control b4. Route your b8-knight through a6 to c5, where it attacks both the bishop on d3 and the e4-pawn. Check for b4 before placing it there.',
      },
      {
        name: 'Averbakh · Open d-file',
        turn: 5,
        line: '1. d4 g6 2. c4 Bg7 3. Nc3 d6 4. e4 e5 5. dxe5 dxe5 6. Qxd8+ Kxd8',
        question: 'After …dxe5, what changes if White trades queens on d8?',
        options: ['Black can still castle', 'Black must move the king'],
        answer: 1,
        explain: 'Trace the open d-file. Which black piece can recapture a queen on d8?',
        notes:
          'Recapture on e5 with the d6-pawn. After Qxd8+ Kxd8 you lose castling rights, but the queens are off. Develop the knights and find a safe square for the king before opening more files.',
      },
    ],
  },
  {
    number: 10,
    page: 175,
    title: 'Other d4 and c4 structures',
    focus:
      'White may delay e4 or decline to advance d5. Read the central pawn structure before choosing which line to enter.',
    lessons: [
      {
        name: 'White castles early',
        turn: 6,
        line: '1. d4 g6 2. c4 Bg7 3. Nf3 d6 4. g3 Nf6 5. Bg2 O-O 6. O-O c5',
        question: 'With both kings castled, which pawn break attacks d4 while keeping the e-pawn in reserve?',
        options: ['…e5', '…c5'],
        answer: 1,
        explain: 'Both breaks attack d4. Which one keeps the e7-pawn available to challenge a later d5?',
        notes:
          'Strike with …c5. White may push d5, when …e6 can challenge the advanced pawn, or exchange on c5. Your early …Nf6 has brought you into a King’s Indian setup.',
      },
      {
        name: 'No d5 advance',
        turn: 4,
        line: '1. c4 g6 2. d4 Bg7 3. Nc3 c5 4. e3 cxd4 5. exd4 d6 6. Nf3 Nf6',
        question:
          'White protected d4 with e3. How can you exchange on d4 without losing material after exd4?',
        options: ['…cxd4', '…Bxd4'],
        answer: 0,
        explain:
          'Look at the bishop’s path to d4. Exchanging a bishop for a defended pawn would cost material.',
        notes:
          'Play …cxd4. After exd4 White has neighbouring c4 and d4 pawns. The pawn on d6 slows a further advance. Develop with …Nf6 to cover d5 and prepare to castle.',
      },
    ],
  },
  {
    number: 11,
    page: 208,
    title: 'English Opening',
    focus:
      'White has started with c4 and can delay d4. Decide how to contest d4 without giving the opposing knight a lasting outpost.',
    lessons: [
      {
        name: 'Symmetrical English · The hole',
        turn: 6,
        line: '1. c4 g6 2. Nc3 Bg7 3. g3 c5 4. Bg2 Nc6 5. Nf3 d6 6. O-O e5',
        question:
          'If you play …e5 with a pawn already on c5, which central square can your c- and e-pawns no longer defend?',
        options: ['d5', 'd4'],
        answer: 0,
        explain: 'Both black pawns will attack d4. Think about the square directly between those pawns.',
        notes:
          'The c5 and e5 pawns clamp down on d4, but leave d5 to the pieces. Watch for a white knight landing there. Consider exchanging it or controlling d5 with a bishop.',
      },
      {
        name: 'English · Reversed Sicilian',
        turn: 3,
        line: '1. c4 g6 2. Nc3 Bg7 3. g3 e5 4. Bg2 d6 5. d3 Nc6',
        question: 'Which advance takes control of d4 while leaving a choice of …c6 or …c5 later?',
        options: ['…c5', '…e5'],
        answer: 1,
        explain: 'The c-pawn can control d4 from c5, but it would commit you to a different structure.',
        notes:
          'Take space with …e5. Follow with …d6 and …Nc6 to support e5 and add pressure on d4. Check that your g7-bishop can become active if the centre opens.',
      },
    ],
  },
  {
    number: 12,
    page: 227,
    title: 'London and Réti setups',
    focus: 'When White develops before advancing the e-pawn, look for opportunities to take space yourself.',
    lessons: [
      {
        name: 'London · Gain a tempo',
        turn: 5,
        line: '1. d4 g6 2. Bf4 Bg7 3. e3 d6 4. Nf3 Nd7 5. h3 e5',
        question: 'White played h3. Which central break attacks the bishop on f4 as well as the pawn on d4?',
        options: ['…e5', '…c5'],
        answer: 0,
        explain: 'The c-pawn can hit d4, but it cannot attack a bishop on f4.',
        notes:
          'Play …e5 with support from both d6 and the knight on d7. White has to account for the attack on the bishop. Check what happens after dxe5 before pushing.',
      },
      {
        name: 'Réti · Occupy the centre',
        turn: 4,
        line: '1. Nf3 g6 2. g3 Bg7 3. Bg2 d5 4. O-O e5 5. d3 Ne7',
        question:
          'White has castled without moving a central pawn. Which piece already supports a black pawn on e5?',
        options: ['The knight on g8', 'The bishop on g7'],
        answer: 1,
        explain: 'The knight on g8 controls f6 and e7. Follow the bishop’s diagonal instead.',
        notes:
          'The g7-bishop guards e5 through f6. Use …e5 to build a pawn pair with d5. Develop the knight to e7 so it supports d5 without cutting the bishop off from e5.',
      },
    ],
  },
];

export const modernBook = {
  id: 'modern',
  name: 'Modern Defence',
  color: 'Black',
  against: '1.e4, 1.d4, 1.c4 or 1.Nf3',
  match: 'Modern Defence',
  plan: 'Start with …g6 and …Bg7. Identify what White threatens, then decide when to challenge the centre.',
  lines: modernChapters.flatMap(({ number, page, title, focus, lessons }) =>
    lessons.map((lesson) => ({
      ...lesson,
      chapter: number,
      title,
      focus,
      source: 'Chapter ' + number + ' · starts on p. ' + page + ' · Publisher sample',
      url: 'https://www.newinchess.com/media/wysiwyg/product_pdf/7700.pdf#page=3',
    })),
  ),
};
