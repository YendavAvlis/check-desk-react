import { gameEvidence } from './coach-model.mjs';
// The two style measures describe frequency. The other five measure how
// often an evaluated decision retained the position within half a pawn.
export const traits = [
  {
    id: 'aggression',
    label: 'Aggression',
    short: 'Attack',
    master: 'tal',
    style: true,
    description: 'Checks, captures or promotions as a share of your moves outside check.',
    filter: (r) => !r.checked,
    hit: (r) => r.active,
  },
  {
    id: 'tactics',
    label: 'Tactical awareness',
    short: 'Tactics',
    master: 'fischer',
    description: 'When the engine suggests a check, capture or promotion.',
    filter: (r) => r.line[0]?.forcing,
  },
  {
    id: 'calculation',
    label: 'Calculation',
    short: 'Calculation',
    master: 'kasparov',
    description:
      'When the engine line spans at least three plies and two of the first four moves are forcing.',
    filter: (r) => r.line.length >= 3 && r.line.slice(0, 4).filter((m) => m.forcing).length >= 2,
  },
  {
    id: 'positional',
    label: 'Positional understanding',
    short: 'Planning',
    master: 'karpov',
    description: 'Quiet non-endgame decisions outside check, when the engine also recommends a quiet move.',
    filter: (r) =>
      !r.checked && !r.active && r.line.length > 0 && !r.line[0].forcing && r.phase !== 'Endgame',
  },
  {
    id: 'defense',
    label: 'Defensive resilience',
    short: 'Defense',
    master: 'petrosian',
    description: 'When you started the move between half a pawn and three pawns behind.',
    filter: (r) => r.score !== null && r.score <= -50 && r.score >= -300,
  },
  {
    id: 'endgame',
    label: 'Endgame technique',
    short: 'Endgames',
    master: 'capablanca',
    description:
      'When each side has at most 13 points of non-pawn material, counting queens as 9, rooks as 5 and minor pieces as 3.',
    filter: (r) => r.phase === 'Endgame',
  },
  {
    id: 'risk',
    label: 'Risk-taking',
    short: 'Risk',
    master: 'tal',
    style: true,
    description:
      'Moves of a non-king piece to an attacked square without support or facing a lower-value attacker. This can include sound sacrifices.',
    filter: (r) => true,
    hit: (r) => r.risk,
  },
];
export const windows = [10, 20, 50];
export function gameWindows(games, size = 10, color = 'all') {
  const selected = games
    .filter((g) => g.pgn && (color === 'all' || g.color === color))
    .sort((a, b) => b.end - a.end);
  const seen = new Set();
  const filtered = selected.filter((g) => {
    if (seen.has(g.id)) return false;
    seen.add(g.id);
    return true;
  });
  return {
    recent: filtered.slice(0, size),
    prior: filtered.slice(size, 2 * size),
    available: filtered.length,
  };
}
export function aggregate(games, reports) {
  const totals = traits.map((def) => ({
    id: def.id,
    n: 0,
    hits: 0,
    games: 0,
    examples: [],
    minimum: def.style ? 20 : 5,
  }));
  let usable = 0,
    analyzed = 0,
    partial = 0;
  for (const g of games) {
    const evidence = gameEvidence(g, reports[g.id]);
    if (!evidence.own) continue;
    usable++;
    if (evidence.rows.some((r) => r.covered)) analyzed++;
    if (evidence.status === 'partial') partial++;
    traits.forEach((def, i) => {
      const t = totals[i];
      let example;
      for (const r of evidence.rows) {
        if (!def.style && (!r.covered || r.held === null)) continue;
        if (!def.filter(r)) continue;
        const hit = def.style ? def.hit(r) : r.held;
        t.n++;
        t.hits += Number(hit);
        if (!example || (def.style ? hit && !example.hit : !hit && example.hit)) {
          example = {
            game: g.id,
            ply: r.ply,
            move: r.number + r.played,
            hit,
            loss: r.loss ?? null,
            phase: r.phase,
          };
        }
      }
      if (example) {
        t.games++;
        t.examples.push(example);
      }
    });
  }
  return {
    usable,
    analyzed,
    partial,
    stats: totals.map((t) => ({
      ...t,
      value: t.games >= 3 && t.n >= t.minimum ? Math.round((t.hits * 100) / t.n) : null,
    })),
  };
}
export function profile({ recent, prior }, reports) {
  const current = aggregate(recent, reports),
    older = aggregate(prior, reports);
  const scores = current.stats.map((metric, i) => {
    const previous = older.stats[i].value;
    return {
      ...metric,
      previous,
      delta: previous === null || metric.value === null ? null : metric.value - previous,
    };
  });
  const skill = scores
    .filter((v, i) => v.value !== null && !traits[i].style)
    .sort((a, b) => b.value - a.value);
  const distinct = skill.length >= 2 && skill[0].value !== skill.at(-1).value;
  const tiedAt = (index) =>
    distinct ? skill.filter((s) => s.value === skill.at(index).value).map((s) => s.id) : [];
  return { ...current, earlier: older.usable, scores, strong: tiedAt(0), focus: tiedAt(-1) };
}
