import React, { useEffect, useState, useRef } from 'react';
import { normalizeBoardPrefs, piecePath, squareAt, dropChoices } from './board-prefs.mjs';
import { PREF_KEY } from './ux-model.mjs';
import { useBoardMotion } from './board-motion';
const glyph: Record<string, string> = {
  wp: '♙',
  wn: '♘',
  wb: '♗',
  wr: '♖',
  wq: '♕',
  wk: '♔',
  bp: '♟︎',
  bn: '♞',
  bb: '♝',
  br: '♜',
  bq: '♛',
  bk: '♚',
};
const names: Record<string, string> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
function current() {
  let value;
  try {
    value = JSON.parse(localStorage.getItem(PREF_KEY) || 'null');
  } catch {}
  return { ...normalizeBoardPrefs(value), fullCoordinates: value?.fullCoordinates === true };
}
export function useBoardPrefs() {
  const [p, setP] = useState(current);
  useEffect(() => {
    const update = () => setP(current());
    window.addEventListener('chessdesk-appearance', update);
    window.addEventListener('storage', update);
    update();
    return () => {
      window.removeEventListener('chessdesk-appearance', update);
      window.removeEventListener('storage', update);
    };
  }, []);
  return p;
}
export function PieceArt({ code, set }: { code: string; set: string }) {
  const path = piecePath(set, code),
    [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [path]);
  if (!path) return null;
  return failed ? (
    <span className="piece-fallback" aria-hidden="true">
      {glyph[code]}
    </span>
  ) : (
    <img
      className="piece-art"
      draggable={false}
      alt=""
      src={import.meta.env.BASE_URL + path}
      onError={() => setFailed(true)}
    />
  );
}
export function BoardSurface({
  chess,
  black = false,
  selected = '',
  targets = [],
  lastMove,
  previousFen,
  disabled = false,
  onSelect,
  onDrop,
  legalMoves = [],
  label = 'Chess position',
  extraClass = '',
  arrowKeys = false,
  slowPreview = false,
}: any) {
  const prefs = useBoardPrefs(),
    { ref, released } = useBoardMotion(
      chess.fen(),
      black,
      prefs,
      previousFen,
      lastMove?.length === 2 ? lastMove.join('') : '',
      slowPreview,
    ),
    gesture = useRef<any>(null),
    suppress = useRef(false),
    [drag, setDrag] = useState<any>(null);
  const fen = chess.fen();
  useEffect(() => {
    gesture.current = null;
    setDrag(null);
    suppress.current = false;
  }, [fen, black, disabled, prefs.drag]);
  const cells = chess
    .board()
    .flat()
    .map((p: any, i: number) => ({ p, i, sq: 'abcdefgh'[i % 8] + (8 - Math.floor(i / 8)) }));
  if (black) cells.reverse();
  const interactive = !!onSelect && !disabled;
  const targetSet = new Set<string>(
    drag ? legalMoves.filter((m: any) => m.from === drag.from).map((m: any) => m.to) : targets,
  );
  const cancel = () => {
    gesture.current = null;
    setDrag(null);
  };
  function start(e: React.PointerEvent<HTMLDivElement>) {
    suppress.current = false;
    if (!interactive || !prefs.drag || !onDrop || !e.isPrimary || e.button !== 0) return;
    const root = ref.current;
    if (!root) return;
    released.current = null;
    suppress.current = false;
    const rect = root.getBoundingClientRect(),
      from = squareAt(e.clientX, e.clientY, rect, black);
    if (!from || !legalMoves.some((m: any) => m.from === from)) return;
    const p = chess.get(from);
    if (!p) return;
    gesture.current = {
      id: e.pointerId,
      from,
      code: p.color + p.type,
      x: e.clientX,
      y: e.clientY,
      active: false,
      fen,
    };
    suppress.current = false;
  }
  function move(e: React.PointerEvent<HTMLDivElement>) {
    const g = gesture.current,
      root = ref.current;
    if (!g || g.id !== e.pointerId || !root) return;
    if (!g.active && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 7) return;
    if (!g.active) {
      g.active = true;
      root.setPointerCapture(e.pointerId);
    }
    const rect = root.getBoundingClientRect();
    setDrag({ ...g, left: e.clientX - rect.left, top: e.clientY - rect.top, size: rect.width / 8 });
  }
  function end(e: React.PointerEvent<HTMLDivElement>) {
    const g = gesture.current,
      root = ref.current;
    if (!g || g.id !== e.pointerId) return;
    cancel();
    if (!g.active || !root) return;
    suppress.current = true;
    const to = squareAt(e.clientX, e.clientY, root.getBoundingClientRect(), black);
    if (interactive && g.fen === fen && to) {
      const choices = dropChoices(legalMoves, g.from, to);
      if (choices.length) {
        const box = root.getBoundingClientRect();
        released.current = {
          from: g.from,
          to,
          x: (8 * (e.clientX - box.left)) / box.width,
          y: (8 * (e.clientY - box.top)) / box.height,
          at: performance.now(),
        };
        onDrop(g.from, to, choices);
      }
    }
  }
  const [cursor, setCursor] = useState('');
  function moveFocus(e: React.KeyboardEvent<HTMLDivElement>) {
    if (!arrowKeys || !interactive) return;
    const keys: Record<string, number> = { ArrowUp: -8, ArrowDown: 8, ArrowLeft: -1, ArrowRight: 1 };
    if (!Object.hasOwn(keys, e.key)) return;
    const buttons = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('button[data-cell]'));
    const at = buttons.indexOf(e.target as HTMLButtonElement),
      next = at + keys[e.key];
    if (at < 0) return;
    e.preventDefault();
    e.stopPropagation();
    if (Math.abs(keys[e.key]) === 1 && Math.floor(at / 8) !== Math.floor(next / 8)) return;
    buttons[next]?.focus();
  }
  return (
    <div
      ref={ref}
      onKeyDown={moveFocus}
      className={`board gm-art-board ${extraClass} ${interactive && prefs.drag ? 'can-drag' : ''} ${prefs.shadows ? 'piece-shadows' : ''}`}
      aria-label={label}
      tabIndex={onSelect ? undefined : 0}
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={(e) => {
        if (gesture.current?.id === e.pointerId) cancel();
      }}
      onLostPointerCapture={(e) => {
        // A touch starts with implicit capture on its square. When the board
        // takes over, the square's lost-capture event bubbles up here too.
        if (e.target === e.currentTarget && gesture.current?.id === e.pointerId) cancel();
      }}
      onClickCapture={(e) => {
        if (suppress.current && e.detail !== 0) {
          e.stopPropagation();
          e.preventDefault();
          suppress.current = false;
        }
      }}
    >
      {cells.map(({ p, i, sq }: any) => {
        const code = p ? p.color + p.type : '',
          check = p?.type === 'k' && p.color === chess.turn() && chess.isCheck(),
          target = targetSet.has(sq);
        const cls = `square ${(Math.floor(i / 8) + (i % 8)) % 2 ? 'dark' : 'light'} ${selected === sq || drag?.from === sq ? 'chosen-art' : ''} ${target ? (p ? 'legal-capture' : 'legal-dot') : ''} ${check ? 'king-check' : ''} ${lastMove?.includes(sq) ? 'last-move' : ''}`;
        const children = (
          <>
            <span
              data-square={sq}
              data-piece={code}
              className={`piece-slot ${drag?.from === sq ? 'drag-origin' : ''}`}
            >
              <PieceArt key={prefs.pieceSet + code} code={code} set={prefs.pieceSet} />
            </span>
            {prefs.coordinates &&
              (prefs.fullCoordinates ? (
                <small className="coordinate">{sq}</small>
              ) : (
                <>
                  {sq[0] === (black ? 'h' : 'a') && (
                    <small className="coordinate rank" aria-hidden="true">
                      {sq[1]}
                    </small>
                  )}
                  {sq[1] === (black ? '8' : '1') && (
                    <small className="coordinate file" aria-hidden="true">
                      {sq[0]}
                    </small>
                  )}
                </>
              ))}
          </>
        );
        return onSelect ? (
          <button
            type="button"
            key={sq}
            data-cell={sq}
            tabIndex={arrowKeys ? ((cursor || cells[0].sq) === sq ? 0 : -1) : undefined}
            onFocus={arrowKeys ? () => setCursor(sq) : undefined}
            aria-pressed={arrowKeys ? selected === sq : undefined}
            className={cls}
            disabled={disabled}
            aria-label={`${sq}${p ? ' ' + (p.color === 'w' ? 'White' : 'Black') + ' ' + names[p.type] : ''}${target ? ', legal destination' : ''}`}
            onClick={() => onSelect(sq)}
          >
            {children}
          </button>
        ) : (
          <div key={sq} data-cell={sq} className={cls}>
            {children}
          </div>
        );
      })}
      {drag && (
        <div
          className="drag-ghost"
          aria-hidden="true"
          style={{ left: drag.left, top: drag.top, width: drag.size, height: drag.size }}
        >
          <PieceArt code={drag.code} set={prefs.pieceSet} />
        </div>
      )}
    </div>
  );
}
