// Live results are transient: exact FEN (including clocks/rights), engine and depth.
import {ENGINE} from './engine-model.mjs';
export const positionKey=(fen,depth)=>JSON.stringify([ENGINE,fen,depth]);
export function positionCache(max=240){
 const map=new Map();
 return {get(key){const v=map.get(key);if(v){map.delete(key);map.set(key,v)}return v},put(key,value){if(!value)return;map.delete(key);map.set(key,value);while(map.size>max)map.delete(map.keys().next().value)},delete(key){map.delete(key)},get size(){return map.size}};
}
// Each position request owns its worker. Aborting terminates it; late events are ignored.
export function positionSession(makeEngine){
 let serial=0,active=null;
 function cancel(){serial++;active?.close();active=null;}
 async function search(fen,depth,notify){
  cancel();const ticket=serial;let engine;
  const send=(phase,value)=>{if(ticket===serial)notify({phase,value})};
  try{send('starting');engine=makeEngine();active=engine;await engine.ready();if(ticket!==serial)return null;
   send('searching');const result=await engine.evaluate(fen,depth,info=>send('searching',info));if(ticket!==serial)return null;send('done',result);return result;
  }catch(e){send('error',e?.message||String(e));return null}
  finally{engine?.close();if(ticket===serial)active=null}
 }
 return {search,cancel};
}
export function squareCenter(square,black=false){if(!/^[a-h][1-8]$/.test(square))return null;const x=(square.charCodeAt(0)-97)*12.5+6.25,y=(8-Number(square[1]))*12.5+6.25;return black?[100-x,100-y]:[x,y]}
export function arrowGeometry(uci,black=false){if(!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci||''))return null;const a=squareCenter(uci.slice(0,2),black),b=squareCenter(uci.slice(2,4),black);const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(!len)return null;const ux=dx/len,uy=dy/len,tip=[b[0]-ux*2,b[1]-uy*2],base=[tip[0]-ux*5,tip[1]-uy*5];return {from:[a[0]+ux*2,a[1]+uy*2],base,tip,left:[base[0]-uy*3,base[1]+ux*3],right:[base[0]+uy*3,base[1]-ux*3]}}
// Display only: linear clipped pawn scale; mate goes to its winning side.
export function whiteShare(e){if(!e||!Number.isFinite(e.value))return null;if(e.kind==='mate')return e.value>0?100:e.value<0?0:50;if(e.kind!=='cp')return null;return Math.max(0,Math.min(100,50+e.value/16))}
