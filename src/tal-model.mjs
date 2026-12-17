import { Chess } from 'chess.js';
import { drills, weeks } from './tal-lessons.mjs';
import { validMatch, LIMIT } from './tal-match.mjs';

export const blocks = [
  {
    title: 'Tactical puzzles',
    minutes: 15,
    icon: 'puzzle',
    help: 'Solve a pattern, then repeat it without a hint.',
  },
  {
    title: 'Calculation',
    minutes: 10,
    icon: 'review',
    help: 'Keep the pieces still. Write two candidates and the strongest reply to each.',
  },
  {
    title: 'Tal game study',
    minutes: 10,
    icon: 'book',
    help: 'Predict Tal’s moves, then replay the full game and identify the turning point.',
  },
  {
    title: 'Rapid · 10+0',
    minutes: 20,
    icon: 'clock',
    help: 'Play one 10+0 game locally or online. The study timer is separate from the game clocks.',
  },
  {
    title: 'Self-review',
    minutes: 5,
    icon: 'report',
    help: 'Revisit your critical decision and write one improvement before you turn on Stockfish.',
  },
];
export const totalMinutes = blocks.reduce((n, b) => n + b.minutes, 0);
export function dayKey(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}
export const blankTal = () => ({
  records: {},
  notes: {},
  weeks: [],
  rapid: [],
  match: null,
  timer: null,
  position: drills[0].id,
});
const plain = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const count = (x) => Number.isSafeInteger(x) && x >= 0;
const known = (id) => drills.some((d) => d.id === id);
const record = (r) =>
  plain(r) &&
  [r.runs, r.matched, r.clean, r.last].every(count) &&
  r.matched <= r.runs &&
  r.clean <= r.matched;
const validTimer = (t) =>
  plain(t) &&
  /^\d{4}-\d{2}-\d{2}$/.test(t.date) &&
  count(t.index) &&
  t.index < blocks.length &&
  count(t.left) &&
  t.left <= blocks[t.index].minutes * 60000 &&
  (t.since === null || count(t.since));
function validEntry(row) {
  if (!plain(row) || typeof row.id !== 'string' || !row.id.length || row.id.length > 100000) return false;
  if (!Object.hasOwn(row, 'game')) return true;
  const g = row.game;
  if (
    !plain(g) ||
    g.id !== row.id ||
    !row.id.startsWith('tal-local-') ||
    g.mode !== 'rapid' ||
    !count(g.end) ||
    !['White', 'Black'].includes(g.color) ||
    !['win', 'loss', 'draw'].includes(g.result) ||
    ![g.pgn, g.opponent, g.opening].every((x) => typeof x === 'string') ||
    g.pgn.length > 100000
  )
    return false;
  try {
    new Chess().loadPgn(g.pgn);
    return true;
  } catch {
    return false;
  }
}
export function validateTal(t) {
  if (t === undefined) return blankTal();
  if (
    !plain(t) ||
    !known(t.position) ||
    !plain(t.records) ||
    !plain(t.notes) ||
    !Object.entries(t.records).every(([key, r]) => known(key) && record(r)) ||
    !Object.entries(t.notes).every(([key, s]) => known(key) && typeof s === 'string' && s.length <= 4000) ||
    !Array.isArray(t.weeks) ||
    new Set(t.weeks).size !== t.weeks.length ||
    !t.weeks.every((w) => Number.isInteger(w) && w >= 1 && w <= weeks.length) ||
    !Array.isArray(t.rapid) ||
    t.rapid.length > LIMIT ||
    !t.rapid.every(validEntry) ||
    new Set(t.rapid.map((r) => r.id)).size !== t.rapid.length ||
    !(t.timer === null || validTimer(t.timer)) ||
    !(
      t.match === null ||
      (validMatch(t.match) && t.rapid.length < LIMIT && !t.rapid.some((r) => r.id === t.match.id))
    )
  ) {
    throw Error('Invalid Tal training data in backup');
  }
  return t;
}
export const activeWeek = (tal) => weeks.find((w) => !tal.weeks.includes(w.week)) || null;
export function toggleWeek(tal, n) {
  if (!weeks.some((x) => x.week === n)) return tal;
  return { ...tal, weeks: tal.weeks.includes(n) ? tal.weeks.filter((x) => x !== n) : [...tal.weeks, n] };
}
export function recordRun(tal, id, matched, assisted, now = Date.now()) {
  const r = tal.records[id] || { runs: 0, matched: 0, clean: 0 };
  return {
    ...tal,
    records: {
      ...tal.records,
      [id]: {
        runs: r.runs + 1,
        matched: r.matched + Number(matched),
        clean: r.clean + Number(matched && !assisted),
        last: now,
      },
    },
  };
}
export function drillData(drill) {
  const c = new Chess();
  c.loadPgn(drill.game.pgn);
  const moves = c.history({ verbose: true });
  const line = moves.slice(drill.start, drill.start + 2 * drill.turns - 1);
  return { moves, line, fens: [moves[0].before, ...moves.map((m) => m.after)] };
}
export const uci = (m) => m.from + m.to + (m.promotion || '');
export function tryMove(fen, value) {
  try {
    const c = new Chess(fen);
    // Match notation to a legal move, including castling and promotions.
    const input = value.trim().replaceAll('0', 'O');
    return (
      c
        .moves({ verbose: true })
        .find((m) => uci(m) === input || m.san === input || m.san.replace(/[+#]$/, '') === input) || null
    );
  } catch {
    return null;
  }
}
export function printMove(m) {
  return m.before.split(' ')[5] + (m.color === 'w' ? '.' : '…') + m.san;
}
export function repertoireEntry(line, uid) {
  const { difficulty, ...opening } = line;
  return { ...opening, id: uid, level: 0 };
}
export const sessionId = (date, index) => 'tal:' + date + ':' + index;
export function daily(sessions, date) {
  const ids = new Set(sessions.filter((s) => s.date === date).map((s) => s.id));
  const done = blocks.map((_, i) => ids.has(sessionId(date, i)));
  return {
    done,
    minutes: blocks.reduce((n, b, i) => n + (done[i] ? b.minutes : 0), 0),
    next: done.indexOf(false),
  };
}
export function timerLeft(timer, now) {
  if (!timer) return 0;
  return Math.max(0, timer.left - (timer.since === null ? 0 : Math.max(0, now - timer.since)));
}
export function toggleTimer(timer, date, index, now) {
  const same = timer?.date === date && timer.index === index;
  const left = same ? timerLeft(timer, now) : 0;
  const pause = same && timer.since !== null && left > 0;
  return { date, index, left: left || blocks[index].minutes * 60000, since: pause ? null : now };
}
// A checked block is an explicit study log entry. Repeated clicks, deletion from
// Study history and restores therefore have just one source of truth.
export function setBlock(state, date, index, checked) {
  const block = blocks[index],
    id = sessionId(date, index),
    timer = state.tal.timer;
  if (!block || checked === state.sessions.some((s) => s.id === id)) return state;
  const session = {
    id,
    date,
    minutes: block.minutes,
    topic: 'Play like Tal · ' + block.title,
    notes: 'Daily routine',
  };
  return {
    ...state,
    sessions: checked ? [...state.sessions, session] : state.sessions.filter((s) => s.id !== id),
    tal: { ...state.tal, timer: timer?.index === index && timer.date === date ? null : timer },
  };
}
