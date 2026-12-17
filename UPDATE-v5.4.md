# Chess Desk v5.4.0 · Play like Tal

This update adds a self-paced training program to Chess Desk v5.3, including the v5.2 SVG preparation fix. No new application dependencies or hosted services are required.

## Apply the patch

1. Export a JSON backup from Workspace → Settings & backups on the device you use for Chess Desk.
2. Extract the patch at the root of the v5.3 project. Merge the folders and replace matching files. Keep the rest of the repository, including `.github/workflows`. The full source ZIP is an alternative and has a single `chess-desk-react` folder.
3. Run the commands below with Node.js 22. The existing GitHub Pages workflow also runs the tests and build when you push to main.

```sh
npm install --no-audit --no-fund
npm test
npx tsc --noEmit
npm run build
```

4. Deploy the contents of `dist` to the same origin and path. When using the existing GitHub Pages workflow, let it finish deployment. In Chess Desk, go to Overview, use Check update and accept the reload when ready. Keep your browser data.
5. Open Train → Play like Tal, the Overview training card, or search for Tal with Ctrl/Cmd+K. Wait for the offline cache to finish before disconnecting.

## Training workflow

- **Today** starts with Tal–Koblents, Riga 1957, after 14…Nd7. Play g6, h5 and Rxh5 as White. The board replies automatically. Tap, drag, use the arrow keys with Enter or type a legal SAN or UCI move. Try Think 3 min to lock the board for calculation. You can end the countdown early. Save candidate notes and work through six questions before sacrificing.
- **Positions** offers 18 historical exercises across 15 games and two illustrative patterns, the Greek Gift and an exchange sacrifice. The priority filter focuses on Koblents, Smyslov, Botvinnik (game six), Portisch and Larsen (1965). A completed run means reproducing the reference line. A hint or a different legal move makes the run assisted. Revealing the answer counts as an attempt without a match. Only completed or revealed runs are logged. The assisted state of a run is cleared when you retry or leave it.
- **Review a position** after finishing or revealing. Use the annotated line, replay the game, try an alternative on the board, compare your last different move and turn on local Stockfish. Scores use White’s perspective. A historical move can differ from the engine’s preference. The two illustrative lines show one possible defense.
- **Daily routine** has 15 minutes of puzzles, 10 of calculation, 10 of master study, 20 of rapid play and 5 of self-review. A single optional countdown uses elapsed wall time. Checking a block confirms its prescribed minutes in Study history. Unchecking removes that entry. A timer alone never awards minutes. Each local calendar day starts a fresh checklist.
- **Playbook** contains seven principles, 11 tactical themes, five books and seven replayable opening lines. Add a line to the existing repertoire to use its recall trainer. The program never overwrites your personal repertoire or your generated Training plan.
- **12 weeks** includes individual assignments and a seven-day D3 chart of Tal blocks. Mark the assignments at your own pace. The first unfinished week is highlighted.
- **Rapid 30** counts up to 30 distinct, completed games. Link a synced or imported rapid game, or choose White or Black against offline Stockfish with 10 minutes per side and no increment. The depth selector controls search, with no rating guarantee. Games pause on page hide or navigation in Chess Desk. Pause before closing the browser. Local practice games never enter account performance reports. Resignation counts as a loss after the first move. Local timeouts count as draws if the opponent has only a king or one minor piece alongside the king. This is a simplified practice rule. Use Self-review before Analyze. Unlinking an imported game keeps the original and its review.
- **Master games** retains Morphy, Capablanca and user imports alongside the 15 Tal games. Their sources are included with the scores. The Portisch game follows Tal’s [published annotations](https://dgriffinchess.wordpress.com/wp-content/uploads/2019/10/tal-portisch-2nd-match-game-candidates-quarter-final-bled-1965.pdf) through 27.Rxf6. The earlier source PGN ended at 23.b4.

## Storage and offline use

The IndexedDB database and version 2 backup format remain in place. Previous v1 and v2 backups open with an empty Tal workspace. JSON and encrypted backups preserve completed attempts, saved notes, timer, weekly progress, challenge games and the current practice match. Study minutes use normal session records. The active exercise records its position ID. An unfinished drill, an analysis variation, unsaved notes, checklist answers and the three-minute visualization countdown are temporary.

Changing account clears account-specific games, reviews, reports and Rapid 30, including its practice games, after confirmation. Export first. Device-local theme and board settings, including favorites, retain their existing behavior.

Installation and first build need network access for npm, pinned artwork and license downloads. After the service worker finishes installing, the training content, pieces and Stockfish worker run offline. Online play, remote sync and external sources require a connection. Existing piece licenses and usage limits remain in `public/piece-licenses/NOTICE.txt`.

## Regression checks

Run the commands above, then optionally run the production-browser suite with Python, Playwright and Chromium.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 scripts/check-tal.py
```

The script uses a disposable browser profile and local server under a GitHub Pages-style subpath. The optional CHROMIUM environment variable selects an existing Chromium executable. It checks offline reloads, interactive lines, hints, a legal alternative, keyboard moves, calculation lock, the Stockfish worker, the rapid clocks and journal, study logging, repertoire, legacy migration, JSON recovery, mobile navigation, the five sections at six widths, 22 piece sets, six boards and 17 presets plus a custom theme. Node tests cover the encrypted backup round trip, all lesson moves and clock edge cases.

Release checks use Chromium emulation. A real Android device, the live Chess.com account and the hosted GitHub deployment are separate checks.
