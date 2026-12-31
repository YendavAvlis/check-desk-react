import { Chess } from 'chess.js';
import { fingerprint } from './engine-model.mjs';
import { gameEvidence } from './coach-model.mjs';
import { patterns, explain } from './mentor-insights.mjs';

// Keep per-game evidence separate from deduplicated training positions.
export function collectDeck(games, reports, seen = new Set()) {
  const samples = [];
  const cards = [];
  for (const g of games) {
    const { rows, status } = gameEvidence(g, reports[g.id]);
    const counts = {};
    if (status === 'full' && g.end && rows.length)
      samples.push({ end: g.end * 1000, mode: g.mode, moves: rows.length, counts });
    for (const row of rows) {
      if (!row.covered || !row.best || row.ref) continue;
      const tags = patterns(row);
      if (!tags.length) continue;
      for (const tag of tags) counts[tag] = (counts[tag] || 0) + 1;
      const key = row.fen.split(' ').slice(0, 4).join(' ');
      if (seen.has(key)) continue;
      const board = new Chess(row.fen),
        moves = [];
      for (const x of row.line.slice(0, 5)) {
        if (board.isGameOver()) break;
        moves.push(board.move(x.move).lan);
      }
      if (moves.length % 2 === 0) moves.pop();
      if (!moves.length) continue;
      seen.add(key);
      const guard =
        row.mate === 'allowed' ||
        row.checked ||
        (row.mate !== 'missed' &&
          (tags.some((t) => ['backrank', 'loose', 'offer', 'reply'].includes(t)) ||
            (row.score < 0 && row.score !== null)));
      cards.push({
        id: 'mine-' + fingerprint(key),
        fen: row.fen,
        line: moves.join(' '),
        rank: difficulty({ fen: row.fen, line: moves.join(' ') }),
        source: (
          'vs ' +
          (g.opponent || 'Opponent') +
          ' · ' +
          row.number +
          ' · depth ' +
          row.before.depth
        ).slice(0, 240),
        title: row.checked
          ? 'Get out of check'
          : row.mate === 'allowed'
            ? 'Prevent mate'
            : tags.includes('loose')
              ? 'Protect your material'
              : 'Find the resource',
        prompt:
          'Replay the first decision from your saved analysis. Check the opponent’s strongest forcing reply.',
        hint: 'Look for a move from ' + row.best.slice(0, 2) + '.',
        why: 'In the game you played ' + row.played + '. ' + explain(row),
        gameId: g.id,
        ply: row.ply,
        guard,
        tags,
        end: g.end * 1000,
        played: row.played,
        group: 'My games',
        mode: g.mode,
      });
    }
  }
  return { cards, samples };
}
export function makeDeck(games, reports) {
  return collectDeck(games, reports).cards;
}
export function shuffle(input, rng = Math.random) {
  const a = input.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function lineOf(card) {
  const b = new Chess(card.fen);
  return card.line.split(' ').map((s) => {
    const m = b.move(s);
    return { uci: m.lan, san: m.san, fen: m.after, from: m.from, to: m.to, side: m.color };
  });
}
export function difficulty(card) {
  const len = card.line.split(' ').length;
  if (len >= 5) return 3;
  if (len >= 3) return 2;
  const m = new Chess(card.fen).move(card.line);
  return m.captured || m.san.endsWith('#') ? 1 : m.san.endsWith('+') ? 2 : 3;
}
export function startRun(input, mode, pool, now = Date.now(), rng = Math.random) {
  const deck = shuffle(input, rng)
    .map((c) => ({ ...c, rank: difficulty(c) }))
    .sort((a, b) => a.rank - b.rank);
  return runState(deck, mode, pool, now);
}
export function runState(deck, mode, pool, now) {
  if (!deck.length) throw Error('No playable puzzles');
  return {
    deck,
    mode,
    pool,
    until: ['180', '300'].includes(mode) ? now + Number(mode) * 1000 : null,
    index: 0,
    score: 0,
    misses: 0,
    combo: 0,
    streak: 0,
    reason: '',
  };
}
export function expired(run, now) {
  return run.until !== null && now >= run.until;
}
export function advance(run, pass, now = Date.now()) {
  if (run.reason) return run;
  if (expired(run, now)) return { ...run, reason: 'Time is up' };
  if (pass === null) return { ...run, reason: 'Round ended' };
  const index = run.index + 1,
    streak = pass ? run.streak + 1 : 0,
    misses = run.misses + Number(!pass);
  const reason =
    run.mode === 'survival' && misses >= 3
      ? 'Three misses'
      : index === run.deck.length
        ? 'Deck complete'
        : '';
  return {
    ...run,
    index,
    score: run.score + Number(pass),
    misses,
    streak,
    combo: Math.max(streak, run.combo),
    reason,
  };
}
// Evaluations are from White's perspective. A draw is always a successful rescue.
export function heldPosition(before, after, side) {
  const sign = side === 'w' ? 1 : -1;
  if (after.kind === 'mate') return sign * after.value > 0;
  if (before.kind === 'mate') return sign * before.value < 0 || sign * after.value >= 100;
  return sign * after.value >= Math.min(0, sign * before.value - 100);
}
