import {readFileSync,existsSync,readdirSync} from 'node:fs';import assert from 'node:assert/strict';
const read=p=>readFileSync('dist/'+p,'utf8');const m=JSON.parse(read('manifest.webmanifest'));assert.equal(m.start_url,'./');assert.equal(m.scope,'./');assert.equal(m.display,'standalone');for(const i of m.icons)assert(existsSync('dist/'+i.src),'Missing manifest icon '+i.src);
const sw=read('sw.js');for(const f of ['index.html','engine/stockfish-19-lite-single.js','engine/stockfish-19-lite-single.wasm']){assert(existsSync('dist/'+f),'Missing built asset '+f);assert(sw.includes(f),'Missing precache entry '+f)}assert(!read('index.html').includes('src/main.tsx'),'Source entry not compiled');console.log('Production asset, manifest and engine precache checks passed.');
const {PIECE_SETS,PIECE_CODES}=await import('../src/board-prefs.mjs');for(const set of PIECE_SETS)for(const code of PIECE_CODES){const f=`pieces/${set}/${code}.svg`;assert(existsSync('dist/'+f),'Missing piece '+f);assert(sw.includes(f),'Missing piece precache entry '+f)}for(const f of ['NOTICE.txt','GPL-2.0.txt','Apache-2.0.txt','MIT.txt','CC0-1.0.txt','CC-BY-4.0.txt','CC-BY-SA-4.0.txt','CC-BY-NC-SA-4.0.txt','AGPL-3.0.txt']){assert(existsSync('dist/piece-licenses/'+f),'Missing artwork license '+f);assert(sw.includes('piece-licenses/'+f),'Missing license precache entry '+f)}console.log(`All ${PIECE_SETS.length*PIECE_CODES.length} chess artwork files and license precache entries verified.`);

const bundles = readdirSync('dist/assets');
for (const entry of ['training-studio', 'lab-worker', 'mentor-worker', 'dna-worker', 'studies', 'opening-worker', 'adaptive', 'practice-hub']) {
  const file = bundles.find(name => name.startsWith(entry + '-') && name.endsWith('.js'));
  assert(file && sw.includes('assets/' + file), 'Missing offline learning bundle ' + entry);
}
console.log('Verified offline study, adaptive training and analysis bundles.');
for (const pattern of [/^mentor-(?!worker-)[A-Za-z0-9_-]*\.js$/, /^pdf\.worker\.min-.*\.mjs$/, /^course-reader-.*\.js$/]) {
  const file = readdirSync('dist/assets').find(name => pattern.test(name));
  assert(file && sw.includes('assets/' + file), 'Missing offline component ' + pattern);
}
assert(sw.includes('pdfjs-LICENSE.txt'));
assert(!readdirSync('dist',{recursive:true}).some(name=>/\.pdf$/i.test(name)), 'Do not publish a private PDF');
console.log('Offline book reader and PDF worker verified. No personal PDF shipped.');
