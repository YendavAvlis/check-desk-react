import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { defaults, migrate } from '../src/model.mjs';
import { encryptBackup, decryptBackup } from '../src/sync-crypto.mjs';
import { createEngine } from '../src/engine-worker.mjs';
import { ENGINE, fingerprint, reportMatches } from '../src/engine-model.mjs';
import {
  openingGraph,
  describeGame,
  describeGames,
  measureGame,
  performance,
  positionId,
} from '../src/opening-performance.mjs';
import { scanOpening } from '../src/opening-scan.mjs';
import {
  bookRows,
  branches,
  playRound,
  poolRows,
  replyFor,
  mastery,
  traps,
  trapLine,
  explainReply,
} from '../src/adaptive-book.mjs';
import { repertoireIndex, saveBookLines } from '../src/opening-practice-model.mjs';
import {
  boardAfter,
  blankAdaptive,
  newSpar,
  advanceSpar,
  undoSpar,
  endSpar,
  sparPgn,
  selectReply,
  rankOptions,
  recordDrill,
  attackingFeatures,
} from '../src/sparring-model.mjs';

const white = poolRows('italian-mix', new Map());
const jobava = poolRows('jobava', new Map());
const vienna = poolRows('vienna-mix', new Map());
const black = poolRows('black-mix', new Map());
const base = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4'];
const graph = openingGraph(defaults().repertoire);
const game = (pgn, color = 'White', id = 'game') => ({
  pgn,
  color,
  id,
  end: 1,
  opponent: 'Guest',
  mode: 'rapid',
  opening: 'Unknown',
  result: 'win',
});
const cp = (value, best) => ({ kind: 'cp', value, depth: 10, pv: best ? [best] : [], best });
const report = (g, positions) => ({
  positions,
  engine: ENGINE,
  signature: fingerprint(g.pgn),
  at: 1,
  depth: 10,
});
const example = game('1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. h3');
const miss = [cp(0), cp(0), cp(0), cp(0), cp(0), cp(0), cp(30, 'c2c3'), cp(-70)];
function analyzed(g, positions) {
  return measureGame(describeGame(g, graph), positions && report(g, positions), g.pgn);
}

test('all 217 adaptive paths are legal, selectable and finish on a player move', () => {
  assert.equal(white.length, 21);
  assert.equal(vienna.length, 20);
  assert.equal(black.length, 152);
  assert.equal(jobava.length,24);
  const unique = new Set();
  for (const pool of [white, vienna, jobava, black]) {
    for (const row of pool) {
      assert.equal(boardAfter(row.moves).history().join(' '), row.moves.join(' '));
      assert.equal(row.moves.length % 2, Number(pool !== black));
      for (let i = 0; i < row.moves.length; i++) {
        const prefix = row.moves.slice(0, i);
        assert.ok(branches(pool, prefix).choices.includes(row.moves[i]));
      }
      assert.equal(playRound(pool, row.moves, row.family.color, () => 0).completed.key, row.key);
      unique.add(row.key);
    }
  }
  assert.equal(unique.size, bookRows().length);
});

test('random replies branch in the Italian and Evans, including the early d6 setup', () => {
  assert.deepEqual(new Set(branches(white, base).choices), new Set(['Bc5', 'Be7', 'Nf6', 'd6']));
  assert.ok(branches(white, [...base, 'Bc5']).choices.includes('b4'));
  const evans = [...base, 'Bc5', 'b4'];
  assert.equal(
    replyFor(white, evans, () => 0),
    'Bxb4',
  );
  assert.equal(
    replyFor(white, evans, () => 0.999),
    'Bb6',
  );
  assert.equal(playRound(white, base, 'White', () => 0.999).moves.at(-1), 'd6');
  assert.throws(() => playRound(white, ['d4'], 'White'), /Unexpected/);
  assert.ok(['e4', 'd4', 'c4', 'Nf3'].includes(playRound(black, [], 'Black', () => 0.5).moves[0]));
});

