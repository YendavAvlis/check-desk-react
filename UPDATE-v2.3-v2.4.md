# Chess Desk 2.4.1 — combined v2.3 engine + v2.4 weaknesses

Install this single patch over v2.2 or v2.4. It includes the v2.4 weakness module plus v2.3's Stockfish integration; no separate patch order is needed. Export a JSON backup first. Upload the patch contents (not the containing folder) preserving paths, commit, and check Actions. No deployment workflow replacement is necessary. Existing IndexedDB and backup version remain 2. Older backups get an empty engineReports map; new reports are included in JSON exports. Changing account clears engine reports. The previous v2.1 import fix remains included.

## Engine
- New Engine navigation tab; select an imported completed game with PGN, using the shared time/date filters.
- Analyze the selected position (quick, unsaved) or the game from the start up to the chosen ply limit (20/40/80/160/600); choose depth 8/10/12/14/16. Cancel with Stop; leaving the tab or changing games stops the worker. Completed partial results can be saved explicitly.
- Evaluation is White-relative; PV is displayed as SAN when possible. D3 chart is clickable, clipped at +/-8 pawns. Game replay, board flip, suggested lines, and review links.
- Review candidates use positive centipawn loss from the mover's perspective; mate transitions are excluded from the mean, and heuristic thresholds are not official Chess.com accuracy. The existing Weaknesses page still uses its own independent heuristics, not saved engine reports. No live-game assistance.
- Save report stores it in the existing local state and backup; one report per game. Quick evaluation is not persisted. Partial reports are marked. A different PGN invalidates the matching report. The scan uses FEN positions, not full prior repetition history; engine scores are depth-dependent and may differ across runs. Local engine results do not prove a move is a blunder.

## Engine distribution
Stockfish.js 19.0.2 lite single-threaded (GPL-3.0), pinned in package.json. npm predev/prebuild copies only the worker JS/WASM and license into public/engine. Vite PWA precaches those files. No cross-origin isolation or remote engine service required. The pinned package includes other engine flavors, so dependency installation is larger than the app's deployed engine. Corresponding source: https://github.com/nmrugg/stockfish.js/tree/v19.0.2 ; release: https://github.com/nmrugg/stockfish.js/releases/tag/v19.0.2 . GPL notice and source links also copied into the deployed app. Use only for completed-game study.

## Acceptance checks
1. Actions passes all tests and build; header V2.4.1, Engine and Weaknesses tabs visible.
2. Existing games, reviews, repertoire and analytics retained.
3. Engine starts and returns a score and legal PV for a completed game at depth 8.
4. Scan 20 plies, chart shows 21 positions (or all positions for shorter game), click plot to inspect the board.
5. Stop mid-analysis; no late results or stuck running state; start another game.
6. Black and White perspectives: evaluation favors White when positive, loss candidates use your own color.
7. Save a partial/full report, refresh, confirm same report; export and restore backup in separate browser profile.
8. Weakness filters, material/timeout signals, review queue and export operate independently.
9. Offline after successful PWA cache/update: reopen and analyze a cached game. Test Android at depth 8 before higher depth.
10. Existing self-review, sync and opening trainer remain operational.

Local validation: dependency-free tests and mocked UCI tests; npm registry DNS inaccessible, so real engine, Chess.js legality, Vite production build and PWA behavior require GitHub/browser verification. No change has been pushed to GitHub.
