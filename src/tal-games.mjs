// Historical scores only, from the saved 15-game collection. Portisch's last
// four moves follow Tal's published score. Stable IDs also index Master games notes.
export const talGames = [
  {
    id: 'tal-1',
    title: 'Keres vs Tal · 1957',
    theme: 'King activity and passed pawns',
    black: true,
    source: 'https://www.chessbox.in/chessgame/keres-paul-tal-mihail-2/',
    pgn: `[Event "URS-ch24"]
[Site "Moscow"]
[Date "1957.??.??"]
[Round "16"]
[White "Keres, Paul"]
[Black "Tal, Mihail"]
[Result "0-1"]
[ECO "E10"]
[Source "https://www.chessbox.in/chessgame/keres-paul-tal-mihail-2/"]

1. d4 Nf6 2. c4 e6 3. Nf3 c5 4. e3 d5 5. a3 cxd4 6. exd4 Be7 7. Nc3 O-O 8. Bf4 Nc6 9. Rc1 Ne4 10. Bd3 Nxc3 11. Rxc3 dxc4 12. Rxc4 Qa5+ 13. Bd2 Qd5 14. Qc2 f5 15. O-O Bd7 16. Rd1 Rac8 17. Be3 Na5 18. Rxc8 Rxc8 19. Qe2 Bd6 20. Ne5 Ba4 21. Re1 Bxe5 22. dxe5 Rd8 23. b4 Bc6 24. f3 Qxd3 25. Qxd3 Rxd3 26. bxa5 Rxa3 27. Bxa7 Rxa5 28. Bd4 Ra2 29. Rb1 Rd2 30. Bc3 Rc2 31. Bd4 Kf7 32. h4 Kg6 33. Rb4 h6 34. Rb2 Rxb2 35. Bxb2 Kh5 36. Ba3 Kxh4 37. Bf8 Kg3 38. Bxg7 h5 39. Bh6 Bxf3 40. gxf3 Kxf3 41. Kf1 b5 42. Bd2 h4 43. Bb4 h3 44. Kg1 Ke2 0-1`,
  },
  {
    id: 'tal-2',
    title: 'Tal vs Tolush · 1957',
    theme: 'Opening the long diagonal',
    black: false,
    source: 'https://lichess.org/study/KJ5Vxrwu/LAPY0sPt',
    pgn: `[Event "USSR Championship"]
[Site "Moscow URS"]
[Date "1957.02.21"]
[Round "21"]
[White "Mikhail Tal"]
[Black "Alexander Kazimirovich Tolush"]
[Result "1-0"]
[ECO "E80"]
[Source "https://lichess.org/study/KJ5Vxrwu/LAPY0sPt"]

1. c4 Nf6 2. Nc3 g6 3. e4 d6 4. d4 Bg7 5. f3 e5 6. Nge2 Nbd7 7. Bg5 c6 8. Qd2 O-O 9. d5 c5 10. g4 a6 11. Ng3 Re8 12. h4 Qa5 13. Bh6 Nf8 14. h5 Qc7 15. Bd3 b5 16. O-O-O bxc4 17. Bb1 Bh8 18. Rdg1 Rb8 19. Nf5 N6d7 20. Bg5 Bg7 21. Nxg7 Kxg7 22. Bh6+ Kg8 23. f4 exf4 24. Qxf4 Qd8 25. hxg6 Nxg6 26. Qh2 Nde5 27. Bf4 Nf8 28. Qh6 Neg6 29. Bg5 f6 30. e5 Rxe5 31. Bxg6 Rb7 32. Ne4 fxg5 33. Rf1 Rxe4 34. Bxe4 Rg7 35. Rf6 Bxg4 36. Rhf1 Nd7 37. Rxd6 Qe7 38. Rxa6 Kh8 39. Bxh7 Nb8 40. Bf5+ Kg8 41. Be6+ Bxe6 42. Rxe6 1-0`,
  },
  {
    id: 'tal-3',
    title: 'Tal vs Koblents · 1957',
    theme: 'Opening the h-file',
    black: false,
    source: 'https://lichess.org/study/KJ5Vxrwu/qO55Rsrr',
    pgn: `[Event "Riga"]
[Site "Riga"]
[Date "1957.??.??"]
[Round "?"]
[White "Mikhail Tal"]
[Black "Alexander Koblents"]
[Result "1-0"]
[ECO "B63"]
[Source "https://lichess.org/study/KJ5Vxrwu/qO55Rsrr"]

1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 Nc6 6. Bg5 e6 7. Qd2 Be7 8. O-O-O O-O 9. Nb3 Qb6 10. f3 a6 11. g4 Rd8 12. Be3 Qc7 13. h4 b5 14. g5 Nd7 15. g6 hxg6 16. h5 gxh5 17. Rxh5 Nf6 18. Rh1 d5 19. e5 Nxe5 20. Bf4 Bd6 21. Qh2 Kf8 22. Qh8+ Ng8 23. Rh7 f5 24. Bh6 Rd7 25. Bxb5 Rf7 26. Rg1 Ra7 27. Nd4 Ng4 28. fxg4 Be5 29. Nc6 Bxc3 30. Be3 d4 31. Rgh1 Rd7 32. Bg5 axb5 33. R1h6 d3 34. bxc3 d2+ 35. Kd1 Qxc6 36. Rf6+ Rf7 37. Qxg7+ Ke8 38. Qxg8+ Kd7 39. Rhxf7+ 1-0`,
  },
  {
    id: 'tal-4',
    title: 'Bobotsov vs Tal · 1958',
    theme: 'The queen for active pieces',
    black: true,
    source: 'https://lichess.org/study/KJ5Vxrwu/PVWFXqaC',
    pgn: `[Event "WchT U26 fin-A 05th"]
[Site "Varna BUL"]
[Date "1958.07.??"]
[Round "2"]
[White "Milko Bobotsov"]
[Black "Mikhail Tal"]
[Result "0-1"]
[ECO "E81"]
[Source "https://lichess.org/study/KJ5Vxrwu/PVWFXqaC"]

1. d4 Nf6 2. c4 g6 3. Nc3 Bg7 4. e4 d6 5. f3 O-O 6. Nge2 c5 7. Be3 Nbd7 8. Qd2 a6 9. O-O-O Qa5 10. Kb1 b5 11. Nd5 Nxd5 12. Qxa5 Nxe3 13. Rc1 Nxc4 14. Rxc4 bxc4 15. Nc1 Rb8 16. Bxc4 Nb6 17. Bb3 Bxd4 18. Qd2 Bg7 19. Ne2 c4 20. Bc2 c3 21. Qd3 cxb2 22. Nd4 Bd7 23. Rd1 Rfc8 24. Bb3 Na4 25. Bxa4 Bxa4 26. Nb3 Rc3 27. Qxa6 Bxb3 28. axb3 Rbc8 29. Qa3 Rc1+ 30. Rxc1 Rxc1+ 0-1`,
  },
  {
    id: 'tal-5',
    title: 'Tal vs Smyslov · 1959',
    theme: 'The king hunt',
    black: false,
    source: 'https://lichess.org/study/KJ5Vxrwu/ZzzKXjLn',
    pgn: `[Event "Bled-Zagreb-Belgrade Candidates"]
[Site "Bled, Zagreb & Belgrade YUG"]
[Date "1959.09.18"]
[Round "8"]
[White "Mikhail Tal"]
[Black "Vasily Smyslov"]
[Result "1-0"]
[ECO "B10"]
[Source "https://lichess.org/study/KJ5Vxrwu/ZzzKXjLn"]

1. e4 c6 2. d3 d5 3. Nd2 e5 4. Ngf3 Nd7 5. d4 dxe4 6. Nxe4 exd4 7. Qxd4 Ngf6 8. Bg5 Be7 9. O-O-O O-O 10. Nd6 Qa5 11. Bc4 b5 12. Bd2 Qa6 13. Nf5 Bd8 14. Qh4 bxc4 15. Qg5 Nh5 16. Nh6+ Kh8 17. Qxh5 Qxa2 18. Bc3 Nf6 19. Qxf7 Qa1+ 20. Kd2 Rxf7 21. Nxf7+ Kg8 22. Rxa1 Kxf7 23. Ne5+ Ke6 24. Nxc6 Ne4+ 25. Ke3 Bb6+ 26. Bd4 1-0`,
  },
  {
    id: 'tal-6',
    title: 'Tal vs Fischer · 1959',
    theme: 'Rook lift on the third rank',
    black: false,
    source: 'https://historicchessgames.com/games/candidates-1959-tal-fischer-81/',
    pgn: `[Event "Candidates 1959"]
[Site "Bled/Zagreb/Belgrade"]
[Date "1959.??.??"]
[Round "20"]
[White "Mikhail Tal"]
[Black "Bobby Fischer"]
[Result "1-0"]
[ECO "E93"]
[Source "https://historicchessgames.com/games/candidates-1959-tal-fischer-81/"]

1. d4 Nf6 2. c4 g6 3. Nc3 Bg7 4. e4 d6 5. Be2 O-O 6. Nf3 e5 7. d5 Nbd7 8. Bg5 h6 9. Bh4 a6 10. O-O Qe8 11. Nd2 Nh7 12. b4 Bf6 13. Bxf6 Nhxf6 14. Nb3 Qe7 15. Qd2 Kh7 16. Qe3 Ng8 17. c5 f5 18. exf5 gxf5 19. f4 exf4 20. Qxf4 dxc5 21. Bd3 cxb4 22. Rae1 Qf6 23. Re6 Qxc3 24. Bxf5+ Rxf5 25. Qxf5+ Kh8 26. Rf3 Qb2 27. Re8 Nf6 28. Qxf6+ Qxf6 29. Rxf6 Kg7 30. Rff8 Ne7 31. Na5 h5 32. h4 Rb8 33. Nc4 b5 34. Ne5 1-0`,
  },
  {
    id: 'tal-7',
    title: 'Tal vs Botvinnik · 1960 · Game 1',
    theme: 'Bring the last rook into play',
    black: false,
    source: 'https://lichess.org/study/KJ5Vxrwu/aGeNdUlU',
    pgn: `[Event "Botvinnik - Tal World Championship Match"]
[Site "Moscow URS"]
[Date "1960.03.15"]
[Round "1"]
[White "Mikhail Tal"]
[Black "Mikhail Botvinnik"]
[Result "1-0"]
[ECO "C18"]
[Source "https://lichess.org/study/KJ5Vxrwu/aGeNdUlU"]

1. e4 e6 2. d4 d5 3. Nc3 Bb4 4. e5 c5 5. a3 Bxc3+ 6. bxc3 Qc7 7. Qg4 f5 8. Qg3 Ne7 9. Qxg7 Rg8 10. Qxh7 cxd4 11. Kd1 Bd7 12. Qh5+ Ng6 13. Ne2 d3 14. cxd3 Ba4+ 15. Ke1 Qxe5 16. Bg5 Nc6 17. d4 Qc7 18. h4 e5 19. Rh3 Qf7 20. dxe5 Ncxe5 21. Re3 Kd7 22. Rb1 b6 23. Nf4 Rae8 24. Rb4 Bc6 25. Qd1 Nxf4 26. Rxf4 Ng6 27. Rd4 Rxe3+ 28. fxe3 Kc7 29. c4 dxc4 30. Bxc4 Qg7 31. Bxg8 Qxg8 32. h5 1-0`,
  },
  {
    id: 'tal-8',
    title: 'Botvinnik vs Tal · 1960 · Game 6',
    theme: 'The counterattack on f3',
    black: true,
    source: 'https://lichess.org/study/KJ5Vxrwu/Vzdn8jU5',
    pgn: `[Event "Botvinnik - Tal World Championship Match"]
[Site "Moscow URS"]
[Date "1960.03.26"]
[Round "6"]
[White "Mikhail Botvinnik"]
[Black "Mikhail Tal"]
[Result "0-1"]
[ECO "E69"]
[Source "https://lichess.org/study/KJ5Vxrwu/Vzdn8jU5"]

1. c4 Nf6 2. Nf3 g6 3. g3 Bg7 4. Bg2 O-O 5. d4 d6 6. Nc3 Nbd7 7. O-O e5 8. e4 c6 9. h3 Qb6 10. d5 cxd5 11. cxd5 Nc5 12. Ne1 Bd7 13. Nd3 Nxd3 14. Qxd3 Rfc8 15. Rb1 Nh5 16. Be3 Qb4 17. Qe2 Rc4 18. Rfc1 Rac8 19. Kh2 f5 20. exf5 Bxf5 21. Ra1 Nf4 22. gxf4 exf4 23. Bd2 Qxb2 24. Rab1 f3 25. Rxb2 fxe2 26. Rb3 Rd4 27. Be1 Be5+ 28. Kg1 Bf4 29. Nxe2 Rxc1 30. Nxd4 Rxe1+ 31. Bf1 Be4 32. Ne2 Be5 33. f4 Bf6 34. Rxb7 Bxd5 35. Rc7 Bxa2 36. Rxa7 Bc4 37. Ra8+ Kf7 38. Ra7+ Ke6 39. Ra3 d5 40. Kf2 Bh4+ 41. Kg2 Kd6 42. Ng3 Bxg3 43. Bxc4 dxc4 44. Kxg3 Kd5 45. Ra7 c3 46. Rc7 Kd4 47. Rd7+ 0-1`,
  },
  {
    id: 'tal-9',
    title: 'Tal vs Hecht · 1962',
    theme: 'A pawn on the seventh rank',
    black: false,
    source: 'https://lichess.org/study/KJ5Vxrwu/OSAqVA4u',
    pgn: `[Event "Varna ol (Men) fin-A"]
[Site "Varna BUL"]
[Date "1962.10.06"]
[Round "9"]
[White "Mikhail Tal"]
[Black "Hans-Joachim Hecht"]
[Result "1-0"]
[ECO "E12"]
[Source "https://lichess.org/study/KJ5Vxrwu/OSAqVA4u"]

1. d4 Nf6 2. c4 e6 3. Nf3 b6 4. Nc3 Bb4 5. Bg5 Bb7 6. e3 h6 7. Bh4 Bxc3+ 8. bxc3 d6 9. Nd2 e5 10. f3 Qe7 11. e4 Nbd7 12. Bd3 Nf8 13. c5 dxc5 14. dxe5 Qxe5 15. Qa4+ c6 16. O-O Ng6 17. Nc4 Qe6 18. e5 b5 19. exf6 bxa4 20. fxg7 Rg8 21. Bf5 Nxh4 22. Bxe6 Ba6 23. Nd6+ Ke7 24. Bc4 Rxg7 25. g3 Kxd6 26. Bxa6 Nf5 27. Rab1 f6 28. Rfd1+ Ke7 29. Re1+ Kd6 30. Kf2 c4 31. g4 Ne7 32. Rb7 Rag8 33. Bxc4 Nd5 34. Bxd5 cxd5 35. Rb4 Rc8 36. Rxa4 Rxc3 37. Ra6+ Kc5 38. Rxf6 h5 39. h3 hxg4 40. hxg4 Rh7 41. g5 Rh5 42. Rf5 Rc2+ 43. Kg3 Kc4 44. Ree5 d4 45. g6 Rh1 46. Rc5+ Kd3 47. Rxc2 Kxc2 48. Kf4 Rg1 49. Rg5 1-0`,
  },
  {
    id: 'tal-10',
    title: 'Tal vs Portisch · 1965',
    theme: 'Restricting the king',
    black: false,
    source:
      'https://dgriffinchess.wordpress.com/wp-content/uploads/2019/10/tal-portisch-2nd-match-game-candidates-quarter-final-bled-1965.pdf',
    pgn: `[Event "Tal - Portisch Candidates Quarterfinal"]
[Site "Bled YUG"]
[Date "1965.06.28"]
[Round "2"]
[White "Mikhail Tal"]
[Black "Lajos Portisch"]
[Result "1-0"]
[ECO "B10"]
[Source "https://lichess.org/study/KJ5Vxrwu/9cupeaHD"]

1. e4 c6 2. Nc3 d5 3. Nf3 dxe4 4. Nxe4 Bg4 5. h3 Bxf3 6. Qxf3 Nd7 7. d4 Ngf6 8. Bd3 Nxe4 9. Qxe4 e6 10. O-O Be7 11. c3 Nf6 12. Qh4 Nd5 13. Qg4 Bf6 14. Re1 Qb6 15. c4 Nb4 16. Rxe6+ fxe6 17. Qxe6+ Kf8 18. Bf4 Rd8 19. c5 Nxd3 20. cxb6 Nxf4 21. Qg4 Nd5 22. bxa7 Ke7 23. b4 Ra8 24. Re1+ Kd6 25. b5 Rxa7 26. Re6+ Kc7 27. Rxf6 1-0`,
  },
  {
    id: 'tal-11',
    title: 'Tal vs Larsen · 1965',
    theme: 'Break through in the center',
    black: false,
    source: 'https://lavichess.com/famous-games/tal-larsen-1965',
    pgn: `[Event "Candidates semifinal match, game 10"]
[Site "Bled, Yugoslavia"]
[Date "1965.??.??"]
[Round "?"]
[White "Mikhail Tal"]
[Black "Bent Larsen"]
[Result "1-0"]
[ECO "B82"]
[Source "https://lavichess.com/famous-games/tal-larsen-1965"]

1. e4 c5 2. Nf3 Nc6 3. d4 cxd4 4. Nxd4 e6 5. Nc3 d6 6. Be3 Nf6 7. f4 Be7 8. Qf3 O-O 9. O-O-O Qc7 10. Ndb5 Qb8 11. g4 a6 12. Nd4 Nxd4 13. Bxd4 b5 14. g5 Nd7 15. Bd3 b4 16. Nd5 exd5 17. exd5 f5 18. Rde1 Rf7 19. h4 Bb7 20. Bxf5 Rxf5 21. Rxe7 Ne5 22. Qe4 Qf8 23. fxe5 Rf4 24. Qe3 Rf3 25. Qe2 Qxe7 26. Qxf3 dxe5 27. Re1 Rd8 28. Rxe5 Qd6 29. Qf4 Rf8 30. Qe4 b3 31. axb3 Rf1+ 32. Kd2 Qb4+ 33. c3 Qd6 34. Bc5 Qxc5 35. Re8+ Rf8 36. Qe6+ Kh8 37. Qf7 1-0`,
  },
  {
    id: 'tal-12',
    title: 'Tal vs Stean · 1975',
    theme: 'Dismantling the pawn shield',
    black: false,
    source: 'https://lichess.org/study/KJ5Vxrwu/jX9bhHah',
    pgn: `[Event "Alekhine Memorial"]
[Site "Moscow URS"]
[Date "1975.10.??"]
[Round "8"]
[White "Mikhail Tal"]
[Black "Michael Francis Stean"]
[Result "1-0"]
[ECO "D34"]
[Source "https://lichess.org/study/KJ5Vxrwu/jX9bhHah"]

1. Nf3 Nf6 2. c4 c5 3. Nc3 e6 4. g3 d5 5. cxd5 exd5 6. d4 Nc6 7. Bg2 Be7 8. O-O O-O 9. Bg5 cxd4 10. Nxd4 h6 11. Be3 Re8 12. Qb3 Na5 13. Qc2 Bg4 14. h3 Bd7 15. Rad1 Rc8 16. Nf5 Bf8 17. Bxd5 Re5 18. Nxh6+ gxh6 19. Qg6+ Kh8 20. Bxf7 Rc6 21. Rd5 Qe7 22. Bd4 Nc4 23. f4 Bg7 24. Bxe5 Nxe5 25. Rxe5 Qf8 26. Bb3 Ng4 27. Qd3 Nxe5 28. fxe5 Qc5+ 29. Kh2 Be8 30. e6 Rd6 31. Qe4 1-0`,
  },
  {
    id: 'tal-13',
    title: 'Tal vs Mikhalchishin · 1978',
    theme: 'Queen entry and mate',
    black: false,
    source: 'https://ramachess.com/articles/players/tal-most-famous-games.html',
    pgn: `[Event "USSR Championship"]
[Site "Tbilisi"]
[Date "1978.12.??"]
[Round "5"]
[White "Mikhail Tal"]
[Black "Adrian Mikhalchishin"]
[Result "1-0"]
[ECO "D44"]
[Source "https://ramachess.com/articles/players/tal-most-famous-games.html"]

1. Nf3 d5 2. c4 e6 3. d4 Nf6 4. Nc3 c6 5. Bg5 dxc4 6. e4 b5 7. a4 Bb4 8. axb5 cxb5 9. e5 h6 10. Bh4 g5 11. Nxg5 hxg5 12. Bxg5 Nbd7 13. Qf3 Rb8 14. exf6 Bb7 15. Qg3 Rg8 16. Be2 Qb6 17. O-O Bd6 18. Qh4 b4 19. Nd1 Qb5 20. f4 Qd5 21. Bf3 Qxd4+ 22. Kh1 Nc5 23. Qh7 Rf8 24. f5 Bxf3 25. Rxf3 Nb3 26. Rxb3 cxb3 27. Ne3 Qe4 28. Qh5 Bc5 29. fxe6 Bxe3 30. Re1 Rb5 31. Qd1 Rd5 32. Qa1 Rxg5 33. Qa4+ Kd8 34. Qd7# 1-0`,
  },
  {
    id: 'tal-14',
    title: 'Tal vs Larsen · 1979',
    theme: 'Moving with tempo',
    black: false,
    source: 'https://historicchessgames.com/games/montreal-1979-tal-larsen-22/',
    pgn: `[Event "Montreal 1979"]
[Site "Montreal"]
[Date "1979.??.??"]
[Round "5"]
[White "Mikhail Tal"]
[Black "Bent Larsen"]
[Result "1-0"]
[ECO "B63"]
[Source "https://historicchessgames.com/games/montreal-1979-tal-larsen-22/"]

1. e4 c5 2. Nf3 Nc6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 d6 6. Bg5 e6 7. Qd2 Be7 8. O-O-O a6 9. f4 Qc7 10. Be2 Nxd4 11. Qxd4 b5 12. e5 dxe5 13. fxe5 Nd5 14. Bxe7 Nxc3 15. Bf3 Nxd1 16. Bd6 Qc4 17. Qb6 Nf2 18. Bc6+ Bd7 19. Bxd7+ Kxd7 20. Qb7+ Kd8 21. Qxa8+ Qc8 22. Qa7 1-0`,
  },
  {
    id: 'tal-15',
    title: 'Tal vs Hjartarson · 1987',
    theme: 'The knight chase',
    black: false,
    source: 'https://lichess.org/study/KJ5Vxrwu/ILZLhVP9',
    pgn: `[Event "Reykjavik"]
[Site "Reykjavik ISL"]
[Date "1987.02.20"]
[Round "2"]
[White "Mikhail Tal"]
[Black "Johann Hjartarson"]
[Result "1-0"]
[ECO "C97"]
[Source "https://lichess.org/study/KJ5Vxrwu/ILZLhVP9"]

1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 O-O 8. c3 d6 9. h3 Na5 10. Bc2 c5 11. d4 Qc7 12. Nbd2 Bd7 13. Nf1 cxd4 14. cxd4 Rac8 15. Ne3 Nc6 16. d5 Nb4 17. Bb1 a5 18. a3 Na6 19. b4 g6 20. Bd2 axb4 21. axb4 Qb7 22. Bd3 Nc7 23. Nc2 Nh5 24. Be3 Ra8 25. Qd2 Rxa1 26. Nxa1 f5 27. Bh6 Ng7 28. Nb3 f4 29. Na5 Qb6 30. Rc1 Ra8 31. Qc2 Nce8 32. Qb3 Bf6 33. Nc6 Nh5 34. Qb2 Bg7 35. Bxg7 Kxg7 36. Rc5 Qa6 37. Rxb5 Nc7 38. Rb8 Qxd3 39. Ncxe5 Qd1+ 40. Kh2 Ra1 41. Ng4+ Kf7 42. Nh6+ Ke7 43. Ng8+ Kf7 44. Ng5# 1-0`,
  },
];
