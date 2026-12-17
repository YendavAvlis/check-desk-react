import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { defaults, migrate } from '../src/model.mjs';
import { activeGroup, routes } from '../src/ux-model.mjs';
import { classics } from '../src/study-library.mjs';
import { talGames } from '../src/tal-games.mjs';
import {
  drills,
  lines,
  motifs,
  weeks,
  priorityGames,
  questions,
  principles,
  books,
} from '../src/tal-lessons.mjs';
import {
  blankTal,
  validateTal,
  activeWeek,
  toggleWeek,
  recordRun,
  drillData,
  printMove,
  tryMove,
  uci,
  dayKey,
  toggleTimer,
  timerLeft,
  daily,
  setBlock,
  repertoireEntry,
  blocks,
  totalMinutes,
} from '../src/tal-model.mjs';
import {
  advanceMatch,
  newMatch,
  clocks,
  clockLabel,
  includeGame,
  pauseMatch,
  validMatch,
  matchBoard,
} from '../src/tal-match.mjs';
import { encryptBackup, decryptBackup } from '../src/sync-crypto.mjs';

const day = '2026-12-17';
const fresh = () => newMatch('tal-local-test', 'White', 3, 1000);
const run = (moves, m = fresh()) => moves.reduce((v, x) => advanceMatch(v.match, x, 1001), { match: m });

