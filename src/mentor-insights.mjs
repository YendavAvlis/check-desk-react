import { Chess } from 'chess.js';
import { gameEvidence, lessonFor } from './coach-model.mjs';
import { describeGame, openingGraph, positionId } from './opening-performance.mjs';
export const topics = {
  mate: ['King safety', 'Check all forcing replies before moving.'],
  backrank: ['Back-rank mate', 'Check the back rank and look for a safe escape square.'],
  offer: ['Costly material offers', 'Calculate the recapture before offering material.'],
  attack: [
    'Forcing moves that lost ground',
    'Check whether the opponent can defend and attack at the same time.',
  ],
  loose: ['Exposed pieces', 'Which pieces would be loose after your move?'],
  reply: ['Forcing replies', 'Calculate the strongest check or capture in reply.'],
  forcing: ['Missed forcing moves', 'Compare your checks and captures before choosing a quiet move.'],
  finish: ['Converting an advantage', 'Check counterplay before simplifying.'],
  end: ['Endgame technique', 'Find the most active king route and count pawn races.'],
  opening: ['Opening decisions', 'Check development and the opponent’s central break.'],
  rush: ['Quick decisions', 'Use your available time to compare a second candidate.'],
  pressure: ['Clock pressure', 'Keep a reserve for the first complicated position.'],
  calculation: ['Calculation', 'Name two candidate moves and calculate one reply to each.'],
};
export function clockRows(pgn, time) {
  const c = new Chess();
  try {
    c.loadPgn(pgn);
  } catch {
    return [];
  }
  const ctrl = String(c.getHeaders().TimeControl || time || '').match(/^(\d+)(?:\+(\d+))?$/);
  if (!ctrl || +ctrl[1] <= 0 || +ctrl[1] >= 86400) return [];
  const base = +ctrl[1],
    inc = Number(ctrl[2] || 0);
  const marks = new Map(c.getComments().map((x) => [x.fen, x.comment]));
  const last = { w: base, b: base };
  const moves = c.history({ verbose: true });
  if (moves[0]?.before !== new Chess().fen()) last.w = last.b = null;
  return moves.map((m) => {
    const before = last[m.color];
    const stamp = marks.get(m.after)?.match(/\[%clk\s+(\d+):([0-5]\d):([0-5]\d(?:\.\d+)?)\]/i);
    const left = stamp ? +stamp[1] * 3600 + +stamp[2] * 60 + +stamp[3] : null;
    last[m.color] = left;
    if (left == null || before == null || left > before + inc + 0.15) return null;
    const spent = Math.max(0, before + inc - left);
    const limit = Math.min(60, base * 0.1);
    return { before, left, spent, base, inc, low: before <= limit, quick: spent <= 3 && before > limit };
  });
}
const large = (r) =>
  r.covered && !r.ref && (r.loss >= 100 || r.mate === 'allowed' || r.mate === 'missed');
