# Chess Desk v2.1 — Performance intelligence

## Updating the existing GitHub Pages site
1. In the deployed v2.0 app, export a JSON backup from Settings.
2. Upload the contents of `chess-desk-v2.1-patch.zip` at the **root of your existing check-desk-react repository**, preserving folders. Overwrite matching files; keep all other files, especially `.github/workflows/pages.yml`.
3. Commit to `main`; the existing Actions workflow runs the tests, builds and deploys. Do not change your Pages source or repository URL.
4. Once deployment is green, close old app tabs, reopen the site, and refresh if the service worker still serves v2.0. Check that the header says V2.1. Do not clear browser storage or uninstall the PWA to update it.

The complete source ZIP is an alternative, but the patch is sufficient for an existing v2.0 installation. No new npm dependencies, database name, object store, storage key or backup schema changes. The internal backup format remains version 2 deliberately; existing backup names and imports still work. Data remains local to the same origin and browser profile. Export a backup before updating.

## New Analytics tab
- Existing shared time-class/date range filters plus color, opponent rating gap, review status and opening/ECO search.
- Score, first-to-last recorded rating difference, longest win/loss streak and review coverage.
- D3 rolling score (5/10/20/50 complete game windows), opponent gap comparison, interactive 7×6 weekday/time-block heatmap, score by color, accuracy by outcome, completed-review phase and weakness distributions, stacked opening outcomes.
- Opening rankings with minimum sample size, sorting, W/D/L percentages, review coverage, and opening drill-down; export the complete ranked table as CSV.
- Recent unreviewed loss queue opens the existing game review editor.

Score = (wins + 0.5 × draws) / games. Opponent gap is based on recorded ratings, not pre-game ratings. Heatmap uses local game END time, not starting time. Streaks and rating differences describe filtered records, not a full unbroken rating history. Accuracy is only from supplied values (0–100); unknown values are excluded. Review tags are self-assessments; no automatic chess engine evaluations. The minimum opening sample defaults to 5; the heatmap mutes counts below five. Opening labels are not normalized for transpositions. CSV includes all groups meeting the current minimum, not just the plotted ten. Filters are session-only UI state. Existing backup/restore behavior is unchanged as the user confirmed acceptance of v2.0.

## Verification
`npm test` — 12 tests pass (four original, eight new). TypeScript transpile syntax check of all seven TS/TSX files passed. A clean Vite production build and browser/PWA verification remain required: dependency installation could not be completed in this environment. No live account data was used to test calculations.

## Acceptance checklist
- [ ] GitHub Actions build and deployment green; V2.1 header.
- [ ] Previously imported games, reviews, repertoire, sessions and settings still visible.
- [ ] Analytics filters change counts; score matches (W + 0.5D) / N.
- [ ] Rolling window and heatmap selection/reset work; no-data states readable.
- [ ] Opening table respects minimum games and ordering; drill-down works.
- [ ] Accuracy excludes unavailable values; review coverage and tags match manual reviews.
- [ ] Review queue opens a game; marking reviewed updates counts and queue.
- [ ] Analytics CSV opens and contains the displayed filtered groups.
- [ ] Installed PWA updates and the Analytics tab works offline after successful caching.
