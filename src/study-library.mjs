import {academyGames} from './academy-games.mjs';
import {talGames} from './tal-games.mjs';
export const classics=[{id:'opera-1858',title:'Morphy — Duke of Brunswick & Count Isouard (1858)',source:'https://chesstrapguide.com/learn/opera-game-morphy-1858/',theme:'Development, initiative, mating attack',pgn:`[Event "Paris Opera"]
[White "Paul Morphy"]
[Black "Duke of Brunswick and Count Isouard"]
[Result "1-0"]

1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0`},{id:'capablanca-1924',title:'Capablanca — Tartakower (1924)',source:'https://historicchessgames.com/games/new-york-1924-capablanca-tartakower-89/',theme:'Active king, rook endgame, passed pawns',pgn:`[Event "New York 1924"]
[White "Jose Raul Capablanca"]
[Black "Saviely Tartakower"]
[Result "1-0"]

1. d4 e6 2. Nf3 f5 3. c4 Nf6 4. Bg5 Be7 5. Nc3 O-O 6. e3 b6 7. Bd3 Bb7 8. O-O Qe8 9. Qe2 Ne4 10. Bxe7 Nxc3 11. bxc3 Qxe7 12. a4 Bxf3 13. Qxf3 Nc6 14. Rfb1 Rae8 15. Qh3 Rf6 16. f4 Na5 17. Qf3 d6 18. Re1 Qd7 19. e4 fxe4 20. Qxe4 g6 21. g3 Kf8 22. Kg2 Rf7 23. h4 d5 24. cxd5 exd5 25. Qxe8+ Qxe8 26. Rxe8+ Kxe8 27. h5 Rf6 28. hxg6 hxg6 29. Rh1 Kf8 30. Rh7 Rc6 31. g4 Nc4 32. g5 Ne3+ 33. Kf3 Nf5 34. Bxf5 gxf5 35. Kg3 Rxc3+ 36. Kh4 Rf3 37. g6 Rxf4+ 38. Kg5 Re4 39. Kf6 Kg8 40. Rg7+ Kh8 41. Rxc7 Re8 42. Kxf5 Re4 43. Kf6 Rf4+ 44. Ke5 Rg4 45. g7+ Kg8 46. Rxa7 Rg1 47. Kxd5 Rc1 48. Kd6 Rc2 49. d5 Rc1 50. Rc7 Ra1 51. Kc6 Rxa4 52. d6 1-0`},...talGames,...academyGames];
export const endgames=[{id:'kqk',title:'King and queen vs king',fen:'8/8/7k/8/3K4/8/4Q3/8 w - - 0 1',goal:'mate',limit:30,tip:'Restrict the opposing king, bring your king closer and avoid stalemate.'},{id:'krk',title:'King and rook vs king',fen:'8/8/7k/8/3K4/8/4R3/8 w - - 0 1',goal:'mate',limit:35,tip:'Use the rook to cut off ranks, then bring your king into opposition.'},{id:'promotion',title:'King and passed pawn',fen:'8/4P3/4K3/8/8/8/8/k7 w - - 0 1',goal:'promotion',limit:8,tip:'Promote safely. This introductory drill tests promotion, not a full pawn ending.'},{id:'opposition',title:'King and pawn conversion',fen:'8/7k/4K3/4P3/8/8/8/8 w - - 0 1',goal:'promotion',limit:35,tip:'Use opposition and key squares; the engine may hold a draw.'}];
