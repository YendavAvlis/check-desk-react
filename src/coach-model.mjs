import { gradeMove } from './move-grades.mjs';
import { Chess } from 'chess.js';
import { reportMatches, moveLoss } from './engine-model.mjs';
const values = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const forcing = (m) => !!m && (!!m.captured || !!m.promotion || /[+#]$/.test(m.san));
const asSide = (side, ev) => (ev?.kind === 'cp' ? ev.value * (side === 'w' ? 1 : -1) : null);
const signMate = (side, ev, turn) =>
  ev.kind === 'mate'
    ? ev.value === 0
      ? side === turn
        ? -1
        : 1
      : Math.sign(ev.value) * (side === 'w' ? 1 : -1)
    : 0;
export function phaseOf(fen) {
  const ranks = fen.split(' ')[0],
    tally = [0, 0];
  for (const ch of ranks)
    if (/[bnrq]/i.test(ch)) tally[Number(ch === ch.toLowerCase())] += values[ch.toLowerCase()];
  return Math.max(...tally) <= 13 ? 'Endgame' : Number(fen.split(' ')[5]) <= 10 ? 'Opening' : 'Middlegame';
}
// Count an observable risk, without inferring intent. Pinned attackers still
// control squares, so this measures exposure and never claims a forced loss.
function exposed(m) {
  if (m.piece === 'k') return false;
  const after = new Chess(m.after);
  const attackers = after.attackers(m.to, after.turn());
  if (!attackers.length) return false;
  return (
    !after.attackers(m.to, m.color).length ||
    attackers.some((s) => {
      const p = after.get(s);
      return p.type !== 'k' && values[p.type] < values[m.promotion || m.piece];
    })
  );
}
function verifiedLine(fen, before) {
  const head = before.best || before.pv[0];
  const raw = head === before.pv[0] ? before.pv : [head];
  const b = new Chess(fen),
    line = [];
  for (const u of raw.slice(0, 6)) {
    if (typeof u !== 'string' || !/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u)) break;
    try {
      const m = b.move(u);
      if (m.lan !== u) break;
      line.push({
        san: m.san,
        move: m.lan,
        forcing: forcing(m),
        capture: !!m.captured,
        check: /[+#]$/.test(m.san),
      });
    } catch {
      break;
    }
  }
  return line;
}
export function gameEvidence(game, report, includeGrades = false) {
  const empty = (status) => ({ status, rows: [], plies: 0, covered: 0, own: 0, depth: 0 });
  if (!game?.pgn || !['White', 'Black'].includes(game.color)) return empty('unreadable');
  const chess = new Chess();
  try {
    chess.loadPgn(game.pgn);
  } catch {
    return empty('unreadable');
  }
  const history = chess.history({ verbose: true });
  if (!history.length) return empty('unreadable');
  const valid = reportMatches(report, game.pgn);
  const side = game.color === 'White' ? 'w' : 'b';
  const rows = [];
  const covered = valid ? Math.min(history.length, report.positions.length - 1) : 0;
  for (const [i, m] of history.entries()) {
    if (m.color !== side) continue;
    const fen = m.before,
      ply = i + 1;
    const row = {
      ply,
      fen,
      played: m.san,
      uci: m.lan,
      number: fen.split(' ')[5] + (side === 'w' ? '.' : '…'),
      side,
      phase: phaseOf(fen),
      active: forcing(m),
      risk: exposed(m),
      checked: new Chess(fen).inCheck(),
      next: history[i + 1]?.san || '',
      actual: history.slice(i, i + 6).map((x) => x.lan),
      covered: i < covered,
    };
    if (i < covered) {
      const before = report.positions[i],
        after = report.positions[i + 1];
      if (includeGrades) row.rating = gradeMove(m, before, after, report.positions[i-1]);
      const line = verifiedLine(fen, before),
        best = line[0]?.move || '';
      const from = signMate(side, before, side),
        to = signMate(side, after, m.color === 'w' ? 'b' : 'w');
      const mate =
        to === -1 && from !== -1
          ? 'allowed'
          : from === 1 && to !== 1
            ? 'missed'
            : to === 1 && from !== 1
              ? 'found'
              : null;
      const loss = moveLoss(before, after, side);
      const ref = best === m.lan;
      Object.assign(row, {
        before,
        after,
        line,
        best,
        mate,
        loss,
        ref,
        score: asSide(side, before),
        afterScore: asSide(side, after),
        // A forced mate is categorical. Never convert it to centipawns.
        held:
          mate === 'allowed' || mate === 'missed'
            ? false
            : mate === 'found'
              ? true
              : loss === null
                ? null
                : loss <= 50,
        issue: mate === 'allowed' || mate === 'missed' || (loss !== null && loss > 50),
        practiceId:
          valid && loss !== null && loss >= 100 && !ref && best && !new Chess(fen).isGameOver()
            ? game.id + ':' + report.signature + ':' + ply
            : null,
      });
    }
    rows.push(row);
  }
  return {
    status: !valid ? (report ? 'stale' : 'missing') : covered === history.length ? 'full' : 'partial',
    plies: history.length,
    covered,
    own: rows.length,
    depth: valid ? report.depth : 0,
    rows,
  };
}
function impact(row) {
  return row.mate === 'allowed'
    ? Infinity
    : row.mate === 'missed'
      ? Number.MAX_SAFE_INTEGER
      : (row.loss ?? 0);
}
export function classify(row) {
  if (row.mate === 'allowed') return 'Allowed a forced mate';
  if (row.mate === 'missed') return 'Lost a forced mate';
  if (row.mate === 'found') return 'Reached a forced mate';
  if (row.loss >= 200) return 'Large evaluation drop';
  if (row.loss >= 100) return 'Missed improvement';
  if (row.loss > 50) return 'Small evaluation drop';
  if (row.ref) return 'Matched Stockfish';
  if (row.loss === null) return 'Mate sequence';
  return 'Close evaluation';
}
export function lessonFor(r) {
  if (!r) return { text: 'Analyze a completed game to find a position for practice.', master: 'fischer' };
  if (r.mate === 'allowed')
    return {
      text: 'Before committing, list the opponent’s checks and mark a safe square for your king. Play through the mating reply before retrying.',
      master: 'petrosian',
    };
  if (r.mate === 'missed' || r.mate === 'found' || r.line[0]?.san.includes('#'))
    return {
      text: 'Calculate checks until the king has no exit. Test every capture and interposition before choosing a quieter continuation.',
      master: 'fischer',
    };
  if (r.checked)
    return {
      text: 'Compare a king move, blocking the check and capturing the attacker. Which response creates a threat of your own?',
      master: 'petrosian',
    };
  if (r.phase === 'Endgame')
    return {
      text: 'Find the most active square for your king or rook. Calculate the pawn race again after the next exchange.',
      master: 'capablanca',
    };
  if (r.score <= -100 && r.score != null)
    return {
      text: 'Find the opponent’s most forcing threat. Compare a defensive move with one that creates counterplay.',
      master: 'petrosian',
    };
  if (r.score >= 150)
    return {
      text: 'When ahead, compare the safest exchange with the strongest forcing move. Check which line leaves the least counterplay.',
      master: 'carlsen',
    };
  if (r.line[0]?.check)
    return {
      text: 'Calculate the available check first. Name the strongest king move, capture or block before deciding whether it works.',
      master: 'kasparov',
    };
  if (r.line[0]?.capture)
    return {
      text: 'Calculate the capture and the strongest recapture. Count the remaining attackers before rejecting the exchange.',
      master: 'fischer',
    };
  if (r.phase === 'Opening')
    return {
      text: 'Check development and king safety before advancing another pawn. Compare the squares your pieces control in the two lines.',
      master: 'morphy',
    };
  if (r.risk)
    return {
      text: 'Identify who attacks the destination square. Calculate what you receive if the opponent takes the piece.',
      master: 'tal',
    };
  return {
    text: 'Ask which enemy move you would most like to prevent. Compare how each candidate changes that option.',
    master: 'karpov',
  };
}
export function coaching(game, report) {
  const analysis = gameEvidence(game, report, true);
  const rows = analysis.rows.filter((r) => r.covered);
  const issues = rows.filter((r) => r.issue).sort((a, b) => impact(b) - impact(a));
  const missed =
    issues.find((r) => r.best && !r.ref && (r.line[0]?.forcing || r.mate === 'missed')) ||
    issues.find((r) => r.best && !r.ref);
  const good =
    rows.find((r) => r.mate === 'found') ||
    rows.find((r) => r.ref && r.held && r.line[0]?.forcing) ||
    rows.find((r) => r.ref && r.held);
  const key = issues[0] || good || rows[0];
  const drills = issues.filter((r) => r.practiceId).slice(0, 3);
  return {
    ...analysis,
    played: analysis.rows,
    rows,
    key,
    issues,
    missed,
    good,
    drills,
    lesson: lessonFor(key),
  };
}
