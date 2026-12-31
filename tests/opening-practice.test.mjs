import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { defaults, migrate } from '../src/model.mjs';
import { openingBook } from '../src/opening-book.mjs';
import {
  bookKey,
  startPly,
  repertoireIndex,
  saveBookLines,
  repertoireTarget,
  resolveRepertoireTarget,
} from '../src/opening-practice-model.mjs';
import { signature, prefix, makeTree, dueStatus, DAY } from '../src/repertoire-model.mjs';
import { encryptBackup, decryptBackup } from '../src/sync-crypto.mjs';
import { talGames } from '../src/tal-games.mjs';
import { lines } from '../src/tal-lessons.mjs';
import { repertoireEntry } from '../src/tal-model.mjs';

const black = openingBook.filter((f) => f.color === 'Black');
const book = Object.fromEntries(openingBook.map((f) => [f.id, f]));
const { italian, evans, sicilian } = book;
let n = 0;
const uid = () => 'practice-' + ++n;
const full = { questions: 6, hints: 0, errors: 0 };
function sans(pgn) {
  const c = new Chess();
  c.loadPgn(pgn);
  return c.history();
}

test('the book covers five White openings and twelve Black courses with 216 distinct legal lines', () => {
  assert.deepEqual(
    openingBook.map((f) => [f.id, f.lines.length]),
    [
      ['italian', 12],
      ['evans', 8],
      ['vienna-gambit', 10],
      ['vienna-system', 10],
      ['jobava', 24],
      ['sicilian', 5],
      ['ruy', 5],
      ['caro', 3],
      ['kings-indian', 6],
      ['benoni', 3],
      ['nimzo', 3],
      ['qgd', 3],
      ['modern', 24],
      ['pirc', 18],
      ['norwegian', 15],
      ['pterodactyl', 3],
      ['tiger', 64],
    ],
  );
  assert.equal(black.length, 12);
  const seen = new Set();
  for (const f of openingBook) {
    assert.ok(f.plan && f.match && f.against);
    assert.equal(new Set(f.lines.map((l) => l.name)).size, f.lines.length);
    for (const l of f.lines) {
      const c = new Chess();
      c.loadPgn(l.line, { strict: true });
      const key = bookKey(f.color, l);
      assert.equal(key, f.color + ':' + signature(c.history()));
      assert.equal(seen.has(key), false, key);
      seen.add(key);
      const history = c.history({ verbose: true });
      const start = startPly(f.color, l);
      const side = f.color === 'White' ? 'w' : 'b';
      assert.ok(Number.isInteger(start) && start > 0 && start < history.length);
      assert.equal(history[start].color, side);
      assert.equal(+history[start].before.split(' ')[5], l.turn);
      assert.equal(history.at(-1).color, side);
      assert.ok(l.notes && l.source);
      assert.equal(new URL(l.url).protocol, 'https:');
    }
  }
  assert.equal(seen.size, 216);
});

