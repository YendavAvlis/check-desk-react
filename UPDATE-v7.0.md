# Chess Desk 7.0 · Personal coach

This release combines v6.12 through v6.18 and v7.0. It keeps the existing single-account workflow. Changing the account in Settings still clears account-specific progress.

## Install over v6.11.2

1. Export a JSON backup from **Workspace → Settings & backups**. Keep the same browser profile and site URL.
2. For the update ZIP, merge the extracted files into the existing project root next to `package.json`. Keep directory names and replace matching files. For the full source ZIP, use the contents of `chess-desk-react/`, including the hidden `.github` folder. Use one ZIP.
3. With Node 22 run `npm ci`, `npm test`, `npx tsc --noEmit`, then `npm run build`. The existing Pages workflow deploys the source when you push to main. Keep backups and personal books out of the repository.
4. Open the deployed app online. Use **Check update** and accept the reload. Let offline preparation complete before disconnecting. Preserve site data.

## First practice session

Open **Home → Personal coach**. Select Rapid and the last 10 games. In **Analysis**, use **Queue sample** to process games already saved on this device. Start with battery saver. Stay on Home or Personal coach until the first report completes. Open **Today** to review up to three key decisions per analyzed game. Choose a practice duration of 15, 30 or 45 minutes, start an exercise with the arrow and tick completed activities. Progress is organized by local date and time class. **Daily coach** retains its existing scheduled plan.

### Automatic game analysis · v6.12

- New games from Sync Chess.com with PGNs are queued automatically. Use the switch in Analysis to disable future additions. Backdated imports can add many games. Pause, skip, retry or clear pending work there. Existing matching reports, including partial reports, are preserved. Use manual Stockfish analysis to replace one.
- Only completed games with a PGN result and up to 600 half-moves qualify. Each successful report is saved automatically for use throughout the app. A failed search pauses the queue. A malformed game gets a separate retry entry.
- Battery saver requests depth 8 and one line, with a short delay between positions. Turn it off for depth 12 and two lines where possible. The optional deep pass requests depth 19 for both sides of up to three player decisions with a missed or allowed mate or a drop of at least half a pawn. These are selected at the initial depth. Displayed recommendations can change with depth. The main report depth is the initial search setting. Individual evaluations retain their actual depths.
- Analysis runs locally, one game at a time, on Home and Personal coach. It pauses while hidden, during sync or restore, on other screens and during a coach board exercise. Every four positions, at the end of the initial pass and after each deep search, the current game gets a local checkpoint. A few positions may be repeated on resume. Altering the search settings restarts the current game. The queue travels in backups. The in-progress search checkpoint stays local.

### Patterns and training effectiveness · v6.13

- The coach samples the latest 10, 20, 50 or 100 games in the chosen time class, independent of the Overview date filter. A worker processes that sample separately from the board. Only matching engine reports supply evaluations. See the number of analyzed decisions above the panels.
- Patterns are based on player turns that lose at least one pawn of evaluation or give up a forced mate or allow one. A match to the engine’s preferred move is excluded. A move can carry several tags. For example, an immediate recapture costing material and an exposed piece can refer to the same decision. Tags are prompts for review. They cannot establish intent or prove that a sacrifice was unsound.
- **Why this move?** shows the change from your side, a legal engine reply when available and a short comparison. The explanations use local rules and verified moves. In retry drills, legal alternatives can earn credit after a fresh depth-10 comparison. A prepared opening exercise scores recall.
- Trends compare errors per 100 analyzed turns in equal, non-overlapping sets of games. An odd oldest game is omitted from that comparison. After a coach drill, compare the same pattern before and after the first recorded attempt. Gaps mean missing evidence. These comparisons are descriptive, especially when time controls, report coverage, depths or opponents differ.

### Clock · v6.14

Only supported live-game PGNs containing usable [%clk] comments and a simple base or base-plus-increment time control contribute. Elapsed time is the same player’s previous clock plus increment minus current clock. Missing stamps interrupt the calculation. Daily games are excluded. Fast moves take at most three seconds outside pressure. Pressure starts at 10% of the initial time or one minute, whichever is smaller. Select a move on the chart or slider and inspect the values in the table.

### Conversion · v6.15

One qualifying player turn with a two-pawn or greater engine advantage, or forced mate, is enough to include a game. The conversion rate is actual wins divided by qualifying games. Draws and losses are separate. A strong evaluation is no guarantee of winning. Replay the largest drop from a qualifying position against Stockfish at depth 10. Choose a five-move checkpoint or play to the end. The checkpoint counts a win or a retained advantage of at least 1.5 pawns or forced mate. Practice does not modify your game result. Repetitions count from the exercise start.

### Openings · v6.16

The coach combines your saved repertoire with the built-in book and looks for position-based departures through move 15. It distinguishes your departure from an opponent’s surprise and ranks repeated gaps using appearances, losses and flagged responses. A departure alone is not a mistake. Train a prepared reply or compare an unprepared position against Stockfish.

### Mindset · v6.17

Review score by local end time, after consecutive losses and by position within a session. A gap over 45 minutes starts another session. Imported times may be approximate. Optional mood and concentration check-ins are editable and removable. A recent run of two losses or four games can trigger a break suggestion. Use the switch to disable it. No diagnosis or causal inference is made.

### Roadmap · v6.18 and Personal coach · v7.0

The roadmap shows suggested priorities through 2,000 and the gap to your own goal. Your current objective adapts to the most frequent flagged pattern. The sample and matching game reports determine recommendations. If evidence is thin, the coach offers general practice. Focus mode hides navigation and rating distractions during practice. Use **Exit focus** or Escape to return.

### Data and recovery

Sync history keeps the last 30 sync outcomes and distinguishes archived ratings from official statistics. Existing archive fallback and notification timing are retained. A dismiss control clears the current notice. Up to three automatic local snapshots preserve the state before the first write of a day. Find export and restore under **Workspace → Settings & backups**. Restoring requires confirmation and preserves a pre-restore copy. Local snapshots share the app’s browser storage and cannot survive clearing site data. Continue exporting regular backups. Check-ins, up to 2,000 recent coach attempts, and 120 recent daily progress entries are included in saved state. Old v1/v2 backups gain default coach settings on import. Do not import a newer backup into an older app if you want to retain new fields.

## Testing

After building, run `python scripts/check-mentor.py` and `python scripts/check-ratings.py` with Playwright and Chromium installed. Set `CHROMIUM` to the browser executable if needed. Tests use an isolated profile, synthetic games and simulated Chess.com responses. The coach browser check runs the real bundled Stockfish engine and loads offline under a Pages subpath. The personal PDF is never supplied in either ZIP.
