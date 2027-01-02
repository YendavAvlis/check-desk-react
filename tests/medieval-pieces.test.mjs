import test from 'node:test';
import assert from 'node:assert/strict';
import { medievalSvg } from '../scripts/medieval-pieces.mjs';
import { validSvg } from '../scripts/prepare-pieces.mjs';
import { PIECE_CODES, piecePath } from '../src/board-prefs.mjs';
import { filterCatalog, applyPieceSelection } from '../src/piece-catalog.mjs';
import { normalizePrefs } from '../src/ux-model.mjs';

test('Medieval draws twelve different offline icons, using both materials and a gold band', () => {
  const designs = new Set();
  for (const code of PIECE_CODES) {
    const svg = medievalSvg(code);
    assert(validSvg(svg));
    assert.match(svg, /viewBox="0 0 1000 1000"/);
    assert.match(svg, /#f2c966/);
    assert(svg.includes(code.startsWith('w') ? '#fff5e2' : '#525258'));
    assert.doesNotMatch(svg, /<image|href=|url\(|<style|<script/i);
    assert.equal(piecePath('medieval', code.toLowerCase()), 'pieces/medieval/' + code + '.svg');
    designs.add(svg.replace(/<title>.*?<\/title>/,''));
  }
  assert.equal(designs.size, 12);
  assert.throws(() => medievalSvg('bX'), /Unknown Medieval/);
});

test('Ninja users can preview Medieval, keep both favourites and retain their animation', () => {
  const prefs = normalizePrefs({pieceSet:'ninja', moveStyle:'signature', signatureVariant:'ninja',
    pieceFavorites:['ninja','medieval'], board:'walnut', volume:45});
  assert.deepEqual(filterCatalog('Artistic',' MEDIEVAL ',[]).map(x=>x.id),['medieval']);
  assert.deepEqual(filterCatalog('Favorites','',prefs.pieceFavorites).map(x=>x.id),['ninja','medieval']);
  const next = applyPieceSelection(prefs,'medieval',prefs.board,'');
  assert.deepEqual(normalizePrefs(JSON.parse(JSON.stringify(next))),{...prefs,pieceSet:'medieval'});
  assert.deepEqual(applyPieceSelection(next,'ninja',prefs.board,''),prefs);
});
