# Chess Desk 7.10.0 · Board animations

## Try it

Open **Workspace → Settings & backups → Board animations**. Select **Preview moves and captures → Play demo**. The six moves show two pawn advances, a capture, a queen recapture, a knight jump and a longer queen move. You can pause, step through the moves or replay the sequence. This preview does not save games or practice attempts.

| Preset | Move | Capture | Balanced travel |
| --- | --- | --- | ---: |
| Dash + Impact (default) | Three light trails | Expanding ring and sparks | 215 ms |
| Glide | Smooth slide | Soft fade | 310 ms |
| Dash | Three light trails | Expanding ring | 215 ms |
| Impact | Two afterimages and a warm trail | Expanding ring and sparks | 265 ms |

The motion presets follow Jobava Studio 1.3.0. Quick, Balanced and Smooth keep your previous speed selection. Actual travel time now depends on the style and is shown in the speed menu. Subtle, Balanced and Bold change the lift and intensity. With bursts enabled, these settings use 7, 11 or 15 sparks. Select Instant to turn off piece effects. Reduced motion in the app or on your device also disables them.

Tap a piece and its destination to see the full trail. A drag finishes from your release point. Captures respond immediately on drop. Automatic replies can start while the first impact fades. Rewinding uses a glide, and flipping the board cancels unfinished effects. The existing board sound switch and volume apply.

## Install one package

- **Update patch** is for the Chess Desk v7.9.0 source at commit f1be816b31e61c23b3baeb037039edc6fe9d4811. Extract the ZIP at the project root beside package.json, preserving directories. Replace the matching files and include the new files.
- **React source** is the entire v7.10.0 project. Extract into a fresh directory. The GitHub Pages workflow is in .github/workflows/pages.yml.

Both packages are source files. The existing GitHub Actions workflow builds and deploys on a push to main. If you use another host, run the build below and publish the contents of dist. Keep the existing site address for access to browser data. On installed devices, use **Check update** after deployment. No database or backup migration is required.

## Local verification

With Node 22 and the project directory open, run the following commands.

```sh
npm ci
npm test
npx tsc --noEmit
npm run build
```

With Python Playwright and Chromium installed, exercise the built PWA in an isolated profile. Set CHROMIUM to the browser path if needed.

```sh
python3 scripts/check-board-motion.py
python3 scripts/check-pirc-capture.py
python3 scripts/check-tiger.py
```

The motion tests check timing, styles, automatic replies, reduced motion, drag release, preference persistence and cleanup. The Pirc regression checks the actual destination of both moves in …Nxe4 fxe4 for taps and drags from both orientations.