export function ahead(row) {
  return (
    row.score >= 200 ||
    (row.before?.kind === 'mate' && row.before.value * (row.side === 'w' ? 1 : -1) > 0)
  );
}
export function patterns(r) {
  if (!large(r)) return [];
  const a = [];
  if (r.mate === 'allowed' || r.mate === 'missed') a.push('mate');
  // Use a legal continuation to describe a concrete threat. A flag makes
  // no assumption about whether the move was an intentional sacrifice.
  if (r.fen && r.uci && r.after?.pv?.length) {
    try {
      const b = new Chess(r.fen);
      const played = b.move(r.uci),
        reply = b.move(r.after.pv[0]);
      const rank = r.side === 'w' ? '1' : '8';
      if (
        b.isCheckmate() &&
        ['r', 'q'].includes(reply.piece) &&
        reply.to[1] === rank &&
        b
          .board()
          .flat()
          .some((p) => p?.type === 'k' && p.color === r.side && p.square[1] === rank)
      )
        a.push('backrank');
      const points = { p: 1, n: 3, b: 3, r: 5, q: 9 };
      if (
        reply.to === played.to &&
        reply.captured &&
        points[reply.captured] > (points[played.captured] || 0)
      )
        a.push('offer');
    } catch {
      /* Ignore a truncated or illegal continuation. */
    }
  }
  if (r.active && r.risk) a.push('attack');
  if (r.risk) a.push('loose');
  if (/[x+#]/.test(r.next)) a.push('reply');
  if (!r.active && r.line[0]?.forcing) a.push('forcing');
  if (ahead(r)) a.push('finish');
  if (r.phase === 'Endgame') a.push('end');
  if (r.phase === 'Opening') a.push('opening');
  if (r.clock?.quick) a.push('rush');
  if (r.clock?.low) a.push('pressure');
  return a.length ? a : ['calculation'];
}
export function explain(r) {
  const text =
    r.mate === 'allowed'
      ? 'This allowed a forced mate.'
      : r.mate === 'missed'
        ? 'This lost a forced mate.'
        : Number.isFinite(r.loss)
          ? 'The evaluation fell by ' + (r.loss / 100).toFixed(2) + ' pawns from your side.'
          : '';
  const reply = r.after?.pv?.[0];
  let answer = '';
  if (reply)
    try {
      const b = new Chess(r.fen);
      b.move(r.uci);
      const m = b.move(reply);
      answer =
        ' After ' +
        r.played +
        ', ' +
        m.san +
        (b.isCheckmate()
          ? ' ends the game.'
          : b.inCheck()
            ? ' gives check.'
            : m.captured
              ? ' takes your ' +
                ({ p: 'pawn', b: 'bishop', n: 'knight', r: 'rook', q: 'queen' }[m.captured] || 'piece') +
                ' on ' +
                m.to +
                '.'
              : ' is the engine’s reply.');
    } catch {}
  const line = r.line
    .slice(0, 4)
    .map((x) => x.san)
    .join(' ');
  return text + answer + (line ? ' Compare ' + line + '. ' : ' ') + lessonFor(r).text;
}
export function habits(games) {
  const sorted = [...games].sort((a, b) => a.end - b.end),
    groups = {};
  let last = null,
    streak = 0,
    n = 0;
  function count(k, g) {
    const o = (groups[k] ??= { n: 0, points: 0 });
    o.n++;
    o.points += g.result === 'win' ? 1 : g.result === 'draw' ? 0.5 : 0;
  }
  for (const game of sorted) {
    if (!last || game.end - last.end > 2700) {
      n = 0;
      streak = 0;
    }
    const h = new Date(game.end * 1000).getHours();
    count(h < 6 ? 'Night' : h < 12 ? 'Morning' : h < 18 ? 'Afternoon' : 'Evening', game);
    if (streak >= 2) count('After two or more losses', game);
    n++;
    count(n > 3 ? 'Game four or later' : 'Games one to three', game);
    streak = game.result === 'loss' ? streak + 1 : 0;
    last = game;
  }
  return { groups, streak, n, end: last?.end };
}
const weight = (r) => (r.mate === 'allowed' ? 100000 : r.mate === 'missed' ? 99999 : r.loss || 0);
export function summarize(games, reports, repertoire) {
  const book = openingGraph(repertoire);
  const data = [],
    gaps = new Map();
  for (const game of [...games].sort((a, b) => b.end - a.end)) {
    const rpt = reports[game.id],
      ev = gameEvidence(game, rpt);
    const clocks = game.mode === 'daily' ? [] : clockRows(game.pgn, game.time);
    const info = {
      id: game.id,
      end: game.end,
      result: game.result,
      opponent: game.opponent,
      color: game.color,
    };
    const measured = ev.rows.filter((r) => r.covered);
    const issues = [],
      timing = [],
      wins = [];
    for (const r of ev.rows) {
      r.clock = clocks[r.ply - 1];
      if (r.clock)
        timing.push({
          ...r.clock,
          ply: r.ply,
          move: r.number + r.played,
          phase: r.phase,
          score: r.score,
          after: r.afterScore,
          measured: r.covered,
          error: large(r),
          loss: r.loss,
        });
      if (!r.covered) continue;
      const tags = patterns(r);
      if (tags.length || ahead(r)) {
        const item = {
          ...info,
          id: game.id + '@' + r.ply,
          gameId: game.id,
          ply: r.ply,
          move: r.number + r.played,
          fen: r.fen,
          side: r.side,
          best: r.best,
          san: r.line[0]?.san,
          line: r.line.map((x) => x.san),
          tags,
          loss: r.loss,
          weight: weight(r),
          mate: r.mate,
          phase: r.phase,
          score: r.score,
          after: r.afterScore,
          depth: r.before.depth,
          afterDepth: r.after.depth,
          clock: r.clock,
          explanation: tags.length ? explain(r) : '',
        };
        if (tags.length) issues.push(item);
        if (ahead(r)) wins.push(item);
      }
    }
    issues.sort((a, b) => b.weight - a.weight);
    wins.sort((a, b) => b.weight - a.weight);
    const desc = describeGame(game, book);
    if (desc?.exit) {
      const { ply, owner, san } = desc.exit;
      const t = desc.turns.find((t) => t.ply >= ply);
      if (t) {
        const key = owner + positionId(t.fen);
        const row = gaps.get(key) || {
          ...info,
          gameId: game.id,
          id: key,
          owner,
          name: desc.name === 'Unknown' ? 'Line after ' + t.prefix.slice(-2).join(' ') : desc.name,
          ply: t.ply + 1,
          fen: t.fen,
          side: t.fen.split(' ')[1],
          choices: t.choices,
          move: san,
          prefix: t.prefix,
          n: 0,
          losses: 0,
          errors: 0,
        };
        row.n++;
        if (game.result === 'loss') row.losses++;
        const hit = issues.find((x) => x.ply === t.ply + 1);
        if (hit) {
          row.errors++;
          if (!row.best)
            Object.assign(row, {
              ...info,
              id: key,
              gameId: game.id,
              ply: t.ply + 1,
              prefix: t.prefix,
              fen: t.fen,
              best: hit.best,
              san: hit.san,
              explanation: hit.explanation,
            });
        }
        gaps.set(key, row);
      }
    }
    data.push({ ...info, measured: measured.length, status: ev.status, issues, timing, win: wins[0] });
  }
  return {
    data,
    gaps: [...gaps.values()].sort(
      (a, b) => b.errors * 3 + b.n + b.losses - (a.errors * 3 + a.n + a.losses),
    ),
    habits: habits(games),
  };
}
export function trends(data, attempts, mode) {
  const rated = data.filter((x) => x.measured);
  const half = Math.floor(rated.length / 2);
  function rate(games, tag) {
    const count = games.reduce((n, g) => n + g.issues.filter((x) => x.tags.includes(tag)).length, 0);
    const total = games.reduce((n, g) => n + g.measured, 0);
    return { count, total, value: total ? (count / total) * 100 : null, games: games.length };
  }
  return Object.keys(topics)
    .map((tag) => {
      const practice = attempts.filter((x) => x.mode === mode && x.pattern === tag);
      const since = practice.at(-1)?.at;
      const rows = rated.flatMap((g) => g.issues.filter((r) => r.tags.includes(tag)));
      return {
        tag,
        rows,
        n: new Set(rows.map((g) => g.gameId)).size,
        practice,
        recent: rate(rated.slice(0, half), tag),
        prior: rate(rated.slice(half, 2 * half), tag),
        before: since
          ? rate(
              rated.filter((x) => x.end * 1000 < since),
              tag,
            )
          : null,
        after: since
          ? rate(
              rated.filter((x) => x.end * 1000 > since),
              tag,
            )
          : null,
      };
    })
    .filter((x) => x.rows.length || x.practice.length)
    .sort((a, b) => b.n - a.n || b.rows.length - a.rows.length);
}
export const ladder = [
  [1200, 'Board vision', 'Scan every undefended piece.', 'Tactics'],
  [1300, 'Piece safety', 'Check what the opponent is attacking.', 'Tactics'],
  [1400, 'Threat recognition', 'Test the strongest forcing reply.', 'Calculate'],
  [1500, 'Calculation & openings', 'Compare two moves before committing.', 'Openings'],
  [1600, 'Conversion', 'Simplify without giving counterplay.', 'EndgameAcademy'],
  [1700, 'Planning', 'Improve the least active piece.', 'Repertoire'],
  [1800, 'Defence', 'Find active resources before retreating.', 'Calculate'],
  [1900, 'Strategic play', 'Compare pawn breaks and long-term weaknesses.', 'Academy'],
  [2000, 'Deep analysis', 'Annotate a full game before checking it.', 'Coach'],
];
export function road(value, target, priority) {
  const current = ladder.findIndex((r) => r[0] > value);
  const ix = current < 0 ? ladder.length - 1 : current;
  return ladder.map(([goal, name, action, route], i) => ({
    goal,
    name,
    action: i === ix && priority ? topics[priority][1] : action,
    route,
    now: i === ix,
    done: goal <= value,
    goalMark: goal === target,
  }));
}
