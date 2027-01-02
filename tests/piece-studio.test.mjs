import test from 'node:test';import assert from 'node:assert/strict';import {CATALOG,CATEGORIES,BOARD_COLORS,COMBINATIONS,REV,GIF_REV,favoritesOf,toggleFavorite,filterCatalog,applyPieceSelection} from '../src/piece-catalog.mjs';import {PIECE_SETS,PIECE_CODES,piecePath,normalizeBoardPrefs,BOARD_DEFAULTS} from '../src/board-prefs.mjs';import {normalizePrefs} from '../src/ux-model.mjs';import {THEMES} from '../src/theme-model.mjs';import {defaults,migrate} from '../src/model.mjs';import {readFileSync} from 'node:fs';
test('nine active sets and no empty style filters',()=>{
  assert.deepEqual(PIECE_SETS,['cburnett', 'merida', 'rhosgfx', 'fresca', 'monarchy', 'pixel', 'ninja', 'medieval', 'barbarian']);
  for(const category of CATEGORIES.filter(c=>c!=='Favorites'))assert(filterCatalog(category,'',[]).length>0);
});
test('removed styles fall back to Cburnett and leave other preferences intact',()=>{
  const retired=['chessnut', 'fantasy', 'spatial', 'maestro', 'staunty', 'california', 'dubrovny', 'cardinal', 'gioco', 'tatiana', 'pirouetti', 'shapes', 'minimal-warmth', 'firi', 'celtic', 'anarcandy'];
  for(const pieceSet of retired){
    const p=normalizePrefs({pieceSet,board:'royal',volume:32,moveStyle:'signature',signatureVariant:'ink',pieceFavorites:['ninja',...retired,'merida']});
    assert.equal(p.pieceSet,'cburnett');
    assert.deepEqual(p.pieceFavorites,['ninja','merida']);
    assert.deepEqual([p.board,p.volume,p.moveStyle,p.signatureVariant],['royal',32,'signature','ink']);
    assert.equal(piecePath(pieceSet,'wP'),null);
  }
});
test('all entries have attribution, terms, correct source and valid asset paths',()=>{for(const s of CATALOG){assert(s.author&&s.license&&CATEGORIES.includes(s.category));if(['ninja','medieval','barbarian'].includes(s.id))assert.equal(s.source,`scripts/${s.id}-pieces.mjs`);else assert(s.source.includes(s.id==='monarchy'?GIF_REV:REV));for(const c of PIECE_CODES)assert.equal(piecePath(s.id,c),`pieces/${s.id}/${c}.svg`)}assert(CATALOG.find(s=>s.id==='monarchy').source.includes('lila-gif'));assert(CATALOG.find(s=>s.id==='fresca').source.endsWith('/fresca/'))});
test('all non-commercial sets flagged and notice includes names and licenses',()=>{const notice=readFileSync(new URL('../public/piece-licenses/NOTICE.txt',import.meta.url),'utf8');assert.equal(CATALOG.filter(s=>s.nonCommercial).length,2);for(const s of CATALOG){assert.equal(s.nonCommercial,s.license==='CC-BY-NC-SA-4.0');assert(notice.includes(`${s.name} — ${s.author} — ${s.license}`))}});
test('favorites deduplicate, sanitize, and toggle independently',()=>{assert.deepEqual(favoritesOf(['merida','merida','bad','pixel']),['merida','pixel']);assert.deepEqual(toggleFavorite(['merida'],'merida'),[]);assert.deepEqual(toggleFavorite([],'pixel'),['pixel']);assert.deepEqual(toggleFavorite(['pixel'],'../bad'),['pixel'])});
test('filter by category, favorite and normalized search',()=>{assert.equal(filterCatalog('All','',[]).length,9);assert.deepEqual(filterCatalog('Favorites','',['pixel']).map(s=>s.id),['pixel']);assert.deepEqual(filterCatalog('Modern',' FRESCA ',[]).map(s=>s.id),['fresca']);assert.equal(filterCatalog('Artistic','nonexistent',[]).length,0)});
test('all 17 combinations point to valid themes, boards and pieces',()=>{assert.equal(COMBINATIONS.length,17);assert.equal(new Set(COMBINATIONS.map(x=>x.theme)).size,17);for(const c of COMBINATIONS)assert(THEMES[c.theme]&&PIECE_SETS.includes(c.pieceSet)&&BOARD_COLORS[c.board])});
test('applying pieces retains theme unless explicit valid combination, and preserves settings',()=>{const p=normalizePrefs({theme:'terracotta',pieceSet:'rhosgfx',volume:95,sounds:false,animationMs:250,pieceFavorites:['pixel']});const next=applyPieceSelection(p,'pixel','royal','');assert.deepEqual(next,{...p,pieceSet:'pixel',board:'royal'});assert.equal(p.pieceSet,'rhosgfx');assert.equal(applyPieceSelection(p,'bad','royal',''),p);const c=COMBINATIONS[0];assert.deepEqual(applyPieceSelection(p,c.pieceSet,c.board,c.theme),{...p,...c});assert.equal(applyPieceSelection(p,'pixel','royal','terracotta').theme,p.theme)});
test('old preferences survive and new sets and favorites persist through normalization',()=>{assert.deepEqual(normalizeBoardPrefs(null),BOARD_DEFAULTS);for(const id of PIECE_SETS){const p=normalizePrefs({theme:'ivory',pieceSet:id,board:'walnut',pieceFavorites:[id],drag:false});assert.equal(p.pieceSet,id);assert.deepEqual(normalizePrefs(JSON.parse(JSON.stringify(p))),p)}assert.deepEqual(normalizePrefs({pieceSet:'rhosgfx'}).pieceFavorites,[])});
test('chess state backup stays independent of gallery preferences',()=>{const s=defaults(),before=JSON.stringify(s);normalizePrefs({pieceSet:'monarchy',pieceFavorites:['monarchy','pixel']});assert.equal(JSON.stringify(s),before);assert.equal(migrate(JSON.parse(before)).version,2)});

