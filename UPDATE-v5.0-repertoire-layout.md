# Chess Desk v5.0 — repertoire mobile layout hotfix

Replace `src/repertoire-lab.tsx` and `src/grandmaster.css` in the existing v5.0 repository. No version, dependency, database, or game data changes. The optional `scripts/check-repertoire-layout.py` checks a representative HTML fixture using the actual stylesheets.

## Changes
- Move-order coverage gaps uses a semantic list of responsive rows, with full opening labels, explicit unmatched-game counts and the existing Review latest action.
- At widths up to 900 CSS px, the review button is full width. On wider screens the rows have three columns.
- Other repertoire tables retain their existing layout and can scroll horizontally rather than crushing controls.

## Verification
- TypeScript transpilation: zero syntax diagnostics for the modified component.
- Chromium layout fixture: 18/18 combinations of three themes and six viewport widths (320, 360, 393, 768, 1024, 1440 CSS px) passed; long unbroken labels, button height, wrapping and overflow checked.
- Optional local repeat: with Python Playwright and Chromium installed, run `python scripts/check-repertoire-layout.py` (set CHROMIUM_PATH to an installed Chromium executable if needed). This is a fixture test, not a full React integration test.
- Full production build and live Android/PWA behavior not verified locally.

After GitHub Actions deploys, refresh or apply the available PWA update. Open Train > Opening repertoire > Move-order coverage gaps. Verify complete opening names, single-line buttons, correct counts, and that tapping Review latest opens the expected latest matching game. Check the variation library's horizontal scroll on small screens. Do not clear site data.
