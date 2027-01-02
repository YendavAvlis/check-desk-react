import test from 'node:test';
import assert from 'node:assert/strict';
import { ninjaSvg } from '../scripts/ninja-pieces.mjs';
import { validSvg } from '../scripts/prepare-pieces.mjs';
import { PIECE_CODES, BOARD_DEFAULTS, piecePath } from '../src/board-prefs.mjs';
import { filterCatalog, applyPieceSelection } from '../src/piece-catalog.mjs';
import { normalizePrefs } from '../src/ux-model.mjs';

test('Ninja provides twelve distinct self-contained SVGs with consistent piece codes', () => {
  const designs = new Set();
  for (const code of PIECE_CODES) {
    const svg = ninjaSvg(code);
    assert(validSvg(svg));
    assert.match(svg, /viewBox="0 0 100 100"/);
    assert.doesNotMatch(svg, /<image|href=|url\(|<style|<script/i);
    assert.equal(piecePath('ninja', code.toLowerCase()), 'pieces/ninja/' + code + '.svg');
    designs.add(svg.replace(/<title>.*?<\/title>/,''));
  }
  assert.equal(designs.size, 12);
  assert.throws(() => ninjaSvg('wX'), /Unknown Ninja/);
});

test('Ninja can be searched and favourited without switching animation or changing defaults', () => {
  assert.equal(BOARD_DEFAULTS.pieceSet,'cburnett');
  assert.deepEqual(filterCatalog('Artistic',' NINJA ',[]).map(x=>x.id),['ninja']);
  assert.deepEqual(filterCatalog('Favorites','',['ninja']).map(x=>x.id),['ninja']);
  for (const signatureVariant of ['classic','ink','ninja']) {
    const prefs = normalizePrefs({moveStyle:'signature', signatureVariant, pieceFavorites:['ninja']});
    const next = applyPieceSelection(prefs,'ninja',prefs.board,'');
    assert.deepEqual(normalizePrefs(JSON.parse(JSON.stringify(next))),{...prefs,pieceSet:'ninja'});
    assert.equal(next.signatureVariant,signatureVariant);
  }
});
