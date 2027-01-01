# Chess Desk 7.11.0 · Board sounds

## Hear the difference

Open **Workspace → Settings & backups → Board sounds**. Use the two **Test** buttons to compare a short wooden tap for moves with a sharper double clack for captures. You can leave only captures enabled or mute both. The volume slider affects both sounds. Your previous master switch and volume are preserved on this device.

For a quick test with the board, open **Board animations → Preview moves and captures → Play demo**. Listen for two taps, two captures in succession, then two more taps. The preview does not save a game or change your training record.

The sounds are generated locally and work offline. Animated moves sound at contact. Dropped pieces sound on release. Instant and reduced motion keep automatic replies distinct. A checking move adds a brief accent. A checking capture still uses the capture sound. Flipping the board, rejected attempts and rewinding stay quiet.

If the board is silent, tap **Test** to activate browser audio. Check the master switch, individual switches, sound volume, device media volume and site audio permissions.

## Install one package

- For a **v7.10.0 source checkout**, extract the board sounds patch into the directory containing package.json. Preserve the folders, replace matching files and include new files.
- For a **complete checkout**, extract the React source ZIP into a fresh directory. It includes the v7.10 animations, Modern Tiger course, local artwork archive and existing GitHub Actions workflow.

Both ZIPs contain source code. The workflow builds and publishes after you push to main. For manual hosting, use Node 22, run the commands below and publish the contents of dist. To retain local data, keep the same address and browser profile. After deployment, use **Check update** while online. No backup migration is required.

## Verification

```sh
npm ci
npm test
npx tsc --noEmit
npm run build
```

With Python Playwright and Chromium installed, verify the built PWA in isolated browser profiles. Set CHROMIUM to the executable path if required.

```sh
python3 scripts/check-board-sound.py
python3 scripts/check-board-motion.py
python3 scripts/check-pirc-capture.py
```

The browser tests check Web Audio output, automatic replies, mute, volume, saved preferences and the Pirc capture sequence on both board orientations. Unit tests cover checking captures, castling, promotion, en passant and sample levels.
