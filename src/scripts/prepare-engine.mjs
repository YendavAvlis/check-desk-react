import {mkdir,copyFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const dir=resolve('public/engine');
await mkdir(dir,{recursive:true});
for(const f of ['stockfish-19-lite-single.js','stockfish-19-lite-single.wasm']) await copyFile(resolve('node_modules/stockfish/bin',f),resolve(dir,f));
await copyFile(resolve('node_modules/stockfish/Copying.txt'),resolve(dir,'COPYING.txt'));
await writeFile(resolve(dir,'SOURCE.txt'),'Stockfish.js 19.0.2, lite single-threaded, GPL-3.0. Corresponding source and build instructions: https://github.com/nmrugg/stockfish.js/tree/v19.0.2\nRelease: https://github.com/nmrugg/stockfish.js/releases/tag/v19.0.2\nUpstream engine: https://github.com/official-stockfish/Stockfish\n');
console.log('Prepared local Stockfish worker and WASM.');
