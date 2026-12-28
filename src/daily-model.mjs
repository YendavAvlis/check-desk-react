import { dayKey } from './training-model.mjs';
import { replay } from './chess.ts';
import { examples, personalLines } from './calculation-model.mjs';
import { course as endings } from './ending-lessons.mjs';
import { lessonProgress, budgets, focuses, openingRotation, planFor, dateShift, finished } from './practice-model.mjs';
import { repertoireIndex, repertoireTarget } from './opening-practice-model.mjs';
import { studyCards } from './tactics-cards.mjs';
import { academyCards } from './academy-model.mjs';

function candidates(progress, tab, collection, now) {
  return collection
    .map((card, i) => {
      let p = lessonProgress(progress, tab, card.id);
      if (tab === 'EndgameAcademy') {
        const played = lessonProgress(progress, 'Play', card.id);
        if (played.last && played.last.at > (p.last?.at || 0)) p = played;
      }
      const due = !!p.last && p.due <= now;
      // Retry a missed exercise when due, then due clean reviews, unseen
      // material, and finally the oldest scheduled item.
      const priority = due ? (p.streak ? 2 : 3) : p.last ? 0 : 1;
      return { card, i, p, due, priority };
    })
    .sort((a, b) => b.priority - a.priority || a.p.due - b.p.due || a.i - b.i);
}
function reviewReason(r) {
  return r.due
    ? r.p.streak
      ? 'Your next spaced review is due. '
      : 'Last time you needed help or missed a detail. Try again from memory. '
    : '';
}
export function coachingEvidence(s, now = Date.now()) {
  const recent = [...s.games].sort((a, b) => b.end - a.end).slice(0, 20);
  const reviews = recent.map((g) => s.reviews[g.id]).filter((r) => r?.reviewed);
  const tagged = (...tags) =>
    reviews.filter((r) => tags.some((t) => (Array.isArray(r.tags) && r.tags.includes(t)) || r.phase === t))
      .length;
  const openings = [...repertoireIndex(s.repertoire).values()]
    .filter((r) => r.record?.due <= now)
    .sort((a, b) => a.record.due - b.record.due);
  const personal = personalLines(s.games, s.engineReports);
  const library = Object.keys(s.tactics.reviews).length ? [...studyCards(), ...academyCards()] : [];
  const due = library
    .filter((c) => s.tactics.reviews[c.id]?.due <= now)
    .sort((a, b) => s.tactics.reviews[a.id].due - s.tactics.reviews[b.id].due);
  const unreviewed = recent.find(
    (g) =>
      g.result === 'loss' &&
      !s.reviews[g.id]?.reviewed &&
      g.id.length < 400 &&
      g.pgn &&
      replay(g.pgn)?.moves.length,
  );
  return {
    recent: recent.length,
    reviewed: reviews.length,
    calculation: tagged('Tactics / calculation', 'Blunder / hanging piece'),
    ending: tagged('Endgame', 'Conversion'),
    opening: tagged('Opening', 'Opening knowledge'),
    openings,
    personal,
    due,
    unreviewed,
  };
}
export function dailyPlan(
  s,
  minutes = s.practice.minutes,
  focus = s.practice.focus,
  now = Date.now(),
  evidence = coachingEvidence(s, now),
) {
  if (!budgets.includes(minutes) || !focuses.includes(focus)) throw Error('Unknown coaching setting');
  const date = dayKey(now),
    p = s.practice;
  const used = new Set(planFor(p, dateShift(date, -1))?.tasks.map((t) => t.tab + '|' + t.target));
  const tasks = [];
  function add(tab, target, title, reason, weight, topic) {
    if (!target || target.length > 850) return;
    const priority = weight + (focus === topic ? 200 : 0) - (used.has(tab + '|' + target) ? 8 : 0);
    tasks.push({ tab, target, title: title.slice(0, 210), reason: reason.slice(0, 480), priority, topic });
  }
  const e = evidence;
  const personal = e.personal.filter(
    (c) => !lessonProgress(p, 'Calculate', c.id).last || lessonProgress(p, 'Calculate', c.id).due <= now,
  );
  const calculations = candidates(p, 'Calculate', [...personal, ...examples()], now);
  const ending = candidates(p, 'EndgameAcademy', endings, now);
  const c = calculations[0],
    l = ending[0];
  const tags = (n, topic) =>
    n ? n + (n === 1 ? ' recent review flagged ' : ' recent reviews flagged ') + topic + '. ' : '';
  const bonus = (r) => (r.due ? (r.p.streak ? 25 : 42) : r.p.last ? -18 : 0);
  add(
    'Calculate',
    c.card.id,
    c.card.group === 'My games' ? 'Recalculate ' + c.card.source : 'Visualise · ' + c.card.group,
    reviewReason(c) +
      (c.card.loss
        ? 'Your saved engine report found a ' +
          c.card.loss +
          ' cp drop. Calculate a new line before seeing the answer.'
        : tags(e.calculation, 'tactics') +
          'Calculate both sides, then check the final position in your head.'),
    50 + bonus(c) + Math.min(30, 10 * e.calculation) + (c.card.loss ? 38 : 0),
    'Calculation',
  );
  add(
    'EndgameAcademy',
    l.card.id,
    l.card.title,
    reviewReason(l) +
      tags(e.ending, 'endgames or conversion') +
      'Recall the technique as ' +
      l.card.color +
      '. Study the model if you get stuck.',
    46 + bonus(l) + Math.min(36, 12 * e.ending),
    'Endgames',
  );
  const scheduled = e.openings[0];
  if (scheduled) {
    const r = s.repertoire.find((r) => r.id === scheduled.openingId);
    const v = r?.variants?.find((v) => v.id === scheduled.lineId);
    add(
      'Repertoire',
      repertoireTarget(scheduled),
      'Recall · ' + (v?.name || r?.name || 'Opening'),
      e.openings.length +
        ' saved ' +
        (e.openings.length === 1 ? 'line is' : 'lines are') +
        ' due. Start with the oldest and save a full recall attempt.',
      78,
      'Openings',
    );
  } else {
    // Continue after the last opening assignment, even if intervening days had no opening task.
    const previous = p.days
      .filter((d) => d.date < date)
      .flatMap((d) => d.tasks)
      .find((t) => t.tab === 'Adaptive');
    const last = openingRotation.findIndex((o) => o.target === previous?.target);
    const next = openingRotation[(last + 1) % openingRotation.length];
    add(
      'Adaptive',
      next.target,
      next.title,
      tags(e.opening, 'the opening') + 'Handle a changing reply and save one full attempt.',
      38 + Math.min(33, 11 * e.opening),
      'Openings',
    );
  }
  if (e.unreviewed)
    add(
      'Coach',
      JSON.stringify([e.unreviewed.id, 0]),
      'Review vs ' + String(e.unreviewed.opponent || 'opponent'),
      'This recent loss still needs a review. Find the turning point and save a lesson from the game.',
      57,
      'Review',
    );
  const card =
    e.due[0] ||
    studyCards().find((c) => !s.tactics.reviews[c.id] && !used.has('Tactics|solve:' + c.id)) ||
    studyCards()[0];
  add(
    'Tactics',
    'solve:' + card.id,
    'Tactics · ' + card.title,
    e.due.length
      ? 'You have ' +
          e.due.length +
          ' tactical ' +
          (e.due.length === 1 ? 'review' : 'reviews') +
          ' due. Solve and rate the oldest.'
      : 'Pick a candidate move and rate your recall after playing the position.',
    e.due.length ? 67 : 33,
    'Tactics',
  );
  const extra = calculations[1];
  add(
    'Calculate',
    extra.card.id,
    'Second line · ' + extra.card.group,
    reviewReason(extra) + 'Try a different position. Look for your opponent’s strongest defence.',
    20,
    'Extra',
  );
  const count = minutes === 10 ? 2 : minutes === 20 ? 3 : minutes === 30 ? 4 : 5;
  const chosen = tasks.sort((a, b) => b.priority - a.priority).slice(0, count);
  const each = Math.floor(minutes / count);
  return {
    date,
    minutes,
    focus,
    note: '',
    tasks: chosen.map(({ priority, topic, ...t }, i) => ({
      ...t,
      minutes: each + Number(i < minutes % count),
      done: false,
    })),
  };
}
export function lastWeek(progress, today = dayKey()) {
  return Array.from({ length: 7 }, (_, i) => {
    const date = dateShift(today, i - 6),
      day = planFor(progress, date);
    const done = day?.tasks.filter((t) => t.done) || [];
    return {
      date,
      done: done.length,
      total: day?.tasks.length || 0,
      complete: finished(day),
      minutes: done.reduce((m, t) => m + t.minutes, 0),
    };
  });
}