test('postbuild check requires all 108 assets and licenses in the service worker',async()=>{const {mkdtemp,mkdir,writeFile,rm}=await import('node:fs/promises');const {tmpdir}=await import('node:os');const {join,dirname}=await import('node:path');const {spawnSync}=await import('node:child_process');const {fileURLToPath}=await import('node:url');const dir=await mkdtemp(join(tmpdir(),'piece-dist-'));try{const files=['index.html','assets/pdf.worker.min-test.mjs','assets/course-reader-test.js','pdfjs-LICENSE.txt','assets/training-studio-test.js','assets/lab-worker-test.js','assets/mentor-worker-test.js','assets/mentor-test.js','assets/dna-worker-test.js','assets/studies-test.js','assets/opening-worker-test.js','assets/adaptive-test.js','assets/practice-hub-test.js','engine/stockfish-19-lite-single.js','engine/stockfish-19-lite-single.wasm','icon-192.png',...PIECE_SETS.flatMap(s=>PIECE_CODES.map(c=>`pieces/${s}/${c}.svg`)),...['NOTICE.txt','GPL-2.0.txt','Apache-2.0.txt','MIT.txt','CC0-1.0.txt','CC-BY-4.0.txt','CC-BY-SA-4.0.txt','CC-BY-NC-SA-4.0.txt','AGPL-3.0.txt'].map(f=>'piece-licenses/'+f)];for(const f of files){const p=join(dir,'dist',f);await mkdir(dirname(p),{recursive:true});await writeFile(p,'fixture')};await writeFile(join(dir,'dist','manifest.webmanifest'),JSON.stringify({start_url:'./',scope:'./',display:'standalone',icons:[{src:'icon-192.png'}]}));const worker=join(dir,'dist','sw.js'),script=fileURLToPath(new URL('../scripts/check-dist.mjs',import.meta.url));await writeFile(worker,JSON.stringify(files));let r=spawnSync(process.execPath,[script],{cwd:dir,encoding:'utf8'});assert.equal(r.status,0,r.stderr);
for(const component of ['assets/mentor-test.js','assets/pdf.worker.min-test.mjs','assets/course-reader-test.js']){
 await writeFile(worker,JSON.stringify(files.filter(f=>f!==component)));
 const broken=spawnSync(process.execPath,[script],{cwd:dir,encoding:'utf8'});
 assert.notEqual(broken.status,0);
 assert(broken.stderr.includes('Missing offline component'));
}
for(const bundle of ['training-studio','lab-worker','mentor-worker','dna-worker','studies','opening-worker','adaptive','practice-hub']){
 await writeFile(worker,JSON.stringify(files.filter(f=>f!=='assets/'+bundle+'-test.js')));
 const broken=spawnSync(process.execPath,[script],{cwd:dir,encoding:'utf8'});
 assert.notEqual(broken.status,0);
 assert(broken.stderr.includes('Missing offline learning bundle '+bundle));
}
await writeFile(worker,JSON.stringify(files.filter(f=>f!=='pieces/monarchy/bK.svg')));r=spawnSync(process.execPath,[script],{cwd:dir,encoding:'utf8'});assert.notEqual(r.status,0);assert(r.stderr.includes('Missing piece precache entry pieces/monarchy/bK.svg'))}finally{await rm(dir,{recursive:true,force:true})}});
