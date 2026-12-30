# Chess Desk 7.4 · Training guide

Update the installed app while online with **Check update** and accept the reload. Keep the existing site, browser profile and site data. Export a backup from **Workspace → Settings & backups** before updating. Once the new offline cache is ready, all four modules work locally.

## Defensive Training · 7.1

Open **Train → Defensive Training**. Choose a theme, read the threat and play the defensive line from your side. Use **Show line** to inspect each move, including the opponent’s reply. There are 13 built-in drills. The historical positions use the game scores credited in the local master collections. Their training lines can differ from the moves actually played.

**My games** gives you the first decision from a saved report where you were in check, allowed mate, exposed material, faced a forcing reply or lost ground from an inferior position. Treat these labels as review suggestions. A clean solution requires the complete target line with no errors, hints or reveals. Retrying starts a new attempt.

Select **Defend against Stockfish** from a lesson to try any legal move against the local depth-10 engine. Play until the game ends or you and Stockfish have each played four moves. A win or draw succeeds. At the checkpoint, staying within a pawn of your starting evaluation or reaching at least equality succeeds. An opposing forced mate fails. Escaping an initially forced mate counts as a rescue. The score display uses White’s perspective. Repetition counts from the diagram. Live results are tracked separately from lesson scores.

## Visualization · 7.2

- **Square finder** hides coordinates and asks for a sequence of squares.
- **Disappearing pieces** asks you to find the pieces that vanished, in any order.
- **Position memory** asks you to recall individual pieces from a sparse diagram. Selections stay hidden until the final answer.
- **Blindfold** shows the moves one at a time. Start from the initial position and keep track of the pieces mentally.
- **Mental calculation** asks you to follow a line on a stationary board and find a specified capture in the resulting position.

Use either board orientation. Choose a level or let **Auto** advance after three correct exercises in a row at one level. Turn off timed previews for untimed memory practice. On the board, use a tap or arrow keys and Enter.

## Puzzle Rush · 7.3

Choose **My games** or **Master games**, then a 3-minute, 5-minute or Survival round. A Survival run ends at three misses. A round also finishes when the deck is exhausted. The clock keeps running if the app is hidden. Use **End round** to save a partial score before leaving. An active round does not resume after navigation or a reload.

Match each move of the stored Stockfish line to earn one point. Replies play automatically. Another legal move may also be good. Difficulty is a rough ordering by line length and the nature of the first move. Puzzles do not repeat during a round. Each miss or skip resets your streak and saves the puzzle in **Try again** until solved without help. The app keeps the latest 100 distinct misses, the last 60 results and separate best scores for each format and source.

Personal puzzles and defensive drills use the newest 100 games with matching reports across time classes. The app uses player turns with an evaluation loss of at least one pawn or a missed or allowed mate. It requires legal engine moves and removes duplicate positions. If no puzzles appear, go to **Home → Personal coach → Analysis → Queue sample**. Let analysis run on Home or Personal coach. The 88 master puzzles are available immediately, with Stockfish 19 Lite reference lines from the bundled games.

## Middlegame Strategy · 7.4

Choose **Jobava London**, **Vienna Game** or **Modern Defence**. Each has four illustrative positions. Read the question, compare two plans and play the selected idea against an example reply. Expand **How to reach this position** for the move order. A thirteenth lesson uses Reshevsky–Petrosian, Zürich 1953, for a positional exchange sacrifice. The exercises teach a specific plan. They do not claim that every other move is inferior.

## Storage and testing

Attempts, completed rounds, personal records and the review queue are stored with the account in IndexedDB and included in JSON backups. The latest 1,500 attempts across the four modules are retained. Earlier backups open with an empty training history. Changing the username resets account-specific progress, so export a backup first. Training does not alter the result of an imported game.

Run these checks from the project root using Node 22. The browser checks require Python, Playwright and Chromium. Set the CHROMIUM environment variable if using an installed executable. The scripts use isolated profiles and synthetic game data.

```sh
npm ci
npm test
npx tsc --noEmit
npm run build
python3 scripts/check-training.py
python3 scripts/check-mentor.py
python3 scripts/check-ratings.py
```
