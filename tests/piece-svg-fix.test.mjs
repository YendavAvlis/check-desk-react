import test from 'node:test';
import assert from 'node:assert/strict';
import {validSvg,normalizeArtwork,prepare} from '../scripts/prepare-pieces.mjs';
import {CATALOG} from '../src/piece-catalog.mjs';
import {mkdtemp,stat,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const marker='<foreignObject width="1" height="1" x="0" y="0" requiredExtensions="http://ns.adobe.com/AdobeIllustrator/10.0/"/>';
// Actual pinned upstream white pawn, blunder_reign, CC BY-NC-SA 4.0.
// https://github.com/lichess-org/lila/blob/eab0a91b911ee3ff50b29743fe017000c4e68932/public/piece/minimal-warmth/wP.svg
const pawn='<svg xmlns="http://www.w3.org/2000/svg" style="color-scheme:light only" xml:space="preserve" viewBox="0 0 150 150"><switch>'+marker+'<g><path d="M0 0h150v150H0z" style="fill:none"/><path d="m40.6 138.29 22.42-61.85c-5.43-3.77-8.97-10.06-8.97-17.19 0-11.58 9.38-20.96 20.96-20.96 11.57 0 20.96 9.38 20.96 20.96 0 7.13-3.56 13.41-8.97 17.19l22.4 61.85z" style="fill:#fff;stroke:#000;stroke-width:3;stroke-linecap:round;stroke-miterlimit:10"/></g></switch></svg>';
test('actual upstream white pawn passes after exact marker removal',()=>{assert(!validSvg(pawn));const clean=normalizeArtwork(pawn,'minimal-warmth');assert(validSvg(clean));assert.equal(clean,pawn.replace(marker,''));assert.equal(normalizeArtwork(clean,'minimal-warmth'),clean)});
test('normalization is restricted to Minimal Warmth and does not modify other art',()=>{for(const s of CATALOG.filter(s=>s.id!=='minimal-warmth')){assert.equal(normalizeArtwork(pawn,s.id),pawn);assert(!validSvg(normalizeArtwork(pawn,s.id)))}assert.equal(normalizeArtwork('<svg><path/></svg>','minimal-warmth'),'<svg><path/></svg>')});
test('nonempty foreign objects, different attributes, scripts and event handlers still rejected',()=>{for(const payload of ['<foreignObject><div>content</div></foreignObject>','<foreignObject width="2"/>','<script>alert(1)</script>','<g onload="alert(1)"/>']){const input=pawn.replace('</svg>',payload+'</svg>');assert(!validSvg(normalizeArtwork(input,'minimal-warmth')),payload)}});

test('preparation repairs a stale pawn, missing black rook and bad license from local assets', async t => {
  const outputRoot = await mkdtemp(join(tmpdir(), 'pieces-fix-'));
  t.after(() => rm(outputRoot, {recursive:true, force:true}));
  const pawnFile = join(outputRoot, 'pieces/minimal-warmth/wP.svg');
  const rook = join(outputRoot, 'pieces/cburnett/bR.svg');
  const license = join(outputRoot, 'piece-licenses/AGPL-3.0.txt');
  await prepare({outputRoot});
  const expected = await readFile(rook);
  const {createHash} = await import('node:crypto');
  assert.equal(createHash('sha256').update(expected).digest('hex'),
    '5928b86919ae815f5d35dea8a25f5a84c3f8839468a137e429d42f618185cbcd');
  const originalLicense = await readFile(license);
  await rm(rook);
  await writeFile(pawnFile, pawn);
  await writeFile(license, 'HTTP 503');
  await prepare({outputRoot});
  assert.equal((await readFile(pawnFile, 'utf8')).trim(), pawn.replace(marker,''));
  assert.deepEqual(await readFile(rook), expected);
  assert.deepEqual(await readFile(license), originalLicense);
  await writeFile(rook, '<svg><path/></svg>');
  await prepare({outputRoot});
  assert.deepEqual(await readFile(rook), expected);
});

test('missing or corrupt bundle stops preparation before touching output', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'chess-archive-'));
  t.after(() => rm(dir, {recursive:true, force:true}));
  const opts = {outputRoot: join(dir, 'public'), bundle: join(dir, 'broken.gz')};
  await assert.rejects(prepare(opts), /Cannot read scripts\/piece-assets/);
  await writeFile(opts.bundle, 'HTTP 503');
  await assert.rejects(prepare(opts), /Damaged or mismatched/);
  await assert.rejects(stat(opts.outputRoot), {code:'ENOENT'});
});
