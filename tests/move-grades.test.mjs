import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { gradeMove } from '../src/move-grades.mjs';
import { validReport, ENGINE, fingerprint } from '../src/engine-model.mjs';
import { coaching } from '../src/coach-model.mjs';
import { defaults, migrate } from '../src/model.mjs';

const cp = (value, best = 'd2d4') => ({ kind: 'cp', value, depth: 12, best, pv: [best] });
const mate = (value, best) => ({ ...cp(value, best), kind: 'mate' });
const chess = new Chess(),
  white = chess.move('e4'),
  black = chess.move('e5');

test('same scale for either side, including improvements and large losses', () => {
  for (const [delta, label] of [
    [-3, 'Excellent'],
    [10, 'Excellent'],
    [35, 'Good'],
    [80, 'Inaccuracy'],
    [150, 'Mistake'],
    [300, 'Blunder'],
  ]) {
    assert.equal(gradeMove(white, cp(0), cp(-delta)).grade, label);
    assert.equal(gradeMove(black, cp(0, 'c7c5'), cp(delta)).grade, label);
  }
  assert.equal(gradeMove(white, cp(0, 'e2e4'), cp(-200)).grade, 'Best');
  assert.equal(gradeMove(white, cp(0), undefined), null);
});
test('Brilliant requires a legal material offer, sound evaluation and engine support', () => {
  const m = new Chess('6k1/5ppp/8/8/8/3B4/8/6K1 w - - 0 1').move('Bxh7+');
  const top = cp(30, m.lan);
  const answer = gradeMove(m, top, cp(28));
  assert.equal(answer.grade, 'Brilliant');
  assert.match(answer.reason, /Kxh7/);
  assert.notEqual(gradeMove(m, top, cp(-350)).grade, 'Brilliant');
  assert.notEqual(gradeMove(m, cp(40, 'd3c4'), cp(40)).grade, 'Brilliant');
  const swap = new Chess('6k1/5ppp/8/8/8/3B4/8/6KR w - - 0 1').move('Bxh7+');
  assert.equal(gradeMove(swap, top, cp(30)).grade, 'Best');
  const trade = new Chess('6k1/5ppp/8/4n3/8/5N2/8/6K1 w - - 0 1').move('Nxe5');
  assert.equal(gradeMove(trade, cp(20, trade.lan), cp(20)).grade, 'Best');
});
test('Great needs a distinct legal second move, comparable depth and a critical gap', () => {
  const best = cp(0, black.lan);
  for (const runnerUp of [
    undefined,
    cp(10, 'c7c5'),
    cp(500, 'e7e5'),
    cp(500, 'a2a3'),
    { ...cp(500, 'c7c5'), depth: 8 },
  ])
    assert.equal(gradeMove(black, { ...best, runnerUp }, cp(0)).grade, 'Best');
  const great = gradeMove(black, { ...best, runnerUp: cp(220, 'c7c5') }, cp(0));
  assert.equal(great.grade, 'Great');
  assert.match(great.reason, /c5/);
});
test('Miss uses the opponent’s previous score and the mover’s perspective', () => {
  assert.equal(gradeMove(white, cp(300), cp(5), cp(0)).grade, 'Miss');
  assert.equal(gradeMove(black, cp(-300, 'c7c5'), cp(-10), cp(-5)).grade, 'Miss');
  assert.notEqual(gradeMove(white, cp(300), cp(5), cp(310)).grade, 'Miss');
  assert.equal(gradeMove(white, cp(300), cp(-410), cp(0)).grade, 'Blunder');
  assert.equal(gradeMove(black, mate(-3, 'c7c5'), cp(0)).grade, 'Miss');
  assert.equal(gradeMove(white, cp(0), mate(-4)).grade, 'Blunder');
});
test('forced moves and actual mates avoid spurious sacrifice labels', () => {
  const forced = new Chess('7k/8/5K2/8/8/8/8/7R b - - 0 1').move('Kg8');
  assert.equal(gradeMove(forced, cp(-20, forced.lan), cp(-20)).grade, 'Forced');
  const c = new Chess();
  c.loadPgn('1. f3 e5 2. g4 Qh4#');
  const last = c.history({ verbose: true }).at(-1);
  assert.equal(gradeMove(last, mate(-1, last.lan), mate(-1)).grade, 'Best');
  assert.equal(gradeMove(last, { ...mate(-1, last.lan), runnerUp: cp(0, 'b8c6') }, mate(-1)).grade, 'Great');
});
test('old and new partial reports restore with the same coach verdicts as analysis', () => {
  const game = { color: 'White', pgn: '1. e4 e5', id: 'test' };
  const r = {
    engine: ENGINE,
    signature: fingerprint(game.pgn),
    at: 1,
    depth: 12,
    positions: [cp(0, 'e2e4'), cp(0)],
  };
  assert.equal(coaching(game, r).rows[0].rating.grade, 'Best');
  const runnerUp = cp(-240, 'd2d4');
  r.positions[0].runnerUp = runnerUp;
  const backup = JSON.parse(JSON.stringify({ ...defaults(), engineReports: { test: r } }));
  assert.equal(coaching(game, migrate(backup).engineReports.test).rows[0].rating.grade, 'Great');
  runnerUp.best = 'invalid';
  assert.equal(validReport(r), false);
  assert.throws(() => migrate({ ...defaults(), engineReports: { test: r } }));
});
