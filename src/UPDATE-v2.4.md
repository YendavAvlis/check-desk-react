# Chess Desk 2.4 — Weakness Intelligence

Upgrade baseline: v2.2.0 (verified repository package.json and main.tsx blob hashes). v2.3 Stockfish was not present; this release deliberately uses non-engine evidence. No new npm packages, storage schema changes, or destructive migrations.

## Installation
1. Export your JSON backup from Settings and keep it outside the browser.
2. Extract the patch into the repository root, preserving src/ and tests/. Replace existing package.json, README.md, src/main.tsx and src/style.css; add all other patch files. Do not remove existing files.
3. Commit; GitHub Actions runs tests and the Vite build. Confirm deployment before refreshing the app. Keep the same GitHub Pages origin to preserve local IndexedDB.
4. Open Weaknesses from navigation. Existing filters control time class/date. Color, scan size and minimum opening sample are additional controls. PGN scan processes up to 200 newest matching games in small batches.

## Evidence definitions
- Timeout: a loss with explicit timeout API reason or PGN termination ending in `won on time`. Denominator is all filtered games; unknown termination can cause undercounting.
- Early defeat: a loss in <=40 plies of a successfully parsed standard-start PGN. Not proof of an opening mistake.
- Material-loss candidate: opponent capture minus your preceding capture and immediate reply capture >=3 nominal material points (pawn=1, bishop/knight=3, rook=5, queen=9). Requires all three plies; excludes promotions. This is not a blunder classification or engine score. Compensation and delayed recaptures may make a move sound; it misses many tactical mistakes. Scan count is explicitly shown.
- Lower-rated loss: loss to an opponent >=100 Elo below your recorded rating. Denominator is games meeting that rating-gap rule. Missing ratings excluded.
- Manual review tags: completed self-reviews only; multiple tags can overlap. Denominator is completed reviews.
- Opening watchlist: grouping by recorded opening label + color, score=(wins+0.5 draws)/games <=45%, with configurable sample size (default 5). Not a causal diagnosis. Transpositions and naming differences can split groups.
- Recall: current signatures only, independent of game/date filters. Fewer than 2 attempts is a small sample; perfect recall rate below 70% is a practice signal. Recall is not chess strength.
- Trend: two disjoint 20-game windows, requiring 40 filtered games. No causal inference.

CSV export includes signal source, affected count, eligible count and interpretation. Queue links to existing game reviews; material candidate notation shows the opponent capture and immediate reply. Review tags and notes remain user-controlled. Signals are recalculated and not separately stored.

## Acceptance checklist
- Build and deployment succeed; V2.4 header and Weaknesses navigation appear.
- Existing games, ratings, reviews, study history, analytics and repertoire retained.
- Time-class/date/color filters update the report and scan counts correctly.
- PGN scan completes; missing/invalid PGNs excluded and reported.
- Timeout, short defeat, lower-rated loss and material candidate counts are correct against sample games.
- Opening watchlist honors minimum sample and color; recall ignores removed/changed lines.
- Trend shows two equal windows or an insufficient-data message.
- Inspect games and unreviewed toggle work; save a review and see updated signals.
- CSV export contains rates/denominators and valid escaping.
- Refresh, backup restore and offline PWA behavior remain intact.

Local validation: pure-data regression tests and TS/TSX syntax diagnostics. Chess.js tests and production build require installed dependencies; GitHub Actions should validate these. No live deployment performed by this patch.
