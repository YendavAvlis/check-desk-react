# Chess Desk v5.3.0 — Premium Dark Theme Collection

Baseline: v5.2.0 plus `chess-desk-v5.2-svg-build-fix.zip`. Install by uploading the patch at repository root, preserving paths, committing, and confirming both GitHub Actions build and deploy succeed. Then use the app's Check update / Update available · reload controls. Export a JSON backup first. Do not clear site data. No new dependencies, workflow edits or database migrations.

## New themes and combinations

All original nine presets and the single custom slot remain. Grandmaster is the default only for new or invalid preferences; existing choices remain active. The eight new palettes preserve the proposed background, card, accent, text, muted, border and highlight HEX colors exactly. Secondary surfaces are derived as before; independent success/error colors are #A8DFC5 and #FFAAA9. Theme-aware charts use existing CSS variables and chart exports use computed colors.

| Theme | Background | Card | Accent | Piece | Board | Lowest checked contrast |
|---|---|---|---|---|---|---:|
| Obsidian Copper | #141211 | #211C19 | #E8AD83 | Maestro | Walnut | 6.89 |
| Nordic Frost | #111923 | #202C3B | #9CC8EF | Fresca | Midnight | 6.29 |
| Deep Ocean | #081C23 | #112D36 | #67DFD3 | Cardinal | Grandmaster | 6.58 |
| Graphite Lime | #121416 | #222629 | #C4E879 | Staunty | Tournament | 6.80 |
| Royal Violet | #161224 | #251E39 | #C2A8FF | Celtic | Royal | 6.75 |
| Bordeaux | #1C1017 | #301C27 | #F0A3B5 | Monarchy | Royal | 6.63 |
| Mocha Night | #1B1715 | #2C2420 | #E5C394 | Tatiana | Walnut | 6.35 |
| Cyber Dusk | #0C1120 | #1A2239 | #7CE0FF | Spatial | Marble | 6.55 |

Workspace → Settings & backups → Appearance / accessibility → Theme Studio: choose All, Dark, Light or Favorites. Press a theme tile to preview, heart to toggle favorite (does not apply the theme), and Apply theme to commit. The custom slot is eligible for favorites if valid. Existing custom JSON import/export is unchanged. Favorites are device-local in the existing `chessdesk-ui-v4` preferences, not game backups. In Chess Piece Studio, choose a coordinated combination and Apply selection to change all three together. Other board settings stay intact.

## Regression checks

`npm test` on the local source: 163 tests, 158 passed, 4 failed because Chess.js, Stockfish and Lucide are not installed, 1 skipped for a missing dependency. Targeted tests: `node --experimental-strip-types --test tests/dark-themes.test.mjs tests/theme.test.mjs tests/piece-studio.test.mjs tests/piece-svg-fix.test.mjs` — 47/47 passed, including eight new model tests and eight added preset contrast cases. All 17 presets pass 31 core text and button contrast tests each (527 checks); not a full accessibility audit. The existing SVG normalization, notice, 264-artwork preparation and precache checks are retained. Chromium fixture: `python scripts/check-theme-layout.py` — 68/68 across 17 presets and 320, 393, 768, 1440 px, checking no horizontal overflow, chart and button colors, independent board colors, favorite target size, native radio arrow-key navigation and button Space activation. Fixture does not execute React handlers. Local `npm run build` stopped at missing Stockfish before Vite. GitHub Actions must verify production build and actual artwork retrieval.

## Manual acceptance

1. V5.3.0 header and 17 preset themes available; existing data and current appearance preserved.
2. Filters show 13 dark and four light presets (plus custom if applicable), favorites toggle and persist after reload.
3. Preview does not change the active theme until Apply; custom editor and JSON import/export work.
4. All eight new palettes render throughout the dashboard and D3 charts; chart exports match selected colors.
5. All eight new combinations apply correct piece set and board; existing nine combinations still work.
6. Existing 22 piece styles, sound, volume, coordinates, animation and drag settings remain available; reduced motion works.
7. Live Stockfish, game data, JSON backups and offline PWA remain functional.
8. Test desktop and Android at narrow widths, with keyboard and touch. Confirm artwork and licenses are cached.
