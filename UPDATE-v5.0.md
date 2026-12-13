# Chess Desk v5.0.0 — Analytics Intelligence Edition

Base: v4.5 (Grandmaster, Lucide, six SVG sets and board themes). Upload only the nine files in the patch, preserving paths. Export your current JSON backup first. Commit `Release v5.0 - Analytics Intelligence Edition`. The existing GitHub Actions pipeline installs dependencies, runs tests and builds the app, including Stockfish and piece preparation and the existing dist/precache checks. Reopen the PWA after the deployment succeeds and accept any update prompt. No storage reset, database migration, new dependency, workflow change, or manual asset preparation is needed. If the build fails, retain your data and inspect the Actions log; do not clear site storage.

## What's included

- v4.6: theme-aware responsive chart panels with CSS motion, reduced-motion support, keyboard interactions, data tables, export controls and near-full-screen modal chart expansion.
- v4.7: Elo series with trailing ten-record moving average, selected-sample peaks, target toggle, two range sliders for zoom/pan and review links; opening distributions with sorting and sample thresholds; recorded rating differences.
- v4.8: measured development radar, five heatmap measures, accuracy/opponent scatter, saved Stockfish centipawn-loss distribution, 84-day local training calendar.
- v4.9: shared color/result filters, opening and time-block selection, engine-loss bin selection, paginated matching-game drill-down, CSV and SVG/PNG export of each new panel. Images export plots, not entire cards; data tables and CSV expose the underlying rows. Native dialog expansion is not OS full-screen. Range sliders implement zoom/pan rather than freehand D3 brushing or wheel zoom.
- v5.0: nine panels in one workspace, existing parent time-class/date-range filters, classic analytics accessible via toggle; no changes to any data writes, backups, board assets, PWA configuration or engine execution.

## Definitions and limitations

Charts operate on the parent's selected time class and date range. Color, result, opening, heatmap time block and loss bin refine the game-based views. Opening/time selectors omit their own active filter so another selection remains possible; engine histogram omits the bin filter. The histogram includes only saved, matching Stockfish reports and own moves, excludes mates, and can contain mixed depths and incomplete analyses. Game scan reads matching saved reports in batches of five; it never starts Stockfish. A loss bin filters games containing at least one matching move. Its CSV/table contain all own-move rows for the histogram sample, not only bin counts. Recorded rating differences may span omitted games. An opening score uses wins + half draws, not win rate; top 12 displayed and all eligible rows exported. Missing accuracy is not imputed. Heatmap uses local end times, actual game counts, and available accuracy/opponent samples. Radar is not an Elo or chess-skill estimate: opening recall, personal puzzles and endgame rates are lifetime measurements, review and known timeout-loss evidence use selected games, and study activity uses 28 local days. Missing attempts are blank, not zero; a closed polygon requires all six metrics. Calendar counts retained recall history, completed tasks from the current plan and logged sessions; logged minutes are not estimated or double-counted from tasks. Daily puzzle history is unavailable in the v4.5 schema. Forecast is a linear extrapolation of up to 30 selected ratings, minimum 10; its ±RMSE band is descriptive historical residual spread, not a confidence or prediction interval. No positive slope means no projected time to an unreached target. Charts use local D3 and CSS variables. Only new panels have uniform export/expand controls; classic charts are preserved unchanged. UI state is temporary; no changes to backup format. No automatic report or cloud service is introduced.

## Acceptance checklist

1. Deploy successfully; confirm V5.0.0 header. Existing game count, notes, repertoire, engine reports and study progress unchanged.
2. Insights → Performance analytics opens Visual intelligence; Classic analytics still works. Parent mode/date controls work.
3. Elo zoom sliders, reset, average and target toggles, point selection, review link and recorded rating differences are correct.
4. Opening sort/minimum count and selection cross-filter other game charts and drill-down; clear selection.
5. Heatmap all five metrics, local time selection and sample sizes. Empty accuracy stays missing.
6. Accuracy scatter point selection/review, valid zero accuracy; missing values excluded.
7. Saved Stockfish report histogram counts own moves only, filters matching games by bin, ignores stale reports. No engine started merely by opening analytics.
8. Radar matches logged evidence; missing attempt values are blank. Calendar day selection matches saved session data.
9. Forecast requires >=10 ratings; no positive estimate for a negative slope; change horizon.
10. CSV opens correctly; SVG and PNG are readable, have theme colors and no external assets; tables paginate. Expand/close/Escape, review from expanded chart and keyboard controls work.
11. Mobile layout, Ivory/OLED/Grandmaster themes and reduced motion; six piece sets and six board themes; drag/drop and sounds still work.
12. Stockfish position/game review, backup export/restore (use test profile), PWA install, update and offline visuals after successful precache.

## Local verification

`node --test tests/visual.test.mjs` passes 12 targeted data tests. Full test suite: 98 total, 93 pass, 4 fail because Chess.js, Stockfish or Lucide are not installed, 1 skipped because dependency unavailable. TypeScript transpilation syntax diagnostics: zero (not a full typecheck). `npm run build` stops in the existing prepare-engine script because Stockfish files are missing in this environment. Full browser rendering, export rasterization, offline cache and GitHub Actions production build remain unverified. Test results are not acceptance claims. No direct repository edits made.
