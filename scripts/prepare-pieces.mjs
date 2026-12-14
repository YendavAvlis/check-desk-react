import {pathToFileURL} from 'node:url';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {PIECE_CODES} from '../src/board-prefs.mjs';
import {CATALOG,REV,GIF_REV} from '../src/piece-catalog.mjs';
export {REV,GIF_REV};
export const LICENSE_DOWNLOADS=[
 ['CC0-1.0.txt','https://creativecommons.org/publicdomain/zero/1.0/legalcode.txt',t=>t.includes('CC0 1.0 Universal')&&t.length>3000],
 ['CC-BY-4.0.txt','https://creativecommons.org/licenses/by/4.0/legalcode.txt',t=>t.includes('Attribution 4.0 International')&&t.length>3000],
 ['CC-BY-SA-4.0.txt','https://creativecommons.org/licenses/by-sa/4.0/legalcode.txt',t=>t.includes('Attribution-ShareAlike 4.0 International')&&t.length>3000],
 ['CC-BY-NC-SA-4.0.txt','https://creativecommons.org/licenses/by-nc-sa/4.0/legalcode.txt',t=>t.includes('Attribution-NonCommercial-ShareAlike 4.0 International')&&t.length>3000],
 ['AGPL-3.0.txt',`https://raw.githubusercontent.com/lichess-org/lila/${REV}/LICENSE`,t=>t.includes('GNU AFFERO GENERAL PUBLIC LICENSE')&&t.length>10000]
];
export function validSvg(text){return /^\s*(?:<\?xml[^>]*>\s*)?<svg\b/i.test(text)&&/<\/svg>\s*$/i.test(text)&&!/<(?:script|foreignObject)\b/i.test(text)&&! /\son[a-z]+\s*=/i.test(text)}
// The pinned Minimal Warmth files contain this exact empty Illustrator fallback.
// Remove only that marker, only in this set; all other foreign content is rejected.
const ILLUSTRATOR_MARKER='<foreignObject width="1" height="1" x="0" y="0" requiredExtensions="http://ns.adobe.com/AdobeIllustrator/10.0/"/>';
export function normalizeArtwork(text,setId){return setId==='minimal-warmth'?text.replaceAll(ILLUSTRATOR_MARKER,''):text}
async function get(url,path,validate,normalize=t=>t){let old;try{old=await readFile(path,'utf8')}catch{}if(old){const clean=normalize(old);if(validate(clean)){if(clean!==old)await writeFile(path,clean);return;}}let error;for(let i=0;i<3;i++){try{const r=await fetch(url,{signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error(`HTTP ${r.status}`);const t=normalize(await r.text());if(!validate(t))throw Error('Invalid artwork/license content');await writeFile(path,t);return}catch(e){error=e}}throw Error(`Could not prepare ${path}: ${error.message}`)}
export async function prepare(){for(const set of CATALOG){await mkdir(`public/pieces/${set.id}`,{recursive:true});await Promise.all(PIECE_CODES.map(code=>get(set.source+code+'.svg',`public/pieces/${set.id}/${code}.svg`,validSvg,t=>normalizeArtwork(t,set.id))))}await mkdir('public/piece-licenses',{recursive:true});for(const [file,url,validate] of LICENSE_DOWNLOADS)await get(url,'public/piece-licenses/'+file,validate);console.log(`Prepared ${CATALOG.length*PIECE_CODES.length} SVG pieces and artwork licenses.`)}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await prepare();
