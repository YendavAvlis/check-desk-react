import { Chess } from 'chess.js';
import { replay } from './chess.ts';
import { signature, recordAttempt } from './repertoire-model.mjs';

const standard = new Chess().fen();
const titleKey = (name) =>
  name
    .toLowerCase()
    .replace(/defense/g, 'defence')
    .replace(/[^a-z0-9]/g, '');

// Book entries are canonical numbered SAN. User entries can include PGN headers,
// annotations and move numbers in other formats, so replay those before matching.
export function bookKey(color, branch) {
  return color + ':' + branch.line.replace(/\d+\.\s*/g, '').trim();
}

export function startPly(color, branch) {
  return 2 * (branch.turn - 1) + (color === 'Black' ? 1 : 0);
}

export function repertoireIndex(repertoire) {
  const index = new Map();
  for (const opening of repertoire) {
    for (const { id, line } of [{ id: 'main', line: opening.line }, ...(opening.variants || [])]) {
      if (!line?.trim()) continue;
      const data = replay(line);
      if (!data?.moves.length || data.fens[0] !== standard) continue;
      const key = opening.color + ':' + signature(data.moves);
      const record = opening.training?.[id];
      const valid = record?.signature === key ? record : undefined;
      // Retain the most recent progress if two saved entries represent the same line.
      if (!index.has(key) || (valid?.last ?? -1) > (index.get(key).record?.last ?? -1)) {
        index.set(key, { openingId: opening.id, lineId: id, record: valid });
      }
    }
  }
  return index;
}

// Add only the requested lines. A full-line score and its repertoire entry are
// committed in the same state update so that review dates always have an owner.
export function saveBookLines(repertoire, family, branches, uid, attempt = null, now = Date.now()) {
  if (attempt && branches.length !== 1) throw Error('Select one line to score');
  const lookup = repertoireIndex(repertoire);
  // Book courses can share one repertoire tree and the same opening statistics.
  const { color, match, against } = family;
  const name = family.repertoireName || family.name;
  let next = repertoire;
  let host = next.find((r) => r.color === color && titleKey(r.name) === titleKey(name));
  for (const branch of branches) {
    const key = bookKey(color, branch);
    let item = lookup.get(key);
    if (!item) {
      if (!host) {
        host = { id: uid(), name, color, match, against, line: branch.line, notes: branch.notes, level: 0 };
        next = [...next, host];
        item = { openingId: host.id, lineId: 'main' };
      } else {
        const variation = { id: uid(), name: branch.name, line: branch.line, notes: branch.notes };
        host = { ...host, variants: [...(host.variants || []), variation] };
        next = next.map((r) => (r.id === host.id ? host : r));
        item = { openingId: host.id, lineId: variation.id };
      }
      lookup.set(key, item);
    }
    if (attempt) {
      const moves = key.split(':')[1].split(' ').length;
      if (attempt.questions !== Math.ceil(moves / 2)) throw Error('Complete the full line before saving');
      const result = recordAttempt(item.record, key, attempt, now);
      next = next.map((r) =>
        r.id === item.openingId ? { ...r, training: { ...r.training, [item.lineId]: result } } : r,
      );
    }
  }
  return next;
}

// Older links carry only the opening id. Keep their main-line behavior.
export function repertoireTarget({ openingId, lineId }) {
  return lineId === 'main' ? openingId : JSON.stringify([openingId, lineId]);
}

export function resolveRepertoireTarget(repertoire, target) {
  const direct = repertoire.find((o) => o.id === target);
  if (target && !direct) {
    for (const opening of repertoire) {
      const branch = opening.variants?.find(
        (v) => repertoireTarget({ openingId: opening.id, lineId: v.id }) === target,
      );
      if (branch) return { openingId: opening.id, lineId: branch.id };
    }
  }
  return { openingId: direct?.id || repertoire[0]?.id || '', lineId: 'main' };
}
