# Chess Desk v6.8.1 · Artwork build fix

A clean v6.8.0 build could fail if a piece host returned HTTP 503. Local builds with cached SVGs could still pass. The build and development server now read the pinned artwork locally. All 22 sets, including the original Cburnett black rook and the normalized Minimal Warmth SVGs, are included.

## Apply over v6.8.0

1. Extract the contents of the patch into the folder containing `package.json`. Keep the folder structure and replace the matching files.
2. Keep **`scripts/piece-assets.json.gz`** intact beside `scripts/prepare-pieces.mjs`. Include both in the same commit along with the test updates and other files in the patch. Do not unpack the inner gzip file.
3. For local verification with Node 22, run the following from that folder.

```sh
npm install --no-audit --no-fund
npm test
npm run build
```

The initial dependency install normally needs internet access. Once installed, the production build uses only local dependencies and files. The existing GitHub Pages workflow runs on a push to main. A rerun of the old commit still uses the old downloader.

## What changed

The archive contains 264 SVGs and five license texts. The remaining three license texts and the attribution notice stay in `public/piece-licenses/`. The preparation step verifies the archive checksum and source revisions and validates each SVG and license before writing files. If the archive is missing or corrupt, restore it from the matching release. The build restores missing or altered generated files automatically.

The PWA continues to precache the individual files. The source archive stays outside the deployed site. There are no changes to the saved data format, engine settings or opening lines. See [artwork attribution and licensing](public/piece-licenses/NOTICE.txt) for distribution terms, including the noncommercial sets.
