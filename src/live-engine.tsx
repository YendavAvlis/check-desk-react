import React,{useEffect,useRef,useState} from 'react';
import {Chess} from 'chess.js';
import {RefreshCw,LoaderCircle} from 'lucide-react';
import {createEngine} from './engine-worker.mjs';
import {formatEval} from './engine-model.mjs';
import {positionKey,positionSession,whiteShare,arrowGeometry,squareCenter} from './live-engine-model.mjs';
import {BoardSurface} from './board-art';
import type {EngineEval} from './types';
import './live-engine.css';
export function makeEngine(){return createEngine(new Worker(new URL('engine/stockfish-19-lite-single.js',document.baseURI)))}
export function terminalEval(board:Chess):EngineEval|null {if(board.isCheckmate())return {kind:'mate',value:board.turn()==='w'?-1:1,depth:0,pv:[]};if(board.isStalemate()||board.isInsufficientMaterial())return {kind:'cp',value:0,depth:0,pv:[]};return null}
type LiveStatus={key:string;phase:string;eval?:EngineEval;error?:string};
export function useLiveEngine({fen,depth,enabled,blocked,existing,cache}:{fen:string;depth:number;enabled:boolean;blocked:boolean;existing:EngineEval|undefined;cache:any}){
 const session=useRef<ReturnType<typeof positionSession>|null>(null);if(!session.current)session.current=positionSession(makeEngine);
 const [state,setState]=useState<LiveStatus>({key:'',phase:'idle'}),[retry,setRetry]=useState(0);const key=fen?positionKey(fen,depth):'';
 const sufficient=!!existing&&(existing.depth>=depth||existing.depth===0);
 const cancel=()=>session.current?.cancel();
 useEffect(()=>{if(!key||sufficient)return;let alive=true;const current=session.current!;
  const cached=cache.get(key);if(cached){setState({key,phase:'done',eval:cached});return}if(blocked||!enabled)return;
  const terminal=terminalEval(new Chess(fen));if(terminal){cache.put(key,terminal);setState({key,phase:'done',eval:terminal});return}
  setState({key,phase:'queued'});const timer=window.setTimeout(()=>{void current.search(fen,depth,({phase,value}:any)=>{if(!alive)return;if(phase==='done'){cache.put(key,value);setState({key,phase,eval:value});}else if(phase==='error')setState({key,phase,error:String(value)});else setState({key,phase,eval:value});});},300);
  return()=>{alive=false;window.clearTimeout(timer);current.cancel()};
 },[key,blocked,enabled,sufficient,retry,cache]);
 // Never expose a result from a different position or requested depth.
 const shown=state.key===key?state:{key,phase:'idle'} as LiveStatus;
 const result=!sufficient&&shown.phase==='done'?shown.eval:undefined;
 const provisional=!sufficient&&enabled&&!blocked&&shown.phase==='searching'?shown.eval:undefined;
 const phase=!enabled?'off':blocked?'paused':sufficient?'saved':shown.phase;
 return {phase,result,provisional,error:phase==='error'?shown.error:undefined,cancel,retry:()=>{cache.delete(key);setRetry(n=>n+1)}};
}
export function LiveBoard({fen,black,ev,showArrow,lastMove,marker}:{marker?:React.ReactNode;fen:string;black:boolean;ev?:EngineEval;showArrow:boolean;lastMove?:string[]}){
 const chess=new Chess(fen);let geometry=null;
 if(showArrow&&ev){const u=ev.best||ev.pv?.[0];try{if(u&&chess.moves({verbose:true}).some(m=>m.from===u.slice(0,2)&&m.to===u.slice(2,4)&&(m.promotion||'')===u.slice(4)))geometry=arrowGeometry(u,black)}catch{}}
 const center=marker && lastMove && squareCenter(lastMove[1],black);const share=whiteShare(ev);return <div className="live-board-layout"><div className="live-evalbar" role="img" aria-label={ev?`White perspective evaluation ${formatEval(ev)}`:'Position not evaluated'}><div className="live-eval-black" style={{flexBasis:`${black?(share??50):100-(share??50)}%`,background:black?'#f0eee6':'#222b27'}}/><div className="live-eval-white" style={{flexBasis:`${black?100-(share??50):(share??50)}%`,background:black?'#222b27':'#f0eee6'}}/><span className="live-eval-value">{formatEval(ev)}</span></div><div className="live-board-wrap"><BoardSurface chess={chess} black={black} lastMove={lastMove} label="Selected game position"/>{center&&<span className="mr-marker" aria-hidden="true" style={{left:center[0]>90?center[0]-4:center[0]+4+"%",top:center[1]<10?center[1]+3:center[1]-4+"%"}}>{marker}</span>}{geometry&&<svg className="live-best-arrow" viewBox="0 0 100 100" aria-hidden="true"><line x1={geometry.from[0]} y1={geometry.from[1]} x2={geometry.base[0]} y2={geometry.base[1]} stroke="currentColor" strokeWidth="3" strokeLinecap="round"/><polygon points={[geometry.tip,geometry.left,geometry.right].map(p=>p.join(',')).join(' ')} fill="currentColor"/></svg>}</div></div>
}
export function LiveStatusLine({phase,depth,ev,error,retry}:{phase:string;depth:number;ev?:EngineEval;error?:string;retry:()=>void}){const loading=['queued','starting','searching','manual'].includes(phase);return <div className="live-status" role="status"><span>{loading&&<LoaderCircle className="live-spinner" size={16} aria-hidden="true"/>}{phase==='manual'?`Manual analysis running${ev?` · depth ${ev.depth} / ${depth}`:''}`:phase==='queued'?'Position changed · preparing analysis':phase==='starting'?'Starting Stockfish…':phase==='searching'?`Analyzing · depth ${ev?.depth??'—'} / ${depth}`:phase==='done'?'Position evaluated · session cache':phase==='saved'?'Using existing evaluation':phase==='paused'?'Live analysis paused during another operation':phase==='off'?'Automatic evaluation off':phase==='error'?'Stockfish could not evaluate this position':'Select a position to evaluate'}</span>{error&&<><small className="live-error">{error}</small><button type="button" onClick={retry}><RefreshCw size={16} aria-hidden="true"/> Retry position</button></>}</div>}
