# Chess Desk v6.3 · Adaptive chess training

This release combines v6.1, v6.2 and v6.3. Install it in one step over Chess Desk v6.0.2.

## Update an existing installation

1. Open **Workspace → Settings & backups** and export a JSON backup. Keep the site data on your device.
2. In **YendavAvlis/check-desk-react**, confirm the root `package.json` has the name `chess-desk` and version `6.0.2`. Extract `chess-desk-v6.3-adaptive-training-patch.zip` there. Merge folders and replace matching files. For a fresh checkout, extract `chess-desk-v6.3-react.zip` and open its `chess-desk-react` folder. Use one archive.
3. Use Node.js 22 and run the commands below from the project root. A first build needs internet access for packages, artwork and license files.
4. The included GitHub Pages workflow publishes on a push to `main`. When the update is deployed, open the existing site, choose **Check update** and reload when prompted. Wait for the offline cache to finish before disconnecting.

```sh
npm install --no-audit --no-fund
npm test
npx tsc --noEmit
npm run build
```

## v6.1 · Intelligent opening trainer

Go to **Train → Adaptive openings**. In **Mixed replies**, try 1.e4 e5 2.Nf3 Nc6 3.Bc4. When Black plays 3…Bc5, choose 4.b4 to enter the Evans Gambit. Against 3…Nf6 or 3…d6, choose a different plan.

- You can follow any continuation in the selected pool. The name stays hidden until you reveal it or complete the line. The opponent varies replies, giving weaker and overdue lines more weight.
- The 49 lines include the original 48 plus an early 3…d6 reply. Practise the Italian Game and Evans Gambit as White, or seven defences as Black. **Train → Opening practice** still offers the original guided study, key positions and fixed lines.
- A legal move outside the repertoire pauses recall. Local Stockfish compares the two positions, explains the reply and shows continuations. Retry or play on. A playable alternative still counts as a departure when scoring memory.
- **Save attempt & schedule review** records the completed line in your repertoire. Each clean attempt among the last five contributes 20% mastery. Revealing names or a move counts as a hint. A hint or a departure schedules review in 10 minutes. Clean runs advance through the existing review schedule.
- In **Traps & refutations**, practise finding the tactic and avoiding it in four positions. The examples cover a poisoned pawn, a queen decoy, the exposed king on f7 and an apparent pin. Each side has its own record. Tap a piece and its destination, drag if enabled, or use the arrow keys and Enter or Space.

## v6.2 · Opening performance analytics

Open **Insights → Opening performance** after importing completed games or syncing Chess.com. The report reads up to 15 moves per side. Games with invalid scores, missing moves or custom starting positions are skipped.

- Filter by side, time control and period. The minimum sample applies to the rankings. Select a row to focus the summary, departures, scans and exercises on that opening and colour. Win rate divides wins by all games including draws.
- Opening names use recognised positions and fall back to imported labels. The first uncovered reply after at least two matching half-moves is attributed to you or your opponent. Reaching the end of a known variation is neutral.
- **Opening accuracy** is a Chess Desk training measure. It counts the share of your evaluated moves that lost less than 50 centipawns. Missing evaluations and mate scores are excluded. An em dash means there were no measurable moves.
- The report reuses saved analysis. Analyse the next game or up to five games, newest first. The initial scan depth is 10 and you can select up to 19. Partial reports keep their original depth. Longer reports stay intact. Stopping preserves completed reports.
- **Replay decisions** groups repeated choices from the same position. Exercises cover your repertoire departures, losses of at least 50 centipawns and changes in forced mate when a target move is available. Try the position without help, reveal a hint, or review the original game.

## v6.3 · Tal sparring

Open **Train → Tal sparring** or continue from an exercise. Choose your colour and opponent. **Stockfish** plays its highest evaluated candidate. **Tal style** is a simulation that favours forcing play, king pressure, development and material offers supported by a concrete engine line. It makes no claim to predict Tal’s historical moves or a particular Elo.

| Difficulty | Search depth | Maximum difference from the top evaluation for Tal style |
| --- | ---: | ---: |
| Club | 6 | 95 centipawns |
| Advanced | 10 | 55 centipawns |
| Expert | 14 | 25 centipawns |

The engine considers up to five legal candidates from the same search depth and prioritises forced mates. The separate Stockfish analysis screen retains its depth 19 option.

Pause and resume a saved game or take back to your last decision. **Finish & review** compares your moves with engine candidates at the selected difficulty. Step through your decisions, play out an alternative on the board, retry a position or export the score as PGN. Positive scores favour White.

## Storage and recovery

Chess Desk keeps the existing IndexedDB database and accepts v6.0.2 backups. New backups also carry one resumable game, the latest 20 finished sessions and up to 500 recent trap and game exercise records. Sparring stays separate from imported games and competitive results. Games end automatically on standard draw conditions or at the practice limit of 600 half-moves. Export any older scores you want to keep as PGN.

## Regression checks

The Node suite covers the opening book, branch selection, review history, both trap roles, opening reports, scan cancellation, legal replies, mate handling, difficulty, PGN and backup validation. The production build checks the PWA bundles, engine, artwork and licenses.

Run the browser checks after building. They use temporary browser profiles and a locally served production build. Install Python Playwright and Chromium first, or set `CHROMIUM` to an existing executable.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 scripts/check-adaptive.py
python3 scripts/check-openings.py
python3 scripts/check-tal.py
python3 scripts/check-tactics.py
python3 scripts/check-development.py
```

The adaptive test uses a synthetic six-game backup, disconnects the network, checks six viewport widths from 320 to 1440 pixels and runs the real local engine. Set `CHESS_QA_DIR` to capture phone and desktop screenshots.
