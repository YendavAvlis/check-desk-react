import { questionById } from './endgame-workbook.mjs';
import { Chess } from 'chess.js';
import { endingById } from './ending-lessons.mjs';
import { dayKey } from './training-model.mjs';

export const budgets = [10, 20, 30, 45, 60];
export const focuses = ['Automatic', 'Calculation', 'Endgames', 'Openings'];
export const openingRotation = [
  { target: 'italian-mix', title: 'Italian Game & Evans Gambit' },
  { target: 'vienna-mix', title: 'Vienna Gambit & System' },
  { target: 'black-mix', title: 'Practise a Black defence' },
  { target: 'jobava', title: 'Jobava London System' },
];
export const blankPractice = () => ({ minutes: 20, focus: 'Automatic', days: [], attempts: [], play: null });
export const lessonTabs = ['Calculate', 'EndgameAcademy'];
const taskTabs = [...lessonTabs, 'Repertoire', 'Adaptive', 'Tactics', 'Coach'];
const integer = (v, min = 0, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(v) && v >= min && v <= max;
const text = (s, max) => typeof s === 'string' && s.length <= max;
export const dateShift = (date, delta) => {
  const d = new Date(date + 'T12:00:00');
  d.setDate(d.getDate() + delta);
  return dayKey(d.getTime());
};
export const finished = (day) => !!day?.tasks?.length && day.tasks.every((t) => t.done);
export function currentStreak(days, today = dayKey()) {
  const done = new Set(days.filter(finished).map((d) => d.date));
  let date = done.has(today) ? today : dateShift(today, -1),
    count = 0;
  while (done.has(date) && count < days.length) {
    count++;
    date = dateShift(date, -1);
  }
  return count;
}
export const planFor = (progress, date = dayKey()) => progress.days.find((d) => d.date === date);
export function saveDay(progress, day) {
  return {
    ...progress,
    days: [day, ...progress.days.filter((d) => d.date !== day.date)]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 90),
  };
}
export function beginDay(progress, day) {
  if (planFor(progress, day.date)) return progress;
  return saveDay({ ...progress, minutes: day.minutes, focus: day.focus }, day);
}
export function markTask(progress, date, index, done) {
  const plan = planFor(progress, date);
  if (!plan || !plan.tasks[index] || plan.tasks[index].done === done) return progress;
  return saveDay(progress, { ...plan, tasks: plan.tasks.map((t, i) => (i === index ? { ...t, done } : t)) });
}
export function logAttempt(progress, kind, id, score, max, assisted, at = Date.now()) {
  const next = {
    ...progress,
    attempts: [{ kind, id, score, max, assisted, at }, ...progress.attempts].slice(0, 300),
  };
  const date = dayKey(at);
  const idx = planFor(next, date)?.tasks.findIndex(
    (t) => t.tab === (kind === 'Play' ? 'EndgameAcademy' : kind) && t.target === id,
  );
  return idx >= 0 ? markTask(next, date, idx, true) : next;
}

