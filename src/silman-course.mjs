// Reading references are printed page numbers in the 2007 Siles Press edition.
// Teaching notes are Chess Desk explanations. A practice line illustrates one plan.
export const parts = [
  [
    'Mating technique',
    'Beginner · under 1000',
    1,
    'Count the squares the defending king can still use. Keep your heavy pieces safe as you shrink that space. Before any quiet move, leave at least one legal reply.',
    'Staircase 3|The box 10|Queen mate 12|Rook mate 14|Stalemate 20',
  ],
  [
    'The active king',
    'Class E · 1000–1199',
    31,
    'Decide which exchanges leave enough material to mate. Once checks have stopped, use your king to claim the squares the opposing king needs. A rook pawn gives the defender an extra refuge.',
    'Mating material 33|Queen vs minor piece 35|King activity 40|Opposition 42|Rook pawns 45',
  ],
  [
    'Pawn geometry',
    'Class D · 1200–1399',
    55,
    'Name the square your king must reach before counting moves. A spare pawn step can transfer the turn. A distant pawn can pull the other king away, while one carefully placed pawn can immobilise a majority.',
    'Distant opposition 57|Key squares 61|Outside passers 66|Pawn restraint 67|Bishop vs pawn 70|Knight vs pawn 71|Rook vs pawn 77',
  ],
  [
    'Essential positions',
    'Class C · 1400–1599',
    89,
    'Before exchanging, picture the final position. Can the defending king reach the promotion corner? Can the rook prevent entry or check from behind? Identify the feature that makes a familiar position work.',
    'King placement 91|Trébuchet 97|Doubled pawns 101|Square of the pawn 106|Outside passers 107|Wrong bishop 112|Knight and rook pawn 116|Opposite bishops 118|Lucena 121|Philidor 126|Queen vs pawn 133',
  ],
  [
    'The value of a tempo',
    'Class B · 1600–1799',
    159,
    'Try giving the opponent the move in your mind. If their position collapses, look for a triangular king route or a quiet bishop move. With more pawns, calculate sacrifices that remove the last blockade.',
    'Two pawns 161|Breakthroughs 167|Triangulation 170|Outflanking 173|Connected passers 177|Seventh rank 184|Two bishops 188|Opposite bishops 192',
  ],
  [
    'Races and fortresses',
    'Class A · 1800–1999',
    213,
    'Calculate one move beyond promotion. Look for a check, a mating net or a second purpose for a diagonal king move. Against a rook pawn, see whether lateral checks can hold the attacker away.',
    'Pawn races 215|Mutual passers 220|Rook-pawn exceptions 223|Rook in front 227|Vančura 232|Checking distance 235|Bishop blockades 243|Fortresses 249|Queen techniques 253',
  ],
  [
    'Calculate backwards',
    'Expert · 2000–2199',
    271,
    'Start with a known result. Work backwards through candidate exchanges, counting which pawns survive and which side will have the move. A single file can decide whether the rook has checking distance.',
    'Rook decisions 273|Fallback defence 281|Pawn exchanges 290|Bishop technique 300|Queen blockades 308',
  ],
  [
    'Strategic conversion',
    'Master · 2200–2399',
    347,
    'Improve the least active piece while keeping counterplay under control. Fix one weakness and create another far away. Before a pawn trade, reconsider the route of each king and the geometry of the resulting race.',
    'Patience 349|Two weaknesses 363|Pawn transitions 374|Knight outposts 397|Fighting king 408|Queen endings 420',
  ],
  [
    'Tactics and masters',
    'All levels',
    429,
    'Search for checks and sacrifices even when the board is almost empty. In the five master games, pause at the decision and predict which part of the position the player wants to change.',
    'Domination 431|Tactical studies 439|Endgame specialists 465|Lasker 466|Rubinstein 477|Capablanca 489|Smyslov 499|Fischer 510',
  ],
].map(([title, level, page, summary, index], i) => ({
  id: i + 1,
  title: String(title),
  level: String(level),
  page: Number(page),
  summary: String(summary),
  topics: String(index)
    .split('|')
    .map((t) => ({ name: t.slice(0, t.lastIndexOf(' ')), page: Number(t.slice(t.lastIndexOf(' ') + 1)) })),
}));

