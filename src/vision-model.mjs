import { Chess, SQUARES } from 'chess.js';
import { rushBook } from './rush-book.mjs';
import { strategyBook } from './strategy-book.mjs';
import { shuffle } from './lab-model.mjs';
export const exercises = [
  ['squares', 'Square finder', 'Find the coordinates without labels.'],
  ['vanish', 'Disappearing pieces', 'Remember the squares that become empty.'],
  ['memory', 'Position memory', 'Rebuild a diagram one piece at a time.'],
  ['blind', 'Blindfold', 'Follow an opening from the starting position.'],
  ['calculate', 'Mental calculation', 'Calculate a line and find a legal capture.'],
];
const names = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
const name = (p) => (p.color === 'w' ? 'White' : 'Black') + ' ' + names[p.type];
const pieces = (c) => c.board().flat().filter(Boolean);
const blank = () => {
  const b = new Chess();
  b.clear();
  return b;
};
const sample = (a, rng) => a[Math.floor(rng() * a.length)];
const seconds = [0, 12, 9, 7];
export function track(start, count, rng) {
  const c = new Chess(),
    tracked = new Map(pieces(c).map((p) => [p.square, p.square])),
    history = [];
  for (const s of start.split(' ').slice(0, count)) {
    const m = c.move(s);
    history.push(m.san);
    if (m.isEnPassant()) tracked.delete(m.to[0] + m.from[1]);
    tracked.set(m.to, tracked.get(m.from));
    tracked.delete(m.from);
    if (m.isKingsideCastle() || m.isQueensideCastle()) {
      const rank = m.from[1],
        from = (m.isKingsideCastle() ? 'h' : 'a') + rank;
      tracked.set((m.isKingsideCastle() ? 'f' : 'd') + rank, tracked.get(from));
      tracked.delete(from);
    }
  }
  const moved = [...tracked.entries()].filter(([now, start]) => now !== start);
  const [to, from] = sample(moved, rng);
  return { history, from, to, c };
}
export function calculation(card, level) {
  const c = new Chess(card.fen),
    history = [];
  for (const u of card.line.split(' ').slice(0, [0, 1, 2, 4][level])) history.push(c.move(u).san);
  const captures = c.moves({ verbose: true }).filter((m) => m.captured);
  const move = captures.find((m) => captures.filter((x) => x.from === m.from).length === 1);
  if (!move) return null;
  const prompt =
    'After the line, what is the only capture square for the ' +
    name(c.get(move.from)) +
    ' on ' +
    move.from +
    '?';
  const answer = move.to;
  const after = c.move(move.lan).san;
  return {
    start: new Chess(card.fen),
    end: c,
    question: [prompt],
    targets: [answer],
    history,
    why: 'The legal capture is ' + after + '.',
    source: card.source,
  };
}
export function challenge(mode, level, rng = Math.random) {
  if (mode === 'calculate') {
    for (const card of shuffle(
      rushBook.filter((c) => c.line.split(' ').length >= [0, 1, 3, 5][level]),
      rng,
    )) {
      const q = calculation(card, level);
      if (q) return q;
    }
    throw Error('No matching calculation positions');
  }
  if (mode === 'squares') {
    const targets = shuffle(SQUARES, rng).slice(0, level * 2 + 1);
    return {
      start: blank(),
      end: blank(),
      targets,
      question: targets.map((s) => 'Find ' + s),
      why: 'Use the corners and the centre to orient yourself.',
    };
  }
  if (mode === 'blind') {
    const { history, from, to, c } = track(
      sample(
        strategyBook.filter((d) => d.start),
        rng,
      ).start,
      4 * level,
      rng,
    );
    return {
      start: blank(),
      end: c,
      history,
      question: ['Where is the ' + name(new Chess().get(from)) + ' that started on ' + from + '?'],
      targets: [to],
      why: 'Track the same piece through every move, including captures and castling.',
    };
  }
  const source = new Chess(sample(rushBook, rng).fen);
  const all = shuffle(
    pieces(source).filter((p) => p.type !== 'k'),
    rng,
  );
  if (mode === 'vanish') {
    const start = new Chess(source.fen()),
      hidden = all.slice(0, level);
    hidden.forEach((p) => start.remove(p.square));
    return {
      preview: source,
      start,
      end: source,
      seconds: seconds[level],
      targets: hidden.map((p) => p.square),
      question: hidden.map((_, j) => 'Select a missing square · ' + (j + 1) + ' of ' + hidden.length),
      anyOrder: true,
      why: hidden.map((p) => name(p) + ' on ' + p.square).join(' · '),
    };
  }
  // A memory diagram uses distinct piece types so each prompt has one answer.
  const unique = [...new Map(all.map((p) => [p.color + p.type, p])).values()];
  const selected = shuffle([...pieces(source).filter((p) => p.type === 'k'), ...unique], rng).slice(
    0,
    2 * level + 1,
  );
  const preview = blank();
  for (const p of selected) preview.put(p, p.square);
  return {
    preview,
    start: blank(),
    end: preview,
    seconds: seconds[level],
    targets: selected.map((p) => p.square),
    question: selected.map((p) => 'Place the ' + name(p)),
    why: 'Compare each piece with its square in the original diagram.',
  };
}
export function markSquares(q, squares) {
  return (
    squares.length === q.targets.length &&
    (q.anyOrder
      ? new Set(squares).size === q.targets.length && squares.every((s) => q.targets.includes(s))
      : squares.every((s, i) => s === q.targets[i]))
  );
}
export function nextLevel(attempts, id) {
  const latest = attempts.filter((a) => a.tab === 'Vision' && a.id === id).slice(0, 3);
  const level = latest[0]?.level || 1;
  return latest.length === 3 && latest.every((a) => a.clean && a.level === level)
    ? Math.min(3, level + 1)
    : level;
}
