# Chess Desk v5.1 — Theme Studio

## Upgrade from v5.0.1

Export your chess JSON backup. Extract the patch at the repository root (not into a new subfolder), retaining file paths. Commit `Release v5.1 - Theme Studio`. Wait for both GitHub Actions build and deploy jobs to succeed. On the device, use Workspace → Settings & backups → Check update, then apply the available update. Finish and save any engine analysis first. Do not clear browser storage. Confirm V5.1.0 in the header.

## Appearance

Workspace → Settings & backups → Appearance / accessibility → Theme Studio.

- Grandmaster (default), Ivory, OLED, Arctic Blue, Amethyst, Coastal, Midnight Amber, Crimson Atlantic and Terracotta.
- Choose a card to preview the selected preset; Apply theme commits it. Existing selections persist. Fresh or invalid preferences fall back to Grandmaster.
- Customize opens an editable draft (eight color roles, name and light/dark mode). Derived surfaces are calculated locally. Save & apply is disabled until all 31 core text/button contrast checks meet 4.5:1. Heatmap tints are adjusted to retain readable labels. This is not a complete WCAG audit.
- Export writes a version 1 theme-only JSON file. Exporting a preset creates an editable custom palette template (custom surfaces are derived, so may differ slightly from original preset surfaces). Import previews a validated theme file without applying it. One saved custom slot is retained; export before replacing. Imported names are plain text and color values must be six-digit HEX; 32 KB maximum file size. No remote URLs or CSS injection accepted.
- Theme selection, custom palette, dashboard layout and board settings persist in the existing localStorage appearance preference key. Game backup v2 and IndexedDB schema are unchanged. Theme exports are separate from game backups. The existing reset appearance/dashboard button resets all appearance preferences, including the custom slot.
- Theme-aware D3 SVG styling uses CSS tokens, including outcome colors, axes, heatmaps, chart points and lines. The Stockfish evaluation bar retains its white/black convention and board arrows remain green for visibility. Board themes and piece sets remain independent.
- Color transitions use the existing balanced 200ms motion duration, respecting system and app reduced-motion preferences. Browser theme-color meta updates where supported. Installed PWA launch background and manifest remain Grandmaster; actual OS status bar behavior varies.

## Regression and acceptance checklist

1. Verify the V5.1.0 header and all nine presets in Theme Studio.
2. Preview each theme without changing the app, then apply and reopen to verify persistence.
3. Create a custom theme; confirm low-contrast combinations cannot be applied and valid ones can.
4. Export/import a theme JSON and verify the custom values. Try malformed JSON and unsupported versions; previous selection stays intact.
5. Verify charts (visual and classic analytics, rating, outcomes, heatmaps, forecast and engine timeline) recolor, including SVG/PNG exports.
6. Verify desktop and Android navigation, dialogs, input controls, achievements, and reduced motion.
7. Confirm the selected chessboard, piece set, sound, dashboard layout and all game records remain intact.
8. Verify live Stockfish, repertoire review buttons, backup/restoration and offline PWA after successful precache preparation.

## Local validation

`node --test tests/theme.test.mjs`: 17 passed. Full `npm test`: 123 total, 118 pass, four dependency-related failures and one dependency-related skip (Chess.js, Stockfish and Lucide unavailable locally). Syntax transpilation: 22 TypeScript/TSX implementation files, zero diagnostics (not a full type-check). `python scripts/check-theme-layout.py`: 36 Chromium fixture checks across nine palettes and 320, 393, 768 and 1440px widths. This uses real styles/tokens and SVG computed colors, not the complete React application. Optional Python Playwright and Chromium are only needed for the fixture; no app or npm dependencies added. Production build was attempted; the existing prepare:engine step failed because the local Stockfish package was absent. Actual React build, on-device rendering and offline verification remain required.
