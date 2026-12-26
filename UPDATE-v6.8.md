# Chess Desk v6.8 · Jobava London System

## Upgrade from v6.7

1. Export a JSON backup from **Workspace → Settings & backups**. Keep the site data on your device.
2. If your project lists version 6.7.0 in `package.json`, extract the patch beside it. Merge folders and replace matching files. For a fresh checkout, open the `chess-desk-react` directory from the full source archive instead. Use one archive.
3. Run the following from the project root with Node.js 22. Initial setup needs internet access for dependencies, artwork and licence files.

```sh
npm install --no-audit --no-fund
npm test
npx tsc --noEmit
npm run build
```

The existing GitHub Pages workflow deploys on a push to `main`. No publication is needed to run locally. After deploying to the existing site, choose **Check update**, accept the reload and allow the offline cache to complete. All lessons, questions and replies are bundled. Opening a source page on Lichess requires a connection.

The IndexedDB name and backup format are unchanged. This release reads v6.7 backups. Keep your pre-upgrade backup for a rollback because older versions cannot validate the new daily coach assignment.

## Practice session

Open **Train → Opening practice → White → Jobava London System**. The search palette accepts **Rapport-Jobava**. The repertoire page also offers a shortcut.

1. Start with **From b5 to the kingside**. Read the board after 4…e6. Decide how to use c7, how to bring the queen into the attack and how to undermine the pawn blocking the bishop. The three questions are at moves 5, 11 and 12.
2. Use **Replay line** to step through the moves. **Practice from move** starts board recall at the current decision. A correct answer or a short recall is unscored.
3. Complete a **Full line**, then **Save attempt & schedule review**. This records progress in the course and the repertoire. You can also add all missing lines at once. Previously stored lines keep their notes and scores.
4. Choose **Mix replies** to face changing responses. Pick the full Jobava repertoire or one of the four filters below. Continue against Stockfish after recall to explore other defences.
5. In **Train → Adaptive openings → Traps & refutations**, play **The queen raid** and **Recover the queen** as White, then defend each position as Black.

| Chapters | Focus | Adaptive group |
| --- | --- | --- |
| 1, 2, 4 | The c7 fork, early …c5, meeting …a6 or …Bb4+ | c7 and the centre, 9 lines |
| 3, 5 | Symmetrical development and Slav structures | …Bf5 and …c6, 6 lines |
| 6, 7 | A fianchetto, queenside castling and the pin on c3 | …g6 and …Bb4, 6 lines |
| 8 | Nakamura–Giri, Vlasenko–Sadykov and Jobava–Yudin | Model games, 3 lines |

The daily opening rotation now follows Italian and Evans, Vienna, Black defences, then Jobava. Due reviews still take priority. Only a matching completed, saved attempt earns credit for that assignment. Opening performance waits for White’s d4, Nc3 and Bf4 setup before assigning the Jobava label to a book position.

## Source and scope

The [Lichess study](https://lichess.org/study/u9MrHDFP/Xwh7ezhS) was consulted on 26 December 2026. Its linked first middlegame guide supplies the opening lesson through 12.g4. The PGN export lists VsevolodKononenko, ShreksGonGiveItToYa and Shreksify as annotators on the selected chapters. Each lesson links to its chapter using the exported ChapterURL. The two tactics refer to [the early queen check](https://lichess.org/study/u9MrHDFP/FHFCMMZh) and [the fork after the queen exchange](https://lichess.org/study/u9MrHDFP/P73xA2Sk).

The eight course chapters group 24 selected opening continuations from the larger study. The questions, hints and explanations are original Chess Desk material. Lines that depart from the Jobava setup, full game scores and the study’s annotations are outside this course. Study moves represent specific plans. At move 10 of the first lesson, the study continues with Ne5 while a local Stockfish 19 Lite depth-19 search preferred h4. Engine choices may vary.

## Regression checks

The Node suite tests the linked line, all 26 quiz answers and alternatives, position recognition, filter coverage, trap geometry, scheduling, encrypted backups and preservation of existing entries. After the production build, run these additional checks with Python Playwright and Chromium installed. Set `CHROMIUM` to your browser’s executable path if necessary.

```sh
python3 scripts/check-jobava.py
python3 scripts/check-openings.py
python3 scripts/check-adaptive.py
```

These tests use isolated browser profiles. They cover offline navigation, keyboard controls, six screen widths, all 116 opening variations in both recall modes, both sides of the new traps, D3 repertoire navigation, JSON restoration and local engine handoff.
