# Chess Desk v2.6.0 — combined v2.5/v2.6 release

Base: accepted v2.4.1 combined Stockfish/Weakness Intelligence release. Apply this patch once to that version. No npm dependency additions, IndexedDB database version change, or JSON backup version change. Older backups get a null training plan; all existing state is preserved on migration. No live repository changes are made by this package.

## v2.5: Personalized training
- New Training tab, scoped to selected time class and date range; opening recall is drawn from the entire repertoire.
- Uses saved valid Stockfish reports (your moves only, White-perspective scores converted to mover loss, mate excluded), timeout losses, opening results with >=5 games, completed review tags, and due/new opening lines. A report can be partial; it only covers available positions. No automated Chess.com accuracy estimate or diagnosis.
- Choose 10–120 minutes/day and 1–7 consecutive local calendar days. One task per day, rotating priorities. Includes evidence, concrete exercise, target, links to games/modules, reflection, completion/reopen and a D3 completion chart.
- One active saved plan; replacing it requires confirmation. Export before replacing if you want to retain past plans. Completion is self-reported; planned minutes are not actual elapsed time. No scheduled push notifications. No automatic game-playing or assistance during live play.

## v2.6: PWA and reliability
- Service worker update prompt rather than automatic reload; explicit update check, online/offline status, save status, and retry after failed writes. An update is disabled during sync, restore, modal editing, and on the Engine tab. Save all other drafts before reloading. The first transition from the old auto-update worker may still reload; export and save before deploying.
- Local engine JS/WASM and app shell remain in Workbox precache. Offline availability requires a successful online installation/cache preparation. Chess.com synchronization requires internet. Post-build check fails if manifest, engine assets, or precache references are missing.
- IndexedDB write queue; restore validates the backup, confirms replacement and displays contents, stores the previous persisted state as a recovery snapshot atomically with the replacement, and rereads the restored state before displaying success. Settings separates backup restore from monthly archive import. Export the recovery snapshot if needed. Only one recovery snapshot is retained; subsequent restores replace it. Export a separate JSON backup first. Browser storage can be evicted; use regular exports and one active editing tab. Multi-tab concurrent editing is not synchronized.
- Visible keyboard focus and mobile-friendly status strip.

## Installation
1. Export a v2.4.1 JSON backup; save all reports and close other tabs.
2. Upload the patch files at repository root, preserving paths, commit and check Actions. No need to upload v2.5 separately. Do not delete the repository or site data.
3. Open the existing URL. Look for V2.6.0 and Training. If the previous service worker is still active, close other tabs and reopen online, or use Check update once available; do not clear data.

## Acceptance tests (browser)
1. GitHub Actions passes npm test, build and post-build asset check; V2.6.0 loads.
2. Existing games, repertoire/recall, engine reports, reviews, analytics and weakness tab retained.
3. Training recommendations show evidence and respond to time class/date filters; empty samples do not invent weaknesses.
4. Save a 5-day 25-min plan, mark task complete, add reflection, reopen it; refresh and verify. Replace plan only after confirmation.
5. Saved Stockfish report generates engine recommendation only when qualifying comparisons exist; stale reports ignored.
6. Backup includes plan; restore in test browser profile, refresh, compare counts and notes. Export pre-restore recovery snapshot. Reject malformed backup without replacing data.
7. Verify Save status, retry on a storage error if reproducible. Do not deliberately corrupt primary browser storage.
8. Install on desktop/Android; check navigation and responsive layout.
9. After online cache preparation, disconnect internet and reload; navigate existing games, repertoire, Training, Engine; evaluate a completed game position offline. Sync should report connectivity failure, not lose data.
10. Deploy a later update in a test branch/site if possible: waiting worker prompts; reload only after accepting, with no loss of saved data. This needs a subsequent deployment and cannot be fully tested on the first transition alone.

## Local validation
46 tests passed; 3 dependency-based tests skipped when CI was unset (real Stockfish smoke test and two Chess.js tests). In CI, engine/dependency tests are expected to run. TypeScript transpile syntax check: 13 files, zero errors (not full type checking). A production build was attempted and failed at prebuild because Stockfish was not installed; registry installation timed out locally. Post-build check has not run against a real dist output. Browser and actual IndexedDB tests are outstanding; storage regression uses a transaction simulator. GitHub Actions is the next production validation.
