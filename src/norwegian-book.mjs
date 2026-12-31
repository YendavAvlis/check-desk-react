// Moves from The Norwegian Rat, https://lichess.org/study/kYlsMFx9.
// Coaching is original. Chapter 9 uses the study's alternate moves as quiz distractors.
export const norwegianChapters = [
  {
    number: 1,
    title: 'The Norwegian Rat',
    focus:
      'Start from the Modern Defence. After 1.e4 g6 2.d4, try putting pressure on e4 before developing your bishop. White can defend the pawn or push it forward.',
    url: 'https://lichess.org/study/kYlsMFx9/nGBH5HyO',
    lessons: [
      {
        name: 'Attack e4 with the knight',
        line: '1. e4 g6 2. d4 Nf6',
        notes:
          'Compare 2…Nf6 with the Modern course’s 2…Bg7. The knight attacks e4 immediately. Be ready for 3.Nc3 or 3.e5.',
        turn: 1,
        question: 'Which one-square pawn move prepares to develop the bishop on g7?',
        options: ['g5', 'g6'],
        answer: 1,
        explain: 'A double step leaves the pawn on g5 beyond the support of the pawns on f7 and h7.',
        feedback: '1…g6 clears g7. The pawn also controls f5 and h5.',
        followUps: [
          {
            turn: 2,
            question: 'Which move develops a knight and attacks the e4-pawn?',
            options: ['Nf6', 'Bg7'],
            answer: 0,
            explain: 'The bishop would look down the diagonal towards d4. Look for an attack on e4.',
            feedback: '2…Nf6 is the defining move. The next two chapters compare White’s replies.',
          },
        ],
      },
    ],
  },
  {
    number: 2,
    title: '3.Nc3 · Two replies',
    focus:
      'White defends e4 with the queen’s knight. Strike at the centre with …d5 or play …d6 to reach a familiar Pirc position.',
    url: 'https://lichess.org/study/kYlsMFx9/UpExofH1',
    lessons: [
      {
        name: 'Meet 3.Nc3 with …d5',
        line: '1. e4 g6 2. d4 Nf6 3. Nc3 d5 4. e5 Ne4 5. Nxe4 dxe4',
        notes:
          'After 4.e5 the knight can use e4. If White exchanges on that square, the pawn on d5 is ready to recapture.',
        turn: 3,
        question: 'Which pawn push attacks e4 a second time?',
        options: ['d5', 'd6'],
        answer: 0,
        explain: 'A pawn on d6 controls e5. Move it one square further to attack e4.',
        feedback: '3…d5 joins the knight in attacking e4. White advances to e5 in this branch.',
        followUps: [
          {
            turn: 4,
            question: 'White has attacked the knight. Where can it jump with support from d5?',
            options: ['Nh5', 'Ne4'],
            answer: 1,
            explain: 'The knight on h5 would be supported by g6. Look for the central square defended by d5.',
            feedback: '4…Ne4 attacks the knight on c3. White can trade knights with 5.Nxe4.',
          },
          {
            turn: 5,
            question: 'How do you recover the piece after 5.Nxe4?',
            options: ['dxe4', 'c5'],
            answer: 0,
            explain: 'The white knight stands next to your advanced pawn. Capture before it escapes.',
            feedback: '5…dxe4 trades knights. Your pawn on e4 now controls d3 and f3.',
          },
        ],
      },
      {
        name: 'Transpose to the Pirc',
        line: '1. e4 g6 2. d4 Nf6 3. Nc3 d6',
        notes:
          'Compare 1.e4 g6 2.d4 Nf6 3.Nc3 d6 with 1.e4 d6 2.d4 Nf6 3.Nc3 g6. The same position is on the board with White to move.',
        turn: 3,
        question: 'Which move reaches the position from the Pirc introduction after 3…g6?',
        options: ['d5', 'd6'],
        answer: 1,
        explain: 'The Pirc setup has a pawn on d6. The two-square push belongs to the other branch.',
        feedback: '3…d6 completes the transposition. Compare the same position in the Pirc course.',
      },
    ],
  },
  {
    number: 3,
    title: 'Advance · 3.e5',
    focus:
      'White gains a tempo by attacking f6. Find a square for the knight, then look for a way to undermine the advanced pawn.',
    url: 'https://lichess.org/study/kYlsMFx9/HutB6sMW',
    lessons: [
      {
        name: 'Find a home on h5',
        line: '1. e4 g6 2. d4 Nf6 3. e5 Nh5',
        notes:
          'The knight on h5 attacks f4 and g3. Watch the diagonal from e2 through f3 and g4 to h5 when White develops the bishop.',
        turn: 3,
        question: 'Which retreat keeps the knight protected by your g6-pawn?',
        options: ['Ng8', 'Nh5'],
        answer: 1,
        explain:
          'Returning to g8 gives up the activity you gained on move two. Trace the g6-pawn’s captures.',
        feedback: '3…Nh5 keeps the knight active on the kingside. White can challenge it with 4.Be2.',
      },
    ],
  },
  {
    number: 4,
    title: 'Norwegian Gambit · 4.Be2',
    focus:
      'White aims the bishop at h5. After …d6 and the exchange on h5, compare White’s queen and pawn recaptures on e5. They lead to different targets.',
    url: 'https://lichess.org/study/kYlsMFx9/Y9LyAbV1',
    lessons: [
      {
        name: 'Open the g-file and develop',
        line: '1. e4 g6 2. d4 Nf6 3. e5 Nh5 4. Be2 d6 5. Bxh5 gxh5 6. Qxh5 dxe5 7. Qxe5 Rg8 8. Qe4 Nd7',
        notes:
          'When White recaptures on e5 with the queen, the rook can use the open g-file. Compare developing the knight with the rook lift in the next line.',
        turn: 4,
        question: 'Which central break attacks e5 while allowing White to take on h5?',
        options: ['d6', 'Ng7'],
        answer: 0,
        explain: 'A knight retreat avoids the offer. Look for a direct attack on e5.',
        feedback: '4…d6 puts the question to White’s centre. If 5.Bxh5, your g-pawn can recapture.',
        followUps: [
          {
            turn: 6,
            question: 'After 6.Qxh5, which pawn capture removes White’s advanced centre pawn?',
            options: ['Rg8', 'dxe5'],
            answer: 1,
            explain: 'The rook move is played in the Rosen game. In this branch, remove the e5-pawn first.',
            feedback: '6…dxe5 invites a choice. Here White takes with the queen.',
          },
          {
            turn: 7,
            question: 'How can the h8-rook immediately attack g2?',
            options: ['Rg8', 'Nc6'],
            answer: 0,
            explain: 'Developing with tempo is possible, but this line uses the file the g-pawn left.',
            feedback: '7…Rg8 puts pressure on g2. White’s 8.Qe4 defends it along e4–f3–g2.',
          },
          {
            turn: 8,
            question: 'Which knight move develops a piece and controls e5 and c5?',
            options: ['Rg4', 'Nd7'],
            answer: 1,
            explain:
              'A rook lift starts a separate line. Look for a square from which the b8-knight covers both targets.',
            feedback: '8…Nd7 develops the knight and keeps the rook on g8.',
          },
        ],
      },
      {
        name: 'Lift the rook against Qe4',
        line: '1. e4 g6 2. d4 Nf6 3. e5 Nh5 4. Be2 d6 5. Bxh5 gxh5 6. Qxh5 dxe5 7. Qxe5 Rg8 8. Qe4 Rg4 9. Bf4 Bg7',
        notes:
          'White’s queen guards g2 from e4. Challenge it from the fourth rank. In replay, see how 10.Nf3 adds a defender to d4.',
        replayLine:
          '1. e4 g6 2. d4 Nf6 3. e5 Nh5 4. Be2 d6 5. Bxh5 gxh5 6. Qxh5 dxe5 7. Qxe5 Rg8 8. Qe4 Rg4 9. Bf4 Bg7 10. Nf3',
        turn: 8,
        question: 'Which rook move attacks the queen along the fourth rank?',
        options: ['Nd7', 'Rg4'],
        answer: 1,
        explain: 'The knight on d7 attacks e5, not the queen on e4. Look along the g-file.',
        feedback: '8…Rg4 attacks e4 through f4. The bishop can block with 9.Bf4.',
        followUps: [
          {
            turn: 9,
            question: 'After Bf4, where can the f8-bishop develop to pressure d4?',
            options: ['Bg7', 'Bh6'],
            answer: 0,
            explain: 'From h6 the bishop points at f4. Find the longer diagonal towards d4.',
            feedback: '9…Bg7 brings the bishop onto the g7–d4 diagonal. White develops with 10.Nf3.',
          },
        ],
      },
      {
        name: 'When the queen takes h7',
        line: '1. e4 g6 2. d4 Nf6 3. e5 Nh5 4. Be2 d6 5. Bxh5 gxh5 6. Qxh5 dxe5 7. Qxe5 Rg8 8. Qe4 Rg4 9. Qxh7 Nc6 10. c3 Qd5',
        notes:
          'The white queen is far from home. Bring out the b8-knight and attack the centre before committing your own king.',
        turn: 9,
        question: 'Which knight development adds pressure to d4 after Qxh7?',
        options: ['Nc6', 'Nd7'],
        answer: 0,
        explain: 'The knight on d7 attacks e5. Choose the square that reaches d4.',
        feedback: '9…Nc6 attacks d4. White replies 10.c3 to protect it.',
        followUps: [
          {
            turn: 10,
            question: 'Which queen move attacks d4 and looks along a diagonal to a2?',
            options: ['Qd6', 'Qd5'],
            answer: 1,
            explain: 'Find the diagonal through b3 and c4. A queen on d6 cannot see a2.',
            feedback: '10…Qd5 attacks d4 and controls e4. The queen also eyes a2 along d5–c4–b3–a2.',
          },
        ],
      },
      {
        name: 'A check before taking c2',
        line: '1. e4 g6 2. d4 Nf6 3. e5 Nh5 4. Be2 d6 5. Bxh5 gxh5 6. Qxh5 dxe5 7. dxe5 Qd5 8. Nf3 Qe4+ 9. Be3 Qxc2',
        notes:
          'When the d-pawn recaptures on e5, Black can bring the queen to d5. Check on e4 before looking along the diagonal to c2.',
        turn: 7,
        question: 'Which queen move attacks e5 and g2 at once?',
        options: ['Rg8', 'Qd5'],
        answer: 1,
        explain: 'The rook can attack g2, but the queen can reach both targets from the centre.',
        feedback: '7…Qd5 attacks e5 directly and g2 along d5–e4–f3–g2.',
        followUps: [
          {
            turn: 8,
            question: 'White blocks the diagonal with Nf3. Which check lines up c2?',
            options: ['Qe4+', 'Qa5+'],
            answer: 0,
            explain: 'A check from a5 runs through b4. Look for a check on the e-file instead.',
            feedback:
              '8…Qe4+ forces White to answer the check. After 9.Be3, the route to c2 runs through d3.',
          },
          {
            turn: 9,
            question: 'Which queen capture reaches the second rank via d3?',
            options: ['Qxe5', 'Qxc2'],
            answer: 1,
            explain: 'Look for the pawn that can be taken on White’s second rank.',
            feedback:
              '9…Qxc2 takes a pawn on the second rank. Check how White could develop with tempo before taking more material.',
          },
        ],
      },
      {
        name: 'Exchange queens on h3',
        line: '1. e4 g6 2. d4 Nf6 3. e5 Nh5 4. Be2 d6 5. Bxh5 gxh5 6. Qxh5 dxe5 7. dxe5 Qd5 8. Ne2 Qxg2 9. Rg1 Qh3 10. Qxh3 Bxh3',
        notes:
          'With the knight on e2, the route from d5 to g2 is clear. After White attacks the queen with Rg1, use the diagonal of your c8-bishop.',
        turn: 8,
        question: 'Which capture exploits the fact that White chose Ne2 instead of Nf3?',
        options: ['Qxg2', 'Qxe5'],
        answer: 0,
        explain: 'The key difference is the empty f3-square. Trace the diagonal from d5.',
        feedback: '8…Qxg2 wins the g-pawn. White brings the rook to g1.',
        followUps: [
          {
            turn: 9,
            question: 'Where can the queen offer a trade with support from c8?',
            options: ['Qg6', 'Qh3'],
            answer: 1,
            explain: 'Follow the c8-bishop through d7, e6, f5 and g4.',
            feedback: '9…Qh3 invites 10.Qxh3. The bishop is ready to recapture.',
          },
          {
            turn: 10,
            question: 'Which move recaptures White’s queen?',
            options: ['Bxh3', 'Nc6'],
            answer: 0,
            explain: 'The white queen is on h3. Your bishop has a clear diagonal all the way there.',
            feedback: '10…Bxh3 completes the exchange and develops the c8-bishop.',
          },
        ],
      },
    ],
  },
  {
    number: 5,
    title: 'Advance · 4.Nc3 and 5.f4',
    focus:
      'White builds a pawn chain and can chase the h5-knight with g4. Compare taking on f4 with the sharper decision to give up the knight for central pawns.',
    url: 'https://lichess.org/study/kYlsMFx9/aAkAByEH',
    lessons: [
      {
        name: 'Escape on f4',
        line: '1. e4 g6 2. d4 Nf6 3. e5 Nh5 4. Nc3 d6 5. f4 Bh6 6. g4 Nxf4 7. g5 Bxg5 8. h4 Bh6 9. Qf3 dxe5 10. dxe5 Qd4 11. Nge2 Qxe5 12. Bxf4 Bxf4 13. Qxf4 Qxf4 14. Nxf4 c6',
        notes:
          'The bishop on h6 protects f4. When White chases the knight, take on f4 and calculate the exchanges that follow before committing more material.',
        replayLine:
          '1. e4 g6 2. d4 Nf6 3. e5 Nh5 4. Nc3 d6 5. f4 Bh6 6. g4 Nxf4 7. g5 Bxg5 8. h4 Bh6 9. Qf3 dxe5 10. dxe5 Qd4 11. Nge2 Qxe5 12. Bxf4 Bxf4 13. Qxf4 Qxf4 14. Nxf4 c6 15. O-O-O',
        turn: 5,
        question: 'Which bishop move supports a knight capture on f4?',
        options: ['Bg7', 'Bh6'],
        answer: 1,
        explain: 'The bishop on g7 targets the centre. Find a diagonal through g5 to f4.',
        feedback: '5…Bh6 protects f4 along h6–g5–f4.',
        followUps: [
          {
            turn: 6,
            question: 'Which capture saves the knight and takes a pawn?',
            options: ['Nxf4', 'dxe5'],
            answer: 0,
            explain: 'Capturing in the centre permits gxh5. Here the knight should move with a capture.',
            feedback:
              '6…Nxf4 escapes the attack and takes the f-pawn. If 7.g5, the bishop can take that pawn too.',
          },
          {
            turn: 10,
            question: 'Where can the queen attack e5 and take aim at c3 at once?',
            options: ['Qd6', 'Qd4'],
            answer: 1,
            explain:
              'A queen on d6 attacks e5 but cannot attack c3. Look for the square next to c3 on the c3–e5 diagonal.',
            feedback:
              '10…Qd4 attacks the pawn on e5 and the knight on c3. After 11.Nge2, the queen takes e5.',
          },
          {
            turn: 12,
            question: 'White has taken your knight. Which piece recaptures on f4 before the queen trade?',
            options: ['Bxf4', 'Bg7'],
            answer: 0,
            explain: 'A retreat leaves the white bishop on f4. Trace the diagonal you prepared on move five.',
            feedback: '12…Bxf4 leads to 13.Qxf4 Qxf4 14.Nxf4. The queens leave the board.',
          },
        ],
      },
      {
        name: 'Give up the knight for central play',
        line: '1. e4 g6 2. d4 Nf6 3. e5 Nh5 4. Nc3 d6 5. f4 Bh6 6. g4 dxe5 7. gxh5 exd4 8. Ne4 Nc6 9. Bg2 f5 10. Nf2 Qd6 11. Nd3 Be6 12. Nf3 Bd5 13. Qe2 O-O-O 14. Bd2 Be4',
        notes:
          'This is a calculation exercise. Black allows the capture on h5 and takes on e5 and d4. Compare the material and king safety after both sides castle long.',
        replayLine:
          '1. e4 g6 2. d4 Nf6 3. e5 Nh5 4. Nc3 d6 5. f4 Bh6 6. g4 dxe5 7. gxh5 exd4 8. Ne4 Nc6 9. Bg2 f5 10. Nf2 Qd6 11. Nd3 Be6 12. Nf3 Bd5 13. Qe2 O-O-O 14. Bd2 Be4 15. O-O-O',
        turn: 6,
        question: 'In the sacrifice line, which capture opens the centre while the knight stays on h5?',
        options: ['dxe5', 'Nxf4'],
        answer: 0,
        explain: 'The knight capture belongs to the other branch. Here Black attacks with the d6-pawn.',
        feedback: '6…dxe5 lets White take on h5. Calculate where the same black pawn can go next.',
        followUps: [
          {
            turn: 7,
            question: 'After 7.gxh5, which capture attacks the c3-knight?',
            options: ['gxh5', 'exd4'],
            answer: 1,
            explain: 'Taking back on h5 does not challenge the knight. Check both diagonals from e5.',
            feedback: '7…exd4 removes the second central pawn and attacks c3. White responds 8.Ne4.',
          },
          {
            turn: 9,
            question: 'Which two-square pawn push attacks the knight on e4?',
            options: ['f5', 'f6'],
            answer: 0,
            explain: 'From f6 the pawn controls e5. It needs to reach one rank further.',
            feedback: '9…f5 gains time against the knight. White moves it to f2.',
          },
          {
            turn: 13,
            question: 'Which castling move puts a rook on the same file as your queen on d6?',
            options: ['O-O', 'O-O-O'],
            answer: 1,
            explain: 'Short castling puts the rook on f8. Look at the d-file.',
            feedback: '13…O-O-O brings the rook to d8. White also castles long on move 15 in the replay.',
          },
        ],
      },
    ],
  },
  {
    number: 6,
    title: 'Adams–Carlsen · 2010',
    focus:
      'Olympiad game, 1–0. Adams plays 5.Nf3 instead of taking the knight. Follow how Black regroups, then examine White’s attack on the h-file.',
    url: 'https://lichess.org/study/kYlsMFx9/Mc1oA69W',
    lessons: [
      {
        name: 'The knight returns from h5',
        line: '1. e4 g6 2. d4 Nf6 3. e5 Nh5 4. Be2 d6 5. Nf3 Nc6 6. exd6 exd6 7. d5 Ne7 8. c4 Bg7 9. Nc3 O-O 10. O-O Bg4 11. Re1 Re8 12. h3 Bxf3 13. Bxf3 Nf6 14. Bf4 Nd7 15. Rc1 Ne5 16. b3 a6 17. g3 Nf5 18. Bg2 g5 19. Bxe5 Bxe5 20. Ne4 Ng7 21. Qd2 h6 22. f4 gxf4 23. gxf4 Bf6 24. Kh2 Nh5 25. Rg1 Kh7 26. Rcf1 Rg8 27. Qe2 Ng7 28. Qd3 Kh8 29. Bf3 b5 30. Bd1 bxc4 31. bxc4 Bh4 32. Bc2 f5 33. Rg6 Kh7 34. Rfg1 Qe7 35. Ng3 Bxg3+ 36. Qxg3 Qf7 37. Bd1 Rae8',
        notes:
          'White won. Replay the game through 38.Rxh6+ and compare the pressure on Black’s king with the time spent manoeuvring the knights.',
        replayLine:
          '1. e4 g6 2. d4 Nf6 3. e5 Nh5 4. Be2 d6 5. Nf3 Nc6 6. exd6 exd6 7. d5 Ne7 8. c4 Bg7 9. Nc3 O-O 10. O-O Bg4 11. Re1 Re8 12. h3 Bxf3 13. Bxf3 Nf6 14. Bf4 Nd7 15. Rc1 Ne5 16. b3 a6 17. g3 Nf5 18. Bg2 g5 19. Bxe5 Bxe5 20. Ne4 Ng7 21. Qd2 h6 22. f4 gxf4 23. gxf4 Bf6 24. Kh2 Nh5 25. Rg1 Kh7 26. Rcf1 Rg8 27. Qe2 Ng7 28. Qd3 Kh8 29. Bf3 b5 30. Bd1 bxc4 31. bxc4 Bh4 32. Bc2 f5 33. Rg6 Kh7 34. Rfg1 Qe7 35. Ng3 Bxg3+ 36. Qxg3 Qf7 37. Bd1 Rae8 38. Rxh6+',
        turn: 5,
        question: 'Which move develops the b8-knight with pressure on d4?',
        options: ['Nc6', 'Nd7'],
        answer: 0,
        explain: 'A knight on d7 controls e5. Choose the square from which it attacks d4.',
        feedback: '5…Nc6 attacks d4. After 6.exd6 exd6, White can gain time with 7.d5.',
        followUps: [
          {
            turn: 7,
            question: 'Which retreat moves the c6-knight towards the kingside without returning it to b8?',
            options: ['Nb8', 'Ne7'],
            answer: 1,
            explain: 'Returning to b8 undoes the development. The e-pawn has vacated a square.',
            feedback: '7…Ne7 keeps the knight in play. Black follows with …Bg7 and castles.',
          },
          {
            turn: 13,
            question: 'Which move brings the h5-knight back to its original development square?',
            options: ['Nf6', 'Nf4'],
            answer: 0,
            explain: 'The knight came from f6 on move three. Look for a way back to that square.',
            feedback: '13…Nf6 brings the knight back into play. It goes to d7 and then e5.',
          },
          {
            turn: 29,
            question:
              'White has built pressure on the kingside. Which pawn break did Carlsen choose to attack c4?',
            options: ['b6', 'b5'],
            answer: 1,
            explain: 'Moving one square protects c5. Find the move that directly attacks the pawn on c4.',
            feedback:
              '29…b5 challenges c4. The game is a warning to keep checking threats on the other wing.',
          },
        ],
      },
    ],
  },
  {
    number: 7,
    title: 'Anand–Carlsen · 2019',
    focus:
      'Norway Chess blitz, 0–1. After 4…Ne4, Anand keeps the knights on the board with 5.Nce2. Watch the central breaks and the exposed white king.',
    url: 'https://lichess.org/study/kYlsMFx9/g3mAHeyO',
    lessons: [
      {
        name: 'Chase the centre after 5.Nce2',
        line: '1. e4 g6 2. d4 Nf6 3. Nc3 d5 4. e5 Ne4 5. Nce2 f6 6. f3 Ng5 7. Bxg5 fxg5 8. Qd2 c5 9. Qxg5 Nc6 10. c3 Qb6 11. Qd2 cxd4 12. cxd4 Bf5 13. g4 Bd7 14. Rd1 O-O-O 15. Nc3 e6 16. Nge2 Kb8 17. f4 Be7 18. h4 Na5 19. b3 Bb4 20. Kf2 Rhf8 21. Rh3 Bb5 22. Qe3 Bxe2 23. Nxe2 Rc8 24. Rc1 Rxc1 25. Qxc1 Nc6 26. Qe3 Nxd4 27. Nxd4 Bc5 28. Kg2 Bxd4 29. Qd2 a5 30. Rf3 Bc5 31. Bd3 Qd8 32. g5 Bb6 33. Kg3 Qe7 34. Rf1 Qc5 35. Rc1 Qd4 36. Rd1 Bc7 37. Re1 a4 38. Qe3 Qb4 39. bxa4 Bb6 40. Qc1 Qd4 41. Qd2 Ba5 42. Qxa5 Qxd3+ 43. Kg4 Qf5+',
        notes:
          'Follow the whole game to 43…Qf5+. Compare 5.Nce2 with the exchange on e4 in chapter two. The same starting position requires a different plan.',
        turn: 5,
        question: 'Which pawn move directly challenges e5 after the knight retreats to e2?',
        options: ['c5', 'f6'],
        answer: 1,
        explain: 'The c-pawn can attack d4. First target the pawn on e5.',
        feedback: '5…f6 attacks e5. After 6.f3 the e4-knight is attacked and goes to g5.',
        followUps: [
          {
            turn: 8,
            question: 'Which two-square pawn push now attacks d4?',
            options: ['c5', 'c6'],
            answer: 0,
            explain: 'A pawn on c6 covers d5. Advance it to attack d4 instead.',
            feedback: '8…c5 challenges White’s other central pawn. After 9.Qxg5, …Nc6 adds pressure to d4.',
          },
          {
            turn: 14,
            question: 'Which move gets the king to c8 and brings a rook to d8?',
            options: ['e6', 'O-O-O'],
            answer: 1,
            explain: 'The path between the king and the a8-rook is clear. Use it to complete development.',
            feedback: '14…O-O-O moves the king away from the centre. White’s king is still on e1.',
          },
          {
            turn: 26,
            question: 'Which knight capture invites the e2-knight to d4 in the game?',
            options: ['Nxd4', 'Nxe5'],
            answer: 0,
            explain: 'The other pawn is on d4. Look for a way to draw a knight onto the diagonal to f2.',
            feedback:
              'After 26…Nxd4 27.Nxd4 Bc5, the bishop lines up the knight on d4, queen on e3 and king on f2.',
          },
          {
            turn: 43,
            question: 'Which final check did Carlsen give from the fifth rank?',
            options: ['Qd1+', 'Qf5+'],
            answer: 1,
            explain: 'Both moves give check. Find the one that puts the queen next to the king on g4.',
            feedback: '43…Qf5+ is the last move in the score. The result was 0–1.',
          },
        ],
      },
    ],
  },
  {
    number: 8,
    title: 'N.N.–Rosen · 2020',
    focus:
      'Casual game, 0–1. In the gambit, Rosen uses the g-file before capturing on e5. Compare the timing with chapter four.',
    url: 'https://lichess.org/study/kYlsMFx9/dyG9XzL7',
    lessons: [
      {
        name: 'Rosen opens the g-file immediately',
        line: '1. e4 g6 2. d4 Nf6 3. e5 Nh5 4. Be2 d6 5. Bxh5 gxh5 6. Qxh5 Rg8 7. Qxh7 Rxg2 8. Qd3 Nc6 9. Be3 dxe5 10. dxe5 Qxd3 11. cxd3 Nb4 12. Kd2 Bf5 13. Nc3 Nxd3 14. Nge2 O-O-O 15. Nd4 Bg6 16. Ke2 Nxe5 17. Rad1 Bh5+',
        notes:
          'With the white queen on h5, Rosen played 6…Rg8. After the queen took another pawn, his rook entered on g2. Follow the game to 17…Bh5+.',
        turn: 6,
        question: 'Which rook move starts counterplay before the capture on e5?',
        options: ['Rg8', 'dxe5'],
        answer: 0,
        explain:
          'The immediate pawn capture is the route from chapter four. Use the open file first in this game.',
        feedback: '6…Rg8 targets g2 immediately. White takes h7.',
        followUps: [
          {
            turn: 7,
            question: 'Which rook capture reaches the second rank?',
            options: ['Rg4', 'Rxg2'],
            answer: 1,
            explain: 'There is no pawn blocking the g-file. Look all the way down to g2.',
            feedback: '7…Rxg2 takes a pawn. After 8.Qd3 Black develops with …Nc6.',
          },
          {
            turn: 11,
            question: 'After the queen exchange, how can the knight attack both c2 and d3?',
            options: ['Nb4', 'Nxe5'],
            answer: 0,
            explain: 'On e5 the knight can reach d3, but not c2. Find the fork from the b-file.',
            feedback:
              '11…Nb4 attacks the d3-pawn and threatens …Nc2+, forking the king and a1-rook. White answers with 12.Kd2.',
          },
          {
            turn: 17,
            question: 'Which bishop check ends the recorded game from the h-file?',
            options: ['Bf5', 'Bh5+'],
            answer: 1,
            explain: 'Look for a check along h5–g4–f3–e2.',
            feedback: '17…Bh5+ checks the king on e2. The recorded game ends here with a win for Black.',
          },
        ],
      },
    ],
  },
  {
    number: 9,
    title: 'Mainline practice',
    focus:
      'The study marks this exercise incomplete. Practise all five supplied Black moves, ending with 5…gxh5. Continue in the Norwegian Gambit chapter.',
    url: 'https://lichess.org/study/kYlsMFx9/1ewVb9aV',
    lessons: [
      {
        name: 'Recall the first five moves',
        line: '1. e4 g6 2. d4 Nf6 3. e5 Nh5 4. Be2 d6 5. Bxh5 gxh5',
        notes:
          'The study’s exercise stops at 5…gxh5. Continue with chapter four for 6.Qxh5 dxe5, or compare Rosen’s 6…Rg8 in chapter eight.',
        turn: 1,
        question: 'Which pawn step prepares a fianchetto and controls h5?',
        options: ['g5', 'g6'],
        answer: 1,
        explain: 'Look at the target of each move.',
        feedback: '1…g6 controls h5 and clears the bishop’s diagonal.',
        hints: {
          g5: 'The g-pawn has gone too far to defend h5. It should attack that square diagonally.',
        },
        followUps: [
          {
            turn: 2,
            question: 'Develop the knight that can attack e4 in one move.',
            options: ['Nh6', 'Na6', 'Nf6', 'Nc6'],
            answer: 2,
            explain: 'Look at the target of each move.',
            feedback: '2…Nf6 puts pressure on e4 before …Bg7.',
            hints: {
              Nh6: 'The knight on h6 controls f5 and g4, but cannot reach e4.',
              Na6: 'The b8-knight cannot reach a square that attacks e4 in one move. Try the other knight.',
              Nc6: 'That knight attacks d4. Find the knight that can attack e4 instead.',
            },
          },
          {
            turn: 3,
            question: 'Which knight move uses the protection of the pawn on g6?',
            options: ['Nd5', 'Ng8', 'Ng4', 'Nh5', 'Ne4'],
            answer: 3,
            explain: 'Look at the target of each move.',
            feedback: '3…Nh5 is the Advance Variation in the study.',
            hints: {
              Nd5: 'From d5 the knight can be chased with c4. Look for the square protected by g6.',
              Ng8: 'Returning to the starting square gives up the pressure. Look towards the h-file.',
              Ng4: 'The white queen can capture on g4 along d1–e2–f3–g4.',
              Ne4: 'White can attack the knight again with f3. Try the square your g6-pawn defends.',
            },
          },
          {
            turn: 4,
            question: 'White threatens Bxh5. Which gambit move attacks e5?',
            options: ['Ng7', 'c5', 'd6'],
            answer: 2,
            explain: 'Look at the target of each move.',
            feedback: '4…d6 invites White to exchange the bishop for your knight.',
            hints: {
              Ng7: 'A playable retreat, but this exercise asks you to allow the bishop capture.',
              c5: 'This attacks d4. The study chooses a pawn move against e5.',
            },
          },
          {
            turn: 5,
            question: 'How can you recapture the bishop and clear the g-file?',
            options: ['dxe5', 'gxh5'],
            answer: 1,
            explain: 'First remove the bishop that took your knight. The pawn on g6 can do that.',
            feedback:
              '5…gxh5 clears the g-file. The next decision after 6.Qxh5 is covered in chapters four and eight.',
          },
        ],
      },
    ],
  },
];

export const norwegianBook = {
  id: 'norwegian',
  name: 'Norwegian Rat',
  color: 'Black',
  against: '1.e4',
  match: 'Norwegian Rat',
  plan: 'Challenge e4 with 2…Nf6 before playing …Bg7. Against e5, look for …Nh5 and …d6.',
  lines: norwegianChapters.flatMap(({ number, title, focus, url, lessons }) =>
    lessons.map((lesson) => ({
      ...lesson,
      chapter: number,
      title,
      focus,
      url,
      source: 'Lichess · ' + title + ' · ' + (number === 8 ? 'Eric Rosen' : 'Aric'),
    })),
  ),
};
