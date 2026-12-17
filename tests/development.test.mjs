import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { defaults, migrate } from '../src/model.mjs';
import { ENGINE, fingerprint } from '../src/engine-model.mjs';
import { gameEvidence, coaching, lessonFor, phaseOf, classify } from '../src/coach-model.mjs';
import { traits, profile, aggregate, gameWindows } from '../src/dna-model.mjs';
import {
  courses,
  academyCards,
  programCards,
  programGames,
  openings,
  sameLine,
  progress,
} from '../src/academy-model.mjs';
import { academyGames } from '../src/academy-games.mjs';
import { classics } from '../src/study-library.mjs';
import { studyCards, personalCards } from '../src/tactics-cards.mjs';
import { dailyQueue, startSession, attemptMove, boardAt, recordReview } from '../src/tactics-model.mjs';
import { recordRun } from '../src/tal-model.mjs';
import { encryptBackup, decryptBackup } from '../src/sync-crypto.mjs';

const now = 1_800_000_000_000,
  day = 86_400_000;
const fixture = (pgn = '1. f3 e5 2. g4 Qh4# 0-1', color = 'White', id = 'g') => ({
  pgn,
  color,
  id,
  end: 100,
  opening: 'Test',
  opponent: 'Rival',
  result: 'loss',
  mode: 'rapid',
});
const cp = (value, ...pv) => ({ kind: 'cp', value, depth: 10, pv });
const mate = (value, ...pv) => ({ ...cp(value, ...pv), kind: 'mate' });
const report = (game, ...positions) => ({
  signature: fingerprint(game.pgn),
  engine: ENGINE,
  depth: 10,
  at: now,
  positions,
});
const g = fixture();
const data = report(g, cp(20, 'e2e4', 'e7e5'), cp(-120, 'e7e5'), cp(-50, 'g1h3'), mate(-1, 'd8h4'), mate(-1));

test('Coach evaluates only the player’s moves and prioritizes a forced mate', () => {
  const a = coaching(g, data);
  assert.equal(a.status, 'full');
  assert.deepEqual(
    a.rows.map((m) => m.ply),
    [1, 3],
  );
  assert.equal(a.key.mate, 'allowed');
  assert.equal(a.key.loss, null);
  assert.equal(a.key.held, false);
  assert.equal(a.key.played, 'g4');
  assert.equal(a.lesson.master, 'petrosian');
  assert.equal(a.issues[1].loss, 140);
  assert.equal(a.rows[0].line[1].san, 'e5');
  assert.equal(classify(a.key), 'Allowed a forced mate');
});

test('Black scores and lost forced mates use the owner’s perspective', () => {
  const black = { ...g, color: 'Black' };
  const a = coaching(black, report(black, cp(0), cp(-190, 'e7e5'), cp(20), mate(-1, 'd8h4'), cp(0)));
  assert.deepEqual(
    a.rows.map((m) => m.ply),
    [2, 4],
  );
  assert.equal(a.rows[0].loss, 210);
  assert.equal(a.rows[0].score, 190);
  assert.equal(a.key.mate, 'missed');
  assert.equal(a.lesson.master, 'fischer');
  assert.equal(a.drills.length, 0);
  const delivered = coaching(black, report(black, cp(0), cp(0), cp(0), cp(0, 'd8h4'), mate(0)));
  assert.equal(delivered.key.mate, 'found');
  assert.equal(delivered.key.held, true);
  assert.equal(delivered.issues.length, 0);
  assert.equal(delivered.good.ply, 4);
});

test('Coach links only legal, covered alternative moves to the matching Studio ID', () => {
  const a = coaching(g, data);
  const cards = personalCards([g], { g: data });
  assert.equal(cards.length, 1);
  assert.equal(a.drills.length, 1);
  assert.equal(a.drills[0].practiceId, cards[0].ref);
  assert.equal(a.drills[0].best, cards[0].moves[0]);
  assert.equal(a.drills[0].fen, cards[0].fen);
  assert.equal(a.drills[0].actual.join(' '), 'f2f3 e7e5 g2g4 d8h4');
  assert.equal(a.drills[0].line[0].san, 'e4');
  const bad = coaching(g, report(g, cp(15, 'e2e5'), cp(-300)));
  assert.equal(bad.key.best, '');
  assert.equal(bad.drills.length, 0);
  assert.equal(bad.missed, undefined);
  const short = coaching(g, report(g, cp(30, 'e2e4', 'e7e4', 'd2d4'), cp(-30)));
  assert.equal(short.key.line.length, 1);
  assert.equal(short.drills.length, 0);
});

