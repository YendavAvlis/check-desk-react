import test from 'node:test';
import assert from 'node:assert/strict';
import {validSvg,prepare} from '../scripts/prepare-pieces.mjs';
import {CATALOG} from '../src/piece-catalog.mjs';
import {mkdtemp,stat,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
test('foreign objects, scripts and event handlers are rejected in every set',()=>{
  for(const payload of ['<foreignObject/>','<script>alert(1)</script>','<g onload="alert(1)"/>'])
    assert(!validSvg('<svg>'+payload+'</svg>'));
});
test('a clean build extracts only current artwork', async t=>{
  const root=await mkdtemp(join(tmpdir(),'pieces-active-'));
  t.after(()=>rm(root,{recursive:true,force:true}));
  await prepare({outputRoot:root});
  const {readdir}=await import('node:fs/promises');
  assert.deepEqual((await readdir(join(root,'pieces'))).sort(),CATALOG.map(x=>x.id).sort());
});
const pawn='<svg><path/></svg>';

test('preparation repairs a stale pawn, missing black rook and bad license from local assets', async t => {
  const outputRoot = await mkdtemp(join(tmpdir(), 'pieces-fix-'));
  t.after(() => rm(outputRoot, {recursive:true, force:true}));
  const pawnFile = join(outputRoot, 'pieces/merida/wP.svg');
  const rook = join(outputRoot, 'pieces/cburnett/bR.svg');
  const license = join(outputRoot, 'piece-licenses/AGPL-3.0.txt');
  await prepare({outputRoot});
  const expectedPawn = await readFile(pawnFile);
  const expected = await readFile(rook);
  const {createHash} = await import('node:crypto');
  assert.equal(createHash('sha256').update(expected).digest('hex'),
    '5928b86919ae815f5d35dea8a25f5a84c3f8839468a137e429d42f618185cbcd');
  const originalLicense = await readFile(license);
  await rm(rook);
  await writeFile(pawnFile, pawn);
  await writeFile(license, 'HTTP 503');
  await prepare({outputRoot});
  assert.deepEqual(await readFile(pawnFile), expectedPawn);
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