test('short branches can finish or continue, and due replies are more frequent', () => {
  const starter = white[0];
  assert.ok(playRound(white, starter.moves, 'White', () => 0.1).completed);
  assert.equal(playRound(white, starter.moves, 'White', () => 0.6).moves.length, starter.moves.length + 1);
  const pair = [
    { moves: ['e4'], mastery: 100, status: 'Scheduled' },
    { moves: ['d4'], mastery: 0, status: 'Due' },
  ];
  const sample = Array.from({ length: 100 }, (_, i) => replyFor(pair, [], () => i / 100));
  assert.equal(sample.filter((s) => s === 'd4').length, 83);
  assert.equal(sample.includes('e4'), true);
});
test('mastery uses five clean decisions from full attempts and shares the existing scheduler', () => {
  const first = white[0];
  let r = [];
  for (let n = 0; n < 6; n++) {
    r = saveBookLines(
      r,
      first.family,
      [first.branch],
      () => 'entry',
      { questions: 5, hints: n === 5 ? 1 : 0, errors: 0 },
      100 + n,
    );
    assert.equal(mastery(r[0].training.main), n === 5 ? 80 : 20 * (n + 1));
  }
  const ref = poolRows('italian-mix', repertoireIndex(r), 700000)[0];
  assert.equal(ref.mastery, 80);
  assert.equal(ref.status, 'Due');
  assert.equal(r.length, 1);
});
test('both sides of all ten traps replay and two refutations end in mate', () => {
  assert.equal(traps.length, 10);
  let mates = 0;
  for (const t of traps)
    for (const avoid of [true, false]) {
      const { setup, moves, key } = trapLine(t, avoid);
      const b = boardAfter([...setup, ...moves]);
      if (b.isCheckmate()) mates++;
      assert.ok(!avoid || !b.isGameOver());
      assert.ok(!avoid || moves[0] !== t.mistake);
      assert.ok(recordDrill(blankAdaptive(), key, true).practice[key].clean);
    }
  assert.equal(mates, 2);
  assert.match(explainReply(boardAfter(['e4', 'd5']).fen(), ['e4d5']), /pawn on d5/);
  assert.equal(explainReply(new Chess().fen(), ['z9z5']), '');
});

