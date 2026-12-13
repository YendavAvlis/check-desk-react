import {pathToFileURL} from 'node:url';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {PIECE_SETS,PIECE_CODES} from '../src/board-prefs.mjs';
export const REV='eab0a91b911ee3ff50b29743fe017000c4e68932';
const base=`https://raw.githubusercontent.com/lichess-org/lila/${REV}/public/piece/`;
export function validSvg(text){return /^\s*(?:<\?xml[^>]*>\s*)?<svg\b/i.test(text)&&/<\/svg>\s*$/i.test(text)&&!/<(?:script|foreignObject)\b/i.test(text)}
async function get(url,path,validate){let old;try{old=await readFile(path,'utf8')}catch{}if(old&&validate(old))return;let error;for(let i=0;i<3;i++){try{const r=await fetch(url,{signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error(`HTTP ${r.status}`);const t=await r.text();if(!validate(t))throw Error('Invalid artwork/license content');await writeFile(path,t);return}catch(e){error=e}}throw Error(`Could not prepare ${path}: ${error.message}`)}
export async function prepare(){for(const set of PIECE_SETS){await mkdir(`public/pieces/${set}`,{recursive:true});await Promise.all(PIECE_CODES.map(code=>get(base+set+'/'+code+'.svg',`public/pieces/${set}/${code}.svg`,validSvg)))}await mkdir('public/piece-licenses',{recursive:true});await get('https://creativecommons.org/publicdomain/zero/1.0/legalcode.txt','public/piece-licenses/CC0-1.0.txt',t=>t.includes('CC0 1.0 Universal')&&t.length>3000);console.log('Prepared 72 SVG pieces and artwork licenses.')}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await prepare();
