# Chess Desk v5.2 — Chess Piece Studio

## Update from accepted v5.1.1
Export a JSON backup, extract the patch into the repository root, upload all files (including the updated `.gitignore` if visible), and commit. Wait for both GitHub Actions jobs to pass. Use the existing in-app Check update / Update available · reload controls. Do not clear browser storage. No new dependencies or database migrations. Full source archive is also provided; the patch is recommended.

## Gallery
Workspace → Settings & backups → Appearance / accessibility → Chess Piece Studio → Open gallery. Browse 22 designs by category or name, favorite styles with the heart control, select a design for an independent preview, choose a board, flip the preview, and select Apply selection. Previewing does not modify the active appearance. A theme combination explicitly applies the app theme, board and pieces together; changing the draft board or piece cancels that pending combination. Manual selection leaves the app theme unchanged. All existing board controls remain available; favorites are saved with existing local appearance preferences and not included in game JSON backups. Reset appearance resets favorites; resetting the board alone leaves favorites intact. The default remains Cburnett/Grandmaster for new installations.

## Artwork and licensing
The 16 requested additions use the license inventory at https://github.com/lichess-org/lila/blob/eab0a91b911ee3ff50b29743fe017000c4e68932/COPYING.md. The 11 CC BY-NC-SA 4.0 sets are for non-commercial use only; the gallery flags them as NC. Do not distribute them commercially without separate permission. Retain attribution and applicable share-alike terms. Source SVGs are unchanged and are separate editable artwork assets. Firi's actual source folder is lowercase `firi`; Monarchy's 12 original SVGs are sourced from the official Lichess GIF renderer at https://github.com/lichess-org/lila-gif/tree/d2665934f2467e570ccc325e943bcecc0a72fe3b/theme/piece/monarchy since the primary pinned source did not contain that folder. The license inventory lists Monarchy as slither77, CC BY-NC-SA 4.0. Attribution and full license texts are available through the Artwork credits link; missing legal texts are fetched during preparation.

## Build and offline
`npm run prepare:pieces` is automatically executed by prebuild and predev. It downloads 264 original assets from two pinned upstream revisions and verifies SVG format. `npm run build` also executes the existing postbuild script: it fails if any of the 264 asset paths or nine artwork license/notice files is absent from dist or the service worker precache. No runtime CDN is required after the first successful online cache installation. Actual asset downloads and real offline behavior must be verified in CI and browser. This archive contains source and preparation scripts, not the downloaded artwork. The original six SVG sets retain their URLs and default board settings.

## Acceptance checklist
- GitHub Actions installs dependencies, passes tests, prepares all SVGs/license files, builds, verifies precache, deploys.
- V5.2.0 header. All six previously installed styles and 16 new styles display actual artwork (not fallback glyphs).
- Category, search and favorites filters work; favorites persist after refreshing.
- Preview does not modify live board; Apply and Flip preview work; all six boards preview correctly.
- Each combination changes the app theme only when explicitly applied. Custom themes remain stored and selectable.
- Board settings, existing game data, review cards, charts, Stockfish, backup restore and other modules remain intact.
- Android portrait/landscape and desktop keyboard controls; no overflow or accidental selections.
- After a successful online cache preparation, switch to airplane mode, reload and test the new styles including Monarchy and Firi, gallery, and engine.

## Local validation limits
The full production build stops at missing Stockfish dependencies in the local environment. Automated tests simulate build-time fetches and precache content; they do not prove network delivery or full React browser behavior. Artwork license inventory and representative file paths were verified against the pinned repositories, including all 12 Monarchy files; the full 264 SVG downloads are verified at build time. No direct GitHub changes were made.