export function createCourse(original, lesson) {
  const course = [];
  function add(part, page, id, title, goal, start, idea, line, ...notes) {
    const words = line?.split(' ');
    const data = title
      ? lesson(
          id,
          parts[part - 1].title,
          title,
          goal,
          start,
          idea,
          notes.map((note, i) => [words.slice(i * 2, i * 2 + 2).join(' '), note]),
        )
      : original.find((l) => l.id === id);
    if (!data || (words && words.length !== data.moves.length)) throw Error('Check lesson ' + id);
    course.push({ ...data, part, page });
  }
  add(1, 3, 'ladder');
  add(1, 12, 'queen');
  add(
    1,
    14,
    'box',
    'The rook’s waiting move',
    'win',
    '1k6/7R/2K5/8/8/8/8/8 w',
    'A safe waiting move lets the defending king choose a side. Keep the barrier while bringing your king into place.',
    'Rg7 Ka8 Kb6 Kb8 Rg8#',
    'Keep the rook on the seventh. If the king goes to c8 instead, check on g8.',
    'Follow the king towards the corner.',
    'Check along the back rank. Your king covers the three escape squares.',
  );
  add(1, 20, 'underpromotion');
  add(2, 33, 'fork');
  add(
    2,
    35,
    'light',
    'Avoid the bishop trap',
    'win',
    'k7/8/1K1b4/8/8/8/1Q6/8 w',
    'Play on a line the bishop can block only once. A pin can make the final check safe.',
    'Qh8+ Bb8 Qh1#',
    'Make the bishop shield its king. Now find a second angle of attack.',
    'The bishop cannot move away from b8. The long diagonal ends the game.',
  );
  add(
    2,
    42,
    'direct',
    'Step straight back',
    'draw',
    '8/3k4/3P4/3K4/8/8/8/8 b',
    'Retreat on the pawn file so you can face the attacking king on its next move.',
    'Kd8 Ke6 Ke8 d7+ Kd8 Kd6',
    'Keep both neighbouring squares available.',
    'Face the king and make the pawn check.',
    'Block the last step. The king has no legal move and is not in check.',
  );
  add(
    2,
    45,
    'edge',
    'Take the corner',
    'draw',
    '8/7k/7P/7K/8/8/8/8 b',
    'A rook pawn gives the attacker only one side to work with.',
    'Kg8 Kg6 Kh8 h7',
    'Stay within one step of the promotion square.',
    'The h-pawn blocks its own king’s route. The last push creates stalemate.',
  );
  add(3, 65, 'tempo');
  add(
    3,
    66,
    'decoy',
    'Trade distance for time',
    'win',
    '1k6/1P6/2K5/5p1p/5PpP/6P1/8/8 w',
    'The b-pawn has already done its job. Use the time it takes to capture it to invade on the other wing.',
    'Kd6 Kxb7 Ke6 Kc6 Kxf5',
    'Go towards the targets on the kingside.',
    'Get within reach of f5 before the defending king arrives.',
    'Attack the base of the remaining pawn chain.',
  );
  add(3, 70, 'blockade');
  add(
    3,
    71,
    'knight-net',
    'A pawn seals its king in',
    'win',
    '8/8/8/8/8/p2K4/k3N3/8 w',
    'The enemy pawn can help a knight deliver mate by occupying the king’s last escape square.',
    'Kc2 Ka1 Nc1 a2 Nb3#',
    'Cover the b-file exits. The only move takes the king into the corner.',
    'Control a2. Black must advance the pawn.',
    'Check with the knight. The pawn itself closes a2.',
  );
  add(
    4,
    93,
    'one-rank',
    'One rank makes a draw',
    'draw',
    '8/5k2/8/4K3/3P4/8/8/8 b',
    'Compare this with the following lesson. The defender still has a rank behind the king for a retreat.',
    'Ke7 d5 Kd7 d6 Kd8 Ke6 Ke8 d7+ Kd8 Kd6',
    'Face the white king.',
    'Stay in front of the pawn.',
    'Retreat straight back.',
    'Take the opposition again.',
    'Now White has forced stalemate.',
  );
  add(
    4,
    93,
    'last-rank',
    'One rank makes a win',
    'win',
    '4k3/8/4K3/3P4/8/8/8/8 w',
    'Shift the earlier position forward and start after Black has stepped to e8. There is no ninth rank on which to wait.',
    'd6 Kd8 d7 Kc7 Ke7',
    'Advance while the king protects the pawn.',
    'The pawn reaches the seventh without check. Black must step aside.',
    'Protect d8 and promote on the next turn.',
  );
  add(4, 106, 'square');
  add(4, 112, 'corner');
  add(4, 121, 'bridge');
  add(4, 126, 'sixth');
  add(
    4,
    135,
    'corner-trick',
    'A pawn against a queen',
    'draw',
    '4K3/8/8/8/6Q1/8/5pk1/8 b',
    'If the enemy king is far enough away, the corner gives the bishop pawn a stalemate trick.',
    'Kh2 Qf3 Kg1 Qg3+ Kh1 Qxf2',
    'Move next to the promotion square without occupying it.',
    'Keep the corner available. The pawn prevents the white king approaching without risk.',
    'Let the queen take the pawn. On f2 it seals all three exits.',
  );
  add(5, 167, 'breakthrough');
  add(
    5,
    172,
    'triangle',
    'Give the move away',
    'win',
    '8/8/3k1p2/2p2Pp1/2P1p1P1/1P6/4K3/8 w',
    'Going straight to e3 lets Black take the opposition with Ke5. Use a side step to change who must yield.',
    'Kf2 Ke5 Ke3 Kd6 Kxe4',
    'Begin the triangle. Against the alternative pawn check, retreat to e2 instead of capturing.',
    'Now face the king. Black has to give way.',
    'Take the pawn with your king in the centre.',
  );
  add(
    5,
    184,
    'seventh',
    'Tie the rook to defence',
    'win',
    'r5k1/pp6/2p3p1/P6p/7P/2P3P1/1PK5/4R3 w',
    'A rook on the seventh attacks the pawns from the side and forces the other rook into passive service.',
    'Re7 Rb8 b4',
    'Attack both queenside targets before moving the king.',
    'Fix the queenside pawns. Use the activity advantage to bring your king closer.',
  );
  add(5, 188, 'bishops');
  add(6, 215, 'lastcheck');
  add(
    6,
    218,
    'reti',
    'Réti’s diagonal route',
    'draw',
    '7K/8/k1P5/7p/8/8/8/8 w',
    'Move toward the enemy pawn and your own passer at the same time. The two threats ensure at least a draw.',
    'Kg7 h4 Kf6 Kb6 Ke5 h3 Kd6 h2 c7 h1=Q c8=Q',
    'Approach both targets on the same diagonal.',
    'Force Black to spend time on your passer.',
    'If the king takes c6, head for f4.',
    'Now the king protects the pawn.',
    'Both sides can promote.',
    'The two queens balance each other.',
  );
  add(
    6,
    232,
    'vancura',
    'Vančura’s side checks',
    'draw',
    'R7/6k1/P4r2/1K6/8/8/8/8 b',
    'Tie the rook to the a-pawn. Check from the side whenever the king comes to release it.',
    'Rf5+ Kc6 Rf6+ Kd5 Rb6',
    'Force the king away with a distant check.',
    'Check again and restore contact with the pawn.',
    'Keep the pawn attacked as the king retreats. The white rook must still guard it.',
  );
  add(
    6,
    249,
    'fort',
    'Keep the barrier intact',
    'draw',
    '8/8/8/3p4/3kpb2/8/4K3/1B6 w',
    'Against connected pawns, use a bishop to keep the enemy king tied to their defence.',
    'Ba2 Bg5 Bb3',
    'Target d5. A king that wanders too far will leave it behind.',
    'Keep the same target on the diagonal. The bishop can wait on a2 or b3.',
  );
  add(
    7,
    281,
    'fallback',
    'A second line of defence',
    'draw',
    '4k3/R7/3K4/4P3/8/8/8/7r b',
    'When the king has already crossed the sixth rank, attack the pawn from behind. Leave the short side free for your king.',
    'Re1 Ra8+ Kf7 Ra7+ Ke8 Ke6 Kf8',
    'Tie the pawn to its king before giving a check.',
    'With the pawn attacked, e6 would lose it to a rook capture.',
    'The king can return to the promotion file.',
    'Step toward the shorter side of the board so the rook can check across the longer side.',
  );
  add(
    7,
    290,
    'exit',
    'A profitable exchange',
    'draw',
    '6k1/p5p1/1pp2r2/8/7P/P6K/1P3R2/8 w',
    'An outside passer can make a pawn ending defensible even when the rook ending is unpleasant.',
    'Rxf6 gxf6 Kg4 Kf7 h5 c5 Kf5',
    'Force a recapture away from the h-file.',
    'Approach the kingside pawns.',
    'Run the passer before the opposing majority moves.',
    'The king attacks f6 as the pawn draws the defender away.',
  );
  add(
    7,
    301,
    'centurini',
    'Shorten the diagonal',
    'win',
    '2K5/3P3k/8/8/7b/2B5/8/8 w',
    'Use the two diagonals that guard d8. Run the defending bishop out of safe squares on its shorter diagonal.',
    'Ba5 Kg6 Bd8 Be1 Be7 Ba5 Bd6',
    'Make room to interpose on the promotion diagonal.',
    'Force a change of diagonal.',
    'Sidestep to prepare another block.',
    'The bishop will go to c7 and stop the defence.',
  );
  add(
    8,
    363,
    'two-targets',
    'Unzicker · Create a second target',
    'win',
    'r4rk1/pb4qp/1p4p1/2pPpp2/8/2N5/PPP1QPPP/R2R2K1 w',
    'Against Donner, the passed pawn alone was difficult to convert. Create an invasion square before pressing ahead.',
    'a4 a5 Qb5 Qc7 d6',
    'Provoke a weakness on b6 and secure b5.',
    'Occupy the new entry square.',
    'The pawn advances with tempo against the queen.',
  );
  add(
    8,
    397,
    'outpost',
    'Capablanca · Deny counterplay',
    'win',
    '6k1/7p/2b5/1p1p2p1/p7/1P1NPPP1/P4K2/8 w',
    'Reshevsky has just opened the kingside. Use the knight’s secure squares while preventing the bishop from supporting an outside passer.',
    'Nb4 axb3 axb3 Bb7 g4',
    'Target d5 from b4. The bishop is tied to the weak pawn.',
    'Keep the knight in place. Black hopes to create a distant h-pawn.',
    'Freeze the wing before the king heads to d4.',
  );
  add(
    8,
    408,
    'fighter',
    'Smyslov · The fighting king',
    'draw',
    '8/R5pp/2p1k3/2p2p2/2P5/1P2P1P1/P3r2P/6K1 b',
    'In Lilienthal–Smyslov an active king and rook give counterplay even when material starts to disappear.',
    'g5 Rxh7 Rxa2 Rh6+ Ke5 Rxc6 Ke4',
    'Create a threat instead of guarding h7.',
    'Take a distant pawn to pull White’s rook out of play.',
    'Advance under check.',
    'Centralise with threats against e3 while the white king remains far away.',
  );
  add(
    8,
    422,
    'queen-race',
    'A passer worth three pawns',
    'draw',
    '1q6/p4pk1/P3p1p1/1P1p3p/8/6P1/5P1K/3Q4 w',
    'When a queen can support a passer and check at once, count its distance to promotion before counting material.',
    'Qd4+ Kg8 b6 axb6 Qa4 Qa7 Qe8+ Kg7 Qc8',
    'Centralise with check and prepare b6.',
    'A pawn sacrifice clears the a-file.',
    'Support the passer and force the enemy queen into defence.',
    'Gain time for a better diagonal.',
    'The queen protects a6 from c8. The threat of pushing restricts Black.',
  );
  add(
    9,
    431,
    'cage',
    'Entomb the bishop',
    'win',
    '5rk1/5pbp/p1p3p1/Pp3P2/1P4P1/7P/3B1RK1/8 w',
    'A piece can stay on the board and still disappear from the fight.',
    'f6 Bh8 g5',
    'Take the last active diagonal away.',
    'Support f6. The bishop in the corner has no useful squares.',
  );
  add(
    9,
    469,
    'lasker',
    'Lasker · Make the win difficult',
    'draw',
    '1r2r1k1/3n1b2/p2p3p/2p2p2/P1Pb1B2/1p1P3P/1PB3PK/3RRN2 w',
    'Lasker–Dus Chotimirski, 1925. White is in serious trouble. The training target is a practical save against resistance. The draw is not forced.',
    'Rxe8+ Bxe8 Bb1 Ne5 Ng3',
    'Narrow Black’s choices. A rook recapture allows Bxb3.',
    'Preserve the bishop and prepare to reorganise.',
    'Make a threat against f5. Keep asking the opponent to find a precise reply.',
  );
  add(
    9,
    478,
    'rubinstein',
    'Rubinstein · Restrict first',
    'win',
    '8/p3k1pp/8/5R2/8/4PK2/Pr4PP/8 w',
    'Rubinstein–Lasker, 1909. Use an attack on a7 to discourage the enemy rook from raiding your pawns.',
    'Ra5 Rb7 Ra6 Kf8 e4 Re7 h4',
    'Tie the rook to a7.',
    'Restrict the king and keep a7 under attack.',
    'Only now begin to advance the majority.',
    'Gain space on the other wing without releasing the bind.',
  );
  add(
    9,
    490,
    'capablanca',
    'Capablanca · Prepare the majority',
    'win',
    '3r2k1/p4p1p/4b1p1/1p6/2p1B3/P1R1P1P1/1P3P1P/6K1 b',
    'Marshall–Capablanca, 1909. The earlier exchanges have given Black an open file and a mobile majority.',
    'Rd1+ Kg2 a5 Rc2 b4',
    'Check before White can activate the king.',
    'Use the a-pawn to support the b-pawn.',
    'Open a path for the c-pawn while the rook controls the first rank.',
  );
  add(
    9,
    500,
    'smyslov',
    'Smyslov · Win a square',
    'win',
    '2b5/p7/3k3p/P2P4/4BK2/8/7P/8 w',
    'Smyslov–Xu Jun, 1985. The immediate target is f5. From there the king can attack h6.',
    'Bf5 Ba6 Be6',
    'Challenge the bishop. A trade would help the white king.',
    'Defend d5 while making f5 accessible to the king.',
  );
  add(
    9,
    511,
    'fischer',
    'Fischer · Build a blockade',
    'draw',
    '2k2B2/8/8/1p2b3/3p2P1/1P6/6P1/6K1 b',
    'Taimanov–Fischer, 1960. A bishop and pawn can form a wall that forces a favourable trade.',
    'Bg3 Kf1 d3 Bb4 Kd7',
    'Deny entry to the white king.',
    'Make the defender spend time on the passed pawn.',
    'Join the blockade. Exchanging the d-pawn for a g-pawn will reduce the remaining threats.',
  );
  return course;
}
