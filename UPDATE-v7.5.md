# Chess Desk 7.5 · Personalized Puzzle Rush

## Update from v7.4.0

1. Export your JSON backup in **Workspace → Settings & backups**. Keep your existing site address, browser profile, username and site data.
2. For an existing v7.4.0 checkout, extract the patch beside `package.json`, keeping its folders and replacing matching files. The patch targets commit `b9086e187da5b6c12a1fc886b0f125a6a6447eec`. If you edited the same files, compare them before merging.
3. For a fresh checkout, use the full ZIP instead. Its `chess-desk-react/` folder contains the project root, including the existing GitHub Actions workflow. The two archives are alternatives.
4. On Node 22 run `npm ci`, `npm test`, `npx tsc --noEmit` and `npm run build`. The normal prebuild prepares the local engine and chess artwork. The existing workflow builds and deploys when you push to main.
5. After deployment, use **Check update** online and accept the reload. Let the offline cache finish. Select **Train → Puzzle Rush**.

## First session

If you have games but no puzzles, use **Home → Personal coach → Analysis → Queue sample** and let local analysis run. Puzzle Rush scans all matching saved reports in batches. A qualifying mistake costs at least one pawn of evaluation or misses or allows a forced mate. The position needs a legal saved line. Repeated positions yield one card. A partial report can contribute a card, but the progress comparison uses complete reports only.

- **Daily practice** gives you ten puzzles with a suggested budget of 15–20 minutes. Personal positions come first. Master positions fill any gap, with both counts shown before you start. Each completed puzzle saves immediately. Return on the same local day to finish the rest.
- **Weakness Hunter** suggests a focus using how often an issue occurs, how many positions you have, and missed or assisted attempts. Choose a different theme from the menu. Train up to ten positions at a time.
- **Timed and Survival** keep separate records for personal and master puzzles. Difficulty moves up after two consecutive clean solves and down after a miss, subject to available cards and review priority. A skip counts as a miss. Three misses end Survival. Finish a round or choose **End round** to save the result and inspect the answers. The clock continues in the background except during an engine comparison.

## What each answer means

The board accepts the saved moves immediately. An alternative checkmate also scores immediately. For other alternatives, Stockfish 19 Lite searches both resulting positions on the device at depth 13. It accepts moves within 0.35 pawns of the reference or better and accepts alternative forced mates. Giving up a detected forced mate or allowing one fails. This quick comparison is an estimate. Deeper analysis can differ. The general game analysis depth setting is unchanged.

When an alternative needs follow-up moves, play the new continuation. Finish the whole line unaided for one point. Engine time is excluded. An unavailable engine leaves the move unscored and offers a retry or a takeback.

A check or cross marks the reviewed move. The feedback describes the move, the reply when available, and what to look for. Switch between **Your line** and **Reference** when they differ. Tap each move to replay it. In timed rounds a brief message appears below the next board. Use the numbered results at the end for individual explanations and retries. The full replay is available until you leave the results.

## Reviews and progress

- **Review** shows due and upcoming positions. A missed or skipped puzzle can be retried at the end of the round. Hinted solves return tomorrow. Unaided solves return in 3, 7 or 14 days based on time and previous results. Adjust with **Hard**, **Good** or **Easy**. Repeated success on a due long-interval puzzle can advance it to 30 days.
- **Puzzle rating** is a local estimate initialized at 1,200. It uses three estimated difficulty levels and the first unassisted scored encounter on a new puzzle. Skips count. Hints, reviews and retries leave the estimate unchanged. It is independent of Chess.com. The accuracy figure includes repeated attempts.
- **Progress** compares the same number of fully analyzed games on each side of the first training date for a theme, up to 30 per side. Each rate is the number of flagged mistakes per 100 of your own moves. The analysis separates time controls, reports the sample size and flags small samples. Themes may overlap. These trends alone cannot establish what caused a change.
- Training history lives in the account's local data and JSON backups. The app retains progress for up to 10,000 recent positions, 100 unresolved retry cards and 60 recent competitive rounds. Older backups open with empty new progress fields while preserving existing scores, reviews and cards.

## Browser checks

With a production build and Python Playwright with Chromium installed, run the following from the project root. Set the optional `CHROMIUM` environment variable to use your own browser executable. These scripts create isolated profiles with synthetic data and serve the build locally under a subpath.

```sh
python3 scripts/check-rush.py
python3 scripts/check-training.py
python3 scripts/check-mentor.py
python3 scripts/check-ratings.py
```

The Rush check covers an archive containing 101 reports, an engine startup failure and retry, an alternative move, an alternative mate, a changed continuation, scheduling, hints, targeted practice, time controls, timed feedback, narrow layouts and daily progress across an offline reload.
