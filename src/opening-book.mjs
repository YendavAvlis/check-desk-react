import { jobavaBook } from './jobava-book.mjs';
import { norwegianBook } from './norwegian-book.mjs';
import { pterodactylBook } from './pterodactyl-book.mjs';
import { pircBook } from './pirc-book.mjs';
import { tigerBook } from './tiger-book.mjs';
import { modernBook } from './modern-book.mjs';
import { viennaBook } from './vienna-book.mjs';

// Each turn names the first full move in key-position practice.
// The Tal lines preserve recorded move orders. The Modern course contains original exercises.
// Source links accompany the scores. All coaching text is original.
export const openingBook = [
  {
    id: 'italian',
    name: 'Italian Game',
    color: 'White',
    against: '1…e5',
    match: 'Italian',
    plan: 'Develop the bishop to c4. Identify Black’s third move before deciding how to fight for the centre.',
    lines: [
      {
        name: 'Giuoco Piano · Central break',
        turn: 4,
        line: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4',
        notes:
          'Use the c-pawn to support d4. The push attacks the bishop on c5 and challenges e5 at the same time.',
        source: 'Opening reference · Giuoco Piano',
        url: 'https://en.wikipedia.org/wiki/Giuoco_Piano',
      },
      {
        name: 'Giuoco Piano · Block the check',
        turn: 7,
        line: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+ 7. Bd2 Bxd2+ 8. Nbxd2 d5 9. exd5 Nxd5 10. O-O',
        notes:
          'Block on d2 with the bishop. After the trade, bring the b1 knight into play and castle before using the open e-file.',
        source: 'Opening reference · Giuoco Piano',
        url: 'https://en.wikipedia.org/wiki/Giuoco_Piano',
      },
      {
        name: 'Giuoco Pianissimo',
        turn: 4,
        line: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. d3 Nf6 5. O-O d6 6. c3 O-O 7. Re1 a6 8. Bb3',
        notes:
          'Put the rook on e1 to defend e4. Retreat the bishop to b3 before Black can gain time with b5.',
        source: 'Opening reference · Giuoco Piano',
        url: 'https://en.wikipedia.org/wiki/Giuoco_Piano',
      },
      {
        name: 'Møller Attack',
        turn: 7,
        line: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+ 7. Nc3 Nxe4 8. O-O Bxc3 9. d5 Bf6 10. Re1',
        notes:
          'Castle after the knight takes on e4. Push d5 to dislodge the c6 knight, then pin the e4 knight to its king.',
        source: 'Opening reference · Giuoco Piano',
        url: 'https://en.wikipedia.org/wiki/Giuoco_Piano',
      },
      {
        name: 'Giuoco Piano · Advance with e5',
        turn: 6,
        line: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. e5 d5 7. Bb5 Ne4 8. cxd4 Bb6 9. Nc3',
        notes:
          'Gain time on the f6 knight. After the counterattack in the centre, pin the c6 knight and recover the pawn on d4.',
        source: 'Opening reference · Giuoco Piano',
        url: 'https://en.wikipedia.org/wiki/Giuoco_Piano',
      },
      {
        name: 'Two Knights · Main line',
        turn: 4,
        line: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 d5 5. exd5 Na5 6. Bb5+ c6 7. dxc6 bxc6 8. Be2 h6 9. Nf3',
        notes:
          'The knight on a5 chases your bishop. Insert a check on b5 before taking on c6, then bring the knight back to safety.',
        source: 'Opening reference · Two Knights Defense',
        url: 'https://en.wikipedia.org/wiki/Two_Knights_Defense',
      },
      {
        name: 'Fried Liver Attack',
        turn: 6,
        line: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 d5 5. exd5 Nxd5 6. Nxf7 Kxf7 7. Qf3+ Ke6 8. Nc3',
        notes:
          'This sacrifice depends on the knight recapturing on d5. Draw the king to f7 and add pressure to d5 with check and development.',
        source: 'Opening reference · Two Knights Defense',
        url: 'https://en.wikipedia.org/wiki/Two_Knights_Defense',
      },
      {
        name: 'Ulvestad Variation',
        turn: 6,
        line: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 d5 5. exd5 b5 6. Bf1 Nd4 7. c3 Nxd5 8. Ne4',
        notes:
          'Retreat to f1 so a queen on d5 cannot attack both the bishop and g2. Challenge the knight on d4 with c3 before centralising your own knight.',
        source: 'Opening reference · Two Knights Defense',
        url: 'https://en.wikipedia.org/wiki/Two_Knights_Defense',
      },
      {
        name: 'Traxler · Bishop check',
        turn: 5,
        line: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 Bc5 5. Bxf7+ Ke7 6. Bb3 Rf8 7. d3',
        notes:
          'Take on f7 with check, then move the bishop out of danger. Protect e4 and watch Black’s pressure along the f-file.',
        source: 'Opening reference · Two Knights Defense',
        url: 'https://en.wikipedia.org/wiki/Two_Knights_Defense',
      },
      {
        name: 'Max Lange Attack',
        turn: 6,
        line: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. d4 exd4 5. O-O Bc5 6. e5 d5 7. exf6 dxc4 8. Re1+ Be6 9. Ng5',
        notes:
          'After both sides take a piece, use the open e-file for a check. The knight on g5 then attacks the blocking bishop.',
        source: 'Opening reference · Two Knights Defense',
        url: 'https://en.wikipedia.org/wiki/Two_Knights_Defense',
      },
      {
        name: 'Two Knights · Anderssen Attack',
        turn: 6,
        line: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. d4 exd4 5. O-O Nxe4 6. Re1 d5 7. Bxd5 Qxd5 8. Nc3',
        notes: 'Use the rook to pin the knight on e4. Develop with tempo by attacking the queen on d5.',
        source: 'Opening reference · Two Knights Defense',
        url: 'https://en.wikipedia.org/wiki/Two_Knights_Defense',
      },
      {
        name: 'Hungarian Defence',
        turn: 4,
        line: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Be7 4. d4 d6 5. d5 Nb8 6. Bd3 Nf6 7. c4',
        notes:
          'Take space while Black’s bishop sits on e7. Build a pawn chain with c4 and keep e4 defended by the bishop.',
        source: 'Opening reference · Italian Game',
        url: 'https://en.wikipedia.org/wiki/Italian_Game',
      },
    ],
  },
  {
    id: 'evans',
    name: 'Evans Gambit',
    color: 'White',
    against: '3…Bc5',
    match: 'Evans',
    plan: 'Offer the b-pawn on move four. When the bishop accepts, use the extra tempo to open lines before Black can settle.',
    lines: [
      {
        name: 'Accepted · Build the centre',
        turn: 4,
        line: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. b4 Bxb4 5. c3 Ba5 6. d4',
        notes:
          'The b-pawn draws the bishop to b4. Play c3 with tempo, then d4. Remember that the bishop on a5 pins the c3 pawn until you castle.',
        source: 'Opening reference · Evans Gambit',
        url: 'https://en.wikipedia.org/wiki/Evans_Gambit',
      },
      {
        name: 'Mieses Defence',
        turn: 7,
        line: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. b4 Bxb4 5. c3 Ba5 6. d4 exd4 7. O-O Nge7 8. cxd4 d5 9. exd5 Nxd5 10. Ba3',
        notes:
          'Castling removes the pin on c3. After the exchange in the centre, use the open a3–f8 diagonal to delay Black’s castling.',
        source: 'Opening reference · Evans Gambit',
        url: 'https://en.wikipedia.org/wiki/Evans_Gambit',
      },
      {
        name: 'Compromised Defence',
        turn: 8,
        line: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. b4 Bxb4 5. c3 Ba5 6. d4 exd4 7. O-O dxc3 8. Qb3 Qf6 9. e5 Qg6 10. Nxc3 Nge7 11. Ba3',
        notes:
          'When Black takes on c3, bring the queen to b3 to attack f7. Gain a tempo with e5 and let the b1 knight recover the c3 pawn.',
        source: 'Opening reference · Evans Gambit',
        url: 'https://en.wikipedia.org/wiki/Evans_Gambit',
      },
      {
        name: 'Lasker Defence',
        turn: 8,
        line: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. b4 Bxb4 5. c3 Ba5 6. d4 d6 7. O-O Bb6 8. dxe5 dxe5 9. Qxd8+ Nxd8 10. Nxe5',
        notes:
          'Recognise when the attack has changed. Trading queens on d8 pulls the knight away from e5, letting you regain the pawn.',
        source: 'Opening reference · Evans Gambit',
        url: 'https://en.wikipedia.org/wiki/Evans_Gambit',
      },
      {
        name: 'Göring Attack',
        turn: 9,
        line: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. b4 Bxb4 5. c3 Bc5 6. d4 exd4 7. O-O d6 8. cxd4 Bb6 9. Nc3 Na5 10. Bg5',
        notes:
          'Get the b1 knight into play. When Black attacks the c4 bishop, develop the other bishop with a threat to the queen on d8.',
        source: 'Opening reference · Evans Gambit',
        url: 'https://en.wikipedia.org/wiki/Evans_Gambit',
      },
      {
        name: 'Anderssen · Bishop to e7',
        turn: 6,
        line: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. b4 Bxb4 5. c3 Be7 6. d4 Na5 7. Be2 exd4 8. Qxd4',
        notes:
          'When the knight goes to a5, retreat your bishop to e2. Recover on d4 with the queen and notice the pressure on g7.',
        source: 'Opening reference · Evans Gambit',
        url: 'https://en.wikipedia.org/wiki/Evans_Gambit',
      },
      {
        name: 'Declined · Showalter',
        turn: 5,
        line: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. b4 Bb6 5. a4 a6 6. Nc3 Nf6 7. d3',
        notes:
          'Keep the b-pawn and threaten to trap the bishop with a5. After Black makes an escape square, develop the knight and defend e4.',
        source: 'Opening reference · Evans Gambit',
        url: 'https://en.wikipedia.org/wiki/Evans_Gambit',
      },
      {
        name: 'Declined · Queenside space',
        turn: 6,
        line: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. b4 Bb6 5. a4 a5 6. b5 Nd4 7. Nxd4 Bxd4 8. c3',
        notes:
          'Drive the knight from c6 with b5. Exchange on d4 and gain another tempo by attacking the bishop with c3.',
        source: 'Opening reference · Evans Gambit',
        url: 'https://en.wikipedia.org/wiki/Evans_Gambit',
      },
    ],
  },
  ...viennaBook,
  jobavaBook,
  {
    id: 'sicilian',
    name: 'Sicilian Defence',
    color: 'Black',
    against: '1.e4 or 1.Nf3',
    match: 'Sicilian',
    plan: 'Challenge d4 with the c-pawn. Compare Tal’s queenside play in the Najdorf with his pressure on the c-file in the Dragon.',
    lines: [
      {
        name: 'Najdorf · Lipnitsky Attack',
        turn: 6,
        line: '1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6 6. Bc4 e6 7. Bb3 Be7 8. f4 O-O 9. Qf3 Qc7 10. O-O b5',
        notes: 'Blunt the bishop on c4 with e6. Castle, place the queen on c7, then gain space with b5.',
        source: 'Bobby Fischer – Tal · 1959 · B90',
        url: 'https://historicchessgames.com/games/candidates-1959-fischer-tal-52/',
      },
      {
        name: 'Najdorf · Opocensky',
        turn: 6,
        line: '1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6 6. Be2 e5 7. Nb3 Be7 8. O-O O-O 9. Be3 Qc7 10. a4 Be6',
        notes:
          'Against the bishop on e2, strike with e5 and drive the knight to b3. Develop the light-squared bishop to e6.',
        source: 'Vasily Smyslov – Tal · 1959 · B92',
        url: 'https://historicchessgames.com/games/candidates-1959-smyslov-tal-4/',
      },
      {
        name: 'Najdorf · Early Bg5',
        turn: 6,
        line: '1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6 6. Bg5 Nbd7 7. Bc4 Qa5 8. Qd2 e6 9. O-O-O b5 10. Bb3 Bb7',
        notes:
          'After Bg5, bring the b8 knight to d7 to support f6. Put the queen on a5 and advance the b-pawn once White castles long.',
        source: 'Aleksandar Matanovic – Tal · 1958 · B94',
        url: 'https://historicchessgames.com/games/interzonal-1958-matanovic-tal-36/',
      },
      {
        name: 'Najdorf · Amsterdam',
        turn: 6,
        line: '1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6 6. f4 Qc7 7. Bd3 g6 8. Nf3 Nbd7 9. O-O e5 10. Qe1 b5 11. Kh1 Bb7',
        notes:
          'Meet the early f-pawn advance by preparing e5. Move the b-pawn to give the light-squared bishop the long diagonal.',
        source: 'Vladimir Tukmakov – Tal · 1973 · B93',
        url: 'https://historicchessgames.com/games/interzonal-1973-a-tukmakov-tal-43/',
      },
      {
        name: 'Dragon · Yugoslav Attack',
        turn: 6,
        line: '1. Nf3 g6 2. e4 c5 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 d6 6. Be3 Bg7 7. f3 Nc6 8. Qd2 O-O 9. Bc4 Bd7 10. O-O-O Qa5 11. Bb3 Rfc8',
        notes:
          'This game starts with 1.Nf3. After the transposition and opposite-side castling, coordinate the queen on a5 and the f8 rook on c8.',
        source: 'Hans Ree – Tal · 1973 · B78',
        url: 'https://historicchessgames.com/games/tata-steel-hoogovens-wijk-aan-zee-1973-ree-tal-48/',
      },
    ],
  },
  {
    id: 'ruy',
    name: 'Ruy Lopez',
    color: 'Black',
    against: '1.e4 e5 2.Nf3 Nc6 3.Bb5',
    match: 'Lopez',
    plan: 'The bishop on b5 pressures the defender of e5. Compare the central pawn breaks Tal chose after White castled.',
    lines: [
      {
        name: 'Closed · Chigorin Defence',
        turn: 8,
        line: '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 O-O 8. c3 d6 9. h3 Na5 10. Bc2 c5 11. d4 Qc7',
        notes:
          'Chase the bishop with the knight on a5. Use c5 to fight for d4 and put the queen on c7 to support e5.',
        source: 'Svetozar Gligoric – Tal · 1959 · C97',
        url: 'https://historicchessgames.com/games/candidates-1959-gligoric-tal-34/',
      },
      {
        name: 'Closed · Knight regrouping',
        turn: 8,
        line: '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 O-O 8. h3 d6 9. c3 Nd7 10. d4 Nb6',
        notes: 'White delays c3. Route the f6 knight through d7 to b6, where it can influence c4 and d5.',
        source: 'Bobby Fischer – Tal · 1958 · C92',
        url: 'https://historicchessgames.com/games/interzonal-1958-fischer-tal-119/',
      },
      {
        name: 'Open · Howell Attack',
        turn: 5,
        line: '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Nxe4 6. d4 b5 7. Bb3 d5 8. dxe5 Be6 9. Qe2 Be7 10. Rd1 O-O',
        notes:
          'Capture the pawn on e4, then gain time on the bishop with b5. Support your knight with d5 before finishing development.',
        source: 'Lubomir Kavalek – Tal · 1979 · C81',
        url: 'https://historicchessgames.com/games/montreal-1979-kavalek-tal-81/',
      },
      {
        name: 'Exchange Variation',
        turn: 4,
        line: '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Bxc6 dxc6 5. O-O f6 6. d4 Bg4 7. dxe5 Qxd1 8. Rxd1 fxe5 9. Rd3 Bd6',
        notes:
          'Recapture with the d-pawn and defend e5 with f6. Use the open d-file to exchange queens when White takes on e5.',
        source: 'Ljubomir Ljubojevic – Tal · 1979 · C69',
        url: 'https://historicchessgames.com/games/montreal-1979-ljubojevic-tal-56/',
      },
      {
        name: 'Marshall Attack',
        turn: 8,
        line: '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 O-O 8. c3 d5 9. exd5 Nxd5 10. Nxe5 Nxe5 11. Rxe5 c6',
        notes:
          'Challenge the centre immediately with d5. After giving up a pawn, strengthen the knight on d5 with c6.',
        source: 'Yuri Balashov – Tal · 1982 · C89',
        url: 'https://historicchessgames.com/games/tata-steel-hoogovens-wijk-aan-zee-1982-balashov-tal-71/',
      },
    ],
  },
  {
    id: 'caro',
    name: 'Caro-Kann Defence',
    color: 'Black',
    against: '1.e4',
    match: 'Caro',
    plan: 'Use c6 to prepare d5. Watch how the knight development changes when White chooses a different route to e4.',
    lines: [
      {
        name: 'Karpov · Knight exchange',
        turn: 4,
        line: '1. e4 c6 2. d4 d5 3. Nd2 dxe4 4. Nxe4 Nd7 5. Bc4 Ngf6 6. Nxf6+ Nxf6 7. c3 Qc7 8. Ne2 e6 9. Bf4 Bd6',
        notes:
          'Use the d7 knight to support the development of its partner to f6. Recapture with a knight and challenge the bishop on f4.',
        source: 'Efim Geller – Tal · 1982 · B17',
        url: 'https://historicchessgames.com/games/interzonal-1982-b-geller-tal-19/',
      },
      {
        name: 'Karpov · Early Ng5',
        turn: 6,
        line: '1. e4 c6 2. d4 d5 3. Nd2 dxe4 4. Nxe4 Nd7 5. Bc4 Ngf6 6. Ng5 e6 7. Qe2 Nb6 8. Bd3 h6 9. N5f3 c5',
        notes:
          'Defend f7 by closing the bishop’s diagonal with e6. Move the other knight to b6 to hit c4 and prepare c5.',
        source: 'Amador Rodriguez – Tal · 1987 · B17',
        url: 'https://historicchessgames.com/games/interzonal-1987-a-rodriguez-tal-44/',
      },
      {
        name: 'Accelerated Panov',
        turn: 2,
        line: '1. e4 c6 2. c4 d5 3. exd5 cxd5 4. cxd5 Nf6 5. Nc3 Nxd5 6. Nf3 Nxc3 7. bxc3 g6 8. h4 h6 9. d4 Bg7',
        notes:
          'Against 2.c4, answer in the centre and develop with Nf6 before recovering the pawn. Put the bishop on the long diagonal.',
        source: 'Alexander Beliavsky – Tal · 1982 · B10',
        url: 'https://historicchessgames.com/games/interzonal-1982-b-beliavsky-tal-43/',
      },
    ],
  },
  {
    id: 'kings-indian',
    name: 'King’s Indian Defence',
    color: 'Black',
    against: '1.d4, 1.c4 or 1.Nf3',
    match: 'King|Indian',
    plan: 'Let White occupy the centre, then choose between e5 and c5. Several games reach the same structure through a flank opening.',
    lines: [
      {
        name: 'Sämisch · Queenside break',
        turn: 5,
        line: '1. d4 Nf6 2. c4 g6 3. Nc3 Bg7 4. e4 d6 5. f3 O-O 6. Nge2 c5 7. Be3 Nbd7 8. Qd2 a6 9. O-O-O Qa5 10. Kb1 b5',
        notes:
          'White supports the centre with f3. Challenge d4 with c5. Prepare b5 with a6 and aim for the king once White castles long.',
        source: 'Bobotsov – Tal · 1958 · E81',
        url: 'https://lichess.org/study/KJ5Vxrwu/PVWFXqaC',
      },
      {
        name: 'Fianchetto · The c6 setup',
        turn: 6,
        line: '1. c4 Nf6 2. Nf3 g6 3. g3 Bg7 4. Bg2 O-O 5. d4 d6 6. Nc3 Nbd7 7. O-O e5 8. e4 c6 9. h3 Qb6 10. d5 cxd5 11. cxd5 Nc5',
        notes:
          'From an English opening, challenge the centre with e5 and c6. After the pawn exchange, bring the d7 knight to c5.',
        source: 'Botvinnik – Tal · 1960 · E69',
        url: 'https://lichess.org/study/KJ5Vxrwu/Vzdn8jU5',
      },
      {
        name: 'Orthodox · Knight to d7',
        turn: 6,
        line: '1. d4 Nf6 2. c4 d6 3. Nc3 g6 4. e4 Bg7 5. Be2 O-O 6. Nf3 e5 7. O-O Nbd7 8. Re1 c6 9. Bf1 a5 10. h3 exd4',
        notes:
          'Meet White’s castling with Nbd7. Use a5 to restrain b4, then exchange in the centre once White has regrouped.',
        source: 'Gennadi Sosonko – Tal · 1976 · E96',
        url: 'https://historicchessgames.com/games/interzonal-1976-a-sosonko-tal-170/',
      },
      {
        name: 'Orthodox · Knight to c6',
        turn: 7,
        line: '1. Nf3 Nf6 2. c4 g6 3. Nc3 Bg7 4. e4 d6 5. d4 O-O 6. Be2 e5 7. O-O Nc6 8. d5 Ne7 9. Nd2 c6',
        notes:
          'Pressure d4 with Nc6. If White closes the centre with d5, retreat to e7 and challenge the pawn chain with c6.',
        source: 'Lubomir Ftacnik – Tal · 1990 · E97',
        url: 'https://historicchessgames.com/games/interzonal-1990-ftacnik-tal-360/',
      },
      {
        name: 'Petrosian Variation',
        turn: 7,
        line: '1. c4 Nf6 2. Nf3 g6 3. Nc3 Bg7 4. e4 d6 5. d4 O-O 6. Be2 e5 7. d5 Nbd7 8. Bg5 h6 9. Bh4 a6 10. O-O Qe8 11. Ne1 Nc5',
        notes:
          'White closes the centre before castling. Use h6 to question the bishop and bring the d7 knight to c5.',
        source: 'Oleg Neikirkh – Tal · 1958 · E93',
        url: 'https://historicchessgames.com/games/interzonal-1958-neikirkh-tal-80/',
      },
      {
        name: 'Fianchetto · Panno Variation',
        turn: 6,
        line: '1. c4 Nf6 2. Nc3 g6 3. g3 Bg7 4. Bg2 O-O 5. d4 d6 6. Nf3 Nc6 7. O-O a6 8. a3 Bg4 9. Be3 e5',
        notes:
          'Use Nc6 and a6 to keep queenside expansion available. Develop the bishop to g4 and attack the centre with e5.',
        source: 'Fridrik Olafsson – Tal · 1959 · E63',
        url: 'https://historicchessgames.com/games/candidates-1959-olafsson-tal-100/',
      },
    ],
  },
  {
    id: 'benoni',
    name: 'Modern Benoni',
    color: 'Black',
    against: '1.d4',
    match: 'Benoni',
    plan: 'Exchange the e-pawn for White’s c-pawn. Use the e-file and your queenside majority to counter White’s central space.',
    lines: [
      {
        name: 'Classical · Queenside play',
        turn: 8,
        line: '1. d4 Nf6 2. c4 c5 3. d5 e6 4. Nc3 exd5 5. cxd5 d6 6. e4 g6 7. Nf3 Bg7 8. Be2 O-O 9. O-O Re8 10. Nd2 Na6',
        notes:
          'Castle and bring a rook to e8 to pressure e4. The knight on a6 can head to c7 to help prepare b5.',
        source: 'Svetozar Gligoric – Tal · 1959 · A78',
        url: 'https://historicchessgames.com/games/candidates-1959-gligoric-tal-91/',
      },
      {
        name: 'Uhlmann Variation',
        turn: 7,
        line: '1. d4 Nf6 2. c4 c5 3. d5 e6 4. Nc3 exd5 5. cxd5 d6 6. Nf3 g6 7. Bg5 Bg7 8. Nd2 h6 9. Bh4 g5 10. Bg3 Nh5',
        notes:
          'The bishop on g5 pins the knight to the queen. Chase it with h6 and g5, then follow it with the knight to h5.',
        source: 'Mikhail Botvinnik – Tal · 1960 · A61',
        url: 'https://historicchessgames.com/games/world-championship-1960-botvinnik-tal-2/',
      },
      {
        name: 'Averbakh · Early Bg5',
        turn: 8,
        line: '1. d4 Nf6 2. c4 e6 3. Nc3 c5 4. d5 exd5 5. cxd5 d6 6. Nf3 g6 7. e4 Bg7 8. Bg5 O-O 9. Nd2 h6 10. Bh4 a6',
        notes:
          'This move order starts with e6. Castle before challenging the g5 bishop and prepare the queenside expansion with a6.',
        source: 'Yuri Averbakh – Tal · 1958 · A71',
        url: 'https://historicchessgames.com/games/interzonal-1958-averbakh-tal-140/',
      },
    ],
  },
  {
    id: 'nimzo',
    name: 'Nimzo-Indian Defence',
    color: 'Black',
    against: '1.d4 or 1.c4',
    match: 'Nimzo',
    plan: 'Pin the c3 knight and contest e4. Track how the pressure changes when White defends the knight with the queen.',
    lines: [
      {
        name: 'Classical · Queen to c2',
        turn: 4,
        line: '1. d4 Nf6 2. c4 e6 3. Nc3 Bb4 4. Qc2 O-O 5. Nf3 c5 6. dxc5 Na6 7. Bd2 Nxc5 8. e3 b6 9. Be2 Bb7',
        notes:
          'Attack the centre with c5. After White takes, use the a6 knight to recover the pawn on c5. Develop the bishop to b7.',
        source: 'Tigran Petrosian – Tal · 1959 · E32',
        url: 'https://historicchessgames.com/games/candidates-1959-petrosian-tal-77/',
      },
      {
        name: 'Rubinstein · Early castling',
        turn: 6,
        line: '1. d4 Nf6 2. c4 e6 3. Nc3 Bb4 4. e3 O-O 5. Bd3 d5 6. Nf3 c5 7. O-O dxc4 8. Bxc4 Nbd7 9. a3 cxd4 10. exd4 Bxc3',
        notes:
          'Against Bd3 and Nf3, strike with c5 and exchange on c4. Wait until the centre changes to give up the bishop on c3.',
        source: 'Boris Spassky – Tal · 1965 · E55',
        url: 'https://historicchessgames.com/games/candidates-1965-spassky-tal-28/',
      },
      {
        name: 'Rubinstein · Queenside push',
        turn: 6,
        line: '1. c4 Nf6 2. Nc3 e6 3. d4 Bb4 4. e3 O-O 5. Bd3 d5 6. a3 dxc4 7. Bxc4 Bd6 8. Nf3 Nc6 9. b4 e5',
        notes:
          'This game begins with 1.c4. When White plays a3, take on c4. Regroup the bishop on d6 and develop the b8 knight before hitting the centre with e5.',
        source: 'Mikhail Botvinnik – Tal · 1961 · E48',
        url: 'https://historicchessgames.com/games/world-championship-1961-botvinnik-tal-3/',
      },
    ],
  },
  {
    id: 'qgd',
    name: 'Queen’s Gambit Declined',
    color: 'Black',
    against: '1.d4 or 1.Nf3',
    match: 'Queen|Gambit|Declined',
    plan: 'Control d5 with the e-pawn. Compare three ways of developing the queenside or challenging White’s central pawns.',
    lines: [
      {
        name: 'Tartakower Defence',
        turn: 5,
        line: '1. d4 Nf6 2. c4 e6 3. Nf3 d5 4. Nc3 Be7 5. Bg5 h6 6. Bh4 O-O 7. e3 b6 8. Qb3 Bb7',
        notes:
          'Ask the bishop to decide with h6. Castle before using b6 to develop the c8 bishop and reinforce d5.',
        source: 'Vlastimil Hort – Tal · 1979 · D58',
        url: 'https://historicchessgames.com/games/montreal-1979-hort-tal-7/',
      },
      {
        name: 'Ragozin Defence',
        turn: 4,
        line: '1. d4 Nf6 2. Nf3 e6 3. c4 d5 4. Nc3 Bb4 5. cxd5 exd5 6. Bg5 h6 7. Bxf6 Qxf6 8. Qa4+ Nc6 9. e3 O-O',
        notes:
          'Pin the knight on c3, then challenge the pin on your own knight with h6. Block the queen check with Nc6.',
        source: 'Vasily Smyslov – Tal · 1987 · D38',
        url: 'https://historicchessgames.com/games/interzonal-1987-a-smyslov-tal-15/',
      },
      {
        name: 'Vienna · Quiet Variation',
        turn: 4,
        line: '1. Nf3 d5 2. d4 Nf6 3. c4 e6 4. Nc3 dxc4 5. e3 a6 6. a4 c5 7. Bxc4 Nc6 8. O-O Be7',
        notes: 'Take on c4 and prepare b5 with a6. When White prevents it with a4, hit the centre with c5.',
        source: 'Kiril Georgiev – Tal · 1988 · D37',
        url: 'https://historicchessgames.com/games/tata-steel-hoogovens-wijk-aan-zee-1988-georgiev-tal-73/',
      },
    ],
  },
  modernBook,
  pircBook,
  norwegianBook,
  pterodactylBook,
  tigerBook,
];
