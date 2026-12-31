import { Chess } from 'chess.js';
import { difficulty, shuffle, runState } from './lab-model.mjs';
import { topics } from './mentor-insights.mjs';
import { formatEval } from './engine-model.mjs';
export const checkDepth = 13;
export const label = (t) => topics[t]?.[0] || 'Calculation';
export const cue = (t) => topics[t]?.[1] || topics.calculation[1];
export const formats = {
  180: '3 minutes',
  300: '5 minutes',
  survival: 'Survival',
  hunter: 'Weakness Hunter',
  daily: 'Daily practice',
  review: 'Scheduled review',
  retry: 'Retry',
};
export const competitive = (mode) => ['180', '300', 'survival'].includes(mode);
export function topicsFor(cards, samples, history) {
  const stats = new Map(history.map((h) => [h.id, h]));
  const counts = {};
  for (const c of cards) {
    const record = stats.get(c.id);
    for (const tag of c.tags || []) {
      const row = (counts[tag] ??= { tag, n: 0, tries: 0, misses: 0, games: 0 });
      row.n++;
      row.tries += record?.tries || 0;
      row.misses += (record?.tries || 0) - (record?.wins || 0);
    }
  }
  for (const row of Object.values(counts)) {
    row.games = samples.filter((g) => g.counts[row.tag]).length;
    row.weight = row.games + Math.sqrt(row.n) + (2 * row.misses) / (row.tries + 1);
  }
  return Object.values(counts).sort((a, b) => b.weight - a.weight);
}
export function ranked(cards, progress, weak, now = Date.now(), rng = Math.random) {
  const history = new Map(progress.history.map((h) => [h.id, h]));
  const weights = new Map(weak.map((w) => [w.tag, w.weight / weak[0].weight]));
  return shuffle(cards, rng)
    .map((c) => {
      const rank = c.rank || difficulty(c);
      const h = history.get(c.id);
      const weakness = Math.max(0, ...(c.tags || []).map((t) => weights.get(t) || 0));
      const priority =
        (h ? (h.due <= now ? 8 : -4 - h.days / 10) : 0) +
        weakness * 1.6 +
        (h ? 1 - h.wins / h.tries : 0) +
        (c.end ? Math.max(0, 1 - (now - c.end) / (90 * 86400000)) : 0);
      return { ...c, rank, priority };
    })
    .sort((a, b) => b.priority - a.priority);
}
// Pick only the next card. Keep the rest available, even after a promotion or a miss.
export function adjust(run, pass = null) {
  if (run.reason || run.mode === 'review' || run.mode === 'retry') return run;
  const target = Math.min(
    3,
    Math.max(1, run.target + (pass === false ? -1 : pass && run.streak % 2 === 0 ? 1 : 0)),
  );
  const deck = run.deck.slice();
  let best = run.index,
    value = -Infinity;
  for (let i = run.index; i < deck.length; i++) {
    const c = deck[i];
    const weight =
      (c.priority || 0) -
      Math.abs((c.rank || 1) - target) * 1.75 +
      (run.mode === 'daily' && c.gameId ? 20 : 0);
    if (weight > value) {
      best = i;
      value = weight;
    }
  }
  [deck[run.index], deck[best]] = [deck[best], deck[run.index]];
  return { ...run, target, deck };
}
export function beginPractice(cards, mode, pool, progress, now = Date.now()) {
  const target = progress.rating < 1220 ? 1 : progress.rating < 1500 ? 2 : 3;
  const run = runState(cards, mode, pool, now);
  return adjust({ ...run, target });
}
// Compare like time controls using equally sized sets on either side of first practice.
export function transfer(samples, mode, since, tag) {
  if (!since) return null;
  const list = samples.filter((x) => x.mode === mode && x.moves > 0).sort((a, b) => a.end - b.end);
  const prior = list.filter((x) => x.end < since).slice(-30);
  const later = list.filter((x) => x.end > since).slice(-30);
  const n = Math.min(prior.length, later.length);
  function stats(set) {
    const moves = set.reduce((s, g) => s + g.moves, 0);
    const errors = set.reduce((s, g) => s + (g.counts[tag] || 0), 0);
    return { moves, errors, rate: moves ? (errors * 100) / moves : null };
  }
  return {
    n,
    prior: prior.length,
    later: later.length,
    before: stats(n ? prior.slice(-n) : []),
    after: stats(n ? later.slice(-n) : []),
  };
}
const perspective = (ev, side) => ({ ...ev, value: ev.value * (side === 'b' ? -1 : 1) });
// Both scores describe child positions with the opponent to move.
export function compareMoves(ref, trial, side) {
  const a = perspective(ref, side),
    b = perspective(trial, side);
  const scores = 'Your side · reference ' + formatEval(a) + ' · played ' + formatEval(b);
  const win = (e) => e.kind === 'mate' && e.value > 0;
  const loss = (e) => e.kind === 'mate' && e.value <= 0;
  if (win(b)) return { ok: true, scores, reason: 'Your move keeps a forced checkmate.' };
  if (loss(b)) return { ok: false, scores, reason: 'The opponent can force checkmate.' };
  if (win(a))
    return { ok: false, scores, reason: 'Stockfish finds a forced mate in the reference line only.' };
  if (loss(a)) return { ok: true, scores, reason: 'This move avoids the forced mate.' };
  const cost = a.value - b.value;
  return {
    ok: cost <= 35,
    scores,
    reason:
      cost <= 35
        ? cost < 0
          ? 'Your move scores higher in this search.'
          : 'Your move is within 0.35 pawns of the reference.'
        : 'The alternative gives up ' + (cost / 100).toFixed(2) + ' pawns of evaluation.',
  };
}
export function describeMove(m) {
  const piece = { k: 'king', p: 'pawn', q: 'queen', r: 'rook', n: 'knight', b: 'bishop' };
  if (m.san.endsWith('#')) return m.san + ' is checkmate.';
  if (new Chess(m.fen || m.after).isDraw()) return m.san + ' ends the game in a draw.';
  const end = m.san.endsWith('+') ? ' with check.' : '.';
  if (m.promotion) return m.san + ' promotes to a ' + piece[m.promotion] + end;
  if (m.captured) return m.san + ' takes the ' + piece[m.captured] + ' on ' + m.to + end;
  if (m.san.endsWith('+')) return m.san + ' gives check and forces a reply.';
  if (new Chess(m.before).inCheck()) return m.san + ' gets the king out of check.';
  if (m.san.startsWith('O-O')) return m.san + ' castles and brings the rook into play.';
  const b = new Chess(m.after);
  const targets = b
    .board()
    .flat()
    .filter(
      (p) => p && p.color !== m.color && p.type !== 'p' && b.attackers(p.square, m.color).includes(m.to),
    );
  if (
    !targets.length &&
    (m.piece === 'n' || m.piece === 'b') &&
    m.from[1] === (m.color === 'w' ? '1' : '8')
  ) {
    const center = ['e4', 'e5', 'd4', 'd5'].filter((s) => b.attackers(s, m.color).includes(m.to));
    return (
      m.san +
      ' develops the ' +
      piece[m.piece] +
      (center.length ? ' and controls ' + center.join(' and ') : '') +
      '.'
    );
  }
  if (!targets.length && m.piece === 'p' && ['e4', 'e5', 'd4', 'd5'].includes(m.to))
    return m.san + ' puts a pawn in the center.';
  return (
    m.san +
    (targets.length
      ? ' attacks ' + targets.map((p) => 'the ' + piece[p.type] + ' on ' + p.square).join(' and ')
      : ' moves the ' + piece[m.piece] + ' to ' + m.to) +
    '.'
  );
}
export function continuation(fen, ev, limit) {
  const b = new Chess(fen),
    line = [];
  const pv = ev.best && ev.best !== ev.pv?.[0] ? [ev.best] : ev.pv || [];
  for (const u of pv.slice(0, limit)) {
    if (b.isGameOver()) break;
    try {
      const m = b.move(u);
      if (m.lan !== u) break;
      line.push(m.lan);
    } catch {
      break;
    }
  }
  return line;
}
export function alternative(fen, uci, results, remaining) {
  const b = new Chess(fen);
  const m = b.move(uci);
  const decision = compareMoves(results[0], results[1], m.color);
  const pv = continuation(m.after, results[1], Math.max(remaining, 3));
  const reply = pv[0] ? describeMove(b.move(pv[0])) : '';
  const extra = pv.slice(0, remaining);
  if (extra.length % 2) extra.pop();
  return { ...decision, reply, path: [uci, ...pv], extra };
}

