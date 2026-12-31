// Study move sequences from https://lichess.org/study/ymPbIxwI, annotated there by SirDillyMoves.
// Chess Desk supplies the prompts and coaching. Replay includes the final White
// replies and the repeated checks that extend past the last training decision.
export const pircChapters = [
  {
    number: 1,
    title: 'Introduction',
    focus:
      'Start with the study’s 1…d6, then use its Classical chapter to develop the knight and bishop. Watch how White protects e4.',
    url: 'https://lichess.org/study/ymPbIxwI/1vHUCNWA',
    lessons: [
      {
        name: 'Build the Pirc setup',
        line: '1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. Nf3 Bg7',
        notes:
          'The introduction begins with 1…d6. Follow the Classical chapter to 4…Bg7. The Modern lesson starts with 1.d4 g6 2.e4 Bg7 3.Nc3 d6 4.Nf3 Nf6 and reaches this exact position.',
        turn: 1,
        question: 'Which first move supports a future …e5 and opens a diagonal for the c8-bishop?',
        options: ['d6', 'g6'],
        answer: 0,
        explain: 'Playing …g6 prepares the kingside bishop. Look at the pawn blocking your other bishop.',
        feedback: '1…d6 clears d7 and gives your e5 break pawn support.',
        followUps: [
          {
            turn: 2,
            question: 'How do you develop a piece and attack e4 immediately?',
            options: ['Nf6', 'g6'],
            answer: 0,
            explain: 'The g-pawn prepares a bishop move. Find a knight that can reach e4 on its next turn.',
            feedback: '2…Nf6 makes White decide how to support e4. The main reply is 3.Nc3.',
          },
          {
            turn: 3,
            question: 'Which move makes room to put the f8-bishop on the long diagonal?',
            options: ['g6', 'e5'],
            answer: 0,
            explain: 'The e-pawn opens a different route. The bishop needs g7 free.',
            feedback: '3…g6 prepares …Bg7. With …Nf6 already played, the setup is a Pirc.',
          },
        ],
      },
    ],
  },
  {
    number: 2,
    title: 'Classical Variation',
    focus:
      'Against Nf3 and Be2, compare controlling d5 with a pawn and developing the c8-bishop actively. Also test the early 3.e5 push.',
    url: 'https://lichess.org/study/ymPbIxwI/zjPN26Fd',
    lessons: [
      {
        name: 'Challenge the centre with …e5',
        line: '1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. Nf3 Bg7 5. Be2 O-O 6. O-O c6 7. h3 Nbd7 8. a4 e5 9. dxe5 Nxe5 10. Nxe5 dxe5 11. Qxd8 Rxd8',
        notes:
          'Develop with …c6 and …Nbd7. After …e5 opens the d-file, calculate the exchanges all the way to the rook recapture.',
        turn: 6,
        question: 'Which pawn move controls d5 and leaves d7 available for your knight?',
        options: ['c6', 'Nc6'],
        answer: 0,
        explain: 'A knight on c6 blocks your c-pawn. Look for a pawn that can capture on d5.',
        feedback: '6…c6 covers d5. Both black knights could move to d7, so the next move is written …Nbd7.',
        followUps: [
          {
            turn: 8,
            question: 'White has stopped a quick …b5 with a4. Which break attacks d4 now?',
            options: ['e5', 'a5'],
            answer: 0,
            explain: 'The a-pawn can hold space, but it puts no pressure on d4.',
            feedback: '8…e5 challenges d4. The d6-pawn and knight on d7 support e5.',
          },
          {
            turn: 11,
            question: 'Which move completes the queen exchange and puts a rook on an open file?',
            options: ['Re8', 'Rxd8'],
            answer: 1,
            explain: 'Re8 leaves the white queen on d8. Recapture first.',
            feedback: '11…Rxd8 removes the queen and gives the rook a clear file.',
          },
        ],
      },
      {
        name: 'Early 3.e5 · Open the d-file',
        line: '1. e4 d6 2. d4 Nf6 3. e5 dxe5 4. dxe5 Qxd1+ 5. Kxd1 Ng4',
        notes:
          'When both d-pawns have left the file, look down it before retreating your attacked knight. The queen exchange displaces White’s king.',
        turn: 4,
        question: 'Your knight is attacked. What forcing move exploits the empty d-file first?',
        options: ['Qxd1+', 'Nbd7'],
        answer: 0,
        explain:
          'Developing the b8-knight blocks the d-file. Look for a check on d1 while the file is clear.',
        feedback: '4…Qxd1+ brings the king to d1 after the recapture. White loses the right to castle.',
        followUps: [
          {
            turn: 5,
            question: 'Which square lets the attacked knight target both e5 and f2?',
            options: ['Ng4', 'Nc6'],
            answer: 0,
            explain: 'A knight on c6 attacks e5 but cannot reach f2. Move the knight that is under attack.',
            feedback: '5…Ng4 saves the f6-knight while threatening two pawns.',
          },
        ],
      },
      {
        name: 'Exchange the knight on f3',
        line: '1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. Nf3 Bg7 5. Be2 O-O 6. O-O Bg4 7. h3 Bxf3',
        notes:
          'Use the c8-bishop to challenge the knight on f3. The replay includes White’s recapture 8.Bxf3 so you can inspect the resulting bishop pair.',
        turn: 6,
        question: 'Where can the c8-bishop develop with a direct attack on f3?',
        options: ['Be6', 'Bg4'],
        answer: 1,
        explain: 'From e6 the bishop does not attack the knight. Trace the diagonal through f5.',
        feedback: '6…Bg4 puts the bishop in contact with the knight on f3.',
        followUps: [
          {
            turn: 7,
            question: 'White attacks the bishop with h3. Which exchange removes a defender of d4?',
            options: ['Nbd7', 'Bxf3'],
            answer: 1,
            explain: 'Developing the knight ignores the attacked bishop. Look for its capture.',
            feedback: '7…Bxf3 removes the knight. After 8.Bxf3 White has both bishops.',
          },
        ],
        replayLine: '1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. Nf3 Bg7 5. Be2 O-O 6. O-O Bg4 7. h3 Bxf3 8. Bxf3',
      },
    ],
  },
  {
    number: 3,
    title: '150 Attack',
    focus:
      'The study labels this chapter the 150 Attack and starts with 4.Bg5. Watch for f3, Qd2 and a kingside pawn advance. Time your counterplay against d4 and c3.',
    url: 'https://lichess.org/study/ymPbIxwI/IeKqVngT',
    lessons: [
      {
        name: 'From a queenside race to promotion',
        line: '1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. Bg5 Bg7 5. f3 Nbd7 6. Qd2 c5 7. h4 a6 8. g4 b5 9. Nge2 b4 10. Nd1 Qb6 11. Be3 a5 12. h5 c4 13. Bg2 Ba6 14. Nf2 Rc8 15. Rc1 a4 16. Bh6 c3 17. bxc3 bxc3 18. Qe3 Bxh6 19. Qxh6 Bxe2 20. Kxe2 Qxd4 21. hxg6 fxg6 22. g5 Qd2+ 23. Kf1 Qxc1+ 24. Ke2 Qxc2+ 25. Ke1 Qd2+ 26. Kf1 c2 27. Kg1 c1=Q+',
        notes:
          'White is attacking on the h-file. Gain time by threatening the queen or checking the king. Follow the b-pawn as it crosses to the c-file and promotes.',
        turn: 6,
        question: 'Which two-square pawn push attacks d4 before White advances on the kingside?',
        options: ['c6', 'c5'],
        answer: 1,
        explain: 'A pawn on c6 controls d5. The target here is one rank closer to White.',
        feedback: '6…c5 attacks d4 and frees c7 for the queen’s route to b6.',
        followUps: [
          {
            turn: 9,
            question: 'Which pawn advance attacks the knight that defends e4?',
            options: ['b4', 'Bb7'],
            answer: 0,
            explain: 'A bishop on b7 watches the diagonal. Drive the c3-knight away now.',
            feedback: '9…b4 hits c3. After the retreat to d1, …Qb6 supports the c5-pawn.',
          },
          {
            turn: 16,
            question: 'White threatens your bishop on g7. How can you attack the queen on d2 first?',
            options: ['Rc5', 'c3'],
            answer: 1,
            explain: 'The rook lift does not attack d2. Look for an advanced pawn.',
            feedback: '16…c3 attacks the queen. After 17.bxc3 bxc3 a second black pawn attacks it again.',
          },
          {
            turn: 22,
            question: 'The g-pawn attacks your knight. Which queen check also lines up the rook on c1?',
            options: ['Qd2+', 'Rc4'],
            answer: 0,
            explain: 'A rook move gives White time to take on f6. Look for a diagonal from the queen to c1.',
            feedback: '22…Qd2+ forces a reply before …Qxc1+. The pawn on c3 supports d2.',
          },
          {
            turn: 27,
            question: 'How can the c-pawn promote with check along the first rank?',
            options: ['Rc6', 'c1=Q+'],
            answer: 1,
            explain: 'The rook can wait. White’s king is already on the rank your new queen will control.',
            feedback: '27…c1=Q+ gives check from c1 along the first rank.',
          },
        ],
      },
      {
        name: 'Clear the g7–d4 diagonal',
        line: '1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. Bg5 Bg7 5. f3 Nbd7 6. Qd2 c5 7. h4 a6 8. g4 b5 9. Nge2 b4 10. Nd1 Qb6 11. Bg2 cxd4 12. Nxd4 Nxe4 13. fxe4 Bxd4',
        notes:
          'After the exchanges on d4, move the f6-knight with a capture. White’s recapture on e4 leaves the knight on d4 in the bishop’s path.',
        turn: 11,
        question: 'Your queen on b6 supports the c5-pawn. Which capture brings a white knight to d4?',
        options: ['e5', 'cxd4'],
        answer: 1,
        explain: 'The e-pawn would attack d4 without forcing a knight to move there. Exchange on d4 first.',
        feedback: '11…cxd4 invites 12.Nxd4. Now look at the line from g7 through f6 and e5.',
        followUps: [
          {
            turn: 12,
            question: 'Which capture clears f6 and invites the f3-pawn to leave its square?',
            options: ['Nxe4', 'Ne5'],
            answer: 0,
            explain: 'A knight on e5 would obstruct the diagonal you want to open.',
            feedback: '12…Nxe4 opens the long diagonal. After 13.fxe4, …Bxd4 takes the knight.',
          },
        ],
      },
      {
        name: 'Remove the bishop before …Rxc3',
        line: '1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. Bg5 Bg7 5. f3 Nbd7 6. Qd2 c5 7. h4 a6 8. g4 b5 9. Nge2 b4 10. Nd1 Qb6 11. Be3 a5 12. h5 c4 13. Bg2 Ba6 14. Nf2 Rc8 15. Rc1 a4 16. Bh6 c3 17. bxc3 bxc3 18. Nxc3 Bxh6 19. Qxh6 Rxc3',
        notes:
          'The knight on c3 is in line with the rook. Exchange bishops first so that White moves the queen away from d2.',
        turn: 18,
        question: 'Which forcing exchange invites the queen away from the knight on c3?',
        options: ['Rxc3', 'Bxh6'],
        answer: 1,
        explain: 'An immediate rook capture leaves the queen on d2 defending c3.',
        feedback: '18…Bxh6 invites 19.Qxh6. Recheck the protection of c3.',
        followUps: [
          {
            turn: 19,
            question: 'Which rook capture now removes the knight?',
            options: ['Rxc3', 'Rc6'],
            answer: 0,
            explain: 'The c-file is clear as far as the knight. Use the full reach of the rook.',
            feedback: '19…Rxc3 takes the knight after the queen has gone to h6.',
          },
        ],
      },
    ],
  },
  {
    number: 4,
    title: 'Austrian Attack',
    focus:
      'White builds a broad centre with f4. Compare castling and preparing …e5 with the sharper 5…c5. Pay attention to checks before chasing material.',
    url: 'https://lichess.org/study/ymPbIxwI/0Wsz2TOG',
    lessons: [
      {
        name: 'Austrian centre · …Nc6 and …e5',
        line: '1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. f4 Bg7 5. Nf3 O-O 6. Bd3 Nc6 7. O-O e5 8. fxe5 dxe5 9. d5 Nd4 10. Nxe5 Nxe4 11. Bxe4 Bxe5',
        notes:
          'Castle, bring the b8-knight into play and challenge the centre. When d5 drives the knight away, use d4 as an active landing square. The replay ends with 12.Bf4.',
        turn: 6,
        question: 'Which development attacks d4 and helps prepare …e5?',
        options: ['Nbd7', 'Nc6'],
        answer: 1,
        explain: 'A knight on d7 covers e5 but does not hit d4.',
        feedback: '6…Nc6 attacks d4 and controls e5. After White castles, play …e5.',
        followUps: [
          {
            turn: 9,
            question: 'The pawn on d5 attacks c6. Which knight jump attacks f3?',
            options: ['Rb8', 'Nd4'],
            answer: 1,
            explain: 'Moving the rook leaves the c6-knight attacked. Look for a central outpost.',
            feedback: '9…Nd4 attacks the f3-knight and also eyes c2.',
          },
          {
            turn: 10,
            question: 'White took on e5. Which countercapture opens the diagonal from g7 to e5?',
            options: ['Nxe4', 'Qe8'],
            answer: 0,
            explain: 'The queen is not blocking the g7-bishop. Look at the knight on f6.',
            feedback: '10…Nxe4 clears f6. After 11.Bxe4, the bishop on g7 takes the knight on e5.',
          },
        ],
        replayLine:
          '1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. f4 Bg7 5. Nf3 O-O 6. Bd3 Nc6 7. O-O e5 8. fxe5 dxe5 9. d5 Nd4 10. Nxe5 Nxe4 11. Bxe4 Bxe5 12. Bf4',
      },
      {
        name: 'Austrian exchange · The queen fork',
        line: '1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. f4 Bg7 5. Nf3 O-O 6. Bd3 Nc6 7. O-O e5 8. fxe5 dxe5 9. dxe5 Nxe5 10. Nxe5 Qd4+ 11. Kh1 Qxe5',
        notes:
          'The position changes when White captures on e5 instead of pushing d5. Check the exposed diagonal to g1 and the loose knight on e5.',
        turn: 9,
        question: 'Which recapture on e5 uses your c6-knight?',
        options: ['Qxd3', 'Nxe5'],
        answer: 1,
        explain: 'The bishop on d3 is a different target. Look for a way to draw White’s knight to e5.',
        feedback: '9…Nxe5 invites 10.Nxe5. White’s f-pawn has already left f2.',
        followUps: [
          {
            turn: 10,
            question: 'Which check attacks the e5-knight at the same time?',
            options: ['Qxd3', 'Qd4+'],
            answer: 1,
            explain: 'Taking the bishop gives up the chance to fork the king and knight.',
            feedback: '10…Qd4+ reaches g1 through e3 and f2. After 11.Kh1 the queen can take on e5.',
          },
        ],
      },
      {
        name: 'Early …c5 · Block the check',
        line: '1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. f4 Bg7 5. Nf3 c5 6. Bb5+ Bd7 7. Bxd7+ Nbxd7 8. d5 O-O 9. Qe2 e6 10. dxe6 fxe6 11. O-O Nh5',
        notes:
          'Answer the bishop check with development. If White trades on d7, decide which knight to keep pressuring e4.',
        turn: 6,
        question: 'Which bishop move blocks the check while developing a new piece?',
        options: ['Qd7', 'Bd7'],
        answer: 1,
        explain: 'Interposing the queen puts it on a square controlled by the bishop. Use the c8-bishop.',
        feedback: '6…Bd7 blocks the diagonal to e8 and challenges the bishop on b5.',
        followUps: [
          {
            turn: 7,
            question: 'Which knight recaptures while keeping pressure on e4?',
            options: ['Nfxd7', 'Nbxd7'],
            answer: 1,
            explain: 'Moving the f6-knight removes an attacker from e4.',
            feedback: '7…Nbxd7 develops the b8-knight and leaves the other knight on f6.',
          },
          {
            turn: 9,
            question: 'How can you challenge the advanced d5-pawn directly?',
            options: ['e6', 'a6'],
            answer: 0,
            explain: 'The a-pawn cannot attack the centre. Look at the pawn still on e7.',
            feedback: '9…e6 attacks d5. After the exchange, …fxe6 opens the f-file for your rook.',
          },
        ],
      },
      {
        name: 'Austrian sacrifice · Repeating checks',
        line: '1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. f4 Bg7 5. Nf3 c5 6. Bb5+ Bd7 7. e5 Ng4 8. e6 fxe6 9. Ng5 Bxb5 10. Nxe6 Bxd4 11. Nxd8 Bf2+ 12. Kd2 Be3+ 13. Ke1 Bf2+ 14. Kd2 Be3+ 15. Ke1 Bf2+',
        notes:
          'The bishop can keep checking even after White takes the queen. Practice ends at 15…Bf2+. Replay shows the study’s last repetition through 16…Be3+.',
        turn: 8,
        question: 'In the repeating line, which pawn captures the intruder on e6?',
        options: ['fxe6', 'Bxb5'],
        answer: 0,
        explain: 'Taking on b5 first allows exf7+ and leads to a different branch.',
        feedback: '8…fxe6 removes the advanced pawn and clears f7.',
        followUps: [
          {
            turn: 10,
            question:
              'The knight on e6 forks the queen and bishop. Which bishop capture prepares a check on f2?',
            options: ['Qc8', 'Bxd4'],
            answer: 1,
            explain: 'Moving the queen misses the chance to use the diagonal to f2 immediately.',
            feedback: '10…Bxd4 places the bishop two steps from f2. White can take the queen.',
          },
          {
            turn: 11,
            question: 'White has taken your queen. How can you force the king to answer the bishop?',
            options: ['Kxd8', 'Bf2+'],
            answer: 1,
            explain: 'Recapturing on d8 leaves the white king on e1. Find the check instead.',
            feedback:
              '11…Bf2+ starts a sequence of checks between f2 and e3. Watch for the same position with the same side to move.',
          },
        ],
        replayLine:
          '1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. f4 Bg7 5. Nf3 c5 6. Bb5+ Bd7 7. e5 Ng4 8. e6 fxe6 9. Ng5 Bxb5 10. Nxe6 Bxd4 11. Nxd8 Bf2+ 12. Kd2 Be3+ 13. Ke1 Bf2+ 14. Kd2 Be3+ 15. Ke1 Bf2+ 16. Kd2 Be3+',
      },
      {
        name: 'Austrian risk · The king on d7',
        line: '1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. f4 Bg7 5. Nf3 c5 6. Bb5+ Bd7 7. e5 Ng4 8. e6 Bxb5 9. exf7+ Kd7 10. Nxb5 Qa5+ 11. Nc3 cxd4 12. Nxd4 Bxd4 13. Qxd4 Nc6',
        notes:
          'This sideline tests the cost of ignoring the e6-pawn. After exf7+ the king must move. Treat it as a calculation exercise before choosing it in a game.',
        turn: 8,
        question: 'Which capture leaves White able to break through with exf7+?',
        options: ['fxe6', 'Bxb5'],
        answer: 1,
        explain:
          'Taking the pawn removes the threat. This exercise explores what happens when you ignore it.',
        feedback: '8…Bxb5 allows 9.exf7+ and the king goes to d7. Compare the repeating line with 8…fxe6.',
        followUps: [
          {
            turn: 10,
            question: 'White’s c3-knight has gone to b5. Which queen check uses the newly cleared diagonal?',
            options: ['Qc7', 'Qa5+'],
            answer: 1,
            explain: 'From c7 the queen does not check e1. Trace the line through the empty c3-square.',
            feedback: '10…Qa5+ checks along a5–b4–c3–d2–e1. White can bring the knight back to c3.',
          },
          {
            turn: 13,
            question: 'Which move develops the b8-knight with an attack on the queen on d4?',
            options: ['Nc6', 'Na6'],
            answer: 0,
            explain: 'The rim square does not attack d4. Find a central square.',
            feedback: '13…Nc6 gains a tempo on the queen. Your exposed king still needs care.',
          },
        ],
      },
    ],
  },
  {
    number: 5,
    title: 'Chinese Attack',
    focus:
      'White develops the bishop to e2 and thrusts the g-pawn forward. Practice striking in the centre while the white king is still on e1.',
    url: 'https://lichess.org/study/ymPbIxwI/H3vohCIF',
    lessons: [
      {
        name: 'Chinese Attack · Meet g4 in the centre',
        line: '1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. Be2 Bg7 5. g4 d5 6. e5 Ne4 7. Nxe4 dxe4 8. Be3 c5 9. c3 Nc6',
        notes:
          'After …d5, check which pawn can recapture on e4. Pressure d4 with the c-pawn and bring the b8-knight to c6.',
        turn: 5,
        question: 'White has committed to g4. Which central pawn break attacks e4 immediately?',
        options: ['Bxg4', 'd5'],
        answer: 1,
        explain: 'The bishop capture addresses the flank. Use the d6-pawn to open the centre.',
        feedback:
          '5…d5 attacks e4 while White’s king is uncastled. White can advance, capture or chase the knight.',
        followUps: [
          {
            turn: 6,
            question:
              'The e5-pawn attacks your f6-knight. Which move places that knight on a square protected by the d5-pawn?',
            options: ['Ne4', 'Nbd7'],
            answer: 0,
            explain: 'Moving the b8-knight leaves the f6-knight under attack.',
            feedback: '6…Ne4 uses the d5-pawn as support. If 7.Nxe4, the pawn recaptures.',
          },
          {
            turn: 8,
            question: 'Which pawn move attacks d4 while leaving c6 open for a knight?',
            options: ['Nc6', 'c5'],
            answer: 1,
            explain: 'Developing on c6 first blocks the c-pawn. Set up both attackers in the right order.',
            feedback: '8…c5 attacks d4. After 9.c3, …Nc6 adds pressure.',
          },
        ],
      },
      {
        name: 'Chinese Attack · Exchange on d5',
        line: '1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. Be2 Bg7 5. g4 d5 6. exd5 Nxd5 7. Nxd5 Qxd5',
        notes:
          'The exchange on d5 frees f6. Count the available recaptures before playing the knight into the centre.',
        turn: 6,
        question: 'How can you recapture on d5 with a knight and open the g7-bishop’s diagonal?',
        options: ['Nxd5', 'Qxd5'],
        answer: 0,
        explain: 'Taking with the queen leaves your knight on f6. Find a recapture by that knight.',
        feedback: '6…Nxd5 frees f6 and invites an exchange of knights.',
        followUps: [
          {
            turn: 7,
            question: 'Which recapture restores material on d5?',
            options: ['Nd7', 'Qxd5'],
            answer: 1,
            explain: 'The b8-knight cannot take on d5 in one move. Look down the d-file.',
            feedback:
              '7…Qxd5 recovers the knight. Your queen is central, so anticipate moves that attack it.',
          },
        ],
      },
      {
        name: 'Chinese Attack · When g5 chases the knight',
        line: '1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. Be2 Bg7 5. g4 d5 6. g5 Nxe4 7. Nxe4 dxe4',
        notes:
          'The attacked knight can capture a pawn on the way out. Work out how the d5-pawn supports its new square.',
        turn: 6,
        question: 'Which knight capture uses the protection of the d5-pawn?',
        options: ['Nbd7', 'Nxe4'],
        answer: 1,
        explain:
          'Developing the b8-knight leaves the f6-knight under attack. Look for a capture by the attacked knight.',
        feedback: '6…Nxe4 takes a central pawn and moves the knight away from g5.',
        followUps: [
          {
            turn: 7,
            question: 'White has exchanged knights. Which pawn can recapture and attack f3?',
            options: ['dxe4', 'Nc6'],
            answer: 0,
            explain: 'A new knight on c6 does not take the piece on e4.',
            feedback:
              '7…dxe4 leaves an advanced pawn controlling d3 and f3. The g7-bishop also sees further down its diagonal.',
          },
        ],
      },
      {
        name: 'Chinese Attack · Check from a5',
        line: '1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. Be2 Bg7 5. g4 d5 6. e5 Ne4 7. Nxe4 dxe4 8. Be3 c5 9. dxc5 Qa5+ 10. c3 Bxe5 11. Qd5 Bg7 12. Qxe4 Nd7',
        notes:
          'After White takes on c5 the d-pawn no longer controls e5. Use the open a5–e1 diagonal before taking on e5.',
        turn: 9,
        question: 'Which queen check runs through b4 and c3?',
        options: ['Qa5+', 'Qd6'],
        answer: 0,
        explain: 'A queen on d6 cannot check e1 along that diagonal. Trace it to the a-file.',
        feedback: '9…Qa5+ invites c3. White’s knight left c3 during the earlier exchange.',
        followUps: [
          {
            turn: 10,
            question: 'White blocks with c3. Which capture takes advantage of the cleared f6-square?',
            options: ['Nd7', 'Bxe5'],
            answer: 1,
            explain: 'The knight develops, but the bishop can take a central pawn immediately.',
            feedback: '10…Bxe5 takes the pawn. After 11.Qd5 the bishop returns to g7.',
          },
        ],
      },
    ],
  },
  {
    number: 6,
    title: 'Water_Flame Attack',
    focus:
      'The study calls 3.Bc4 the Water_Flame Attack. Compare taking the e4-pawn with leaving it alone and continuing development.',
    url: 'https://lichess.org/study/ymPbIxwI/s7KaRdwo',
    lessons: [
      {
        name: 'The f7 decoy · Answer the checks',
        line: '1. e4 d6 2. d4 Nf6 3. Bc4 Nxe4 4. Bxf7+ Kxf7 5. Qh5+ g6 6. Qd5+ e6',
        notes:
          'The pawn grab is a warning exercise. After 4.Bxf7+ Black loses castling rights. Replay through 7.Qxe4 to see how White recovers the knight.',
        turn: 3,
        question: 'Which pawn grab allows the bishop sacrifice on f7 in this example?',
        options: ['g6', 'Nxe4'],
        answer: 1,
        explain: 'The quiet move prepares a fianchetto. This branch examines the exposed e4-pawn.',
        feedback: '3…Nxe4 invites 4.Bxf7+ Kxf7. Compare the quieter 3…g6 in the next lesson.',
        followUps: [
          {
            turn: 5,
            question: 'Which pawn move blocks the queen check and attacks the queen on h5?',
            options: ['g6', 'Kg8'],
            answer: 0,
            explain: 'A king retreat answers the check without attacking the queen.',
            feedback: '5…g6 blocks the diagonal h5–g6–f7. The queen can check again on d5.',
          },
          {
            turn: 6,
            question: 'Which pawn move blocks the check on the d5–f7 diagonal?',
            options: ['Be6', 'e6'],
            answer: 1,
            explain: 'A bishop block is legal. Find the pawn block used in the study.',
            feedback: '6…e6 stops the check. White can now take your knight with 7.Qxe4.',
          },
        ],
        replayLine: '1. e4 d6 2. d4 Nf6 3. Bc4 Nxe4 4. Bxf7+ Kxf7 5. Qh5+ g6 6. Qd5+ e6 7. Qxe4',
      },
      {
        name: 'Leave e4 alone · The Bc4 move order',
        line: '1. e4 d6 2. d4 Nf6 3. Bc4 g6',
        notes:
          'Play 3…g6. After the study’s 4.Nc3, compare this position with 3.Nc3 g6 4.Bc4. The same pieces and pawns occupy the same squares and Black moves next.',
        turn: 3,
        question: 'Which move keeps the knight on f6 and prepares to develop the bishop on g7?',
        options: ['Nxe4', 'g6'],
        answer: 1,
        explain: 'Taking on e4 allows 4.Bxf7+ and a sequence of queen checks.',
        feedback: '3…g6 keeps the knight on f6. The replay shows 4.Nc3, transposing to the Bc4 setup.',
        replayLine: '1. e4 d6 2. d4 Nf6 3. Bc4 g6 4. Nc3',
      },
    ],
  },
];

export const pircBook = {
  id: 'pirc',
  name: 'Pirc Defence',
  color: 'Black',
  against: '1.e4',
  match: 'Pirc',
  plan: 'Use …d6 and …Nf6 to pressure e4. Read White’s setup before choosing a central break or queenside play.',
  lines: pircChapters.flatMap(({ number, title, focus, url, lessons }) =>
    lessons.map((lesson) => ({
      ...lesson,
      chapter: number,
      title,
      focus,
      url,
      source: 'Lichess · ' + title + ' · SirDillyMoves',
    })),
  ),
};
