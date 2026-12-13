# Chess Desk v4.4 — Achievement icon polish
Apply over v4.4.0. Upload the `src` and `tests` files at their matching repository paths; commit and let GitHub Actions deploy. No dependency, version, data-model, database or backup changes. No need to clear browser storage.

Each achievement now has an individual local SVG icon, visible progress state, rounded progress bar and gold earned treatment. The existing reduced-motion rules apply. The earned animation is a short entrance animation, not a one-time unlock event.

Local validation: `node --test tests/ux.test.mjs tests/achievement-icons.test.mjs` (12 tests); TSX transpilation syntax check. Production build and real browser rendering not verified locally.

Acceptance: verify eight distinct icons on desktop and Android; existing progress and earned counts unchanged; gold earned state when applicable; check Ivory/OLED and offline after update. No data needs to be modified to test the visual appearance.