test('Tal is a first-class Train route without displacing the two previous classics', () => {
  assert.equal(activeGroup('Tal'), 'train');
  assert.equal(routes.filter((r) => r.tab === 'Tal').length, 1);
  assert.deepEqual(
    classics.slice(0, 2).map((g) => g.id),
    ['opera-1858', 'capablanca-1924'],
  );
  assert.equal(talGames.length, 15);
  assert.equal(new Set(classics.map((g) => g.id)).size, 17);
  assert.deepEqual(defaults().games, []);
  for (const g of talGames) {
    const c = new Chess();
    c.loadPgn(g.pgn);
    const side = g.black ? 'Black' : 'White';
    assert.match(c.getHeaders()[side], /Tal/);
    assert.equal(c.getHeaders().Result, g.black ? '0-1' : '1-0');
    assert(drills.some((d) => d.game === g));
  }
  const c = new Chess();
  c.loadPgn(talGames[9].pgn);
  assert.equal(c.history().length, 53);
  assert.deepEqual(c.history().slice(-8), ['Ra8', 'Re1+', 'Kd6', 'b5', 'Rxa7', 'Re6+', 'Kc7', 'Rxf6']);
});
test('the three requested starting positions and reference answers are exact', () => {
  const samples = [
    ['r1br2k1/2qnbppp/p1npp3/1p4P1/4P2P/1NN1BP2/PPPQ4/2KR1B1R w - - 1 15', 'g6 hxg6 h5 gxh5 Rxh5'],
    ['2r3k1/pp4bp/3p2p1/3P1b2/2r2p2/2N4P/Pq1BQPBK/1RR5 b - - 1 24', 'f3 Rxb2 fxe2'],
    ['3r3r/Pp2k1pp/2p2b2/3n4/3P2Q1/7P/PP3PP1/R5K1 w - - 1 23', 'b4 Ra8 Re1+ Kd6 b5'],
  ];
  samples.forEach(([fen, line], i) => {
    const d = drillData(drills[i]);
    assert.equal(d.line[0].before, fen);
    assert.equal(d.line.map((m) => m.san).join(' '), line);
  });
});
test('every multi-move exercise ends on the learner turn and matches both UCI and SAN', () => {
  assert.equal(new Set(drills.map((d) => d.id)).size, 20);
  for (const d of drills) {
    const { line, fens } = drillData(d);
    assert.equal(line.length, 2 * d.turns - 1);
    assert.equal(line[0].color, d.game.black ? 'b' : 'w');
    for (const [i, m] of line.entries()) {
      const fen = fens[d.start + i];
      assert.equal(tryMove(fen, uci(m)).after, m.after);
      assert.equal(uci(tryMove(fen, m.san)), uci(m));
      assert.equal(tryMove(fen, 'a1a1'), null);
      assert(printMove(m).endsWith(m.san));
    }
    assert.equal(line.at(-1).color, line[0].color);
  }
  assert.deepEqual(priorityGames, [3, 5, 8, 10, 11]);
  motifs.forEach((_, i) => assert(drills.some((d) => d.motif === i)));
  assert.equal(questions.length, 6);
  assert.equal(principles.length, 7);
  assert.equal(books.length, 5);
});
test('hinted, revealed and unaided attempts are counted separately', () => {
  const t = blankTal(),
    d = drills[0].id;
  const after = recordRun(
    recordRun(recordRun(t, d, true, false, 101), d, false, false, 102),
    d,
    true,
    true,
    103,
  );
  assert.deepEqual(after.records[d], { runs: 3, matched: 2, clean: 1, last: 103 });
  assert.deepEqual(t.records, {});
  assert.equal(validateTal(after), after);
});
test('seven independently legal opening recommendations can be saved without replacing existing lines', () => {
  assert.equal(lines.length, 7);
  const s = defaults();
  for (const l of lines) {
    const c = new Chess();
    c.loadPgn(l.line);
    assert(c.history().length >= 4);
    const entry = repertoireEntry(l, l.name);
    assert.equal(entry.level, 0);
    assert(!('difficulty' in entry));
    s.repertoire.push(entry);
  }
  assert.deepEqual(migrate(s).repertoire.slice(0, 3), defaults().repertoire);
});
test('twelve goals link to existing drills, allow revisiting a week and do not touch the personalized plan', () => {
  let t = blankTal();
  assert.equal(weeks.length, 12);
  for (const week of weeks) {
    assert.equal(activeWeek(t).week, week.week);
    assert(drills.some((d) => d.id === week.drill));
    t = toggleWeek(t, week.week);
  }
  assert.equal(activeWeek(t), null);
  assert.equal(activeWeek(toggleWeek(t, 4)).week, 4);
  assert.equal(toggleWeek(t, 13), t);
});
test('daily blocks are local-date based, undoable and never double log sessions', () => {
  const s = defaults();
  s.sessions = [{ id: 'old', date: day, topic: 'Other', minutes: 5 }];
  let next = s;
  assert.equal(dayKey(new Date(2026, 11, 17, 23, 59)), day);
  assert.equal(totalMinutes, 60);
  assert.deepEqual(
    blocks.map((x) => x.minutes),
    [15, 10, 10, 20, 5],
  );
  for (const i of blocks.keys()) next = setBlock(setBlock(next, day, i, true), day, i, true);
  assert.equal(next.sessions.length, 6);
  assert.equal(daily(next.sessions, day).minutes, 60);
  assert.equal(daily(next.sessions, '2026-12-18').minutes, 0);
  assert.equal(daily(setBlock(next, day, 0, false).sessions, day).minutes, 45);
  assert.equal(s.sessions.length, 1);
});
test('countdown resumes from persisted time without background timer drift or cross-day credit', () => {
  let t = toggleTimer(null, day, 0, 1000);
  assert.equal(timerLeft(t, 5000), 896000);
  t = toggleTimer(t, day, 0, 5000);
  assert.equal(timerLeft(t, 20000), 896000);
  t = toggleTimer(t, day, 0, 20000);
  assert.equal(timerLeft(t, 970000), 0);
  const s = defaults();
  s.tal.timer = t;
  assert.equal(setBlock(s, day, 0, true).tal.timer, null);
  assert.equal(toggleTimer(t, '2026-12-18', 0, 1000000).left, 900000);
});
test('10+0 clocks charge only the side on move, support pause and round-trip the complete position', () => {
  const m = fresh();
  assert.equal(clockLabel(m.left[0]), '10:00');
  const after = advanceMatch(m, 'e2e4', 5500).match;
  assert.deepEqual(clocks(after, 7500), [595500, 598000]);
  const pause = pauseMatch(after, 7500);
  assert.deepEqual(clocks(pause, 90000), pause.left);
  assert.equal(advanceMatch(pause, 'e5', 90000).match, pause);
  assert(validMatch(pause));
  assert.equal(matchBoard(pause).turn(), 'b');
  const s = defaults();
  s.tal.match = pause;
  assert.deepEqual(migrate(JSON.parse(JSON.stringify(s))).tal.match, pause);
  assert.throws(() => advanceMatch(m, 'e2e7', 6000));
});
test('checkmate, timeout, resignation and repetition end the game with an accurate PGN', () => {
  const mate = run(['f2f3', 'e7e5', 'g2g4', 'd8h4']).game;
  const board = new Chess();
  board.loadPgn(mate.pgn);
  assert.equal(mate.result, 'loss');
  assert.equal(board.getHeaders().Result, '0-1');
  assert(board.isCheckmate());
  assert.equal(advanceMatch(fresh(), 'tick', 601000).game.reason, 'Timeout');
  assert.equal(advanceMatch(fresh(), 'e4', 601000).game.result, 'loss');
  assert.equal(advanceMatch({ ...fresh(), color: 'Black' }, 'resign', 3000).game.result, 'loss');
  assert.equal(run(['Nf3', 'Nf6', 'Ng1', 'Ng8', 'Nf3', 'Nf6', 'Ng1', 'Ng8']).game.result, 'draw');
});
test('challenge deduplicates imported games, caps at 30 and keeps practice data out of account games', () => {
  let t = blankTal();
  assert.equal(includeGame(t, { mode: 'bullet', id: '1' }), t);
  const game = run(['d4', 'd5', 'resign']).game;
  t = includeGame({ ...t, match: fresh() }, game, true);
  assert.equal(t.match, null);
  assert.equal(includeGame(t, game, true), t);
  for (let i = 0; i < 40; i++) t = includeGame(t, { id: 'rapid' + i, mode: 'rapid' });
  assert.equal(t.rapid.length, 30);
  const s = migrate({ ...defaults(), tal: t });
  assert.deepEqual(s.games, []);
  assert.equal(s.tal.rapid[0].game.pgn, game.pgn);
});
test('legacy v1/v2 backups gain blank training state and existing plans and preferences are preserved', () => {
  const s = defaults();
  delete s.tal;
  for (const version of [1, 2]) {
    const result = migrate({ ...s, version });
    assert.deepEqual(result.tal, blankTal());
    assert.equal(result.version, 2);
    assert.deepEqual(result.advanced, s.advanced);
    assert.deepEqual(result.repertoire, s.repertoire);
  }
});
test('reject malformed study data before replacing the current workspace', () => {
  const base = defaults();
  for (const value of [
    { position: 'gone' },
    { weeks: [1, 1] },
    { weeks: [0] },
    { timer: { left: 1 } },
    { match: { ...fresh(), moves: ['e5'] } },
    { match: { ...fresh(), left: [0, -1] } },
    { rapid: [{ id: 'r' }, { id: 'r' }] },
    { rapid: [{ id: 'a', game: {} }] },
    { records: { route: { runs: 0, clean: 1, matched: 0, last: 0 } } },
    { notes: { route: 'x'.repeat(4001) } },
    { notes: { unknown: 'x' } },
  ]) {
    assert.throws(() => migrate({ ...base, tal: { ...blankTal(), ...value } }), /Invalid Tal/);
  }
});
test('encrypted backup preserves drills, notes, weeks, timer and offline rapid games', async () => {
  const s = setBlock(defaults(), day, 2, true);
  s.tal = recordRun(toggleWeek(s.tal, 1), 'route', true, false);
  s.tal.notes.route = 'Check king route';
  s.tal.timer = toggleTimer(null, day, 0, 1000);
  s.tal = includeGame(s.tal, run(['e4', 'e5', 'resign']).game, true);
  const pass = 'temporary test passphrase';
  const enc = await encryptBackup(s, pass);
  assert.deepEqual(migrate(await decryptBackup(enc, pass)), s);
});
