import { dayKey } from './training-model.mjs';
import { repertoireTarget } from './opening-practice-model.mjs';
import { bookRows, pools } from './adaptive-book.mjs';
import { planFor, markTask } from './practice-model.mjs';

function matchesBook(pool, key) {
  const group = pools.find((p) => p.id === pool);
  return !!group && bookRows().some((r) => r.key === key && group.ids.includes(r.family.id));
}

// Check for a newly saved result from the existing modules. Merely visiting a
// screen or syncing a different account never completes an exercise.
export function creditExternal(before, next, date = dayKey()) {
  if (before.user !== next.user || next.practice !== before.practice) return next;
  let progress = next.practice;
  const day = planFor(progress, date);
  if (!day) return next;
  for (const [i, t] of day.tasks.entries()) {
    if (t.done) continue;
    let done = false;
    if (t.tab === 'Coach' && next.reviews !== before.reviews) {
      const [id] = JSON.parse(t.target);
      done = !!next.reviews[id]?.reviewed && !before.reviews[id]?.reviewed;
    }
    if (t.tab === 'Tactics' && next.tactics !== before.tactics) {
      const id = t.target.replace(/^solve:/, '');
      done = (next.tactics.reviews[id]?.count || 0) > (before.tactics.reviews[id]?.count || 0);
    }
    if (['Adaptive', 'Repertoire'].includes(t.tab) && next.repertoire !== before.repertoire) {
      done = next.repertoire.some((o) => {
        const previous = before.repertoire.find((p) => p.id === o.id);
        return Object.entries(o.training || {}).some(([lineId, r]) => {
          const old = previous?.training?.[lineId];
          const target = repertoireTarget({ openingId: o.id, lineId });
          return (
            (t.tab === 'Repertoire' ? t.target === target : matchesBook(t.target, r.signature)) &&
            r.attempts > (old?.signature === r.signature ? old.attempts : 0)
          );
        });
      });
    }
    if (done) progress = markTask(progress, date, i, true);
  }
  return progress === next.practice ? next : { ...next, practice: progress };
}
