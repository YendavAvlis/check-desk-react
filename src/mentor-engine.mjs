import { Chess } from 'chess.js';
import { ENGINE, fingerprint, validReport, moveLoss } from './engine-model.mjs';

export function criticalPairs(positions, player, first = 'w') {
  const rows = [];
  for (let i = 0; i < positions.length - 1; i++) {
    if ((i % 2 === 0) !== (player === first)) continue;
    const a = positions[i],
      b = positions[i + 1];
    const mateChange =
      (a.kind === 'mate' || b.kind === 'mate') &&
      (a.kind !== b.kind || Math.sign(a.value) !== Math.sign(b.value));
    const sign = player === 'w' ? 1 : -1;
    const losesMate =
      mateChange &&
      ((a.kind === 'mate' && a.value * sign > 0) || (b.kind === 'mate' && b.value * sign < 0));
    const loss = losesMate ? Infinity : moveLoss(a, b, player);
    if (loss >= 50) rows.push({ i, loss });
  }
  return rows
    .sort((a, b) => b.loss - a.loss)
    .slice(0, 3)
    .flatMap((x) => [x.i, x.i + 1]);
}
export async function autoReport(game, settings, engine, checkpoint, onStep, active) {
  const chess = new Chess();
  try {
    chess.loadPgn(game.pgn);
  } catch {
    throw Error('Cannot read this PGN.');
  }
  const moves = chess.history({ verbose: true });
  if (!moves.length || !['1-0', '0-1', '1/2-1/2'].includes(chess.getHeaders().Result))
    throw Error('Needs a completed game with a result.');
  if (moves.length > 600) throw Error('Over 600 plies. Use manual analysis.');
  const fens = [moves[0].before, ...moves.map((m) => m.after)];
  const depth = settings.saver ? 8 : 12;
  const signature = fingerprint(game.pgn);
  const key = JSON.stringify([game.id, signature, ENGINE, depth, settings.deep]);
  const saved =
    checkpoint?.key === key &&
    validReport(checkpoint.report) &&
    checkpoint.report.signature === signature &&
    checkpoint.report.positions.length <= fens.length
      ? checkpoint
      : null;
  const positions = saved ? [...saved.report.positions] : [];
  const report = () => ({ positions: [...positions], at: Date.now(), depth, signature, engine: ENGINE });
  const ensure = () => {
    if (!active()) throw Error('Paused');
  };
  async function search(index, d) {
    ensure();
    const fen = fens[index],
      board = new Chess(fen);
    if (board.isCheckmate())
      return { kind: 'mate', value: board.turn() === 'w' ? -1 : 1, depth: 0, pv: [] };
    if (board.isDraw()) return { kind: 'cp', value: 0, depth: 0, pv: [] };
    const legal = board.moves({ verbose: true });
    const ev =
      legal.length > 1 && (!settings.saver || d === 19)
        ? await engine.compare(fen, d, () => {})
        : await engine.evaluate(fen, d, () => {});
    ensure();
    if (!legal.some((m) => m.lan === ev.best)) throw Error('Engine gave no legal move.');
    return ev;
  }
  for (let i = positions.length; i < fens.length; i++) {
    positions.push(await search(i, depth));
    ensure();
    await onStep({ key, report: report() }, i + 1, fens.length, depth);
    if (settings.saver) await new Promise((done) => setTimeout(done, 45));
  }
  if (settings.deep) {
    const pairs =
      saved?.pairs || criticalPairs(positions, game.color === 'White' ? 'w' : 'b', moves[0].color);
    for (let j = saved?.done || 0; j < pairs.length; j++) {
      const i = pairs[j];
      positions[i] = await search(i, 19);
      ensure();
      await onStep({ key, report: report(), pairs, done: j + 1 }, j + 1, pairs.length, 19);
    }
  }
  ensure();
  return report();
}
