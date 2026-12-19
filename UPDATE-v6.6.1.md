# Chess Desk v6.6.1 · Vienna opening practice

## Install over v6.6

1. Export a JSON backup from **Workspace → Settings & backups**. Keep the existing site data on your device.
2. Check that `package.json` in the root of `check-desk-react` lists `chess-desk` version `6.6.0`. Extract `chess-desk-v6.6.1-vienna-patch.zip` beside it, merging directories and replacing the matching files. For a fresh project, extract `chess-desk-v6.6.1-react.zip` and open its `chess-desk-react` directory. Use just one archive.
3. Run the commands below from the project root with Node.js 22. Initial setup downloads dependencies, chess artwork and licence files.

```sh
npm install --no-audit --no-fund
npm test
npx tsc --noEmit
npm run build
```

The included GitHub Pages workflow publishes on pushes to `main`. After deployment, open the existing site, select **Check update**, accept the reload and allow the offline cache to finish. Your existing repertoire, themes, boards, Stockfish settings and review history use the same storage. v6.6 backups still import. Keep a pre-update backup if you may roll back, since the previous coach does not recognise the new Vienna assignment.

## First practice session

Open **Train → Opening practice → White** or search for `Vienna`. Both sets start with **1.e4 e5 2.Nc3**. The separate Vienna Variation of the Queen’s Gambit Declined is still under Black.

1. In **Vienna Gambit**, choose **Accepted · Chase the knight** and open **Key position**. After `2…Nf6 3.f4 exf4`, practise `4.e5`. Switch to **Main line · Build the centre** and compare what you play after `3…d5`.
2. In **Vienna System**, compare the first two exercises. In one, a knight on f6 blocks the queen’s route to h4. In the other, Black’s knight is still on g8. Check that diagonal before pushing the f-pawn. The other exercises include Bc4 and d3 setups, the g3 and Bg2 plan and a sharp rook fork.
3. Use **Study** for the explanation, **Full line** for recall, then **Save attempt & schedule review** for credit. You can add a single line or all ten. Existing matching moves retain their saved notes and results.
4. Choose **Mix replies** for just the selected opening or **Mix both Vienna openings** to choose a plan in response to Black. After `2…Nf6`, the combined trainer accepts `3.f4`, `3.Bc4` and `3.g3`. Each follows its own set of replies. The trainer scores recall of the selected lines. Other legal moves may also be good.
5. Try **Train → Adaptive openings → Traps & refutations**. Practise **Two knights under fire** and **The h4 check** from either side with **Punish** and **Avoid**. Continue the resulting position against Stockfish.

**Home → Daily coach** prioritises due saved lines. Otherwise, new opening assignments rotate among Italian and Evans, Vienna, and the Black defences. Existing plans stay in place. A saved attempt counts only for the matching assignment. **Insights → Opening performance** identifies covered positions from the moves. The repertoire cards still use opening names supplied with your games.

## References and checks

The drill notes and chosen continuations are teaching examples. The opening references describe the families and branches. Training works offline after caching. External reference links require an internet connection.

- [Vienna Game](https://www.chess.com/openings/Vienna-Game) and [Max Lange Defence](https://www.chess.com/openings/Vienna-Game-Max-Lange-Defense-3.Bc4)
- [Vienna Gambit](https://lichess.org/opening/Vienna_Game_Vienna_Gambit) and [the 3…d5 main line](https://lichess.org/opening/Vienna_Game_Vienna_Gambit_Main_Line)
- [Stanley](https://lichess.org/opening/Vienna_Game_Stanley_Variation), [Frankenstein–Dracula](https://lichess.org/opening/Vienna_Game_Stanley_Variation_Frankenstein-Dracula_Variation) and [Mieses](https://lichess.org/opening/Vienna_Game_Mieses_Variation)

The Node tests cover legal move order, pool isolation, performance labels, duplicate prevention, existing notes, encrypted backup round trips and daily credit. For the offline browser checks, build first and run the following with Python Playwright. The checks use an isolated Chromium profile.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 scripts/check-openings.py
python3 scripts/check-adaptive.py
python3 scripts/check-practice.py
```

The opening suite tests the production PWA under a subpath, disconnects the network, checks six viewport widths, plays every variation in both scored and key-position modes, tests both sides of each Vienna trap and checks saved progress after a reload.
