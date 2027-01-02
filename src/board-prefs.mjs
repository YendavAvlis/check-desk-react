import { PIECE_SETS } from './piece-catalog.mjs';
import { signatureVariants, motionStyles, motionStrengths, motionSpeeds, motionStyle } from './motion-style.mjs';
import { soundSetFor } from './board-audio.mjs';
export { PIECE_SETS };
export const BOARD_THEMES = [
  ['sage', 'Grandmaster'],
  ['walnut', 'Walnut'],
  ['midnight', 'Midnight'],
  ['marble', 'Marble'],
  ['tournament', 'Tournament'],
  ['royal', 'Royal'],
];
export const PIECE_CODES = ['w', 'b'].flatMap((c) => ['K', 'Q', 'R', 'B', 'N', 'P'].map((p) => c + p));
export const BOARD_DEFAULTS = {
  pieceSet: 'cburnett',
  board: 'sage',
  animationMs: 150,
  moveStyle: 'hybrid',
  signatureVariant: 'classic',
  moveStrength: 'balanced',
  sounds: true,
  soundSet: 'wood',
  moveSound: true,
  captureSound: true,
  volume: 75,
  coordinates: true,
  shadows: true,
  drag: true,
};
export function normalizeBoardPrefs(x) {
  const d = BOARD_DEFAULTS;
  const variant = x?.signatureVariant === 'tempest' ? 'ninja' : x?.signatureVariant;
  return {
    pieceSet: PIECE_SETS.includes(x?.pieceSet) ? x.pieceSet : d.pieceSet,
    board: x?.board === 'classic' ? 'walnut' : BOARD_THEMES.some(([k]) => k === x?.board) ? x.board : d.board,
    animationMs: motionSpeeds.some((s) => s.value === x?.animationMs) ? x.animationMs : d.animationMs,
    moveStyle: motionStyles.some((s) => s.value === x?.moveStyle) ? x.moveStyle : d.moveStyle,
    signatureVariant: signatureVariants.some((s) => s.value === variant) ? variant : d.signatureVariant,
    moveStrength: motionStrengths.some((s) => s.value === x?.moveStrength) ? x.moveStrength : d.moveStrength,
    soundSet: soundSetFor(x?.soundSet).value,
    sounds: typeof x?.sounds === 'boolean' ? x.sounds : d.sounds,
    moveSound: typeof x?.moveSound === 'boolean' ? x.moveSound : d.moveSound,
    captureSound: typeof x?.captureSound === 'boolean' ? x.captureSound : d.captureSound,
    volume: Number.isFinite(x?.volume) ? Math.round(Math.max(0, Math.min(100, x.volume))) : d.volume,
    coordinates: typeof x?.coordinates === 'boolean' ? x.coordinates : d.coordinates,
    shadows: typeof x?.shadows === 'boolean' ? x.shadows : d.shadows,
    drag: typeof x?.drag === 'boolean' ? x.drag : d.drag,
  };
}
export function piecePath(set, code) {
  const c = String(code || '');
  if (c.length !== 2) return null;
  const name = c[0] + String(c[1] || '').toUpperCase();
  return PIECE_SETS.includes(set) && PIECE_CODES.includes(name) ? `pieces/${set}/${name}.svg` : null;
}
export function squareAt(x, y, rect, flipped = false) {
  if (
    !rect.width ||
    !rect.height ||
    x < rect.left ||
    y < rect.top ||
    x >= rect.left + rect.width ||
    y >= rect.top + rect.height
  )
    return null;
  let col = Math.floor(((x - rect.left) * 8) / rect.width),
    row = Math.floor(((y - rect.top) * 8) / rect.height);
  if (flipped) {
    col = 7 - col;
    row = 7 - row;
  }
  return 'abcdefgh'[col] + (8 - row);
}
export function dropChoices(moves, from, to) {
  return from === to ? [] : moves.filter((m) => m.from === from && m.to === to);
}
export function effectiveDuration(prefs, systemReduced = false) {
  return systemReduced || prefs?.motion === 'reduced' ? 0 : motionStyle(normalizeBoardPrefs(prefs)).travel;
}
