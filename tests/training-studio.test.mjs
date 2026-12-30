import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { defaults, migrate } from '../src/model.mjs';
import { ENGINE, fingerprint } from '../src/engine-model.mjs';
import { addMiss, remember, recordRun, validPuzzle, labDefaults } from '../src/lab-state.mjs';
import { heldPosition, makeDeck, lineOf, startRun, advance, difficulty } from '../src/lab-model.mjs';
import { challenge, track, markSquares, nextLevel, exercises } from '../src/vision-model.mjs';
import { strategyBook } from '../src/strategy-book.mjs';
import { defenseBook } from '../src/defense-book.mjs';
import { rushBook } from '../src/rush-book.mjs';
import { talGames } from '../src/tal-games.mjs';
import { academyGames } from '../src/academy-games.mjs';

const game = {
  id: 'game',
  mode: 'rapid',
  color: 'White',
  opponent: 'Demo',
  end: 10,
  result: 'loss',
  opening: 'Example',
  pgn: '1. f3 e5 2. g4 Qh4# 0-1',
};
const ev = (value, pv = []) => ({ kind: 'cp', depth: 12, value, best: pv[0], pv });
const report = {
  engine: ENGINE,
  depth: 12,
  signature: fingerprint(game.pgn),
  at: 1,
  positions: [ev(0), ev(-20), ev(-20, ['e2e4', 'g8f6', 'b1c3']), { ...ev(-1, ['d8h4']), kind: 'mate' }],
};
const blank = () => new Chess();
test('curated lines are legal, uniquely identified and finish with a player decision or stalemate', () => {
  const deck = [...defenseBook, ...strategyBook, ...rushBook];
  assert.equal(new Set(deck.map((c) => c.id)).size, deck.length);
  for (const c of deck) {
    const line = lineOf(c);
    const b = new Chess(c.fen);
    const other = b.turn() === 'w' ? 'b' : 'w';
    assert(
      !b.isAttacked(
        b
          .board()
          .flat()
          .find((p) => p?.type === 'k' && p.color === other).square,
        b.turn(),
      ),
      c.title,
    );
    for (const m of line) {
      assert(!b.isGameOver(), c.id);
      b.move(m.uci);
      assert.equal(b.fen(), m.fen);
    }
    assert(line.length % 2 === 1 || b.isStalemate(), c.id);
  }
});
test('the final stalemate trap works after either capture, and can be declined', () => {
  const c = defenseBook.find((d) => d.id === 'guard-net');
  for (const move of ['Qxg6', 'Kxg6']) {
    const b = new Chess(c.fen);
    b.move('Rg6+');
    assert(b.moves().length > 2);
    b.move(move);
    assert(b.isStalemate());
  }
});
test('three repertoires each have four reachable strategic positions and distinct plans', () => {
  for (const group of ['Jobava London', 'Vienna Game', 'Modern Defence']) {
    const lessons = strategyBook.filter((x) => x.group === group);
    assert.equal(lessons.length, 4);
    for (const l of lessons) {
      const b = blank();
      for (const m of l.start.split(' ')) b.move(m);
      assert.equal(l.fen, b.fen());
      assert.notEqual(l.plan, l.other);
      assert(l.feedback && l.why);
    }
  }
  assert(strategyBook.some((c) => c.theme === 'Positional sacrifice'));
});
test('all master rush cards match the historical positions they credit', () => {
  const scores = new Map(
    [...talGames, ...academyGames].map((g) => {
      const b = blank();
      b.loadPgn(g.pgn);
      return [g.title, b.history({ verbose: true }).map((m) => m.before)];
    }),
  );
  assert.equal(rushBook.length, 88);
  for (const c of rushBook) {
    assert(scores.get(c.source).includes(c.fen));
    assert(validPuzzle(c));
  }
  assert.equal(new Set(rushBook.map((x) => x.fen)).size, rushBook.length);
});
test('personal exercises use the player’s own turn, legal reports, and deduplicate transpositions', () => {
  const rows = makeDeck([game, { ...game, id: 'copy' }], { game: report, copy: report });
  assert.equal(rows.length, 1);
  assert.equal(rows[0].ply, 3);
  assert(rows[0].guard);
  assert.equal(rows[0].line, 'e2e4 g8f6 b1c3');
  assert.match(rows[0].why, /forced mate/);
  assert.equal(makeDeck([{ ...game, color: 'Black' }], { game: report }).length, 0);
});
test('stale, illegal, mismatched or missing engine reports never create drills', () => {
  for (const r of [
    null,
    { ...report, signature: 'x' },
    { ...report, engine: 'old' },
    { ...report, positions: report.positions.slice(0, 3) },
    { ...report, positions: [ev(0), ev(-20), ev(-20, ['a1a8']), ev(-400)] },
  ])
    assert.deepEqual(makeDeck([game], { game: r }), []);
});
test('Black is oriented correctly, and a broken continuation ends at the last valid player move', () => {
  const g = { ...game, color: 'Black', pgn: '1. e4 c5 2. Nf3 d6 *' };
  const r = {
    ...report,
    signature: fingerprint(g.pgn),
    positions: [ev(0), ev(-15, ['e7e5', 'g1f3', 'h7h3']), ev(200)],
  };
  const [c] = makeDeck([g], { game: r });
  assert.equal(c.line, 'e7e5');
  assert.equal(c.ply, 2);
  assert.equal(c.fen.split(' ')[1], 'b');
});
test('timed modes use absolute deadlines, including on the last move after backgrounding', () => {
  for (const mode of ['180', '300']) {
    const r = startRun(rushBook.slice(0, 2), mode, 'study', 100);
    assert.equal(r.until, Number(mode) * 1000 + 100);
    assert.equal(advance(r, true, r.until - 1).score, 1);
    const e = advance(r, true, r.until);
    assert.equal(e.reason, 'Time is up');
    assert.equal(e.score, 0);
    assert.equal(advance(e, true), e);
  }
});
test('rush ramps difficulty and never repeats a puzzle in a round', () => {
  const { deck } = startRun(rushBook, '300', 'study');
  assert.equal(new Set(deck.map((c) => c.id)).size, 88);
  assert.deepEqual([...new Set(deck.map(difficulty))], [1, 2, 3]);
});
test('survival stops at three misses, clears the current streak and keeps its peak', () => {
  let r = startRun(rushBook, 'survival', 'study', 0);
  for (const ok of [true, true, false, false, true, false]) r = advance(r, ok);
  assert.equal(r.reason, 'Three misses');
  assert.equal(r.combo, 2);
  assert.equal(r.streak, 0);
  assert.equal(r.score, 3);
});
test('a short personal deck finishes cleanly and keeps separate records by mode and source', () => {
  const r = advance(startRun([rushBook[0]], 'survival', 'personal'), true);
  assert.equal(r.reason, 'Deck complete');
  let lab = recordRun(labDefaults(), r);
  lab = recordRun(lab, { ...r, score: 0, combo: 0 });
  assert.equal(lab.records[0].score, 1);
  lab = recordRun(lab, { ...r, pool: 'study' });
  lab = recordRun(lab, { ...r, mode: '180' });
  assert.equal(lab.records.length, 3);
  assert.equal(lab.runs.length, 4);
});
test('revision cards survive backup and are removed only by a clean review', () => {
  let lab = addMiss(addMiss(labDefaults(), rushBook[0]), rushBook[0]);
  assert.equal(lab.misses.length, 1);
  lab = remember(lab, 'Review', rushBook[0].id, false);
  const s = migrate(JSON.parse(JSON.stringify({ ...defaults(), lab })));
  assert.equal(s.lab.misses.length, 1);
  assert.equal(remember(s.lab, 'Review', rushBook[0].id, true).misses.length, 0);
});
test('v7.0 data migrates without progress loss, and corrupt puzzle and record backups fail', () => {
  const old = { ...defaults(), games: [game], engineReports: { game: report } };
  delete old.lab;
  const next = migrate(old);
  assert.deepEqual(next.lab, labDefaults());
  assert.deepEqual(next.engineReports, old.engineReports);
  for (const invalid of [
    { misses: [{ ...rushBook[1], line: 'b2b2' }] },
    { records: [{}] },
    { attempts: [null] },
    { runs: [false] },
  ])
    assert.throws(() => migrate({ ...next, lab: { ...next.lab, ...invalid } }), /studio/);
});
test('all five visualization activities have working prompts, feedback and legal target squares at every level', () => {
  let n = 991;
  const rng = () => (n = (n * 16807) % 2147483647) / 2147483647;
  for (const [kind] of exercises)
    for (let level = 1; level <= 3; level++)
      for (let k = 0; k < 9; k++) {
        const q = challenge(kind, level, rng);
        assert(q.targets.every((s) => /^[a-h][1-8]$/.test(s)));
        assert.equal(q.question.length, q.targets.length);
        assert(markSquares(q, q.targets));
        assert(!markSquares(q, []));
        if (kind === 'memory') {
          assert.equal(new Set(q.question).size, q.question.length);
          assert(q.targets.every((s) => !q.start.get(s) && q.preview.get(s)));
        }
        if (kind === 'vanish') {
          assert(markSquares(q, q.targets.slice().reverse()));
          assert.equal(q.targets.length, level);
          assert(q.targets.every((s) => !q.start.get(s) && q.preview.get(s)));
        }
        if (kind === 'blind') {
          assert.equal(q.history.length, level * 4);
          assert(q.end.get(q.targets[0]));
        }
        if (kind === 'calculate') {
          const b = new Chess(q.start.fen());
          q.history.forEach((m) => b.move(m));
          const m = b
            .moves({ verbose: true })
            .filter((m) => m.captured && m.from === q.question[0].slice(-3, -1));
          assert.equal(m.length, 1);
          assert.equal(m[0].to, q.targets[0]);
        }
      }
});
test('blind tracking handles castling and removes captured pieces', () => {
  const r = track('e4 e5 Nf3 Nc6 Bc4 Nf6 O-O Nxe4', 8, () => 0.999);
  assert.equal(r.from, 'h1');
  assert.equal(r.to, 'f1');
  assert.equal(r.c.get('e4').color, 'b');
});
test('automatic level increases only after three consecutive correct answers in the same drill', () => {
  let l = labDefaults();
  for (const ok of [false, true, true]) l = remember(l, 'Vision', 'squares', ok);
  assert.equal(nextLevel(l.attempts, 'squares'), 1);
  l = remember(l, 'Vision', 'squares', true);
  assert.equal(nextLevel(l.attempts, 'squares'), 2);
  assert.equal(nextLevel(l.attempts, 'blind'), 1);
});
test('live defense compares from the correct perspective and cannot count a losing mate as held', () => {
  assert(heldPosition(ev(70), ev(170), 'b'));
  assert(!heldPosition(ev(70), ev(171), 'b'));
  assert(heldPosition(ev(-70), ev(-170), 'w'));
  assert(!heldPosition(ev(-70), ev(-171), 'w'));
  assert(!heldPosition(ev(0), { kind: 'mate', value: 2 }, 'b'));
  assert(heldPosition(ev(0), { kind: 'mate', value: -1 }, 'b'));
  assert(heldPosition({ kind: 'mate', value: 1 }, ev(0), 'b'));
});
