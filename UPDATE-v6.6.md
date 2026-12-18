# Chess Desk v6.6 · Personalised daily chess coach

This release includes v6.4 Calculation & Visualisation Trainer, v6.5 Endgame Academy and v6.6 Personalised Daily Chess Coach. The three modules work on the device, using your current pieces, board, theme and local Stockfish engine.

## Update from v6.3

1. Open **Workspace → Settings & backups**. Export your JSON backup before updating and keep your existing site data.
2. In **YendavAvlis/check-desk-react**, check that the root `package.json` names `chess-desk` and shows version `6.3.0`. Extract `chess-desk-v6.6-daily-coach-patch.zip` into that root. Merge folders and replace matching files. For a fresh checkout, use `chess-desk-v6.6-react.zip` instead and open its `chess-desk-react` directory.
3. Use Node.js 22. Run the commands below from the project root. The first build uses the internet to fetch dependencies, piece artwork and licence files.
4. The included GitHub Pages workflow publishes when you push to `main`. After deployment, reopen the existing site and select **Check update**. Reload when prompted and allow the offline cache to finish.

```sh
npm install --no-audit --no-fund
npm test
npx tsc --noEmit
npm run build
```

## Start a session

Go to **Home → Daily coach**. Choose **10 minutes** for a short session or keep the **20 minute** default. Adjust the focus, check the preview and press **Start today’s plan**. The plan stays fixed for the day. Use **Continue training** to work through it or open an individual exercise.

On a fresh profile the short plan begins with a calculation exercise and an endgame. After you save a result, return to **Daily coach** for the next task. Your existing training plan remains available separately.

## v6.4 · Calculation & Visualisation Trainer

Open **Train → Calculation trainer**. The 20 built-in positions use the supplied Tal studies and two teaching examples. Their different lengths provide 88 combinations of position and line length.

- Start with **Greek Gift**. Choose 3–7 individual moves, counting each turn by White or Black as one. Shorter study lines offer fewer lengths. Keep the pieces still or hide the board.
- Type the moves in algebraic notation or as coordinates separated by spaces. For example, the three-move Greek Gift line is `Bxh7+ Kxh7 Ng5+`. Coordinates work too, as in `d3h7 g8h7 f3g5`. The trainer checks every move for legality. You can also use **Hint** and **Fill in study line**.
- Classify the first move and identify what occupies three squares after your final move. The score measures your visualisation of your own line. A hint marks the attempt as assisted.
- Select **Check & compare**. Replay your submission, the study line or Stockfish’s continuation. The material change uses 1 for a pawn, 3 for a bishop or knight, 5 for a rook and 9 for a queen. It follows the side that moved first.
- The engine assesses each position separately at the selected depth, initially 10 and up to 19. Positive evaluation favours White. The first flagged decision marks a loss of at least 50 centipawns or a change in forced mate. Try a different move and compare the defence.
- **My games** positions come from up to 12 recent games with saved reports. The trainer retains up to 18 legal continuations with at least three individual moves, a different first choice and a measured loss of at least 100 centipawns. Mismatched reports are ignored. The original game and its analysis remain intact.

## v6.5 · Endgame Academy

Open **Train → Endgame Academy**. The 13 original teaching positions cover 45 player decisions.

| Topic | Lessons |
| --- | --- |
| Mating patterns | The rook ladder, Bring the king closer, Two bishops in the corner |
| Pawn technique | Save a pawn tempo, Catch the runner, Three against three, Avoid the stalemate |
| Minor pieces | Trade down to a draw, The wrong bishop, Blockade with a bishop |
| Rook endings | Build a bridge, Hold the sixth rank, Check before capturing |

**Study** lets you step through the moves and select individual explanations. **Test** follows one illustrated variation. A different legal move can work in a real game. The clean lesson count requires every decision to match the model without a hint or retry.

**Play** lets you choose any legal continuation against Stockfish. Select a depth and start the endgame. Pause, resume or take back a move. A takeback marks the game as assisted. Tap a piece and its destination, drag if enabled, or use the arrow keys and Enter or Space.

The win goal requires checkmate. The defensive goal accepts a draw or win. The app checks stalemate, insufficient material, repetition and the fifty-move rule. The 120 half-move practice limit ends an unfinished session without awarding the goal. A guided line can stop after illustrating a technique. Live play continues to an actual result or the practice limit. The existing **Train → Endgames** drills remain available.

## v6.6 · Personalised Daily Chess Coach

The coach uses local rules to rank tasks and gives a reason for each choice. Select **Automatic**, **Calculation**, **Endgames** or **Openings**. Budgets of 10, 20, 30, 45 and 60 minutes produce two to five tasks. Minutes are planning estimates.

- Priorities include tagged reviews and unreviewed losses from the last 20 games, usable Stockfish reports, overdue openings, tactical grades and previous exercise results. The coach can start without a game import.
- Missed or assisted calculation and endgame positions become eligible for review after 10 minutes. Clean results use 1, 3, 7, 14 and 30 day intervals. A finished attempt earns daily participation credit even if you need to revisit the technique.
- A saved result on the assigned position, a matching opening recall, a tactical grade or a completed game review can tick off a task. Use **Mark done** for work done separately. Untick it to correct the record.
- Save a short daily reflection. The seven-day chart tracks completed tasks. Finish all assigned tasks to extend the streak. Dates follow the device’s local calendar. The next day starts with a fresh preview.

## Storage and regression checks

The existing IndexedDB store and v6.3 backups remain compatible. New backups include the most recent 90 plans and reflections, 300 practice results and one resumable academy game. They also work with the existing encrypted backup path. Account changes clear this personal practice data. The v6.3 sparring game has its own save slot. Unsubmitted calculations and unfinished recall attempts are temporary.

The Node suite covers legal replay, visualisation questions, material, engine comparisons, endgame outcomes, coaching priorities, local dates, streaks, credit and backup validation. The production build verifies the offline bundles, engine, artwork and licences.

For browser regression checks, build first. Install Python Playwright and Chromium, or use the `CHROMIUM` environment variable to specify an existing Chromium executable. The scripts use temporary browser profiles.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 scripts/check-practice.py
python3 scripts/check-adaptive.py
python3 scripts/check-openings.py
python3 scripts/check-development.py
python3 scripts/check-tal.py
python3 scripts/check-tactics.py
```

The practice suite serves the production app under the repository subpath and disconnects the network after the PWA is installed. It tests six viewport widths, a real engine comparison, a saved endgame, keyboard moves, promotion choices and backup recovery. A synthetic game report exercises personal recommendations. Optional screenshots for local layout inspection use `CHESS_QA_DIR`.