// Describe only verifiable changes on the board. Avoid inferring a forced win from a motif.
export function lineLesson(card, moves) {
  const b = new Chess(card.fen);
  const played = moves.map((u) => b.move(u));
  const first = played[0],
    last = played.at(-1);
  if (b.isCheckmate()) return 'The king has no legal escape from ' + last.san + '.';
  if (b.isStalemate()) return 'The opponent has no legal move and is outside check. That saves a draw.';
  const values = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  const net = played.reduce(
    (n, m) =>
      n +
      (m.color === first.color ? 1 : -1) *
        ((values[m.captured] || 0) + (m.promotion ? values[m.promotion] - 1 : 0)),
    0,
  );
  if (card.tags?.includes('mate') && card.title === 'Prevent mate') {
    return (
      'In the game, ' +
      card.played +
      ' allowed a forced mate. Compare the king’s escape squares after ' +
      first.san +
      '.'
    );
  }
  if (net > 0)
    return (
      'Across this line you gain ' +
      net +
      ' point' +
      (net === 1 ? '' : 's') +
      ' of material before any further replies.'
    );
  if (first.san.endsWith('+'))
    return 'Opening with ' + first.san + ' forces the opponent to answer the check.';
  if (played.length >= 3)
    return (
      'The key reply is ' +
      played[1].san +
      '. After ' +
      first.san +
      ', you can answer it with ' +
      played[2].san +
      '.'
    );
  if (first.captured)
    return 'Check whether the piece on ' + first.to + ' can be taken back before moving on.';
  return cue(card.tags?.[0]);
}
