# Chess Desk v2.2 — Opening Repertoire Intelligence

Base: accepted v2.1 plus explicit `./analytics.tsx` import fix. No new npm dependencies. This release adds a Repertoire Lab underneath the existing repertoire cards; all existing tabs and controls remain.

## Upgrade (GitHub Pages)

1. Export a JSON backup from the existing app and keep it outside the browser.
2. Upload the patch contents into the repository root, preserving `src/` and `tests/`. Replace only files with identical paths. Do not delete any files, remove the existing `.github` workflow, or change the hosting URL.
3. Commit `Release v2.2 - Opening Repertoire Intelligence`. Check Actions for all tests and Vite build, then reopen the app. The header should show V2.2 (close/reopen the installed app if it is still on the cached release).
4. Verify counts of games, reviews, repertoire and study sessions before starting new training. Keep the original backup.

## New features

- Variation library: add, edit, delete complete SAN/PGN lines and plans under an existing opening. Use one entry per alternative main line. Invalid or nonstandard starting positions are rejected; Chess.js handles legal moves. A separate main-line edit remains on the original repertoire card.
- Optional starter library: 12 example lines across Scotch (3), Caro-Kann (5) and QGD (4) when the original opening IDs exist. Click **Add starter variations** in the selected opening. Existing lines are not overwritten; identical legal move sequences are skipped. The starter lines are examples, not engine-certified best play.
- D3 variation tree: shared move-order prefixes, numbered SAN moves and selectable nodes. Scroll horizontally for long lines. A branch node opens a saved line through that node, not an independent editable game position. The complete line selector resolves ambiguous/shared terminal nodes.
- Recall trainer: choose a line, switch to Recall trainer, select your piece and legal destination. The opponent plays the saved response automatically. Wrong legal moves are counted without advancing. Illegal destinations do not count as recall errors. Promotion chooser, board flip, hint and restart are available. A different legal move is not necessarily bad chess, merely not the saved move. Save completed attempts explicitly; abandoned/restarted attempts are not recorded.
- Spaced review: a perfect completed attempt advances the interval to 1, 3, 7, 14 or 30 days (capped); any wrong move or hint resets the perfect streak and schedules a retry in 10 minutes. New and due lines appear in the queue. Due times use the device clock. This is a simple rule-based scheduler, not a validated memory model. Practice early if desired; each perfect completion advances the streak. No notifications or background scheduling.
- Exact move-order coverage: match parseable standard-start PGNs by color and full SAN prefix; count each matching game once in the overall coverage. Per-line W/D/L and score can overlap. Unparseable/custom-start PGNs are excluded and counted separately. Filtered games are determined by existing time-class and date filters. Different move orders/transpositions may be missed; short lines may inflate apparent coverage. The original cards still use name matching. Unmatched opening groups are review candidates, not proof of weakness.
- Review linked games using the existing game journal. Study session logging and original analytics remain unchanged.

## Persistence

Same IndexedDB database/store and backup version 2. The optional `variants` and `training` fields live inside repertoire entries; legacy backups need no schema conversion. Current backup migration validates the new fields and preserves them. Training tracks aggregate totals and the latest 20 attempts per line; changing its canonical move sequence or training color invalidates the old schedule and the next completed attempt starts fresh. Deleting a variation removes its recall history after confirmation. No change to the existing restore UI or persistence error handling. Export backups for transfer to another device; no cloud sync for local reviews/training.

## Acceptance tests

1. GitHub Actions passes tests/build and V2.2 loads.
2. Previous game/review/study/repertoire counts and analytics remain intact.
3. Add starter variations for the three openings; repeat without duplicates.
4. Add/edit/delete a custom variation and reject an illegal move sequence.
5. Select variation from D3 tree and replay moves; check mobile scroll and board orientation.
6. Recall trainer: play correct and incorrect legal moves, inspect auto-response; test illegal move and hint.
7. Save perfect and imperfect attempts, verify next review and no double-save; restart a new attempt. Test promotion if a custom line includes one.
8. Refresh and verify variation, history, next due time and the due queue.
9. Verify coverage, samples and W/D/L with known matching PGNs and filters; review a linked game.
10. Export/restore v2.2 JSON using a separate browser profile; check new fields and existing data. Install/update PWA and verify offline after successful online load.

## Validation status

22 data/regression tests passed locally; 1 dependency-aware chess.js legality test skipped because registry DNS failed (`EAI_AGAIN`). It runs after npm install in GitHub Actions. TS/TSX syntax transpilation passed, not full type checking. Production bundling, UI interaction, browser persistence and offline tests remain for deployment acceptance. No live repository changes were made. Stockfish and evaluation-based classifications remain planned for v2.3+.