test('Italian covers both bishop and knight defences, Evans covers acceptance and refusal', () => {
  assert.equal(italian.lines[0].line, lines[0].line);
  assert.equal(evans.lines[0].line, lines[1].line);
  for (const b of italian.lines) assert.equal(sans(b.line).slice(0, 5).join(' '), 'e4 e5 Nf3 Nc6 Bc4');
  const replies = italian.lines.map((l) => sans(l.line)[5]);
  assert.deepEqual([...new Set(replies)].sort(), ['Bc5', 'Be7', 'Nf6']);
  const gambits = evans.lines.map((l) => sans(l.line));
  assert.ok(gambits.every((m) => m.slice(0, 7).join(' ') === 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4'));
  assert.equal(gambits.filter((m) => m[7] === 'Bxb4').length, 6);
  assert.equal(gambits.filter((m) => m[7] === 'Bb6').length, 2);
});

test('28 distinct Tal game sources, with exact move orders for the two local master games', () => {
  const games = black.filter((f) => !['modern', 'pirc', 'norwegian', 'pterodactyl', 'tiger'].includes(f.id)).flatMap((f) => f.lines);
  assert.equal(new Set(games.map((l) => l.url)).size, 28);
  for (const l of games) assert.match(l.source, / – Tal · 19\d\d · [A-E]\d\d$/);
  for (const id of ['tal-4', 'tal-8']) {
    const game = talGames.find((g) => g.id === id);
    assert.equal(game.black, true);
    const line = games.find((l) => l.url === game.source);
    assert.ok(prefix(sans(line.line), sans(game.pgn)));
  }
  assert.match(sicilian.lines[0].source, /Fischer .*1959/);
  assert.equal(sans(sicilian.lines[0].line).slice(-4).join(' '), 'Qf3 Qc7 O-O b5');
  assert.ok(games.some((l) => l.line.startsWith('1. Nf3')));
});

test('all lines import once, reuse existing titles and remain compatible with the D3 tree', () => {
  let repertoire = defaults().repertoire;
  const original = structuredClone(repertoire);
  for (const f of openingBook) repertoire = saveBookLines(repertoire, f, f.lines, uid);
  assert.equal(repertoire.length, 17);
  assert.equal(repertoireIndex(repertoire).size, 219);
  for (const f of openingBook) {
    assert.equal(saveBookLines(repertoire, f, f.lines, uid), repertoire);
  }
  for (const r of original) {
    const { variants, ...rest } = repertoire.find((o) => o.id === r.id);
    assert.deepEqual(rest, r);
    if (r.color === 'Black') assert.equal(variants.length, 3);
  }
  const item = repertoire.find((r) => r.name === italian.name);
  const root = makeTree(
    [{ ...item, id: 'main' }, ...item.variants].map((l) => ({ id: l.id, moves: sans(l.line) })),
  );
  const count = (node) => node.lineIds.length + node.children.reduce((n, c) => n + count(c), 0);
  assert.equal(count(root), 12);
  assert.equal(root.children[0].name, 'e4');
});

test('playbook entries, edited notes, variations and IDs survive adding only missing lines', () => {
  const starter = { ...repertoireEntry(lines[0], 'orig'), level: 4, notes: 'Keep my plan' };
  const other = { id: 'mine', line: '1. e4 e5 2. Nf3', name: 'Personal line', notes: 'Keep this' };
  const existing = [{ ...starter, variants: [other] }];
  const next = saveBookLines(existing, italian, italian.lines, uid);
  assert.deepEqual(existing, [{ ...starter, variants: [other] }]);
  assert.equal(next.length, 1);
  assert.equal(next[0].variants.length, 12);
  assert.deepEqual(next[0].variants[0], other);
  assert.deepEqual({ ...next[0], variants: undefined }, { ...starter, variants: undefined });
});

test('a renamed, annotated variant receives review credit without duplicating or overwriting user data', () => {
  const main = repertoireEntry(lines[2], 'unrelated');
  const variant = {
    id: 'my-own',
    name: 'My gambit',
    notes: 'Mine',
    line: evans.lines[0].line.replace('1. e4', '1.e4 {play for the centre}'),
  };
  const input = [{ ...main, variants: [variant] }];
  const next = saveBookLines(input, evans, [evans.lines[0]], uid, full, 100);
  assert.equal(next.length, 1);
  assert.deepEqual(input, [{ ...main, variants: [variant] }]);
  assert.deepEqual(next[0].variants, [variant]);
  assert.equal(next[0].training[variant.id].streak, 1);
  assert.equal(next[0].training.main, undefined);
  assert.equal(saveBookLines(next, evans, [evans.lines[0]], uid), next);
});

test('opposite sides, broken PGNs and nonstandard positions never claim a matching line', () => {
  const old = repertoireEntry(lines[1], uid());
  const nonstandard = '[SetUp "1"]\n[FEN "' + new Chess().fen().replace('0 1', '0 3') + '"]\n\n' + old.line;
  const wrong = [
    { ...old, color: 'Black' },
    { ...old, id: uid(), line: 'invalid' },
    { ...old, id: uid(), line: nonstandard },
  ];
  assert.equal(repertoireIndex(wrong).has(bookKey('White', evans.lines[0])), false);
  const next = saveBookLines(wrong, evans, [evans.lines[0]], uid);
  assert.equal(next[0], wrong[0]);
  assert.equal(repertoireIndex(next).has(bookKey('White', evans.lines[0])), true);
});

test('partial runs cannot score, full recall follows the existing streak and retry schedule', () => {
  const l = evans.lines[0],
    key = bookKey(evans.color, l),
    t = 1700000000000;
  assert.throws(() => saveBookLines([], evans, [l], uid, { ...full, questions: 3 }), /full line/);
  assert.throws(() => saveBookLines([], evans, evans.lines, uid, full), /one line/);
  let r = saveBookLines([], evans, [l], uid, full, t);
  assert.equal(r[0].training.main.due, t + DAY);
  assert.equal(dueStatus(r[0].training.main, key, t + DAY - 1), 'Scheduled');
  assert.equal(dueStatus(r[0].training.main, key, t + DAY), 'Due');
  r = saveBookLines(r, evans, [l], uid, full, t + DAY);
  assert.equal(r[0].training.main.due, t + 4 * DAY);
  r = saveBookLines(r, evans, [l], uid, { ...full, hints: 1, errors: 1 }, t + 2 * DAY);
  const a = r[0].training.main;
  assert.equal(a.attempts, 3);
  assert.equal(a.perfect, 2);
  assert.equal(a.streak, 0);
  assert.equal(a.due, t + 2 * DAY + 600000);
  const edited = [{ ...r[0], line: evans.lines[1].line }];
  assert.equal(repertoireIndex(edited).get(bookKey('White', evans.lines[1])).record, undefined);
});

test('Black training, notes, saved variations and previous backups round trip through encryption', async () => {
  const state = migrate(JSON.parse(JSON.stringify(defaults())));
  state.repertoire = saveBookLines(state.repertoire, book.caro, book.caro.lines, uid);
  state.repertoire = saveBookLines(state.repertoire, book.caro, [book.caro.lines[0]], uid, {
    ...full,
    questions: 9,
  });
  const item = repertoireIndex(state.repertoire).get(bookKey('Black', book.caro.lines[0]));
  assert.equal(item.openingId, 'caro');
  assert.notEqual(item.lineId, 'main');
  assert.equal(item.record.questions, 9);
  const pass = 'testing practice backup';
  assert.deepEqual(migrate(await decryptBackup(await encryptBackup(state, pass), pass)), state);
});

test('saved lines deep-link to their own variations and retain older opening links', () => {
  const next = saveBookLines([], evans, evans.lines, uid);
  const openingId = next[0].id;
  for (const lineId of ['main', ...next[0].variants.map((v) => v.id)]) {
    const original = { openingId, lineId };
    assert.deepEqual(resolveRepertoireTarget(next, repertoireTarget(original)), original);
  }
  assert.equal(resolveRepertoireTarget(next, openingId).lineId, 'main');
  assert.deepEqual(resolveRepertoireTarget([], undefined), { openingId: '', lineId: 'main' });
});
