# Chess Desk 6.0.0 · Grandmaster Academy

One cumulative update for v5.7, released 17 December 2026. It includes Post-game Coach (v5.8), Personal Chess DNA (v5.9) and Grandmaster Academy (v6.0).

## Install over v5.7

1. Open **Workspace → Settings & backups → Export JSON backup**. Keep the file somewhere safe. Finish or pause an active session before installing.
2. Extract **chess-desk-v6.0-grandmaster-academy-patch.zip** into the v5.7 repository root beside `package.json`. Merge directories and replace matching files. Keep all other files and the existing Pages workflow. If you use **chess-desk-v6.0-react.zip**, open the complete `chess-desk-react` project inside it and skip the patch.
3. Use Node.js 22 and run the commands below. The first build downloads dependencies, piece artwork and license files. No new API key or service is required.
4. For the included GitHub Pages workflow, commit and push your updated source to `main`. For manual hosting, serve the contents of `dist/` under the same HTTPS origin and path.
5. Once deployed, open the app online and choose **Check update**. Accept the reload, check the version, and let the offline cache finish. Reopen it offline to verify the installation. Keep the browser’s site data intact.

```sh
npm install --no-fund --no-audit
npm test
npx tsc --noEmit
npm run build
```

## v5.8 · Review → Post-game Coach

Choose a completed game. For a new report, select **Open Stockfish**, choose the depth and number of half-moves, then **Analyze game**. The local engine shows a coaching summary when it finishes. Choose **Save report** to revisit the game and use the analysis in your profile. A single-position evaluation cannot measure the change caused by a move.

- The coach considers only your turns covered by matching before-and-after evaluations. It shows the coverage and requested depth. A report for a changed PGN or a different engine requires new analysis.
- Scores on the board are from White’s perspective. Losses are calculated from your side. A drop greater than half a pawn is flagged. Allowing mate and losing an available forced mate take priority over numeric drops. Stockfish can change its assessment when it searches deeper.
- Use **Played** and **Stockfish** to compare legal continuations from the same position. Up to six half-moves are shown per line. A saved evaluation may have a shorter line. Lessons use local rules based on phase, threats, material exposure and evaluation.
- **Add lesson to self-review** appends the lesson while preserving your notes, tags and review status. **Retry** and **Play it out** use Tactical Studio when a drop of at least a pawn has a verified alternative. Completed Rapid 30 games remain separate practice records.

## v5.9 · Insights → Personal Chess DNA

Choose the time class, date range, color and period size. Compare the latest 10, 20 or 50 games with the preceding, non-overlapping group. The earlier group can be smaller. Select a chart axis with the pointer, Enter or Space, or select its row. The details show the sample, an explanation and links to your actual moves and a related training program.

Only readable game scores contribute. Rapid 30 practice and model games stay separate. Two **tendencies** describe move frequency. The five **quality** rates use matching Stockfish reports. They measure how often you kept the evaluation within half a pawn or improved it. Entering a forced win by mate counts as a success. Losing a forced mate or allowing one counts as a miss. Unchanged mate sequences and other incomparable scores are excluded.

| Indicator | Included decisions |
| --- | --- |
| Aggression | Checks, captures or promotions as a share of your turns outside check |
| Risk-taking | Non-king moves to attacked squares without friendly support or facing a cheaper attacker, as a share of all your moves |
| Tactical awareness | Positions where the first verified engine move checks, captures or promotes |
| Calculation | Verified lines of at least three half-moves with at least two forcing moves in the first four |
| Positional understanding | Non-endgame turns outside check when both your move and the engine’s first move are quiet |
| Defensive resilience | Turns starting between 0.50 and 3.00 pawns behind from your side |
| Endgame technique | Turns where each side has at most 13 points in queens (9), rooks (5), bishops (3) and knights (3) |

Each indicator requires three contributing games. Tendencies also require 20 eligible moves, and quality rates require five. A dash marks insufficient data. The chart only closes a polygon when all its axes are available. Changes are in percentage points. Quality comparisons include ties and exclude tendencies. These measures depend on sample size, opponents and engine depth. They describe the selected games and do not estimate Elo or personality. A move can contribute to several indicators.

## v6.0 · Train → Grandmaster Academy

| Program | Focus |
| --- | --- |
| Mikhail Tal | Attacking creativity and the return on a sacrifice |
| Bobby Fischer | Precision and calculating forcing replies |
| Garry Kasparov | Initiative and active outposts |
| Anatoly Karpov | Restricting counterplay and planning |
| José Raúl Capablanca | Endgames and simplification |
| Magnus Carlsen | Converting small advantages |
| Tigran Petrosian | Defense and preventing threats |
| Paul Morphy | Development and open lines |

- **Exercises** combines the 20 existing Tal studies with 28 new multi-move exercises. You play the featured side and the board supplies the recorded replies. A different legal move may also work. Use Stockfish to examine your idea.
- **Games** offers two model games per program. Replay the moves, save notes shared with **Train → Master games**, and mark a game studied when ready. Twelve additional scores bring the full library to 29 games. Each score includes a source link. The scores and original exercises work offline. Opening an external source requires a connection.
- **Openings** gives you two lines per program drawn from those games, including the color to practise. Add one to your repertoire and select **Practise this line**. Matching main lines already saved for that color are reused.
- The dashboard shows independent matches, due reviews, studied games and saved openings. Existing Tal results carry forward. New Academy exercises enter the Tactical Studio review schedule once attempted. The [v5.7 intervals](UPDATE-v5.7.md) still apply.

## Data and regression checks

The same IndexedDB store and backup version 2 are used. A v1 or v2 backup without Academy data gets an empty program selection and studied-game list. Notes, repertoire, reports, Tal progress and Tactical Studio schedules continue to use their existing fields. Personal Chess DNA is calculated locally in a worker from the current games and reports. Appearance preferences remain device-local. Keep the pre-upgrade backup if you plan to roll back.

The Node suite checks both player colors, forced mates, partial and stale reports, legal recommendations, eligibility thresholds, comparisons, all new positions and opening lines, legacy state, review scheduling and encrypted backup recovery. The production check validates the engine, all 264 piece images, license files, the DNA worker and study bundle in the offline cache.

For browser regression tests, run these commands from the project root after building. The scripts serve the production files under a temporary subpath and use an isolated Chromium profile. They do not access your personal workspace.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 scripts/check-tal.py
python3 scripts/check-tactics.py
python3 scripts/check-development.py
```

The development suite uses deterministic test positions and reports to check the charts and navigation. It also runs the packaged Stockfish worker on a short game while offline. It checks mobile navigation, six viewport widths from 320 to 1440 pixels, a multi-turn drill, replay, shared notes, opening practice, a v5.7-style restore, a self-review edit and an offline reload.
