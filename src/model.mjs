import {blankPractice,validatePractice} from './practice-model.mjs';
import {blankAdaptive,validateAdaptive} from './sparring-model.mjs';
import {blankAcademy,validateAcademy} from './academy-model.mjs';
import {blankTactics,validateTactics} from './tactics-model.mjs';
import {blankTal,validateTal} from './tal-model.mjs';
import {blankAdvanced,validateAdvanced} from './advanced-model.mjs';
import {validPlan} from './training-model.mjs';
import {validReport} from './engine-model.mjs';
import {validateOpeningExtras} from './repertoire-model.mjs';
export const KEY='chessdesk-v1', defaults=()=>({version:2,practice:blankPractice(),adaptive:blankAdaptive(),academy:blankAcademy(),tactics:blankTactics(),tal:blankTal(),advanced:blankAdvanced(),trainingPlan:null,engineReports:{},user:'Mr_SV',target:1600,baseline:1301,baselineDate:'2026-12-09',months:6,games:[],stats:{},snapshots:[],reviews:{},sessions:[],repertoire:[{id:'scotch',name:'Scotch Game',color:'White',against:'1...e5 2...Nc6',line:'1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Nxd4',match:'Scotch',level:0,notes:'Study 4...Nf6 and 4...Bc5 first.'},{id:'caro',name:'Caro-Kann Defense',color:'Black',against:'1.e4',line:'1. e4 c6 2. d4 d5',match:'Caro-Kann',level:0,notes:'Advance, Classical, Exchange and Fantasy variations.'},{id:'qgd',name:"Queen’s Gambit Declined",color:'Black',against:'1.d4 2.c4',line:'1. d4 d5 2. c4 e6',match:'Queen|Gambit Declined',level:0,notes:'Exchange and Orthodox variations; prepare separately against the London.'}]});
export function summary(a){const w=a.filter(g=>g.result==='win').length,d=a.filter(g=>g.result==='draw').length,l=a.filter(g=>g.result==='loss').length;return {w,d,l,n:a.length,score:a.length?(w+d/2)/a.length:NaN}}
function outcome(r){if(r==='win')return'win';if(['agreed','repetition','stalemate','insufficient','50move','timevsinsufficient'].includes(r))return'draw';if(['checkmated','timeout','resigned','lose','abandoned','kingofthehill','threecheck','bughouse'].includes(r))return'loss';return null}
const tag=(pgn,k)=>String(pgn||'').match(new RegExp('^\\['+k+' "([^"\\r\\n]*)"\\]','m'))?.[1]||'';
export function normalize(g,user){if(g.rules&&g.rules!=='chess'||g.rated===false)return null;let white=g.white?.username?.toLowerCase()===user.toLowerCase(),black=g.black?.username?.toLowerCase()===user.toLowerCase();if(!white&&!black)return null;let me=white?g.white:g.black,opp=white?g.black:g.white,r=outcome(me.result);if(!r||!g.end_time||!g.url)return null;let opening=tag(g.pgn,'Opening')||decodeURIComponent((g.eco||tag(g.pgn,'ECOUrl')).split('/').pop()||'').replace(/-/g,' ')||tag(g.pgn,'ECO')||'Unknown';return{id:g.url,url:g.url,end:g.end_time,mode:g.time_class,color:white?'White':'Black',rating:Number(me.rating)||null,opponent:opp.username,oppRating:Number(opp.rating)||null,result:r,reason:me.result,opening,eco:tag(g.pgn,'ECO'),accuracy:Number.isFinite(g.accuracies?.[white?'white':'black'])?g.accuracies[white?'white':'black']:null,pgn:g.pgn||'',time:g.time_control||''}}
export function matches(r, g) {
  if (g.color !== r.color) return false;
  const text = g.opening.toLowerCase();
  if (r.color === 'Black' && /^modern defen[cs]e$/i.test(r.name) && /^modern defen[cs]e$/i.test(r.match))
    return /\bmodern[ -]defen[cs]e\b/.test(text);
  if (r.color === 'White' && r.name === 'Jobava London System' && r.match === 'Jobava')
    return /\bjobava\b/.test(text);
  const terms = r.match.toLowerCase().split('|').map((x) => x.trim()).filter(Boolean);
  if (!terms.length || !terms.every((x) => text.includes(x))) return false;
  // Keep imported opening tags separate even when they share the word Vienna.
  if (r.name === 'Vienna System' && r.match === 'Vienna')
    return !/gambit|qgd/.test(text);
  if (r.name === 'Vienna Gambit' && r.match === 'Vienna|Gambit')
    return !/queen.?s gambit|qgd/.test(text);
  return true;
}
export const categories=['Opening knowledge','Tactics / calculation','Time management','Middlegame planning','Endgame','Blunder / hanging piece','Conversion','Defense','Other'];
export const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random();
export const pct=x=>Number.isFinite(x)?(x*100).toFixed(1)+'%':'—';
export const date=t=>new Date(t*1000).toLocaleDateString();
export const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN;
export const today=()=>new Date().toLocaleDateString('en-CA');
export function mergeGames(existing, incoming){const map=new Map(existing.map(g=>[g.id,g]));for(const g of incoming)if(g)map.set(g.id,{...map.get(g.id),...g});return [...map.values()];}
export function filtered(s,mode,period){return s.games.filter(g=>g.mode===mode&&(period==='all'||g.end>=Date.now()/1000-Number(period)*86400)).sort((a,b)=>a.end-b.end);}
export function migrate(b){if(!b||![1,2].includes(b.version)||typeof b.user!=='string'||!/^[\w-]+$/.test(b.user)||!Array.isArray(b.games)||!Array.isArray(b.repertoire)||!Array.isArray(b.sessions)||!Array.isArray(b.snapshots)||!b.stats||!b.reviews||Array.isArray(b.reviews)||!b.games.every(g=>g&&typeof g.id==='string'&&Number.isFinite(g.end)&&['win','loss','draw'].includes(g.result)&&['White','Black'].includes(g.color)&&typeof g.opening==='string')||!b.repertoire.every(r=>r&&typeof r.id==='string'&&typeof r.name==='string'&&typeof r.match==='string'&&Number.isFinite(r.level)))throw Error('Invalid Chess Desk backup');b.repertoire.forEach(validateOpeningExtras);const engineReports=b.engineReports??{};if(!engineReports||typeof engineReports!=='object'||Array.isArray(engineReports)||!Object.values(engineReports).every(validReport))throw Error('Invalid engine report in backup');const trainingPlan=b.trainingPlan??null;if(!validPlan(trainingPlan))throw Error('Invalid training plan in backup');return {...defaults(),...b,practice:validatePractice(b.practice),adaptive:validateAdaptive(b.adaptive),academy:validateAcademy(b.academy),tactics:validateTactics(b.tactics),tal:validateTal(b.tal),advanced:validateAdvanced(b.advanced),engineReports,trainingPlan,version:2};}
export async function fetchJSON(url){const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(25000)});if(!r.ok)throw Error('Chess.com HTTP '+r.status);return r.json();}
export async function synchronize(s,update,progress){const base='https://api.chess.com/pub/player/'+encodeURIComponent(s.user.toLowerCase());let next={...s},errors=[],added=0;try{progress('Fetching official ratings…');const stats=await fetchJSON(base+'/stats');const snapshots=[...s.snapshots];for(const mode of ['rapid','blitz','bullet','daily']){const x=stats['chess_'+mode]?.last;if(Number.isFinite(x?.rating)){const row={mode,t:x.date||Math.floor(Date.now()/1000),rating:x.rating};if(!snapshots.some(a=>a.mode===mode&&a.t===row.t&&a.rating===row.rating))snapshots.push(row)}}next={...next,stats,snapshots};update(next)}catch(e){errors.push('Ratings: '+e.message)}try{const urls=(await fetchJSON(base+'/games/archives')).archives.slice(-Number(s.months));for(let i=0;i<urls.length;i++){progress(`Importing archive ${i+1} of ${urls.length}…`);try{const raw=await fetchJSON(urls[i]);const games=mergeGames(next.games,raw.games.map(g=>{try{return normalize(g,s.user)}catch{return null}}));added+=games.length-next.games.length;next={...next,games};update(next)}catch(e){errors.push(e.message);if(/429/.test(e.message))break}}}catch(e){errors.push('Archives: '+e.message)}if(!errors.length){next={...next,lastSync:Date.now()};update(next)}return `${added} new games. ${next.games.length} stored. ${errors.length?'Partial sync: '+errors.join('; '):'Synchronization complete.'}`;}
export {tag};
