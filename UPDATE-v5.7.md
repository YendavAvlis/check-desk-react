# Chess Desk v5.7.0 · Tactical Studio

This cumulative release takes Chess Desk v5.4 directly to v5.7. It includes Play it out and adaptive puzzles (v5.5), Would Tal sacrifice? (v5.6), and Training Focus (v5.7). The existing Stockfish worker, appearance settings, 17 presets, custom themes, 22 piece sets, six boards, and PWA cache are reused. No new production dependencies or remote service are required.

## Install on v5.4

1. Export your JSON backup from Workspace → Settings & backups. Keep it independently of the device.
2. Extract the patch into the repository root beside package.json. Merge folders and overwrite matching files. Keep the GitHub Actions workflow and all other files. The full source archive is a separate option with a single chess-desk-react directory.
3. Verify with Node.js 22 using the commands below. The first build needs a network connection for dependencies, artwork and licenses.
4. For the existing GitHub Pages configuration, commit and push your updated source to main. For manual hosting, serve the generated dist directory on the same HTTPS origin and path.
5. Once deployment finishes, use Check update in Overview, accept the reload and wait for the offline cache to finish. Keep browser storage intact. Open Train → Tactical Studio or the shortcut on Overview.

```sh
npm install --no-fund --no-audit
npm test
npx tsc --noEmit
npm run build
```

## Daily puzzle queue

The queue puts due reviews first. It adds up to ten new positions per local calendar day, counting newly attempted exercises outside the queue as well. Earlier mistakes with recorded attempts but no scheduled review get priority. New items mix personal positions, decision exercises and multi-move Tal studies. All eligible games are included regardless of the Overview date filter. A session keeps its order while you work through it. Return to the studio to refresh the queue.

| Attempt | Next review |
| --- | --- |
| Missed the reference or revealed the answer | 10 minutes |
| Matched with help | 1 day |
| Matched independently | 3 days |
| Independent match marked Confident | 7 days |
| Independent match marked Mastered | 30 days |

Intervals start at the attempt time. Choosing a confidence level adjusts that review without adding another attempt. Training from Personal puzzles or Play like Tal also updates the schedule. Entering a move in Play it out before returning to an unanswered exercise counts as help. Practice games themselves leave the review grade unchanged.

## Would Tal sacrifice?

Choose one of five specific plans and moves by tapping the choice or playing it on the board. The twelve exercises combine positions from the Tal collection and illustrative examples. The key is the teaching choice among the five printed moves. Historical lines remain a recall exercise. Other legal moves can be strong.

After an answer, compare your move and the reference against the offline Stockfish worker. Select a continuation to step through its moves. All signed evaluations use White's perspective. Results at finite depth can change. Positions with a forced mate use mate scores. Stockfish is reserved for completed games and private training.

## Play it out

Save a completed game's Stockfish report. Personal positions require a matching PGN and engine signature, a deterioration of at least 100 centipawns on your move and a legal different suggestion. Mate transitions are excluded from that threshold. Open Play it out from Personal puzzles or Advanced review. You can also open the current Tal position or start from a built-in example. Try Find a defense, Convert an advantage or Find an alternative. For personal examples, a starting evaluation of +1.50 or better from your side suggests conversion, and −1.00 or worse suggests defense.

Choose a search depth of 6, 10 or 14. After Stockfish replies, continue playing, undo a turn, or choose Save & compare. Each position retains its six latest saved lines, starting and ending evaluations, search depths and replayable moves. These variations are unrated and kept separate from your official games. The practice limit is 120 half-moves per line. A comparison is descriptive and depends on the selected depth and stopping point.

## Training focus and recovery

- Choose 5, 15 or 30 minutes, or use Timer on any training board. The focus view fills the app viewport. Maximize board hides the controls. Restore them with Controls, leave focus with the exit button or Escape, and use the arrows or swipe across the strip below the board to change exercises. The board itself supports tap, drag, arrow keys and Enter. A keyboard notation form is available for move exercises and practice.
- The analysis panel collapses and the optional evaluation bar can be enabled during private practice or review. Both are withheld until the recall question is answered.
- Switching away from training or hiding the app pauses the timer. If a running timer is interrupted without a visibility event, elapsed wall time counts. Once time is up, confirm Log session to record the full block in Study history or continue untimed.
- The current exercise, progress, moves, review state, timer and focus view persist locally. Open Tactical Studio again to resume. The app keeps one active session. Finish a line to retain it before changing position. A source game or report that disappears or changes may make an old personal exercise unavailable.
- The IndexedDB name and v2 JSON format are unchanged. Old v1/v2 backups receive empty studio data. JSON and encrypted backups include the new records. Existing appearance preferences stay on the device. Changing accounts clears personal studio records and the current session alongside the existing account reset.

## Regression checks

The Node suite covers all candidate moves, study sequences, scheduling, scoring, account changes, promotion, castling, repeated positions, completed lines, recovery and backup validation. For the production browser checks, use a separate Python environment with Playwright and Chromium after building.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 scripts/check-tal.py
python3 scripts/check-tactics.py
```

Set CHROMIUM to an installed executable if necessary. Both scripts use temporary browser profiles and a local Pages-style subpath. They exercise the cached PWA and real worker offline. The personal game and saved report in the new browser test are fixtures. Physical Android hardware, live account sync and hosted deployment require separate verification.