test('Partial reports exclude unscored moves while keeping the exact game position for DNA links', () => {
  const a = coaching(g, { ...data, positions: data.positions.slice(0, 3) });
  assert.equal(a.status, 'partial');
  assert.equal(a.rows.length, 1);
  assert.equal(a.covered, 2);
  assert.equal(a.own, 2);
  assert.equal(a.played[1].played, 'g4');
  assert.equal(a.played[1].covered, false);
  assert.equal(a.played[1].loss, undefined);
  assert.equal(coaching(g, report(g, cp(10))).key, undefined);
});

test('Missing, invalid and obsolete reports cannot create a coach verdict', () => {
  for (const r of [
    undefined,
    {},
    { ...data, engine: 'other' },
    { ...data, signature: 'bad' },
    { ...data, positions: [] },
  ]) {
    const result = coaching(g, r);
    assert.equal(result.status, r ? 'stale' : 'missing');
    assert.equal(result.key, undefined);
    assert.equal(result.drills.length, 0);
  }
  assert.equal(coaching(fixture('1. e5'), data).status, 'unreadable');
  assert.equal(gameEvidence(null).status, 'unreadable');
});

test('Analysis handles black to move from a setup position and detects endgames by material', () => {
  const fen = '8/8/7k/8/3K4/8/8/4R3 b - - 0 38';
  const game = fixture('[SetUp "1"]\n[FEN "' + fen + '"]\n\n38... Kg5 39. Re5+ *', 'Black');
  const a = coaching(game, report(game, cp(0, 'h6g6'), cp(200)));
  assert.equal(a.key.number, '38…');
  assert.equal(a.key.phase, 'Endgame');
  assert.equal(a.key.loss, 200);
  assert.equal(a.lesson.master, 'capablanca');
  assert.equal(phaseOf(new Chess().fen()), 'Opening');
  assert.equal(phaseOf(new Chess().fen().replace(/ 1$/, ' 11')), 'Middlegame');
});

test('Coach gives distinct lessons for attack, defense, conversion and prophylaxis', () => {
  const base = { phase: 'Middlegame', line: [], score: 10 };
  for (const [fields, id] of [
    [{ line: [{ san: 'Bxh7+', check: true }] }, 'kasparov'],
    [{ checked: true }, 'petrosian'],
    [{ score: 180 }, 'carlsen'],
    [{ score: -200 }, 'petrosian'],
    [{ phase: 'Opening' }, 'morphy'],
    [{ risk: true }, 'tal'],
    [{}, 'karpov'],
  ]) {
    const lesson = lessonFor({ ...base, ...fields });
    assert.equal(lesson.master, id);
    assert.ok(courses.some((c) => c.id === lesson.master));
  }
});

test('The profile separates playing tendencies from quality and never fills missing axes with zero', () => {
  const result = profile({ recent: [], prior: [] }, {});
  assert.equal(result.scores.length, 7);
  assert.ok(result.scores.every((s) => s.value === null && s.previous === null && s.delta === null));
  assert.deepEqual(result.strong, []);
  assert.deepEqual(result.focus, []);
  assert.equal(traits.filter((t) => t.style).length, 2);
  assert.ok(traits.every((t) => courses.some((c) => c.id === t.master)));
});

const groups = Array.from({ length: 20 }, (_, i) => ({
  ...fixture(classics[0].pgn, 'White', 'id' + i),
  end: 100 - i,
}));
const details = (result, id) => result.stats.find((x) => x.id === id);
test('DNA partitions the selected color into disjoint periods, newest first, without mutating input', () => {
  const input = [...groups].reverse();
  const w = gameWindows(
    [...input, { ...input[0], id: 'other', color: 'Black' }, input[1], fixture('')],
    10,
    'White',
  );
  assert.deepEqual(w.recent, groups.slice(0, 10));
  assert.deepEqual(w.prior, groups.slice(10));
  assert.equal(w.available, 20);
  assert.equal(input[0].id, 'id19');
  assert.equal(gameWindows(input, 20).prior.length, 0);
});

test('Tendencies need 20 moves and three games. Without reports quality stays pending', () => {
  const two = aggregate(groups.slice(0, 2), {});
  assert.equal(details(two, 'aggression').value, null);
  const enough = aggregate(groups.slice(0, 3), {});
  assert.equal(details(enough, 'aggression').n, 51);
  assert.ok(details(enough, 'risk').value > 0);
  assert.equal(enough.analyzed, 0);
  assert.equal(enough.stats.filter((s) => s.value !== null).length, 2);
  const few = aggregate([g, { ...g, id: '2' }, { ...g, id: '3' }], {});
  assert.equal(details(few, 'risk').value, null);
  assert.equal(few.usable, 3);
});

