// Chess Desk coaching for selected positions from the public Lichess study.
// Every line links to its ChapterURL, including the three decisions in the linked guide.
export const jobavaChapters = [
  {
    number: 1,
    title: 'The c7 threat',
    focus:
      'A bishop on f4 and a knight on b5 can both attack c7. Check whether the c-pawn is still there and which pieces can defend the square.',
    lessons: [
      {
        name: 'From b5 to the kingside',
        turn: 5,
        line: '1. d4 d5 2. Nc3 Nf6 3. Bf4 c5 4. e3 e6 5. Nb5 Na6 6. c3 Be7 7. Bd3 O-O 8. a4 b6 9. Nf3 Bb7 10. Ne5 Nd7 11. Qh5 f5 12. g4',
        question: 'Black has already played …c5. Which knight jump threatens a check on c7 and also eyes d6?',
        options: ['Na4', 'Nb5'],
        answer: 1,
        explain: 'Na4 attacks c5, but a knight there cannot reach c7 in one move.',
        notes:
          'Use 5.Nb5 to threaten Nc7+, forking king and rook. The bishop on f4 protects c7. After …Na6 defends it, 6.c3 reinforces d4. Later, 10.Ne5 clears the queen’s path to h5. After …Nd7 11.Qh5 f5, challenge the pawn with 12.g4.',
        source: 'Lichess · Middlegame guide 1 · VsevolodKononenko',
        url: 'https://lichess.org/study/u9MrHDFP/Xwh7ezhS',
        feedback:
          '5.Nb5 threatens a fork on c7. After …Na6 covers that square, 6.c3 steadies d4. After 9…Bb7 the study uses 10.Ne5 to clear the queen’s path. In a depth-19 check, Stockfish 19 preferred 10.h4.',
        followUps: [
          {
            turn: 11,
            question:
              'Black has just moved the f6-knight to d7. Which queen move joins the bishop on d3 in targeting h7?',
            options: ['Qh5', 'Qf3'],
            answer: 0,
            explain:
              'On f3 your queen would sit behind the bishop on f4. Look for a route directly onto the h-file.',
            feedback:
              '11.Qh5 aims at h7 with the bishop on d3. After …f5, the pawn on f5 cuts across the diagonal d3–e4–f5–g6–h7.',
          },
          {
            turn: 12,
            question:
              'Black’s f-pawn cuts the bishop off from h7. Which pawn push immediately attacks that blocker?',
            options: ['h4', 'g4'],
            answer: 1,
            explain: 'A pawn on h4 attacks g5. Find the square from which a white pawn attacks f5.',
            feedback:
              '12.g4 challenges f5. If the f-pawn moves off the diagonal, the bishop on d3 can support the queen on h7 again. Before attacking, also check …cxd4 against your uncastled king.',
          },
        ],
      },
      {
        name: 'Two attackers on c7',
        turn: 4,
        line: '1. d4 d5 2. Nc3 Nf6 3. Bf4 e6 4. Nb5 Na6 5. e3 Be7 6. Nf3',
        question:
          'The f4-bishop attacks c7 and the queen on d8 guards it. How can you attack c7 a second time?',
        options: ['Nb5', 'Nf3'],
        answer: 0,
        explain: 'Nf3 helps the centre but leaves only the bishop looking at c7.',
        notes:
          'Play Nb5. If Black ignores the threat, Nxc7+ attacks both king and rook. After …Na6, count again. The knight now covers c7, so play e3 and Nf3.',
        source: 'Lichess · Standard defence · ShreksGonGiveItToYa',
        url: 'https://lichess.org/study/u9MrHDFP/w0vlLVSQ',
      },
      {
        name: 'A bishop blocks the diagonal',
        turn: 5,
        line: '1. d4 d5 2. Nc3 Nf6 3. Bf4 e6 4. Nb5 Bd6 5. Nxd6+ cxd6 6. e3 Nc6 7. Nf3',
        question:
          'Black has cut off the f4-bishop’s support for c7. Which capture checks the king and removes the blocker?',
        options: ['Nxc7+', 'Nxd6+'],
        answer: 1,
        explain:
          'The bishop on d6 blocks your bishop. After Nxc7+ the queen could take your knight without being recaptured.',
        notes:
          'Nxd6+ exchanges a knight for a bishop with check. After …cxd6, Black has pawns on d5 and d6. Keep your bishop pair and develop with e3 and Nf3.',
        source: 'Lichess · Standard defence · ShreksGonGiveItToYa',
        url: 'https://lichess.org/study/u9MrHDFP/w0vlLVSQ',
      },
    ],
  },
  {
    number: 2,
    title: 'The early …c5 break',
    focus:
      'Watch how Black attacks d4. After the exchange, decide which knight to develop and where your king will be safest.',
    lessons: [
      {
        name: 'Rebuild the centre',
        turn: 5,
        line: '1. d4 d5 2. Nc3 Nf6 3. Bf4 c5 4. e3 cxd4 5. exd4 Bg4 6. f3 Bd7 7. Bd3 Nc6 8. Nge2',
        question: 'Which recapture puts a pawn back on d4 and leaves the queen at home?',
        options: ['Qxd4', 'exd4'],
        answer: 1,
        explain: 'On d4 the queen can become a target for …Nc6.',
        notes:
          'Play exd4. After …Bg4, f3 attacks the bishop. Develop with Bd3 and Nge2 since the f-pawn now occupies f3.',
        source: 'Lichess · Early …c5 · ShreksGonGiveItToYa',
        url: 'https://lichess.org/study/u9MrHDFP/FHFCMMZh',
      },
      {
        name: 'Choose the right knight',
        turn: 7,
        line: '1. d4 Nf6 2. Nc3 d5 3. Bf4 c5 4. e3 cxd4 5. exd4 a6 6. Bd3 Nc6 7. Nge2 e6 8. Qd2 b5 9. O-O',
        question: 'Both knights can reach e2. Which move clears the way to castle and keeps pressure on d5?',
        options: ['Nge2', 'Nce2'],
        answer: 0,
        explain: 'The c3-knight attacks d5. Moving it would also leave the g1-knight in the king’s way.',
        notes:
          'Nge2 leaves your c3-knight active and adds a defender to d4. After …e6 and Qd2, watch for …b5 and castle before the queenside opens.',
        source: 'Lichess · Middlegame guide 8 · VsevolodKononenko',
        url: 'https://lichess.org/study/u9MrHDFP/P73xA2Sk',
      },
      {
        name: 'Meet the queen on b6',
        turn: 5,
        line: '1. d4 d5 2. Nc3 Nf6 3. Bf4 c5 4. e3 Qb6 5. Nb5 Na6 6. dxc5 Qxc5 7. Be5 Bd7 8. Bd4',
        question: 'The queen targets b2. Which move creates an immediate threat against the king on e8?',
        options: ['Rb1', 'Nb5'],
        answer: 1,
        explain: 'Rb1 defends b2 directly. Look for a counterthreat that makes Black defend c7.',
        notes:
          'Nb5 threatens Nc7+. After …Na6, dxc5 draws the queen away from b2 in this line. Route the bishop through e5 to d4, where it attacks the queen on c5.',
        source: 'Lichess · Early …c5 · ShreksGonGiveItToYa',
        url: 'https://lichess.org/study/u9MrHDFP/FHFCMMZh',
      },
    ],
  },
  {
    number: 3,
    title: 'When Black copies Bf4',
    focus:
      'The two bishops face different risks. Compare an attack on c7 with a pawn advance against the bishop on f5.',
    lessons: [
      {
        name: 'Bring the knight home',
        turn: 6,
        line: '1. d4 d5 2. Nc3 Nf6 3. Bf4 Bf5 4. Nb5 Na6 5. a3 c6 6. Nc3 e6 7. e3 Be7 8. Be2',
        question:
          'The c-pawn just attacked your knight and …Na6 covers c7. Which retreat restores control of d5?',
        options: ['Nc3', 'Nxa7'],
        answer: 0,
        explain:
          'Taking a7 would leave the knight on the edge of the board. Find the route back towards the centre.',
        notes:
          'Return to c3. You have induced …Na6 and …c6. Develop with e3 and Be2, then reassess the bishop on f5 before pushing kingside pawns.',
        source: 'Lichess · Symmetrical line · ShreksGonGiveItToYa',
        url: 'https://lichess.org/study/u9MrHDFP/oPKbji2d',
      },
      {
        name: 'Gain time on the bishop',
        turn: 5,
        line: '1. d4 d5 2. Nc3 Nf6 3. Bf4 Bf5 4. f3 e6 5. g4 Bg6 6. h4 h6 7. e3 c5 8. h5 Bh7 9. Nb5',
        question: 'With a pawn already on f3, which supported advance attacks the bishop on f5 immediately?',
        options: ['h4', 'g4'],
        answer: 1,
        explain: 'A pawn on h4 attacks g5. Find the square defended by your own f3-pawn.',
        notes:
          'Play g4 and follow …Bg6 with h4. Against …h6, develop with e3 before h5. When the bishop retreats and the c-pawn moves, Nb5 brings c7 back into play.',
        source: 'Lichess · Middlegame guide 2 · VsevolodKononenko',
        url: 'https://lichess.org/study/u9MrHDFP/DxPHQmj9',
      },
      {
        name: 'A blocked h-pawn',
        turn: 7,
        line: '1. d4 Nf6 2. Nc3 d5 3. Bf4 Bf5 4. f3 e6 5. g4 Bg6 6. h4 h5 7. g5 Nfd7 8. e3',
        question: 'Black has stopped h5 with a pawn. Which advance attacks the knight on f6?',
        options: ['g5', 'gxh5'],
        answer: 0,
        explain:
          'Taking on h5 would allow the bishop on g6 to recapture. Look for a way to gain time against the knight.',
        notes:
          'The h4-pawn backs g5, which attacks f6. After …Nfd7, use e3 to release your light-squared bishop. The position still needs development.',
        source: 'Lichess · Middlegame guide 5 · VsevolodKononenko',
        url: 'https://lichess.org/study/u9MrHDFP/fAwy2lBW',
      },
    ],
  },
  {
    number: 4,
    title: 'When Nb5 is unavailable',
    focus: 'An early …a6 takes b5 away. If Black checks on b4 instead, use the open c3-square to gain time.',
    lessons: [
      {
        name: 'Make room for c3',
        turn: 6,
        line: '1. d4 d5 2. Nc3 Nf6 3. Bf4 a6 4. e3 b5 5. Bd3 e6 6. Nce2 c5 7. c3 Nbd7 8. Nf3 Be7 9. O-O',
        question: 'Which knight move makes room for c3 and leaves the other knight free to develop to f3?',
        options: ['Nge2', 'Nce2'],
        answer: 1,
        explain: 'Moving the g1-knight keeps your other knight on c3, directly in front of the c-pawn.',
        notes:
          'Play Nce2. Against …c5, c3 now supports d4. Develop the remaining knight to f3 and castle. The two knights have different jobs.',
        source: 'Lichess · Standard defence · ShreksGonGiveItToYa',
        url: 'https://lichess.org/study/u9MrHDFP/w0vlLVSQ',
      },
      {
        name: 'Take before developing',
        turn: 5,
        line: '1. d4 d5 2. Nc3 Nf6 3. Bf4 c5 4. e3 a6 5. dxc5 Nc6 6. Nf3 Bg4 7. Be2',
        question: 'Black has prevented Nb5 with …a6. How can White immediately remove the pawn attacking d4?',
        options: ['dxc5', 'Nf3'],
        answer: 0,
        explain: 'Nf3 develops but leaves the pawn on c5 in place.',
        notes:
          'Take on c5. After …Nc6, play Nf3 and meet …Bg4 with Be2. Finish development even if Black can recover the pawn.',
        source: 'Lichess · Middlegame guide 10 · VsevolodKononenko',
        url: 'https://lichess.org/study/u9MrHDFP/s8Pe8hx3',
      },
      {
        name: 'Block with tempo',
        turn: 5,
        line: '1. d4 d5 2. Nc3 Nf6 3. Bf4 e6 4. Nb5 Bb4+ 5. c3 Ba5 6. e3 a6 7. Na3 O-O 8. Nf3',
        question: 'Which reply to …Bb4+ both blocks the check and attacks the checking bishop?',
        options: ['Bd2', 'c3'],
        answer: 1,
        explain:
          'Bd2 blocks the diagonal but does not attack b4. The knight’s departure from c3 left a useful square.',
        notes:
          'Play c3. After …Ba5, e3 opens the f1-bishop’s diagonal. If …a6 attacks b5, the c3-pawn now occupies the usual retreat square, so use Na3.',
        source: 'Lichess · Standard defence · ShreksGonGiveItToYa',
        url: 'https://lichess.org/study/u9MrHDFP/w0vlLVSQ',
      },
    ],
  },
  {
    number: 5,
    title: 'Slav structures',
    focus:
      'With a black pawn on c6 the immediate fork is harder to arrange. Compare quiet development, a pawn storm and the pressure from …Qa5.',
    lessons: [
      {
        name: 'Keep the pawns together',
        turn: 9,
        line: '1. d4 Nf6 2. Nc3 d5 3. Bf4 c6 4. e3 Bf5 5. Nf3 e6 6. Be2 h6 7. O-O Nbd7 8. Bd3 Bxd3 9. Qxd3 Bb4 10. a3 Bxc3 11. Qxc3',
        question:
          'Black has just taken your bishop on d3. How can you recapture without changing your pawn structure?',
        options: ['Qxd3', 'cxd3'],
        answer: 0,
        explain: 'The c-pawn could recapture, but White would have pawns on both d3 and d4.',
        notes:
          'Use Qxd3. If …Bb4 and a3 lead to …Bxc3, the queen can recapture on c3 as well. Notice how one active piece keeps the pawns connected.',
        source: 'Lichess · Game 4 · VsevolodKononenko',
        url: 'https://lichess.org/study/u9MrHDFP/X4GUcpRp',
      },
      {
        name: 'Chase the f6-knight',
        turn: 8,
        line: '1. d4 Nf6 2. Nc3 d5 3. Bf4 c6 4. e3 Bf5 5. f3 e6 6. g4 Bg6 7. h4 h5 8. g5 Ng8 9. Bd3 Nd7 10. Bxg6',
        question:
          'Black has blocked the h-pawn. Which move dislodges the knight from f6 before you develop the bishop?',
        options: ['Bd3', 'g5'],
        answer: 1,
        explain: 'Bd3 challenges the bishop on g6. Look for a pawn move that attacks f6 instead.',
        notes:
          'Play g5. In the study, …Ng8 gives White time to play Bd3. After …Nd7, Bxg6 invites …fxg6 and changes the pawn cover around Black’s king.',
        source: 'Lichess · Middlegame guide 9 · VsevolodKononenko',
        url: 'https://lichess.org/study/u9MrHDFP/RB3It0OH',
      },
      {
        name: 'Break the pin’s follow-up',
        turn: 6,
        line: '1. d4 c6 2. Nc3 d5 3. Bf4 Nf6 4. e3 e6 5. g4 Qa5 6. a3 Ne4 7. Ne2 Be7 8. f3 Nd6 9. Ng3',
        question:
          'The queen on a5 pins your knight. Which move keeps a bishop off b4 and prepares a possible b4 advance?',
        options: ['a3', 'h3'],
        answer: 0,
        explain: 'The danger is on the a5–e1 diagonal. Find a pawn that can control b4.',
        notes:
          'Use a3 to control b4. After …Ne4, Ne2 supports c3. In this line f3 drives the knight away before Ng3. The pawn push alone does not remove the queen’s pin.',
        source: 'Lichess · Slav setup · Shreksify',
        url: 'https://lichess.org/study/u9MrHDFP/R9bMv8X7',
      },
    ],
  },
  {
    number: 6,
    title: 'Facing a fianchetto',
    focus:
      'Compare …c5 with …d6. Keep an eye on the bishop on g7 and decide whether to close the centre, exchange bishops or defend b2.',
    lessons: [
      {
        name: 'Close the long diagonal',
        turn: 5,
        line: '1. d4 Nf6 2. Bf4 g6 3. Nc3 Bg7 4. e4 c5 5. d5 O-O 6. Nf3 d6 7. a4',
        question:
          'Black has challenged d4 with …c5. Which push takes space on d5 and keeps the centre closed?',
        options: ['dxc5', 'd5'],
        answer: 1,
        explain:
          'Capturing on c5 removes your d-pawn from the centre. Look for an advance that restricts …Nc6.',
        notes:
          'Push d5. After …O-O, Nf3 supports e5 and prepares castling. Against …d6, a4 makes a queenside …b5 break harder to arrange.',
        source: 'Lichess · Against …g6 · Shreksify',
        url: 'https://lichess.org/study/u9MrHDFP/8PDiMQEi',
      },
      {
        name: 'Rapport’s bishop exchange',
        turn: 8,
        line: '1. d4 Nf6 2. Bf4 g6 3. Nc3 Bg7 4. e4 d6 5. Qd2 O-O 6. O-O-O Nbd7 7. e5 Nh5 8. Bh6 c5 9. Bxg7',
        question:
          'The knight has come to h5 and attacked the bishop on f4. Which move offers to trade Black’s fianchetto bishop?',
        options: ['Bh6', 'Bg5'],
        answer: 0,
        explain: 'From g5 your bishop would look at f6 and e7. Find the diagonal leading directly to g7.',
        notes:
          'Play Bh6. After …c5, Bxg7 removes a defender of the castled king. Black can recapture with the knight from h5. Check the counterplay against your own king on c1.',
        source: 'Lichess · Game 3 · VsevolodKononenko',
        url: 'https://lichess.org/study/u9MrHDFP/XKlfei5B',
      },
      {
        name: 'Protect the b-pawn',
        turn: 8,
        line: '1. d4 d5 2. Nc3 Nf6 3. Bf4 g6 4. e3 Bg7 5. Nb5 Na6 6. Nf3 c6 7. Nc3 Qb6 8. Rb1 Bg4 9. Be2 O-O 10. O-O',
        question: 'After …Qb6, which rook move defends b2 without moving a pawn?',
        options: ['Rc1', 'Rb1'],
        answer: 1,
        explain: 'The rook on c1 would support the knight, but b2 would still be loose.',
        notes:
          'Play Rb1. Your knight has returned to c3 after drawing …Na6 and …c6. Meet …Bg4 with Be2 and finish castling.',
        source: 'Lichess · Standard defence · ShreksGonGiveItToYa',
        url: 'https://lichess.org/study/u9MrHDFP/w0vlLVSQ',
      },
    ],
  },
  {
    number: 7,
    title: 'Handling the …Bb4 pin',
    focus:
      'When the c3-knight is pinned to the king, think about how to recapture on c3. The bishop and knight move order matters.',
    lessons: [
      {
        name: 'Prepare to recapture',
        turn: 6,
        line: '1. d4 Nf6 2. Nc3 e6 3. Bf4 Bb4 4. e3 O-O 5. Bd3 b6 6. Ne2 Bb7 7. O-O d5 8. Nb5',
        question:
          'The light-squared bishop is already on d3. Which development move allows a knight recapture if Black plays …Bxc3+?',
        options: ['Nf3', 'Ne2'],
        answer: 1,
        explain: 'From f3 a knight cannot reach c3. Check which square connects g1 and c3.',
        notes:
          'The g1-knight goes to e2. It guards c3, so a bishop exchange need not double the c-pawns. Castle and reconsider Nb5 when …d5 appears.',
        source: 'Lichess · Pin on c3 · Shreksify',
        url: 'https://lichess.org/study/u9MrHDFP/QsHdgmsC',
      },
      {
        name: 'Question the pinning bishop',
        turn: 8,
        line: '1. d4 Nf6 2. Nc3 e6 3. Bf4 Bb4 4. e3 Nc6 5. Bd3 b6 6. Ne2 O-O 7. O-O Bb7 8. a3 Be7 9. e4',
        question: 'Your king is safe on g1. Which pawn move immediately challenges the bishop on b4?',
        options: ['a3', 'a4'],
        answer: 0,
        explain: 'A pawn on a4 attacks b5. Your target is one rank closer.',
        notes:
          'Play a3 to make the bishop decide. After …Be7, e4 claims the centre. The knight on c3 and bishop on d3 support that advance.',
        source: 'Lichess · Pin on c3 · Shreksify',
        url: 'https://lichess.org/study/u9MrHDFP/5jNgb0HE',
      },
      {
        name: 'Carlsen’s move order',
        turn: 5,
        line: '1. d4 Nf6 2. Nc3 d5 3. Bf4 e6 4. e3 Bb4 5. Ne2 O-O 6. a3',
        question:
          'The bishop is still on f1. Which move guards c3 with a second knight before you ask the b4-bishop to move?',
        options: ['Nf3', 'Ne2'],
        answer: 1,
        explain: 'Nf3 helps control e5, but it cannot recapture a bishop on c3.',
        notes:
          'Ne2 prepares to meet …Bxc3+ with Nxc3. After …O-O, play a3. This move order temporarily blocks your bishop on f1, so plan how to free it.',
        source: 'Lichess · Game 2 · VsevolodKononenko',
        url: 'https://lichess.org/study/u9MrHDFP/zPiYeJss',
      },
    ],
  },
  {
    number: 8,
    title: 'Decisions from model games',
    focus:
      'Replay an opening from a real game. Identify the immediate purpose of each move before continuing against Stockfish.',
    lessons: [
      {
        name: 'Nakamura–Giri · Unpin',
        turn: 7,
        line: '1. d4 d5 2. Bf4 Nf6 3. e3 c5 4. Nc3 cxd4 5. exd4 a6 6. Nf3 Bg4 7. Be2 e6 8. h3 Bxf3 9. Bxf3',
        question: 'Which bishop move breaks the pin on the f3-knight and prepares to recapture there?',
        options: ['Be2', 'Bd3'],
        answer: 0,
        explain:
          'From d3 the bishop would point at h7. The g4-bishop would still be looking through f3 towards your queen.',
        notes:
          'Play Be2 between f3 and the queen. After …e6, h3 asks the bishop to move. Bxf3 recaptures without disturbing the kingside pawn cover.',
        source: 'Lichess · Game 1 · VsevolodKononenko',
        url: 'https://lichess.org/study/u9MrHDFP/q9sgqxMC',
      },
      {
        name: 'Vlasenko–Sadykov · Challenge b5',
        turn: 10,
        line: '1. d4 Nf6 2. Bf4 d5 3. e3 c5 4. Nc3 a6 5. Nf3 Nc6 6. Be2 e6 7. O-O b5 8. Ne5 Bb7 9. Bf3 Bd6 10. a4 b4 11. Nxc6',
        question: 'Black is expanding on the queenside. Which pawn move attacks b5 immediately?',
        options: ['a3', 'a4'],
        answer: 1,
        explain: 'A pawn on a3 controls b4. Find the move that puts pressure on the pawn already on b5.',
        notes:
          'Play a4. When …b4 attacks your c3-knight, the other knight can capture on c6 first. Calculate how Black will recapture before deciding where to retreat.',
        source: 'Lichess · Game 10 · VsevolodKononenko',
        url: 'https://lichess.org/study/u9MrHDFP/7w2GsKox',
      },
      {
        name: 'Jobava–Yudin · Exchange on c7',
        turn: 10,
        line: '1. d4 d5 2. Nc3 Nf6 3. Bf4 e6 4. e3 c5 5. Nb5 Na6 6. c3 Be7 7. a4 O-O 8. h3 Ne8 9. Nf3 Nac7 10. Nxc7 Nxc7 11. Bd3 Ne8 12. a5',
        question:
          'The a6-knight has just reached c7 and attacks b5. Which capture removes it and draws the e8-knight away?',
        options: ['Nxc7', 'Nxa7'],
        answer: 0,
        explain:
          'Taking a7 leaves Black’s two knights connected. Look for the exchange that changes the route of the e8-knight.',
        notes:
          'After Nxc7, Black recaptures with …Nxc7. Develop with Bd3. When the knight returns to e8, a5 gains queenside space. The c7-square can be useful even after Black has castled.',
        source: 'Lichess · Game 9 · VsevolodKononenko',
        url: 'https://lichess.org/study/u9MrHDFP/JPUGIpRg',
      },
    ],
  },
];

export const jobavaBook = {
  id: 'jobava',
  name: 'Jobava London System',
  color: 'White',
  against: '1…d5, 1…Nf6 or 1…c6',
  match: 'Jobava',
  plan: 'Play d4, Nc3 and Bf4. Check c7 before choosing between Nb5, a central break and kingside play.',
  lines: jobavaChapters.flatMap(({ number, title, focus, lessons }) =>
    lessons.map((lesson) => ({ ...lesson, chapter: number, title, focus })),
  ),
};
