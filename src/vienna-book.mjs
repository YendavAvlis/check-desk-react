// References identify the opening or branch. Each exercise ends on White's move.
const gambit = ['Vienna Gambit', 'https://lichess.org/opening/Vienna_Game_Vienna_Gambit'];
const counter = [
  'Vienna Gambit main line',
  'https://lichess.org/opening/Vienna_Game_Vienna_Gambit_Main_Line',
];
const vienna = ['Vienna Game', 'https://lichess.org/opening/Vienna_Game'];
const lange = ['Max Lange Defence', 'https://www.chess.com/openings/Vienna-Game-Max-Lange-Defense-3.Bc4'];
const stanley = ['Stanley Variation', 'https://lichess.org/opening/Vienna_Game_Stanley_Variation'];
const mieses = ['Mieses Variation', 'https://lichess.org/opening/Vienna_Game_Mieses_Variation'];

function drill(name, turn, line, notes, [reference, url]) {
  return { name, turn, line, notes, source: 'Opening reference · ' + reference, url };
}

export const viennaBook = [
  {
    id: 'vienna-gambit',
    name: 'Vienna Gambit',
    color: 'White',
    against: '1…e5 and 2…Nf6',
    match: 'Vienna|Gambit',
    plan: 'Offer the f-pawn on move three. Watch where Black’s e-pawn goes before choosing how to open the centre.',
    lines: [
      drill(
        'Accepted · Chase the knight',
        4,
        '1. e4 e5 2. Nc3 Nf6 3. f4 exf4 4. e5 Ng8 5. Nf3 d6 6. d4',
        'Push e5 to drive the knight home. Nf3 covers h4 to discourage a queen check. Support e5 with d4 before trying to win the f4-pawn back.',
        gambit,
      ),
      drill(
        'Accepted · Break the pin',
        5,
        '1. e4 e5 2. Nc3 Nf6 3. f4 exf4 4. e5 Qe7 5. Qe2 Ng8 6. d4',
        'Black pins your e5-pawn to the king. Interpose the queen on e2 so the pawn can take on f6 again. Build the centre once the knight retreats.',
        gambit,
      ),
      drill(
        'Accepted · A loose knight',
        5,
        '1. e4 e5 2. Nc3 Nf6 3. f4 exf4 4. e5 Nd5 5. Nxd5',
        'The knight on c3 already controls d5. Capture the undefended knight there and notice that your knight now also attacks f4.',
        gambit,
      ),
      drill(
        'Accepted · Meet the counterattack',
        5,
        '1. e4 e5 2. Nc3 Nf6 3. f4 exf4 4. e5 Ne4 5. Nxe4 d5 6. Nf2',
        'Capture on e4 with the c3-knight. When the d-pawn attacks it, use the empty f2-square to block the diagonal from h4 to your king.',
        gambit,
      ),
      drill(
        'Main line · Build the centre',
        4,
        '1. e4 e5 2. Nc3 Nf6 3. f4 d5 4. fxe5 Nxe4 5. Nf3 Be7 6. d4 O-O 7. Bd3',
        'Take on e5 with the f-pawn. Nf3 and d4 support the advanced pawn, then Bd3 targets the knight on e4 and clears the way to castle.',
        counter,
      ),
      drill(
        'Main line · Pin on c6',
        5,
        '1. e4 e5 2. Nc3 Nf6 3. f4 d5 4. fxe5 Nxe4 5. Nf3 Nc6 6. Bb5',
        'Develop with Nf3. After the second knight comes to c6, the open d7-square lets your bishop pin it to the king from b5.',
        counter,
      ),
      drill(
        'Main line · Queen to f3',
        5,
        '1. e4 e5 2. Nc3 Nf6 3. f4 d5 4. fxe5 Nxe4 5. Qf3 Nxc3 6. dxc3 Be7 7. Bf4',
        'Try the queen on f3 to attack e4. Recapture with the d-pawn to open the c1-bishop’s diagonal, then bring that bishop to f4 to protect e5.',
        counter,
      ),
      drill(
        'Declined · Chase both knights',
        4,
        '1. e4 e5 2. Nc3 Nf6 3. f4 Nc6 4. fxe5 Nxe5 5. d4 Ng6 6. e5 Ng8 7. Nf3',
        'Use d4 to attack the knight on e5. Once it moves to g6, advance e5 with tempo against the other knight. Nf3 covers h4.',
        gambit,
      ),
      drill(
        'Declined · A solid …d6',
        4,
        '1. e4 e5 2. Nc3 Nf6 3. f4 d6 4. Nf3 Nc6 5. Bb5',
        'Black has defended e5 with a pawn. Develop the king’s knight, then pin the c6-knight to put pressure on a second defender of e5.',
        gambit,
      ),
      drill(
        'Declined · Hit the bishop',
        4,
        '1. e4 e5 2. Nc3 Nf6 3. f4 Bc5 4. fxe5 Ng8 5. d4',
        'Take e5 to attack the f6-knight. When it retreats, push d4 to cut off the bishop’s diagonal to g1 and attack it at the same time.',
        gambit,
      ),
    ],
  },
  {
    id: 'vienna-system',
    name: 'Vienna System',
    color: 'White',
    against: '1…e5',
    match: 'Vienna',
    plan: 'Start with 2.Nc3. Develop with Bc4 and d3 or fianchetto with g3 and Bg2. Check whether Black can give a queen check on h4 before playing f4.',
    lines: [
      drill(
        'Max Lange · Time the f-pawn push',
        5,
        '1. e4 e5 2. Nc3 Nc6 3. Bc4 Nf6 4. d3 Bc5 5. f4 d6 6. Nf3',
        'Black’s knight on f6 blocks the queen’s route to h4. Play f4 while the f-pawn is free to move, then bring the knight to f3 to support the centre.',
        lange,
      ),
      drill(
        'Max Lange · Avoid the queen check',
        5,
        '1. e4 e5 2. Nc3 Nc6 3. Bc4 Bc5 4. d3 d6 5. Nge2 Nf6 6. O-O',
        'Here the knight is still on g8. The tempting 5.f4 allows 5…Bxg1 6.Rxg1 Qh4+. Move the g1-knight to e2 instead and castle. The f-pawn can still advance later.',
        lange,
      ),
      drill(
        'Max Lange · Pressure on f7',
        4,
        '1. e4 e5 2. Nc3 Nc6 3. Bc4 Bb4 4. Qh5 g6 5. Qf3 Nf6 6. Nd5',
        'Threaten mate on f7 with Qh5. After …g6, renew the threat from f3. When the knight blocks on f6, play Nd5 to attack both the knight and the b4-bishop.',
        lange,
      ),
      drill(
        'Stanley · The rook fork',
        4,
        '1. e4 e5 2. Nc3 Nf6 3. Bc4 Nxe4 4. Qh5 Nd6 5. Bb3 Nc6 6. Nb5 g6 7. Qf3 f5 8. Qd5 Qe7 9. Nxc7+ Kd8 10. Nxa8',
        'Threaten mate on f7 with Qh5. Retreat the attacked bishop to b3 and send the knight to b5. After Qf3 and Qd5, look for a fork on c7 to win the rook. Watch for counterplay against your king.',
        [
          'Frankenstein–Dracula Variation',
          'https://lichess.org/opening/Vienna_Game_Stanley_Variation_Frankenstein-Dracula_Variation',
        ],
      ),
      drill(
        'Stanley · Unpin and castle',
        5,
        '1. e4 e5 2. Nc3 Nf6 3. Bc4 Nc6 4. d3 Bb4 5. Ne2 d5 6. exd5 Nxd5 7. O-O',
        'The c3-knight is pinned. Develop the other knight to e2 so it can recapture on c3. Exchange on d5 and castle to free the pinned knight.',
        stanley,
      ),
      drill(
        'Mieses · Meet the central break',
        4,
        '1. e4 e5 2. Nc3 Nf6 3. g3 d5 4. exd5 Nxd5 5. Bg2 Nxc3 6. bxc3',
        'Trade on d5 to clear the long diagonal for Bg2. When the knights come off, recapture with the b-pawn to keep the d-pawn available for d4.',
        mieses,
      ),
      drill(
        'Mieses · Castle behind the bishop',
        3,
        '1. e4 e5 2. Nc3 Nf6 3. g3 Bc5 4. Bg2 d6 5. Nge2 O-O 6. O-O',
        'Build a shelter with g3 and Bg2. Put the g1-knight on e2 to leave the f-pawn mobile, then castle before opening lines.',
        mieses,
      ),
      drill(
        'Mirrored bishops · Keep the centre',
        3,
        '1. e4 e5 2. Nc3 Nc6 3. g3 g6 4. Bg2 Bg7 5. d3 d6 6. Nge2',
        'Both sides develop their king’s bishops on the long diagonals. Support e4 with d3, then develop the g1-knight to e2 to prepare castling.',
        vienna,
      ),
      drill(
        'Early …Bc5 · Match the bishop',
        3,
        '1. e4 e5 2. Nc3 Bc5 3. Bc4 Nf6 4. d3 d6 5. f4',
        'Match the bishop on c4 and secure e4 with d3. Once Black’s knight blocks the diagonal from d8 to h4, challenge e5 with f4.',
        vienna,
      ),
      drill(
        'Early …d6 · Pressure on f7',
        3,
        '1. e4 e5 2. Nc3 d6 3. Bc4 Be7 4. d3 Nf6 5. f4',
        'Point the bishop at f7 while Black develops quietly. Use d3 to anchor the centre, then attack e5 with the f-pawn before playing Nf3.',
        vienna,
      ),
    ],
  },
];
