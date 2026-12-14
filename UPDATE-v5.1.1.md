# Chess Desk v5.1.1 — Unified Interactive Controls

Base: v5.1 Theme Studio. Extract the patch at the root of your existing `check-desk-react` repository, overwrite matching files and add new files. Commit and push; the existing Pages workflow installs, tests and builds. After deployment, open the app and apply its update. Export a JSON backup (and custom theme, if applicable) first. Do not clear browser data. The full-source archive is optional.

## What changed
- Shared `Choice` uses a native checkbox (or accessible switch role), full clickable label, Lucide icon, text and visible check indicator. Self-review tags become multi-select cards with selection count; mark-reviewed, dashboard layout, chart options and review filtering use compact checkboxes.
- Board coordinates, piece shadows, dragging and sounds, plus automatic engine analysis and best-move arrows, use switches. Volume is hidden when muted and its stored value is retained. Disabling automatic analysis still cancels the current live search.
- Shared `Segmented` uses native radio inputs with per-instance names, legends, Space/arrow-key support and exclusive selection. Applied to motion, custom theme mode, analytics view, rating chart range and forecast horizon. Long selection lists and navigation remain existing controls.
- All existing native range inputs use `Range` (board and engine timelines, repertoire confidence, volume, charts and analytics zoom). Native min/max/step, value, accessible names and handlers are retained.
- Controls use existing Theme Studio tokens, including on-accent foreground and muted text. No new dependencies, theme schema, preference schema, game data fields, backup format, engine behavior, board assets or PWA configuration changes. Reduced-motion rules suppress transitions; native focus and labels remain available.

## Tests
`npm test` runs the complete suite. `node --test tests/controls.test.mjs` runs the 10 targeted model/source regression tests. Local result: 128 passing of 133; four failures and one skip were dependency-related (Chess.js, Stockfish and Lucide packages not installed). All 10 new tests pass. TypeScript syntax transpilation reported no diagnostics; this is not a full type check. `npm run build` was attempted and blocked during existing Stockfish preparation (missing npm package). GitHub Actions must verify the production build and dependency-based tests.

Optional layout fixture: `python scripts/check-controls-layout.py` (requires Python Playwright and installed Chromium, e.g. `python -m playwright install chromium`; set `CHROMIUM_PATH` for system Chromium). It checks 9 presets and one representative custom theme at 320, 393, 768, 1440 CSS px, including overflow, touch target size, label click, Space, radio arrows, range arrows and disabled controls. 40/40 passed locally. The fixture uses actual CSS and representative DOM with placeholder icons; it does not mount React or test data persistence in a real app. `CONTROLS_SCREENSHOT` optionally saves the Terracotta example.

## Browser acceptance
1. Verify the v5.1.1 header on desktop, or package version/build if the mobile header hides the version.
2. Open a completed game, select multiple review tags, deselect one, save and reopen; existing review tags should remain selected and notes unchanged.
3. Open Board preferences; toggle each setting, mute/unmute audio and verify the previous volume is retained. Reload to check preferences persist. Test movement, audio, piece style and coordinates.
4. Toggle automatic analysis off while running and back on; check arrow toggle separately and verify full-game analysis still works.
5. Use Dashboard customization and unreviewed filters; verify checkbox state and order. Change chart display, moving average, target, rating range, forecast horizon and sliders; verify chart/replay updates and exports.
6. Switch all nine themes, test a saved custom theme and verify focus, hover, selected and disabled states. Test reduced motion, Tab/Space, radio and slider arrow keys. Check narrow mobile dialogs and keyboard focus. Large select menus remain native.
7. Test game data, backups, repertoire layout, offline PWA and engine behavior after the new cache is prepared. No browser-data reset is needed.

No live repository files were modified by this patch creation.
