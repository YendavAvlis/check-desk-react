// Account-owned data, kept separate from display preferences.
import { Chess } from 'chess.js';
import { newProgress, readProgress } from './rush-progress.mjs';
export const labDefaults = () => ({ rush: newProgress(), attempts: [], runs: [], misses: [], records: [] });
export const visionModes = ['squares', 'vanish', 'memory', 'blind', 'calculate'];
export const rushModes = ['180', '300', 'survival'];
const counter = (x) => Number.isSafeInteger(x) && x >= 0 && x < 8640000000000000;
const str = (x) => typeof x === 'string' && x.length > 0 && x.length <= 512;
const validList = (a, cap, test) => Array.isArray(a) && a.length <= cap && a.every((x) => x && test(x));
export function validPuzzle(p) {
  if (
    !str(p.id) ||
    !str(p.source) ||
    !str(p.fen) ||
    !str(p.line) ||
    !/^([a-h][1-8][a-h][1-8][qrbn]?)( [a-h][1-8][a-h][1-8][qrbn]? [a-h][1-8][a-h][1-8][qrbn]?){0,2}$/.test(
      p.line,
    )
  )
    return false;
  try {
    const b = new Chess(p.fen);
    if (
      b
        .board()
        .flat()
        .filter((x) => x?.type === 'k').length !== 2
    )
      return false;
    for (const u of p.line.split(' ')) {
      if (b.isGameOver() || b.move(u).lan !== u) return false;
    }
    return true;
  } catch {
    return false;
  }
}
const runRow = (x) =>
  counter(x.at) &&
  rushModes.includes(x.mode) &&
  ['personal', 'study'].includes(x.pool) &&
  counter(x.score) &&
  counter(x.misses) &&
  counter(x.combo) &&
  x.combo <= x.score;
export function readLab(x) {
  if (x == null) return labDefaults();
  if (
    !validList(
      x.attempts,
      1500,
      (a) =>
        str(a.id) &&
        ['Defense', 'Strategy', 'Vision', 'Review', 'Hold'].includes(a.tab) &&
        typeof a.clean === 'boolean' &&
        counter(a.at) &&
        [1, 2, 3].includes(a.level),
    ) ||
    !validList(x.runs, 60, runRow) ||
    !validList(x.records, 6, runRow) ||
    !validList(x.misses, 100, validPuzzle)
  )
    throw Error('Invalid training studio backup');
  return {
    rush: readProgress(x.rush),
    attempts: x.attempts,
    runs: x.runs,
    records: x.records,
    misses: x.misses,
  };
}
export function remember(lab, tab, id, clean, level = 1, at = Date.now()) {
  const attempts = [{ tab, id, clean, level, at }, ...lab.attempts].slice(0, 1500);
  const misses = tab === 'Review' && clean ? lab.misses.filter((m) => m.id !== id) : lab.misses;
  return { ...lab, attempts, misses };
}
export function addMiss(lab, card) {
  const { id, source, fen, line } = card;
  return {
    ...lab,
    misses: [{ id, source, fen, line }, ...lab.misses.filter((m) => m.id !== id)].slice(0, 100),
  };
}
export function recordRun(lab, run, at = Date.now()) {
  const { pool, mode, score, combo, misses } = run,
    row = { pool, mode, score, combo, misses, at };
  const same = (r) => r.pool === pool && r.mode === mode,
    best = lab.records.find(same);
  const records =
    best && (best.score > score || (best.score === score && best.combo >= combo))
      ? lab.records
      : [row, ...lab.records.filter((r) => !same(r))];
  return { ...lab, runs: [row, ...lab.runs].slice(0, 60), records };
}