test('A measured zero remains visible and sample size excludes the opponent', () => {
  const quiet = Array.from({ length: 10 }, (_, i) => fixture('1. e4 e5 2. Nf3 Nc6 *', 'White', 'game' + i));
  const a = details(aggregate(quiet, {}), 'aggression');
  assert.equal(a.n, 20);
  assert.equal(a.value, 0);
  const risk = gameEvidence(fixture('1. e4 e5 2. Qh5 Nc6 3. Qxe5+ Nxe5 *')).rows;
  assert.equal(risk[2].risk, true);
  assert.equal(risk[2].active, true);
});

test('Quality rates, examples and changes use only covered turns in matched reports', () => {
  const reports = Object.fromEntries(
    groups.map((game, i) => [
      game.id,
      report(
        game,
        cp(-90, 'e2e4'),
        cp(-140),
        cp(0, 'g1f3'),
        cp(0),
        cp(10, 'd2d4'),
        cp(10),
        cp(-30, 'd4e5', 'g4f3', 'd1f3'),
        cp(i < 10 ? -140 : -30),
      ),
    ]),
  );
  const result = profile(gameWindows(groups), reports);
  const t = result.scores.find((s) => s.id === 'tactics');
  assert.equal(result.analyzed, 10);
  assert.equal(result.partial, 10);
  assert.equal(t.value, 0);
  assert.equal(t.previous, 100);
  assert.equal(t.delta, -100);
  assert.equal(t.examples[0].ply, 7);
  assert.equal(result.scores.find((s) => s.id === 'defense').value, 100);
  assert.equal(result.scores.find((s) => s.id === 'calculation').n, 10);
  assert.deepEqual(result.focus, ['tactics', 'calculation']);
  assert.deepEqual(result.strong, ['positional', 'defense']);
  const sparse = aggregate(groups.slice(0, 4), reports);
  assert.equal(details(sparse, 'tactics').value, null);
  assert.equal(details(sparse, 'positional').value, 100);
  reports.id0 = { ...reports.id0, signature: 'stale' };
  assert.equal(aggregate(groups.slice(0, 5), reports).analyzed, 4);
});

test('All 29 master game IDs are unique and all 12 additional sourced scores replay strictly', () => {
  assert.equal(classics.length, 29);
  assert.equal(new Set(classics.map((g) => g.id)).size, 29);
  assert.equal(academyGames.length, 12);
  for (const game of academyGames) {
    assert.equal(new URL(game.source).protocol, 'https:');
    const b = new Chess();
    b.loadPgn(game.pgn, { strict: true });
    assert.ok(b.history().length >= 30, game.id);
    assert.ok(['1-0', '0-1', '1/2-1/2'].includes(b.getHeaders().Result));
  }
});

test('All eight programs have two master games and two playable opening prefixes in the correct color', () => {
  assert.deepEqual(courses.map((c) => c.id).sort(), [
    'capablanca',
    'carlsen',
    'fischer',
    'karpov',
    'kasparov',
    'morphy',
    'petrosian',
    'tal',
  ]);
  for (const c of courses) {
    const games = programGames(c),
      lines = openings(c);
    assert.equal(games.length, 2);
    assert.equal(lines.length, 2);
    for (const [i, l] of lines.entries()) {
      const full = new Chess(),
        part = new Chess();
      full.loadPgn(games[i].pgn, { strict: true });
      part.loadPgn(l.line, { strict: true });
      assert.ok(full.getHeaders()[l.color].endsWith(c.name.split(' ').at(-1)));
      assert.deepEqual(part.history(), full.history().slice(0, c.games[i].openingPlies));
      assert.equal(part.turn(), l.color === 'White' ? 'b' : 'w');
      assert.ok(sameLine({ ...l, line: part.history().join(' ') }, l));
      assert.ok(!sameLine({ ...l, color: 'Other' }, l));
      assert.ok(!sameLine({ color: l.color }, l));
    }
  }
});

