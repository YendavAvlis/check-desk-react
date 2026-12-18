# Chess Desk v6.0.2 · Opening practice

## Upgrade from v6.0.1

1. Export your current JSON backup from **Workspace → Settings & backups**. Keep your existing site data.
2. Extract `chess-desk-v6.0.2-opening-practice-patch.zip` into the project root beside `package.json`. Merge folders and replace matching files. The full React ZIP contains the complete source for a fresh checkout.
3. Use Node.js 22 and run the commands below. A first build needs internet access to install dependencies and prepare the existing pieces and licenses.
4. If you use the included GitHub Pages workflow, commit and push your updated project to `main` to deploy. Open the existing site and select **Check update**. Reload when prompted. Wait for the offline cache to finish before disconnecting.

```sh
npm install --no-audit --no-fund
npm test
npx tsc --noEmit
npm run build
```

## First session

Open **Train → Opening practice**. You can also start from **Opening repertoire** or choose **Practice variations** in the Tal Playbook.

1. Choose **White → Italian Game → Giuoco Piano · Central break**. Use **Study** to replay the moves. Notice how c3 supports the d4 push.
2. Switch to **Evans Gambit → Accepted · Build the centre**. Try **Key position**. After 3…Bc5, play 4.b4. When the bishop takes, play 5.c3 and follow 5…Ba5 with 6.d4. Try the Showalter line next to see what changes when Black declines.
3. Switch to **Black · Tal → Sicilian Defence → Najdorf · Lipnitsky Attack**. The board turns around and White plays automatically. Compare your choices with Tal’s moves against Bobby Fischer in 1959.

Tap a piece and a highlighted destination, drag with the board preference enabled, or use arrow keys and Enter or Space. **Flip board** changes your view while keeping your assigned side. **Shuffle** picks a different variation of the selected opening.

## Included lines

| Side | Opening | Lines | Examples |
| --- | --- | ---: | --- |
| White | Italian Game | 12 | Giuoco Piano, Pianissimo, Møller Attack, Two Knights, Fried Liver, Traxler, Max Lange, Hungarian Defence |
| White | Evans Gambit | 8 | Six accepted lines including the Mieses, Lasker and Compromised Defences, plus two declined lines |
| Black | Sicilian Defence | 5 | Four Najdorfs and a Dragon |
| Black | Ruy Lopez | 5 | Closed, Open, Exchange, Marshall |
| Black | Caro-Kann Defence | 3 | Karpov and Accelerated Panov |
| Black | King’s Indian Defence | 6 | Sämisch, Orthodox, Petrosian, Fianchetto |
| Black | Modern Benoni | 3 | Classical, Uhlmann, Averbakh |
| Black | Nimzo-Indian Defence | 3 | Classical and Rubinstein |
| Black | Queen’s Gambit Declined | 3 | Tartakower, Ragozin, Vienna |

The White lines are teaching examples. Each Black line follows the recorded opening moves of a different game with Mikhail Tal playing Black. Some games began with 1.c4 or 1.Nf3 and reached the opening by transposition. The source under each variation opens online. All moves, notes and practice modes work offline after caching.

The Black scores come from [Historic Chess Games](https://historicchessgames.com/) and the two games already included in the Tal collection, [Bobotsov–Tal, 1958](https://lichess.org/study/KJ5Vxrwu/PVWFXqaC) and [Botvinnik–Tal, 1960](https://lichess.org/study/KJ5Vxrwu/Vzdn8jU5). [Fischer–Tal, 1959](https://historicchessgames.com/games/candidates-1959-fischer-tal-52/) is the first Sicilian exercise. White opening references include the [Giuoco Piano](https://en.wikipedia.org/wiki/Giuoco_Piano), [Two Knights Defence](https://en.wikipedia.org/wiki/Two_Knights_Defense) and [Evans Gambit](https://en.wikipedia.org/wiki/Evans_Gambit).

## Progress and review

- **Study** shows both sides, autoplay, a timeline and coaching notes. **Key position** skips the familiar moves and asks you to finish from a selected decision. Both modes leave your review schedule unchanged.
- **Full line** tests recall from move one. The opponent follows the selected variation. A different legal move counts as a recall error even if it is a good chess move. Stockfish remains available separately for evaluating alternatives.
- Choose **Save attempt & schedule review** after completing a full line. Perfect recall schedules reviews in 1, 3, 7, 14 and then 30 days. A revealed hint or incorrect legal move schedules a retry in 10 minutes. Switching lines or modes clears the unfinished attempt.
- Use **Add this line to repertoire** or add the opening’s missing lines together to study them in the existing D3 tree. Saving a full attempt also adds its line if needed. Existing matching move orders for the same side keep their IDs, notes, confidence levels and history. The first new line becomes the main line of a new opening. Subsequent lines go under variations.
- The existing IndexedDB and JSON backup formats are unchanged. Saved attempts use the same records as Repertoire Lab, including encrypted backups. Existing Stockfish depth selection, game history, styles, pieces and board preferences stay in place.

## Browser regression tests

After the build, install Python Playwright and its Chromium browser or point the CHROMIUM environment variable at a local Chromium executable. The tests use isolated profiles and a temporary site under a subpath.

```sh
python3 scripts/check-openings.py
python3 scripts/check-tal.py
python3 scripts/check-tactics.py
python3 scripts/check-development.py
```

The opening test plays all 48 lines from the beginning and from the key position while offline. It also checks keyboard moves, castling, hints, retries, saved variations, D3 selection, backup restore, and layouts from 320 to 1440 pixels.
