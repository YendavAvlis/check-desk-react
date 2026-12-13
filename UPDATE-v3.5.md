# Chess Desk 3.5.0 — combined v2.7–v3.5 update

Base: accepted v2.6 source ZIP. Upgrade all files in this patch together. No change to database name, database version or JSON backup version. Adds validated optional `advanced` fields; old backups receive empty defaults. Export a JSON backup before upgrading. No new npm dependencies. The GitHub Pages workflow is unchanged.

## What is available

Open **Advanced** in the sidebar. Use the time class and date range filters for puzzles, personal opponent history, advanced reviews, transpositions and forecasts. Weekly reports use the selected time class and the last completed UTC Monday-to-Monday week, not the date filter. The public opponent scout has its own time class and color filters.

- **2.7 Puzzles:** one-move exercises from saved, matching Stockfish reports, with at least 100 cp deterioration on your own move. Only legal stored best moves different from the played move are offered. Hints/reveals and attempts are saved. Alternative good moves are not engine-rechecked and do not count as a match; this is engine-suggestion recall, not certified unique tactics. Analyze completed games and save reports first.
- **2.8 Opponent:** head-to-head opening scores, plus on-demand public Chess.com archive scouting for a specified username (up to three most recent archive months). Public results are temporary, separate from your personal data, and subject to API availability/rate limits. Use only for preparation before or after games, never during live play.
- **2.9 Endgames:** four starter positions, legal moves, promotion choice, Stockfish depth-8 replies, restart/cancellation, goal tracking. Queen/rook mate and pawn promotion goals; not tablebase-certified. Engine errors are not counted as completed attempts.
- **3.0 Review+:** side-aware evaluation changes, critical position board, SAN suggestion and PV, capture/check observations, editable per-position lessons. Rule-based explanations rather than an LLM or full tactical proof; mate transitions excluded from cp losses as in v2.6.
- **3.1 Library:** two built-in historical model game scores (Morphy Opera Game and Capablanca–Tartakower), independent PGN import, replay, notes and search. Historical factual move scores were checked against the linked sources. Import your own additional master scores, including Tal. Library games do not pollute personal statistics.
- **3.2 Sync:** local AES-256-GCM encrypted snapshots with PBKDF2 SHA-256, random salt and IV, 600,000 iterations; export/import on another device. Optional self-hosted single-user HTTPS relay with token auth, exact-origin CORS and conditional ETag writes. Pull is explicit whole-state restore with recovery snapshot, not background synchronization or automatic merging. No credentials are stored by the app. Do not commit a passphrase, access token, data snapshot or server environment file to GitHub. The relay is not deployed by GitHub Pages.
- **3.3 Transpositions:** matches positions by placement, turn, castling and en passant, ignoring move counters. Compare final position of a selected repertoire line against the first 80 plies (exact-prefix matching also available) of up to 500 filtered games. Existing exact-match repertoire module unchanged. Different lines can reach the same position.
- **3.4 Weekly:** automatic local report calculated on Overview and Advanced → Weekly; export JSON. Includes W/D/L, score, reviewed count, study minutes and first-to-last recorded rating change for the prior complete week. No scheduler, email, push notification or background Chess.com fetch. Reopen the PWA to refresh.
- **3.5 Forecast:** 10–30 recent rated games, simple regression slope, next 20-game scenario, target gap, milestones, conditional games-to-goal. The shaded residual-RMSE band describes past fit, not a confidence interval. No guaranteed Elo growth.

## Optional remote relay setup (requires separate hosting)

Encrypted file transfer works without any server. To use manual remote push/pull, deploy `server/sync-server.mjs` on a trusted Node.js 22 host with persistent storage. Run one process only, bound to loopback, behind your own TLS reverse proxy (e.g. Caddy or nginx forwarding `/snapshot` to `127.0.0.1:8787`). Set environment variables using the host's secret management, not source control:

```
CHESS_SYNC_TOKEN=<random secret at least 32 characters>
CHESS_SYNC_ORIGIN=https://yendavavlis.github.io
CHESS_SYNC_FILE=/path/to/private-persistent-data/chessdesk.json
PORT=8787
```

Generate a high-entropy token on the host, e.g. `openssl rand -hex 32`. Run `npm run sync:relay` (no npm packages needed by the server itself). Configure HTTPS, rate limiting and request body size at the reverse proxy; restrict the private file directory and back it up separately. Only the app's origin (not its path) belongs in `CHESS_SYNC_ORIGIN`. Do not expose plain HTTP publicly. Use the same strong passphrase on both devices. Keep the passphrase safe; there is no recovery without it.

On device A, inspect the remote first, then push the local snapshot. On device B, inspect, compare account/game count, and explicitly pull & restore. Export a local backup before replacing either side. If an upload conflicts, inspect again rather than blindly retrying. This is single-user full-snapshot sync; concurrent edits are not merged, older snapshots can overwrite newer local work only after confirmation, and local game data can exceed relay size limits. Remote storage retains only the latest snapshot; keep independent backups. The optional relay needs operational/security review before production deployment.

## Deployment & acceptance

1. Back up v2.6. Upload the patch at repository root (preserve folders). Commit `Release v3.5 - Advanced Chess Intelligence`.
2. Check GitHub Actions tests and build; open your current app and use the existing update mechanism. Switch to Overview before applying updates or syncing Chess.com if Advanced is open.
3. Confirm V3.5.0, prior records and features. Test a puzzle with a saved report, opponent public and local data, four endgame drills (including reset mid-search), Review+ note persistence, both built-in PGNs and an imported PGN, transposition match, weekly dates and forecast thresholds.
4. Test encrypted export/import with a separate browser profile; wrong passphrase, tampered file and canceled restore must not replace local state. If using a relay, test authorized GET/PUT, stale ETag rejection, remote restore and two devices. Test offline app and engine after cache preparation.
5. Check PWA updates, existing JSON restore, recovery snapshot and mobile layout. Do not clear browser data as a troubleshooting first step.

Local verification: dependency-independent suite passed 54 tests; 4 dependency-based tests skipped (Chess.js and Stockfish unavailable). TS/TSX transpilation syntax diagnostics: zero. Actual Node HTTP relay integration test passed. Production build attempted; stopped at missing Stockfish files during prebuild. CI intentionally requires these dependencies, including real engine and legal PGN checks. Full browser behavior, public Chess.com API calls and deployed relay remain unverified locally. No live repository changes performed.