export const maxEndgamePlies = 120;
export function endBoard(game) {
  const lesson = endingById(game.id);
  if (!lesson || !Array.isArray(game.moves) || game.moves.length > maxEndgamePlies)
    throw Error('Unknown endgame');
  const board = new Chess(lesson.fen);
  for (const move of game.moves) {
    if (!text(move, 5) || board.isGameOver() || board.move(move).lan !== move)
      throw Error('Invalid endgame move');
  }
  return board;
}
export function endResult(board, lesson, plies) {
  if (board.isCheckmate()) {
    const won = board.turn() !== lesson.fen.split(' ')[1];
    return { label: won ? 'You delivered checkmate' : 'Stockfish delivered checkmate', success: won };
  }
  if (board.isDraw()) {
    const label = board.isStalemate()
      ? 'Stalemate'
      : board.isInsufficientMaterial()
        ? 'Insufficient material'
        : board.isThreefoldRepetition()
          ? 'Threefold repetition'
          : 'Fifty-move rule';
    return { label: 'Draw · ' + label, success: lesson.goal === 'draw' };
  }
  if (plies >= maxEndgamePlies) return { label: 'Practice limit reached', success: false };
  return null;
}
export function stepGame(progress, move, computer, now = Date.now()) {
  const p = progress.play;
  const lesson = endingById(p.id),
    board = endBoard(p);
  if (endResult(board, lesson, p.moves.length) || (board.turn() !== lesson.fen.split(' ')[1]) !== computer)
    throw Error('Unexpected endgame turn');
  const m = board.move(move);
  const play = { ...p, moves: [...p.moves, m.lan] };
  const result = endResult(board, lesson, play.moves.length);
  const next = { ...progress, play };
  return result ? logAttempt(next, 'Play', p.id, Number(result.success), 1, p.assisted, now) : next;
}
export function undoGame(game) {
  if (!game?.moves.length || endResult(endBoard(game), endingById(game.id), game.moves.length)) return game;
  return { ...game, assisted: true, moves: game.moves.slice(0, game.moves.length % 2 ? -1 : -2) };
}
export function lessonProgress(progress, kind, id) {
  const attempts = progress.attempts.filter((a) => a.id === id && a.kind === kind);
  const clean = (a) => !a.assisted && a.score === a.max;
  let streak = 0;
  for (const a of attempts) {
    if (!clean(a)) break;
    streak++;
  }
  const last = attempts[0];
  const due = last ? last.at + (streak ? [1, 3, 7, 14, 30][Math.min(streak - 1, 4)] * 86400000 : 600000) : 0;
  return { last, due, runs: attempts.length, streak, passed: attempts.some(clean) };
}
function validTask(t) {
  if (
    !t ||
    !taskTabs.includes(t.tab) ||
    !text(t.title, 210) ||
    !text(t.reason, 480) ||
    !text(t.target, 850) ||
    !t.target ||
    !integer(t.minutes, 1, 60) ||
    typeof t.done !== 'boolean'
  )
    return false;
  if (t.tab === 'Adaptive' && !openingRotation.some((o) => o.target === t.target)) return false;
  if (t.tab === 'EndgameAcademy' && !endingById(t.target)) return false;
  if (t.tab === 'Coach') {
    const link = JSON.parse(t.target);
    if (!Array.isArray(link) || !text(link[0], 800) || !integer(link[1], 0, 600)) return false;
  }
  return true;
}
function validDay(d) {
  return (
    d &&
    /^\d{4}-\d{2}-\d{2}$/.test(d.date) &&
    dateShift(d.date, 0) === d.date &&
    text(d.note, 400) &&
    budgets.includes(d.minutes) &&
    focuses.includes(d.focus) &&
    Array.isArray(d.tasks) &&
    integer(d.tasks.length, 2, 5) &&
    d.tasks.every(validTask) &&
    new Set(d.tasks.map((t) => t.tab + '|' + t.target)).size === d.tasks.length &&
    d.tasks.reduce((n, t) => n + t.minutes, 0) === d.minutes
  );
}
export function validatePractice(value) {
  if (value === undefined) return blankPractice();
  try {
    const { minutes, focus, days, attempts, play } = value;
    if (
      value.workbook !== undefined &&
      (!value.workbook ||
        typeof value.workbook !== 'object' ||
        Array.isArray(value.workbook) ||
        Object.entries(value.workbook).some(
          ([key, mark]) => !questionById(key) || !['solved', 'retry'].includes(mark),
        ))
    )
      throw Error();
    if (play !== null) {
      if (![8, 10, 12, 14, 16, 19].includes(play.depth) || typeof play.assisted !== 'boolean') throw Error();
      endBoard(play);
    }
    if (
      budgets.includes(minutes) &&
      focuses.includes(focus) &&
      Array.isArray(days) &&
      days.length <= 90 &&
      days.every(validDay) &&
      new Set(days.map((d) => d.date)).size === days.length &&
      Array.isArray(attempts) &&
      attempts.length <= 300 &&
      attempts.every(
        (a) =>
          a &&
          [...lessonTabs, 'Play'].includes(a.kind) &&
          text(a.id, 120) &&
          a.id &&
          (a.kind === 'Calculate' || endingById(a.id)) &&
          integer(a.max, 1, 25) &&
          integer(a.score, 0, a.max) &&
          integer(a.at) &&
          typeof a.assisted === 'boolean',
      )
    )
      return value;
  } catch {}
  throw Error('Invalid practice or daily coaching backup');
}
