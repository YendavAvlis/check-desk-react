# Chess Desk 7.6.1 · Capture animation and touch fix

## What happened on e4

In **Train → Opening repertoire → Pirc Defence**, select **150 Attack → Clear the g7–d4 diagonal**. After 12.Nxd4, play **12…Nxe4** with the knight on f6. White automatically plays **13.fxe4**. Finish with **13…Bxd4**, taking the knight on d4 with the bishop from g7.

The older animation inferred both moves from the positions before and after the exchange. In this example, 12…Nxg4 13.fxg4 would produce exactly the same final position. The old animation could show that route even when the trainer had correctly scored the capture on e4.

Opening practice now uses the intermediate position to animate the exchange. Other boards can use the recorded reply to distinguish routes. If the route remains ambiguous, the board shows the resulting position without inventing a move. Hints include square names and keep incorrect-move feedback visible. The touch handler also keeps a drag active when control transfers from the starting square to the board.

The repertoire moves, scoring rules, stored data and backup format are unchanged.

## Install over v7.6.0

1. Export a JSON backup in **Workspace → Settings & backups**. Keep your existing site data.
2. Extract the patch next to the project's `package.json`, preserving folders. Merge any local edits to matching files. For a fresh checkout, use the contents of the full ZIP's `chess-desk-react/` folder, including `.github`, instead.
3. On Node 22, run `npm ci`, `npm test`, `npx tsc --noEmit` and `npm run build`.
4. The existing Pages workflow runs when you push to main. After deployment, choose **Check update** and reload the app while online.

## Recheck the fix

After building, run the following tests with Python, Playwright and Chromium. Set `CHROMIUM` to the executable path when using a separate Chromium installation.

```sh
python3 scripts/check-pirc-capture.py
python3 scripts/check-board-motion.py
python3 scripts/check-pirc.py
python3 scripts/check-openings.py
python3 scripts/check-adaptive.py
```

The capture test runs offline in mobile Chromium emulation. It checks both orientations with taps and touch drags, the incorrect g4 attempt, the two animation destinations on e4 and the final bishop capture. The automated suite compares motion paths with the expected moves across the opening library.