test('coverage distinguishes personal departures, opponent changes and a true book leaf', () => {
  const a = analyzed(example);
  assert.equal(a.name, 'Italian Game');
  assert.deepEqual(a.exit, { owner: 'you', ply: 6, san: 'h3' });
  assert.equal(a.drills[0].kind, 'Book recall');
  assert.ok(a.drills[0].solutions.includes('b4'));
  const b = analyzed(game('1. e4 e5 2. Nf3 Nc6 3. Bc4 h6'));
  assert.equal(b.exit.owner, 'opponent');
  assert.equal(b.drills.length, 0);
  const c = analyzed(game('1. e4 e5 2. Nf3 Nc6 3. Bc4 d6 4. d4 exd4 5. Nxd4 h6'));
  assert.equal(c.exit, null);
  assert.equal(analyzed(game('1. e4 e5 2. Nf3')).name, 'Unknown');
  assert.equal(analyzed(game('1. d4 Nf6 2. c4 e6 3. Nc3')).name, 'Unknown');
});
test('position recognition respects transpositions and retains castling rights', () => {
  const a = boardAfter(['e4', 'e5', 'Nf3', 'Nc6', 'Bc4']);
  const b = boardAfter(['e4', 'Nc6', 'Bc4', 'e5', 'Nf3']);
  assert.equal(positionId(a.fen()), positionId(b.fen()));
  assert.notEqual(positionId(a.fen()), positionId(a.fen().replace('KQkq', '-')));
  const g = analyzed(game('1. e4 Nc6 2. Bc4 e5 3. Nf3 Bc5 4. b4 Bxb4'));
  assert.equal(g.name, 'Evans Gambit');
  assert.equal(analyzed(game('1. Nf3 g6', 'Black')).name, 'Unknown');
});
test('invalid PGNs and custom initial FENs are excluded from coverage', () => {
  const data = describeGames(
    [
      example,
      game('impossible'),
      game(''),
      game('[SetUp "1"]\n[FEN "4k3/8/8/8/8/8/8/4K3 w - - 0 1"]\n\n1. Ke2'),
    ],
    [],
  );
  assert.equal(data.rows.length, 1);
  assert.equal(data.skipped, 3);
});
test('grouping uses side, repeated exercises, sample sizes and the full win denominator', () => {
  const a = analyzed(example, miss);
  assert.equal(a.measured, 4);
  assert.equal(a.accurate, 3);
  const copy = analyzed({ ...example, id: 'next', result: 'draw' }, miss);
  const opposite = analyzed({ ...example, color: 'Black', id: 'third', result: 'loss' });
  const { ranking, queue, departures } = performance([a, copy, opposite]);
  assert.equal(ranking.length, 2);
  assert.equal(ranking[0].rate, 0.5);
  assert.equal(ranking[0].accuracy, 0.75);
  assert.equal(ranking[1].accuracy, null);
  assert.equal(queue[0].count, 2);
  assert.equal(queue[0].cp, 100);
  assert.deepEqual(queue[0].solutions, ['c3']);
  assert.equal(departures[0].count, 2);
});
test('Black loss direction, mate swings, stale reports and absent coverage are handled explicitly', () => {
  const b = game('1. e4 f6', 'Black');
  const item = analyzed(b, [cp(0), cp(0, 'c7c5'), cp(140)]);
  assert.equal(item.drills[0].cp, 140);
  assert.equal(item.accurate, 0);
  const mate = analyzed(b, [cp(0), cp(0, 'c7c5'), { ...cp(3), kind: 'mate' }]);
  assert.equal(mate.measured, 0);
  assert.equal(mate.drills[0].kind, 'Mate swing');
  const r = measureGame(describeGame(example, graph), report(b, miss), example.pgn);
  assert.equal(r.measured, 0);
  assert.equal(r.drills[0].kind, 'Book recall');
  assert.equal(performance([r]).ranking[0].accuracy, null);
});
test('only moves through Black’s fifteenth enter opening metrics', () => {
  const g = game(
    '1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 O-O 8.c3 d6 9.h3 Na5 10.Bc2 c5 11.d4 Qc7 12.Nbd2 cxd4 13.cxd4 Nc6 14.d5 Nb4 15.Bb1 a5 16.a3 Na6',
    'Black',
  );
  const r = analyzed(
    g,
    Array.from({ length: 33 }, () => cp(0)),
  );
  assert.equal(r.plies, 30);
  assert.equal(r.measured, 15);
  assert.equal(r.turns.at(-1).ply, 29);
});
test('scans keep completed reports, extend partial reports at the same depth and cancel between positions', async () => {
  const g = game('1. e4 e5'),
    previous = report(g, [cp(0)]),
    calls = [];
  const engine = {
    evaluate: async (fen, depth) => {
      calls.push(depth);
      return cp(0, new Chess(fen).moves({ verbose: true })[0].lan);
    },
  };
  const full = await scanOpening(
    g,
    previous,
    engine,
    8,
    () => {},
    () => true,
  );
  assert.deepEqual(calls, [10, 10]);
  assert.equal(previous.positions.length, 1);
  assert.ok(reportMatches(full, g.pgn));
  assert.equal(
    await scanOpening(
      g,
      full,
      engine,
      8,
      () => {},
      () => true,
    ),
    full,
  );
  await assert.rejects(
    scanOpening(
      g,
      null,
      engine,
      8,
      () => {},
      () => false,
    ),
    /Stopped/,
  );
  assert.equal(calls.length, 2);
});

