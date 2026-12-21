# Chess Desk v6.7 · Modern Defence

This independent training companion follows the twelve chapter topics in the [publisher’s sample of *First Steps: The Modern* by Cyrus Lakdawala](https://www.newinchess.com/media/wysiwyg/product_pdf/7700.pdf#page=3). The page numbers below refer to the printed chapter starts in that sample. Chess Desk supplies its own 24 practice lines, prompts and explanations. They illustrate representative plans. Full coverage of the author's games, analysis and variations requires the book.

## Start a session

1. Choose **Train → Opening practice → Black → Modern Defence** or search for **Modern Defense**. There is also a shortcut in **Opening repertoire**.
2. In **Study**, look at White’s last move and select your plan. The first lesson asks how to stop the h-pawn after 7.h4. Try a different answer after a hint, or choose **Replay line** to inspect the preceding moves.
3. Choose **Practice from move 7** to play the decision yourself. **Try full line** starts a recall attempt. Only a completed and saved full line changes the practice count and review schedule. During study you can switch lessons freely.
4. Use **Chapter** under **Course progress** to follow the book. Use **Variation** to jump between any of the 24 lines. **Add all 24 lines to repertoire** imports the missing lines without requiring a score. Existing annotations and earlier training stay intact.
5. Choose **Mix replies** for all 24 lines, or pick a pool in **Train → Adaptive openings**. The first move pools have 13 lines starting with 1.e4, seven with 1.d4 and four with 1.c4 or 1.Nf3. The pools follow actual move order, so a 1.d4 line can transpose into a 1.e4 position. **Tal’s seven defences** keeps the 28 historical games together. **All eight defences** includes the new Modern drills.
6. Try **Traps & refutations → Modern Defence · The f7 warning**. Play both sides and check why 5…b5? 6.Qxf7+ forces 6…Kd7. Play 5…e6 first to block the bishop. From a completed line, continue against Stockfish to test the plan in a new position.

## Reading map

| Chapter | Starts on | Practice as Black |
| --- | ---: | --- |
| 1 | 18 | Stop an h-pawn attack or use the time White spends moving a knight to g3. |
| 2 | 45 | Develop the c8-bishop to b7 or transpose into a Classical Pirc. |
| 3 | 60 | Meet Bg5 with queenside expansion or recover a pawn with a queen pin. |
| 4 | 72 | Answer Bc4 and recognise a second attack on f7. |
| 5 | 86 | Choose which knight to bring to e7 against a fianchetto. |
| 6 | 99 | Challenge a c3–d4 centre with …e5 or …c5. |
| 7 | 114 | Meet the Austrian Attack with …b5 or a knight on a6 supporting …c5. |
| 8 | 136 | Assess doubled c-pawns and a second pawn offer in the Dzindzi-Indian. |
| 9 | 158 | Handle a closed Averbakh centre or a queen trade on d8. |
| 10 | 175 | React to early castling and to an e3-supported d4-pawn. |
| 11 | 208 | Compare two English positions and check the d5-square. |
| 12 | 227 | Use …e5 against the London or occupy the centre against the Réti. |

## Update from v6.6.1

1. Export a JSON backup in **Workspace → Settings & backups**. Keep your existing site data.
2. For an existing project with version 6.6.1 in `package.json`, extract the patch into the repository root beside that file. Merge folders and replace matching files. For a fresh project use the full source archive on its own and enter the `chess-desk-react` folder.
3. Run the following commands from the project root using Node.js 22. The first build downloads the existing dependencies, artwork and licence files.

```sh
npm install --no-audit --no-fund
npm test
npx tsc --noEmit
npm run build
```

The existing GitHub Pages workflow builds and publishes on pushes to `main`. After deployment, open the same site, select **Check update** and let the offline cache finish before disconnecting. Only the publisher sample link needs a connection during study. v6.7 retains the existing IndexedDB and backup formats, board and piece settings, themes and Stockfish configuration.

## Regression checks

The automated suite includes strict chess.js replay, legal quiz choices, first move filters, transpositions, the forced king move, review credit, preservation of annotated personal lines and encrypted backup restoration.

After the production build, run the browser checks with Python Playwright and Chromium installed. Set `CHROMIUM` and `CHROMIUM_PATH` to your browser executable if needed.

```sh
python3 scripts/check-openings.py
python3 scripts/check-adaptive.py
```

The opening checks use an isolated browser profile, switch offline, play the 92 variations in both recall modes, check six display widths, exercise the new questions and chapter controls, and restore a backup. The adaptive checks also exercise the local Stockfish worker.
