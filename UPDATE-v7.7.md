# Chess Desk 7.7 · Norwegian Rat

Open **Train → Opening repertoire → Norwegian Rat** or search for **Norwegian Gambit**. Play as Black after 1.e4 g6 2.d4 Nf6.

## A first session

1. In **Study**, answer the two introductory questions and use **Replay line** to see how the knight attacks e4. Select **Compare the Modern** to see what changes after 2…Bg7.
2. In chapter 2, compare 3.Nc3 d5 with 3.Nc3 d6. The second line reaches the same position as 1.e4 d6 2.d4 Nf6 3.Nc3 g6. Select **Compare the Pirc setup** to continue from that move order.
3. Try the five **Norwegian Gambit** branches in chapter 4. Then use chapter 9 to recall the first five moves without following the longer variations.
4. Practise a **Key position** or play the **Full line**. Save the attempt to schedule a review. **Add all 15 lines to repertoire** saves the whole course. If you already have matching lines, the button counts only the missing ones. **Mix replies** lets you narrow the selection to the setup, the gambit, the f4 lines or the three games.

## Course map

| Chapter | Lines | Focus |
| --- | ---: | --- |
| 1 | 1 | Attack e4 with 2…Nf6. |
| 2 | 2 | Compare the two central pawn moves after 3.Nc3. |
| 3 | 1 | Find the knight retreat after 3.e5. |
| 4 | 5 | After 4.Be2 d6 5.Bxh5 gxh5, look for checks and activity on the g-file. |
| 5 | 2 | Meet 4.Nc3 d6 5.f4 and the threat of trapping the h5-knight. |
| 6–8 | 3 | Replay Adams–Carlsen, Anand–Carlsen and N.N.–Rosen, including the original finishes. |
| 9 | 1 | Recall the gambit move order and get feedback on ten alternative choices. |

## Source and scoring

Moves follow [The Norwegian Rat](https://lichess.org/study/kYlsMFx9). The [study export](https://lichess.org/api/study/kYlsMFx9.pgn) credits [Aric](https://lichess.org/@/Aric) and, for the eighth chapter, IM Eric Rosen. Chess Desk provides 47 original questions with hints and explanations. Each chapter links to its source.

The [last exercise](https://lichess.org/study/kYlsMFx9/1ewVb9aV) is marked incomplete and ends at 5…gxh5. Its rejected moves are quiz choices with feedback. Use **Continue the gambit** for the longer chapter 4 lines. The trainer scores recall of the selected variation, so a different legal move may still be playable. When a line ends on White’s turn, replay shows the final reply and practice ends with Black’s last move. Opening analytics use the first 15 moves per side.

## Updating and testing

On an installed app, use **Check update** while connected and reload when prompted. The course works offline after the update finishes. The Lichess links require an internet connection. Existing backups use the same format.

Run `npm test`, `npx tsc --noEmit` and `npm run build`. With Python Playwright and Chromium installed, run `python3 scripts/check-norwegian.py` for offline course navigation, choices, replays, touch input, reviews and backup restore. Run `python3 scripts/check-openings.py` to exercise every opening in both practice modes. Set `CHROMIUM` to your executable path if needed.
