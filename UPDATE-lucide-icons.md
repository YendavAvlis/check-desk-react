# Grandmaster — Lucide icon migration (v4.4)

Apply this patch to v4.4 (with or without the earlier achievement icon patch). Do not overwrite the database or clear browser storage. Extract into the repository root, commit all files together and allow GitHub Actions to install the pinned `lucide-react@0.468.0` dependency. No CDN or remote runtime icons are used. Existing chess pieces, branding and D3 chart SVGs are intentionally unchanged.

The shared `src/ui-icon.tsx` registry uses static named Lucide imports. Semantic mappings live in `src/ui-icons.mjs` and `src/achievement-icons.mjs`. It covers the navigation, module menus, dashboard training shortcuts, achievement insignia/status, training tasks, game outcome/review status, review tags and engine severity table. Colors inherit the Grandmaster, Ivory and OLED theme tokens. Text labels remain visible.

## Verification

Run `npm install --no-audit --no-fund`, `npm test`, `npm run build`. The new library-export test requires installed dependencies and intentionally fails if the package is missing or a referenced export does not exist. Local targeted tests: 17 passed; the export test failed due to unavailable package registry. TS/TSX transpilation: zero syntax diagnostics. Full production build and browser rendering are not locally verified.

Check desktop/mobile navigation, all nine Advanced sections, search and dashboard controls, achievements (including gold earned states), training cards, review tags, game outcomes and engine severity labels. Check three themes, reduced motion and offline operation after the new PWA version is cached. Existing backup schema, storage and chess logic unchanged.