test('Every new multi-turn exercise exactly matches its model game and scheduled exercise', () => {
  const all = courses.flatMap(programCards);
  assert.equal(all.length, 48);
  assert.equal(new Set(all.map((c) => c.id)).size, 48);
  assert.deepEqual(
    programCards(courses[0]),
    studyCards().filter((c) => c.kind === 'tal'),
  );
  assert.equal(academyCards().length, 28);
  for (const c of academyCards()) {
    const game = classics.find((g) => g.id === c.ref);
    const b = new Chess();
    b.loadPgn(game.pgn);
    const moves = b.history({ verbose: true });
    const idx = moves.findIndex((m) => m.before === c.fen);
    assert.ok(idx >= 0);
    assert.ok(c.moves.length >= 3 && c.moves.length % 2 === 1);
    assert.deepEqual(
      c.moves,
      moves.slice(idx, idx + c.moves.length).map((m) => m.lan),
    );
    assert.equal(boardAt(c.fen, c.moves).fen(), moves[idx + c.moves.length - 1].after);
    let s = defaults();
    s.tactics.session = startSession([c]);
    for (let i = 0; i < c.moves.length; i += 2) s = attemptMove(s, c, c.moves[i], now);
    assert.equal(s.tactics.reviews[c.id].grade, 'clean');
    assert.deepEqual(migrate(s).tactics, s.tactics);
  }
});

test('Academy progress reflects assistance, independent recall, game reading, repertoire and due dates', () => {
  const c = courses[1],
    card = programCards(c)[0],
    s = defaults();
  assert.equal(dailyQueue(academyCards(), {}, {}, {}, now).items.length, 0);
  s.academy = { active: c.id, read: [c.games[0].ref] };
  s.repertoire.push({ ...openings(c)[0], id: 'trial' });
  s.tactics = recordReview(s.tactics, card.id, 'helped', now);
  const p = progress(s, c, now);
  assert.deepEqual([p.read, p.added, p.assisted, p.clean, p.due], [1, 1, 1, 0, 0]);
  s.tactics = recordReview(s.tactics, card.id, 'clean', now + day);
  assert.equal(progress(s, c, now + day).clean, 1);
  assert.equal(progress(s, c, now + 4 * day).due, 1);
  assert.equal(progress(s, c, now + 4 * day).next.card.id, card.id);
  assert.deepEqual(dailyQueue(academyCards(), s.tactics.reviews, {}, {}, now + 4 * day).due, [card]);
});

test('Existing Tal results are reused and a new Studio attempt supersedes old progress', () => {
  const s = defaults(),
    c = courses[0],
    card = programCards(c)[0];
  s.tal = recordRun(s.tal, card.ref, true, false, now);
  assert.equal(progress(s, c).clean, 1);
  s.tactics = recordReview(s.tactics, card.id, 'again', now + 1);
  assert.equal(progress(s, c).clean, 0);
  assert.equal(progress(s, c).runs, 1);
});

test('Legacy JSON upgrades in place without overwriting prior data and rejects invalid program references', () => {
  const old = defaults();
  delete old.academy;
  old.user = 'existing_123';
  for (const version of [1, 2]) {
    const next = migrate({ ...old, version });
    assert.deepEqual(next.academy, { active: '', read: [] });
    assert.equal(next.user, old.user);
    assert.deepEqual(next.tactics, old.tactics);
    assert.deepEqual(next.repertoire, old.repertoire);
  }
  for (const academy of [
    null,
    { active: 'bad', read: [] },
    { active: 'tal', read: ['bad'] },
    { active: '', read: ['tal-3', 'tal-3'] },
  ]) {
    assert.throws(() => migrate({ ...old, academy }), /academy/i);
  }
  const bad = defaults();
  bad.tactics.session = startSession([{ id: 'a:missing' }]);
  assert.throws(() => migrate(bad));
});

test('Encrypted backup round trip preserves Academy and a partially solved three-move exercise', async () => {
  let s = defaults();
  const card = academyCards().find((c) => c.moves.length === 5);
  s.academy = { active: card.master, read: [card.ref] };
  s.tactics.session = startSession([card]);
  s = attemptMove(s, card, card.moves[0], now);
  const pass = 'a test only passphrase';
  const actual = migrate(await decryptBackup(await encryptBackup(s, pass), pass));
  assert.deepEqual(actual, s);
  assert.equal(actual.tactics.session.step, 2);
});

test('The half-pawn quality boundary agrees with the coach, including an exact 50 cp drop', () => {
  const a = coaching(g, report(g, cp(20, 'e2e4'), cp(-30), cp(20, 'g1h3'), cp(-31)));
  assert.equal(a.issues.length, 1);
  assert.equal(a.issues[0].loss, 51);
  assert.equal(a.rows[0].held, true);
  assert.equal(a.rows[1].held, false);
  assert.equal(classify(a.rows[0]), 'Close evaluation');
});
