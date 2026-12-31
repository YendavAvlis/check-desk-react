# Chess Desk 7.6 · Pirc Defence

## Start a session

Open **Train → Opening repertoire → Pirc Defence**. You can also select **Black → Pirc Defence** in **Opening practice** or search for “Pirc Defense”.

1. Start in **Study**. Answer the questions from Black’s side. Each choice explains the idea or gives a hint for a retry.
2. Use **Replay line** to see the continuation. **Practice from move** starts a drill at the current question. **Full line** asks you to play every Black move from the start.
3. Use **Add all 18 lines to repertoire** to save the set, or add a single line. If some lines are already saved, the button shows how many remain. A saved full attempt also schedules a review. Existing matching lines and personal notes are preserved.
4. Use **Mix replies** to practise the entire course or narrow it to one of five groups. In **Traps & refutations**, try both sides of **Pirc Defence · The knight escapes**.

## What to look for

| Study chapter | Drills | Practical idea |
| --- | ---: | --- |
| [Introduction](https://lichess.org/study/ymPbIxwI/1vHUCNWA) | 1 | Compare the Pirc and Modern move orders. |
| [Classical Variation](https://lichess.org/study/ymPbIxwI/zjPN26Fd) | 3 | Meet an early e5, prepare …e5 or exchange on f3. |
| [150 Attack](https://lichess.org/study/ymPbIxwI/IeKqVngT) | 3 | Follow the study’s 4.Bg5 move order. Race on the queenside and calculate a promotion. |
| [Austrian Attack](https://lichess.org/study/ymPbIxwI/0Wsz2TOG) | 5 | Compare …e5 and …c5 against f4. Look for queen forks and repeated checks. |
| [Chinese Attack](https://lichess.org/study/ymPbIxwI/H3vohCIF) | 4 | Respond to g4 by challenging the centre. |
| [Water_Flame Attack](https://lichess.org/study/ymPbIxwI/s7KaRdwo) | 2 | Compare 3…Nxe4 and 3…g6 after 3.Bc4. Watch for Bxf7+. |

Try **Compare the Modern move order** in the introduction. In the Modern lesson, play 1.d4 g6 2.e4 Bg7 3.Nc3 d6 4.Nf3 Nf6. In the Pirc, play 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.Nf3 Bg7. The same position appears with White to move. Follow either lesson to see how the game can continue.

## Source and scoring

Moves and chapter names follow [The Pirc Defense on Lichess](https://lichess.org/study/ymPbIxwI/1vHUCNWA) by [SirDillyMoves](https://lichess.org/@/SirDillyMoves). The [study export](https://lichess.org/api/study/ymPbIxwI.pgn) also credits Water_Flame in annotations. Chess Desk supplies 46 original questions, hints and explanations. The trainer checks recall of the study, including examples of risky play. Other moves may be playable. Lessons are bundled for offline use. Opening the external study requires a connection.

The Introduction continues from 1…d6 into the Classical chapter through 4…Bg7. Four branches end with White’s reply, which appears in replay. In the Austrian repetition, practice ends at 15…Bf2+ before the third occurrence of the position after Kd2. Replay includes the full 16…Be3+ sequence. As before, opening analytics inspect up to 15 moves per side. Practice includes longer lines in full.

## Update from v7.5.0

1. Export a JSON backup under **Workspace → Settings & backups**. Keep the existing site address, browser profile and site data.
2. For a v7.5.0 project, extract the patch beside `package.json` and replace matching files, keeping the folders intact. The patch targets commit `4f853cc9fd9b849101d37fbee3d95eecdcc0eb3a`. Compare local edits before replacing files you changed.
3. For a fresh copy, use the full source ZIP instead. The contents of `chess-desk-react/` include the existing `.github` workflow.
4. With Node 22, run `npm ci`, `npm test`, `npx tsc --noEmit` and `npm run build`. The existing setup prepares Stockfish and the chess artwork. Pushing to main triggers the existing deployment workflow.
5. Once deployed, use **Check update** online, accept the reload and allow the offline cache to finish.

## Regression checks

The automated suite checks the exported move paths, legality of the answers and alternatives, promotions, repeated positions, transpositions, practice groups and backup round trips. After building, use Python with Playwright and Chromium to run the following offline browser checks. Set `CHROMIUM` if using a separate Chromium executable.

```sh
python3 scripts/check-pirc.py
python3 scripts/check-openings.py
python3 scripts/check-adaptive.py
python3 scripts/check-jobava.py
python3 scripts/check-rush.py
```
