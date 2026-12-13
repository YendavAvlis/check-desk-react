# Chess Desk 4.4.0 — Grandmaster redesign

Combined implementation of the five redesign milestones (4.0–4.4). Start from the accepted 3.5.0 repository. Export a normal JSON backup first. Upload the patch contents at the repository root, preserving folder paths, and commit. Existing data, the IndexedDB database/store/key/version, the backup schema (version 2), and engine files are unchanged. The patch does not require new dependencies. GitHub Actions installs the existing dependencies, runs the tests, builds the app and checks the generated PWA assets as before.

## What changed

- Grandmaster forest/charcoal/gold design tokens, optional ivory and OLED themes, sage/classic boards, reduced motion (also honors OS preference). Native CSS/WAAPI/React and D3, no Motion/Radix/Lucide dependency added.
- Five navigation groups: Home, Review, Train, Insights, Workspace. Expandable/collapsible desktop navigation; fixed mobile bottom navigation and submenu sheets. Existing Advanced section buttons remain available; grouped routes open the correct section directly. Ctrl/Cmd+K opens a module and game search palette. Search can also be opened with the header button.
- Overview has nine independently hideable/reorderable sections, including active training plan progress and derived achievements. Customize dashboard allows keyboard-operable up/down buttons instead of drag-and-drop. Preferences are stored in localStorage under `chessdesk-ui-v4`; they are device-local and intentionally not part of version 2 backups.
- Page/dialog/card entrance effects, button feedback, integer metric transitions, chart fade and highlights, shared piece-motion hook for replay, engine, advanced exercises and repertoire trainer. Ambiguous position changes snap immediately; promotion pieces appear immediately. The animations do not alter legal move handling or engine logic. Multiple automatic moves may animate simultaneously. Replay includes play/pause, arrow keys, expansion and flip.
- Interactive rating chart with last 20/50/100/all range, hover crosshair, click/keyboard selection, accessible slider and selected-game review. Opening score bars drill down to recent matching games. Existing heatmap, engine evaluation and repertoire tree interactions remain. This is range selection, not continuous zoom/brush or drag-to-resize panes.
- Achievements use official Rapid peak, verified local review status, distinct solved puzzles, successful endgame attempts, perfect recall streaks and logged study dates. No fabricated numbers or play streak pressure. Mobile game lists become readable two-column cards.

## Validation

`node --test tests/ux.test.mjs` — 9 new checks passed. `npm test` — 63 passed, 3 dependency errors (Chess.js/Stockfish missing), 1 dependency-based skip, 67 total. `npm run build` could not proceed because the Stockfish package is absent in the local environment. TypeScript transpilation syntax/import check is not full type-checking or a Vite production build. No browser/device UI or PWA test was run here. The original dependency tests remain in CI and should pass once dependencies are installed. If deployment fails, send the exact error before applying other changes.

## Browser acceptance checklist

1. GitHub Actions succeeds; version 4.4.0 appears. Export a new backup and compare game, review, repertoire, engine and training counts against the pre-update backup.
2. Desktop: collapse/expand sidebar; navigate to all ten former tabs and nine Advanced sections. Verify mobile bottom navigation can open every module and close using the close button, overlay or Escape.
3. Customize dashboard: hide, reorder, re-enable sections and reset; refresh and verify persistence. Changing appearance must not change game/review data.
4. Switch Grandmaster, Ivory and OLED; check contrast in charts, forms, dialogs and boards on desktop and Android. Verify reduced motion both via app setting and OS setting.
5. Ctrl/Cmd+K or Search button opens palette; search for an opponent and open a completed game review; Escape closes the palette.
6. Review: navigate, play/pause, scrub, flip, expand and use arrows. Verify castling, captures, promotions and saved review persistence. Check piece motion with reduced motion disabled/enabled.
7. Repertoire practice: correct/incorrect moves, hints, promotion chooser and repetition records remain functional; validate auto opponent response. Engine scan, cancel, save report and reload. Verify puzzle/endgame practice.
8. Rating chart: select ranges, click/keyboard-select points or use slider, open selected review. Opening score bars show matching opening/color games; verify with filters and empty datasets.
9. Achievements: use actual stored records; no credit solely for reference rating or target. Check daily training progress reflects the existing saved plan.
10. Settings: export and restore the v3.5 backup using a separate test browser profile; verify IndexedDB persistence and recovery snapshot. Test encrypted sync if configured.
11. Install and update the PWA; wait for offline cache preparation, disconnect network, refresh and verify local views and Stockfish. Reconnect and sync Chess.com. Check that engine/Advanced tabs and unsaved dialogs still block the application reload prompt.
12. Verify all other v3.5 features (opponent preparation, transpositions, master library, weekly report, forecasts, CSV export).

## Scope notes

This is a cohesive source-level redesign, not a browser-validated release. The optional v3.2 server and scheduled reporting behavior are unchanged. Custom draggable panels, continuous chart brush/zoom, animated arrows, move audio, onboarding tour, and full visual regression screenshots are not included. The underlying app's existing tab navigation still unmounts local drafts and stops page-bound sessions; save before changing modules. Preferences may be lost if browser site data is cleared; game data backup works as before.
