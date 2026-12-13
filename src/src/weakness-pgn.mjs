import {Chess} from 'chess.js';
import {materialCandidates} from './weakness-model.mjs';
export function inspectGame(g){
 if(typeof g.pgn!=='string'||!g.pgn.trim())return {ok:false};
 try{const c=new Chess();c.loadPgn(g.pgn,{strict:false});const moves=c.history({verbose:true});if(!moves.length)return {ok:false};
 // Only standard-start games: ply count and move labels assume standard initial position.
 if(moves[0].before!=='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')return {ok:false};
 return {ok:true,plies:moves.length,candidates:materialCandidates(moves,g.color)};}catch{return {ok:false};}
}

export function currentSignature(o,id){try{const line=id==='main'?o.line:o.variants?.find(v=>v.id===id)?.line;if(!line)return null;const c=new Chess();c.loadPgn(line,{strict:false});const moves=c.history({verbose:true});if(!moves.length||moves[0].before!==new Chess().fen())return null;return o.color+':'+moves.map(m=>m.san).join(' ');}catch{return null}}
