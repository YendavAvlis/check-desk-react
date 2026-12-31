import { localDay } from './mentor-state.mjs';

export const newProgress = () => ({ rating: 1200, rated: 0, history: [], since: {}, daily: null });
const uint = (x) => Number.isSafeInteger(x) && x >= 0 && x < 8640000000000000;
const id = (x) => typeof x === 'string' && x.length > 0 && x.length <= 512;
const list = (a, n, f) => Array.isArray(a) && a.length <= n && a.every((x) => x && f(x));
const unique = (a) => new Set(a).size === a.length;
export function readProgress(p) {
  if (p === undefined) return newProgress();
  const d = p?.daily;
  if (
    !p ||
    !uint(p.rating) ||
    p.rating < 400 ||
    p.rating > 3000 ||
    !uint(p.rated) ||
    !list(
      p.history,
      10000,
      (r) =>
        id(r.id) &&
        uint(r.due) &&
        uint(r.last) &&
        r.due >= r.last &&
        uint(r.tries) &&
        r.tries > 0 &&
        uint(r.wins) &&
        r.wins <= r.tries &&
        [0, 1, 3, 7, 14, 30].includes(r.days),
    ) ||
    !unique(p.history.map((x) => x.id)) ||
    !p.since ||
    typeof p.since !== 'object' ||
    Array.isArray(p.since) ||
    Object.keys(p.since).length > 40 ||
    !Object.entries(p.since).every(([k, t]) => /^[a-z]{2,24}$/.test(k) && uint(t)) ||
    !(
      d === null ||
      (d &&
        /^\d{4}-\d{2}-\d{2}$/.test(d.day) &&
        list(d.ids, 10, id) &&
        unique(d.ids) &&
        list(d.done, 10, (x) => d.ids.includes(x)) &&
        unique(d.done) &&
        uint(d.solved) &&
        d.solved <= d.done.length)
    )
  )
    throw Error('Invalid training studio puzzle progress');
  return p;
}
export function nextDue(now, days) {
  if (!days) return now;
  const date = new Date(now);
  date.setDate(date.getDate() + days);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}
export function practiceResult(progress, card, result, now = Date.now()) {
  const { pass, hint, seconds, mode } = result;
  const old = progress.history.find((x) => x.id === card.id);
  const rank = card.rank || 1;
  const clean = pass && !hint;
  const days = !pass
    ? 0
    : hint
      ? 1
      : seconds > rank * 35
        ? 3
        : old?.wins >= 2 && old.days >= 14 && old.due <= now
          ? 30
          : seconds <= rank * 8 || old?.days >= 7
            ? 14
            : 7;
  // Only the first scored encounter counts toward the local estimate.
  const rated = !old && !hint && mode !== 'review' && mode !== 'retry';
  const expected = 1 / (1 + 10 ** ((progress.rating - (800 + 250 * rank)) / 400));
  const delta = rated ? Math.round(32 * (Number(clean) - expected)) : 0;
  const entry = {
    id: card.id,
    last: now,
    due: nextDue(now, days),
    days,
    tries: (old?.tries || 0) + 1,
    wins: (old?.wins || 0) + Number(clean),
  };
  const since = { ...progress.since };
  for (const key of card.tags || []) since[key] ??= now;
  let daily = progress.daily;
  if (mode === 'daily' && daily?.ids.includes(card.id) && !daily.done.includes(card.id)) {
    daily = { ...daily, done: [...daily.done, card.id], solved: daily.solved + Number(clean) };
  }
  return {
    rating: Math.max(400, Math.min(3000, progress.rating + delta)),
    rated: progress.rated + Number(rated),
    history: [entry, ...progress.history.filter((x) => x.id !== card.id)].slice(0, 10000),
    since,
    daily,
  };
}
export function changeInterval(progress, id, days) {
  return {
    ...progress,
    history: progress.history.map((h) => (h.id === id ? { ...h, days, due: nextDue(h.last, days) } : h)),
  };
}
export function dailyPlan(progress, cards, now = Date.now()) {
  const day = localDay(now);
  const previous = progress.daily?.day === day ? progress.daily : null;
  const available = new Set(cards.map((c) => c.id));
  const done = previous?.done || [];
  const ids = [
    ...new Set([
      ...(previous?.ids || []).filter((id) => done.includes(id) || available.has(id)),
      ...cards.map((c) => c.id),
    ]),
  ].slice(0, 10);
  return { day, ids, done, solved: previous?.solved || 0 };
}
