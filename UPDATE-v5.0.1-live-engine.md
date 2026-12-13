# Chess Desk — v5.0.1 Live Stockfish module patch

Base: v5.0, including compatibility with the separate repertoire responsive layout fix. The global header remains V5.0.0; the Stockfish analysis card identifies the update as `Live analysis v5.0.1`. No version, package, storage, service worker or repertoire files are overwritten.

## Install
1. Export a JSON backup and finish any active analysis.
2. Upload the six files in this ZIP to the existing repository, preserving `src/` and `tests/` paths. Commit `Improve Stockfish live position analysis v5.0.1`.
3. Confirm the build AND deploy jobs finish successfully. In Chess Desk, check for an update and apply it; do not clear storage.
4. Open Review > Stockfish analysis, select a completed game and verify the `Live analysis v5.0.1` label. Automatic evaluation is enabled by default. Use depth 10 initially; it starts after a 300 ms navigation debounce. Turn it off or press Stop to suspend automatic searches. Use Evaluate this position for an explicit search. The suggested line appears directly below the board and in the original evaluation card.

## Behavior
- The engine evaluates a position on selection, unless an adequate stored or cached evaluation exists. A short pause after navigation prevents most unnecessary searches. Obsolete workers are terminated; results are keyed by exact FEN, engine version and requested depth. Only exact UCI scores are displayed; search-in-progress scores are provisional.
- The bounded 240-entry in-memory cache is reused across positions and manual scans in the Engine view. It resets when the Engine view unmounts or the page is refreshed. Persist a full/partial report via Analyze game > Save report as before. Individual live results do not change persisted reports or populate the full-game evaluation chart by themselves.
- White-perspective score stays consistent when the board is flipped. The evaluation bar clips at ±8 pawns; it is not a probability. Best-move arrows require a legal UCI move and follow board orientation. No arrow for terminal positions or missing continuations.
- Existing manual full-game and quick-position controls, saved reports, review candidates, offline engine assets and backups are retained. Manual analysis pauses auto evaluation. Stop also disables auto mode until re-enabled. Errors include a retry control. The patch does not change the underlying Stockfish binary; if the worker or WASM fails to load, capture the exact error shown.

## Regression/acceptance
- New model/controller tests: `node --test tests/live-engine.test.mjs` (8 passing locally). Full baseline suite with new tests: 101 passed, 1 failed (Lucide unavailable), 4 skipped (missing dependencies) when CI env was unset. The dependency-independent tests passed; local build blocked before Vite by missing Stockfish package. TSX syntax transpilation passed; no full type-check or actual browser integration was performed.
- On Android and desktop: select a completed game; confirm evaluation, actual depth, SAN continuation and arrow. Advance/rewind rapidly; confirm no stale results. Flip board; arrow and bar should reverse orientation. Revisit the position; verify reuse. Change depth; verify new search. Turn off automatic evaluation and use quick evaluation. Stop during a search. Run a 40/80-ply scan, save, refresh and verify report. Test offline after cache preparation. Confirm prior repertoire layout fix remains intact. If an engine error appears, use Retry and record the message. Confirm both themes and reduced-motion settings.
