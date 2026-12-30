import { reportMatches } from './engine-model.mjs';
export const mentorDefaults = () => ({
  auto: true,
  paused: false,
  saver: true,
  deep: false,
  queue: [],
  failed: [],
  sync: [],
  checkins: [],
  attempts: [],
  days: [],
  breaks: true,
  planMinutes: 30,
});
export const moods = ['Calm', 'Energized', 'Tired', 'Frustrated', 'Distracted'];
export const modes = ['rapid', 'blitz', 'bullet', 'daily'];
export const localDay = (t = Date.now()) => {
  const d = new Date(t);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
};
export function validateMentor(m) {
  if (m == null) return mentorDefaults();
  const str = (x) => typeof x === 'string' && x.length > 0,
    num = (x) => Number.isSafeInteger(x) && x >= 0 && x < 8640000000000000;
  const list = (a, f) => Array.isArray(a) && a.every((x) => x != null && f(x));
  if (
    !['auto', 'paused', 'saver', 'deep', 'breaks'].every((k) => typeof m[k] === 'boolean') ||
    ![15, 30, 45].includes(m.planMinutes) ||
    !list(m.queue, str) ||
    !list(m.failed, (x) => str(x.id) && str(x.reason)) ||
    !list(
      m.sync,
      (x) =>
        num(x.at) &&
        num(x.count) &&
        str(x.message) &&
        str(x.mode) &&
        ['official', 'archive', 'partial'].includes(x.kind),
    ) ||
    !list(
      m.checkins,
      (x) => num(x.at) && str(x.id) && moods.includes(x.mood) && [1, 2, 3, 4, 5].includes(x.focus),
    ) ||
    !list(
      m.attempts,
      (x) =>
        num(x.at) &&
        str(x.id) &&
        str(x.pattern) &&
        str(x.mode) &&
        ['solved', 'retry', 'revealed', 'held', 'won', 'draw', 'lost'].includes(x.result),
    ) ||
    !list(m.days, (x) => str(x.day) && str(x.mode) && list(x.done, str))
  )
    throw Error('Invalid personal coach data in backup');
  return {
    ...m,
    queue: [...new Set(m.queue)],
    failed: m.failed.slice(0, 100),
    sync: m.sync.slice(0, 30),
    attempts: m.attempts.slice(0, 2000),
    days: m.days.slice(0, 120),
  };
}
export function addGames(m, games, reports = {}, manual = false) {
  const ids = new Set(m.queue);
  const next = games
    .filter(
      (g) =>
        typeof g.pgn === 'string' &&
        g.pgn.trim() &&
        !ids.has(g.id) &&
        !reportMatches(reports[g.id], g.pgn),
    )
    .sort((a, b) => b.end - a.end);
  for (const g of next) ids.add(g.id);
  return {
    ...m,
    queue: [...ids],
    failed: m.failed.filter((x) => !ids.has(x.id)),
    paused: manual ? false : m.paused,
  };
}
export function queueImported(previous, next) {
  const m = next.mentor || mentorDefaults();
  if (!m.auto || previous.user !== next.user || previous.games === next.games) return next;
  const ids = new Set(previous.games.map((g) => g.id));
  return {
    ...next,
    mentor: addGames(
      m,
      next.games.filter((g) => !ids.has(g.id)),
      next.engineReports,
    ),
  };
}
export function recordSync(s, mode, result, at = Date.now()) {
  const m = s.mentor || mentorDefaults();
  const entry = {
    at,
    mode,
    kind: result.kind || 'partial',
    count: s.games.length,
    message: result.message,
  };
  return { ...s, mentor: { ...m, sync: [entry, ...m.sync].slice(0, 30) } };
}
export function logAttempt(m, entry) {
  return { ...m, attempts: [entry, ...m.attempts].slice(0, 2000) };
}
export function toggleTask(m, day, mode, id) {
  const others = m.days.filter((x) => x.day !== day || x.mode !== mode);
  const done = new Set(m.days.find((x) => x.day === day && x.mode === mode)?.done || []);
  if (done.has(id)) done.delete(id);
  else done.add(id);
  return { ...m, days: [{ day, mode, done: [...done] }, ...others].slice(0, 120) };
}
