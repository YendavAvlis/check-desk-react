# Chess Desk 7.8 · Hyperaccelerated Pterodactyl

Open **Train → Opening repertoire → Hyperaccelerated Pterodactyl** or search for **Pterodactyl**. You play Black in all three chapters of [tnyquist’s Sicilian study on Lichess](https://lichess.org/study/xx4SSf6K). Each chapter links to the original. The [study export](https://lichess.org/api/study/xx4SSf6K.pgn) supplies the moves. Chess Desk adds six questions, hints for twelve alternative moves and a separate comparison replay.

## What to practise

| Chapter | Black’s task |
| --- | --- |
| [1. Fundamentals](https://lichess.org/study/xx4SSf6K/K6nK5fGt) | Play 1.e4 c5 2.Nf3 g6 3.d4 Bg7. Identify the two attackers on d4. **Compare Tal’s Dragon** opens Tal’s Yugoslav Attack game. |
| [2. The Maróczy Bind](https://lichess.org/study/xx4SSf6K/4EqFB4tz) | Meet 4.c4 with 4…cxd4 5.Nxd4 Nc6. Identify the two white pawns that control d5. |
| [3. Western, Rhamphorhynchus](https://lichess.org/study/xx4SSf6K/AyBsNXOs) | After 4.dxc5 find 4…Qa5+. **Replay line** includes White’s final 5.c3. The drill ends at the check, Black’s last move in the study. |

## Compare the move orders

In chapter 2, choose **Replay line** and go to the last position. Select **Compare Accelerated Dragon** and replay 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.c4 Bg7. The last move changes, but the position and side to move are identical. **Return to study line** switches back to the original moves. Only the study moves are scored.

## Save a review

Use **Key position** to practise a specific decision. Select **Full line** and **Save attempt & schedule review** to record progress. **Add all 3 lines to repertoire** saves the set. If you have saved some moves already, the button counts the remaining lines. In **Mix replies**, choose **Pterodactyl · 4.c4 or 4.dxc5** to train both replies without ending at the introductory position.

The lessons and comparison work offline after the app updates. Use **Check update** while connected and reload when prompted. Opening external study links requires a connection. The backup format is unchanged.

## Regression checks

Run `npm test`, `npx tsc --noEmit` and `npm run build`. With Python Playwright and Chromium installed, run `python3 scripts/check-pterodactyl.py` to check the three chapters, comparison replay, touch input, hints, scoring and restored progress. Run `python3 scripts/check-openings.py` for full-line and key-position practice across the opening library. Set `CHROMIUM` to the browser executable if needed.