test('Tal style can favour a sound check, stays within budget, and always prefers a winning mate', () => {
  const fen = boardAfter(['e4', 'e5', 'Nf3', 'Nc6']).fen();
  const ranked = rankOptions(fen, [cp(45, 'f1b5'), cp(25, 'f1c4'), cp(-500, 'f3e5')]);
  assert.equal(selectReply(ranked, 'classic').move, 'f1b5');
  assert.ok(!ranked.at(-1).viable);
  const f = boardAfter(['e4', 'e5', 'Nf3', 'd6']).fen();
  const options = rankOptions(f, [cp(40, 'd2d4'), cp(4, 'f1b5')], 'advanced');
  assert.equal(selectReply(options, 'tal').move, 'f1b5');
  assert.equal(selectReply(rankOptions(f, options, 'expert'), 'tal').move, 'd2d4');
  const win = boardAfter(['f3', 'e5', 'g4']).fen();
  const black = rankOptions(win, [cp(-240, 'b8c6'), { ...cp(-1, 'd8h4'), kind: 'mate' }]);
  assert.equal(selectReply(black, 'tal').move, 'd8h4');
  assert.equal(selectReply(black, 'classic').move, 'd8h4');
  assert.throws(() => rankOptions(f, [cp(0, 'z9z3')]), /playable/);
});
test('a concrete sacrifice must include a capture and continuing pressure', () => {
  const fen = boardAfter(['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'd5', 'exd5', 'Nxd5']).fen();
  assert.ok(attackingFeatures(fen, ['g5f7', 'e8f7', 'd1f3']).tags.includes('Material offer for activity'));
  assert.ok(!attackingFeatures(fen, ['g5f7']).tags.includes('Material offer for activity'));
});
test('seed moves survive takeback, matching turns are enforced and a resignation exports valid PGN', () => {
  let p = { ...blankAdaptive(), match: newSpar('one', 'White', 'tal', 'club', ['e4']) };
  assert.throws(() => advanceSpar(p, 'e5', 'player'), /turn/);
  p = advanceSpar(p, 'e5', 'engine');
  assert.equal(undoSpar(p.match), null);
  p = advanceSpar(p, 'Nf3', 'player');
  p = advanceSpar(p, 'Nc6', 'engine');
  assert.deepEqual(undoSpar(p.match).moves, ['e4', 'e5']);
  const end = endSpar(p, true, 123);
  assert.equal(end.history[0].result, '0-1');
  assert.equal(end.match, null);
  const b = new Chess();
  b.loadPgn(sparPgn(end.history[0]));
  assert.deepEqual(b.history(), p.match.moves);
  assert.equal(b.getHeaders().Result, '0-1');
});
test('checkmate and repetition are terminal and the last 20 results stay separate from imports', () => {
  function run(moves) {
    let state = { ...blankAdaptive(), match: newSpar('test', 'White', 'tal', 'club') };
    moves.forEach((m, i) => {
      state = advanceSpar(state, m, i % 2 ? 'engine' : 'player');
    });
    return state;
  }
  assert.equal(run(['f3', 'e5', 'g4', 'Qh4#']).history[0].reason, 'Checkmate');
  assert.equal(
    run(['Nf3', 'Nf6', 'Ng1', 'Ng8', 'Nf3', 'Nf6', 'Ng1', 'Ng8']).history[0].reason,
    'Threefold repetition',
  );
  let s = defaults();
  for (let i = 0; i < 22; i++)
    s.adaptive = endSpar({ ...s.adaptive, match: newSpar('id' + i, 'Black', 'classic', 'expert') }, false, i);
  assert.equal(s.adaptive.history.length, 20);
  assert.equal(s.games.length, 0);
  assert.deepEqual(migrate(s), s);
});
test('previous backups load, corrupted match and drill state fail validation, encrypted progress round trips', async () => {
  const s = defaults();
  delete s.adaptive;
  const next = migrate(s);
  assert.deepEqual(next.adaptive, blankAdaptive());
  next.adaptive = recordDrill(next.adaptive, 'trap-pin-avoid', true, 22);
  next.adaptive.match = newSpar('a', 'White', 'tal', 'advanced', ['e4', 'e5']);
  const pw = 'temporary pass phrase';
  assert.deepEqual(migrate(await decryptBackup(await encryptBackup(next, pw), pw)), next);
  for (const bad of [
    { moves: ['e5'] },
    { level: 'invalid' },
    { start: 11 },
    { moves: ['e4', 'e5', 'Qa9'] },
    { color: 'w' },
  ]) {
    const state = structuredClone(next);
    Object.assign(state.adaptive.match, bad);
    assert.throws(() => migrate(state), /adaptive/);
  }
  next.adaptive.practice['trap-pin-avoid'].streak = 9;
  assert.throws(() => migrate(next), /adaptive/);
});

test('candidate searches isolate depths, discard bounds and restore single-PV analysis', async () => {
  const commands = [];
  const worker = {
    terminate() {},
    postMessage(cmd) {
      commands.push(cmd);
      const send = (data) => queueMicrotask(() => worker.onmessage({ data }));
      if (cmd === 'uci') send('uciok');
      if (cmd === 'isready') send('readyok');
      if (cmd.startsWith('go'))
        send(
          [
            'info depth 7 multipv 1 score cp 56 pv e7e5',
            'info depth 7 multipv 2 score cp 53 pv c7c5',
            'info depth 8 multipv 1 score cp 61 pv e7e5',
            'info depth 8 multipv 2 score cp 25 upperbound pv c7c5',
            'bestmove e7e5',
          ].join('\n'),
        );
    },
  };
  const engine = createEngine(worker, { timeout: 1000 });
  await engine.ready();
  const replies = await engine.candidates(boardAfter(['e4']).fen(), 8, 2);
  assert.deepEqual(
    replies.map((r) => [r.depth, r.value]),
    [
      [7, -56],
      [7, -53],
    ],
  );
  assert.equal(commands.at(-1), 'setoption name MultiPV value 1');
  engine.close();
});
