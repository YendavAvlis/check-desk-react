# Chess Desk v5.2 — Minimal Warmth artwork build fix

Replace `scripts/prepare-pieces.mjs` and `public/piece-licenses/NOTICE.txt`, and add `tests/piece-svg-fix.test.mjs`. Commit all three files to the existing main branch. GitHub Actions will rerun the build automatically. The application version stays 5.2.0.

The pinned Minimal Warmth set has an empty, self-closing Adobe Illustrator `foreignObject` in each of its 12 SVGs. The build now removes precisely that literal element only for Minimal Warmth before running the existing validator. No piece drawing paths or colors are changed. Nonempty foreign objects, different foreignObject elements, scripts and inline event handlers continue to fail validation. The same transformation applies to previously cached SVGs. The artwork notice documents the change and retains the original attribution and license.

Validation: run `node --experimental-strip-types --test tests/piece-svg-fix.test.mjs tests/piece-studio.test.mjs tests/board-experience.test.mjs`. All 24 targeted tests passed locally, including the actual white pawn fixture and a simulated 264-file download. Complete remote asset retrieval and the production build still require GitHub Actions verification.

No database, preferences, UI, Stockfish, or PWA configuration changes. Do not clear browser storage.
