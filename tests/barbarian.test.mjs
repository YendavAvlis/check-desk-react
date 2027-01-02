import test from 'node:test';
import assert from 'node:assert/strict';
import {barbarianSvg} from '../scripts/barbarian-pieces.mjs';
import {PIECE_CODES, piecePath} from '../src/board-prefs.mjs';
import {filterCatalog, applyPieceSelection} from '../src/piece-catalog.mjs';
import {normalizePrefs} from '../src/ux-model.mjs';
import {validSvg} from '../scripts/prepare-pieces.mjs';

test('Barbarian provides twelve self-contained SVGs', () => {
  const drawings = new Set();
  for (const code of PIECE_CODES) {
    const svg = barbarianSvg(code);
    assert(validSvg(svg));
    assert.doesNotMatch(svg, /href=|url\(|<image|<script/i);
    assert.equal(piecePath('barbarian',code.toLowerCase()),'pieces/barbarian/'+code+'.svg');
    drawings.add(svg.replace(/<title>.*?<\/title>/,''));
  }
  assert.equal(drawings.size,12);
  assert.throws(()=>barbarianSvg('xx'));
});

test('Barbarian keeps the previous favourites, animation and theme', () => {
  const p=normalizePrefs({pieceSet:'medieval',pieceFavorites:['medieval','ninja','barbarian'],moveStyle:'signature',signatureVariant:'ink'});
  assert.equal(filterCatalog('Favorites',' BARBAR ',p.pieceFavorites)[0].id,'barbarian');
  assert.deepEqual(normalizePrefs(applyPieceSelection(p,'barbarian',p.board,'')),{...p,pieceSet:'barbarian'});
});
