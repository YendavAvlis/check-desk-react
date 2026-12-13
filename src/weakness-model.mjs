// Derived observations, not engine evaluations. No new persistent state.
import {tag,categories} from './model.mjs';
import {knownRating} from './analytics.mjs';
export const score=g=>g.result==='win'?1:g.result==='draw'?.5:0;
export const rate=(n,d)=>d?n/d:null;
export const groupScore=gs=>rate(gs.reduce((s,g)=>s+score(g),0),gs.length);
export const recent=(gs,n)=>[...gs].sort((a,b)=>b.end-a.end||String(a.id).localeCompare(String(b.id))).slice(0,n);
export function isTimeout(g){
 if(g.result!=='loss')return false;
 if(g.reason==='timeout')return true;
 // Chess.com PGN termination: "<winner> won on time". Do not guess from game length.
 return /\bwon on time\s*$/i.test(tag(g.pgn,'Termination'));
}
const pieceValue={p:1,n:3,b:3,r:5,q:9,k:0};
const capture=m=>pieceValue[m?.captured]||0;
export function materialCandidates(moves,color){
 const side=color==='White'?'w':'b',out=[];
 for(let i=1;i+1<moves.length;i++){
  const prev=moves[i-1],opp=moves[i],reply=moves[i+1];
  if(prev.color!==side||opp.color===side||reply.color!==side||!opp.captured||prev.promotion||opp.promotion||reply.promotion)continue;
  const swing=capture(opp)-capture(prev)-capture(reply);
  if(swing>=3)out.push({ply:i+1,move:opp.san,previous:prev.san,reply:reply.san,swing});
 }
 return out;
}
export function compareWindows(games,n=20){const gs=recent(games,n*2);if(gs.length<n*2)return null;const current=gs.slice(0,n),previous=gs.slice(n);return {n,current:groupScore(current),previous:groupScore(previous),delta:groupScore(current)-groupScore(previous),currentTimeout:rate(current.filter(isTimeout).length,n),previousTimeout:rate(previous.filter(isTimeout).length,n)};}
export function scanWeaknesses(games,reviews,scans,min=5){
 const rows=[], add=(id,label,source,gs,denom,detail,action,examples=[])=>{if(gs.length)rows.push({id,label,source,n:gs.length,denom,rate:rate(gs.length,denom),detail,action,gameIds:recent(gs,gs.length).map(g=>g.id),examples});};
 const n=games.length,overall=groupScore(games),losses=games.filter(g=>g.result==='loss');
 add('timeout','Losses on time','Recorded result',games.filter(isTimeout),n,'Explicit Chess.com timeout result or PGN termination. Not all imports supply a termination reason.','Review clock use in the opening and critical positions.');
 const parsed=games.filter(g=>scans[g.id]?.ok),short=parsed.filter(g=>g.result==='loss'&&scans[g.id].plies>0&&scans[g.id].plies<=40);
 add('short','Losses within 20 moves','PGN observation',short,parsed.length,'Games ending in a loss within 40 plies. This does not prove an opening mistake.','Replay the early loss and identify the first position where your plan failed.');
 const swings=parsed.filter(g=>scans[g.id].candidates?.length);
 add('material','Material-loss candidates','PGN heuristic',swings,parsed.length,'Opponent capture costs at least 3 nominal material points after your preceding capture and immediate reply. Sacrifices, later recaptures and positional compensation can make this intentional.','Inspect the flagged position; check threats and tactical compensation before judging it.',swings.flatMap(g=>scans[g.id].candidates.map(c=>({...c,gameId:g.id}))));
 const rated=games.filter(g=>knownRating(g.rating)&&knownRating(g.oppRating)&&g.oppRating<=g.rating-100);
 add('lower','Losses to lower-rated opponents','Rating/result',rated.filter(g=>g.result==='loss'),rated.length,'Opponents rated at least 100 points lower. Not evidence of conversion errors without position analysis.','Review these games for avoidable mistakes and missed defensive resources.');
 const reviewed=games.filter(g=>reviews[g.id]?.reviewed);
 for(const t of categories){const gs=reviewed.filter(g=>Array.isArray(reviews[g.id]?.tags)&&reviews[g.id].tags.includes(t));add('tag:'+t,t,'Manual review',gs,reviewed.length,'Your completed self-reviews tagged this issue. Categories can overlap.','Revisit the saved lessons and practise this skill.');}
 const groups=new Map();for(const g of games){const k=g.color+' · '+g.opening;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(g);}
 const openings=[...groups].map(([name,gs])=>({name,n:gs.length,score:groupScore(gs),gameIds:recent(gs,gs.length).map(g=>g.id),lossIds:recent(gs.filter(g=>g.result==='loss'),gs.length).map(g=>g.id)})).filter(x=>x.n>=min&&x.score<=.45).sort((a,b)=>a.score-b.score||b.n-a.n||a.name.localeCompare(b.name));
 // Rank by count, not an invented probability or causal model. Rates have different denominators.
 rows.sort((a,b)=>b.n-a.n||a.label.localeCompare(b.label));
 return {rows,openings,n,overall,losses:losses.length,reviewed:reviewed.length,parsed:parsed.length,trend:compareWindows(games)};
}
export function recallRows(repertoire,resolveSignature){return repertoire.flatMap(o=>Object.entries(o.training||{}).flatMap(([id,r])=>{const name=id==='main'?o.name:o.variants?.find(v=>v.id===id)?.name;if(!name||!r.attempts||(resolveSignature&&resolveSignature(o,id)!==r.signature))return [];return [{openingId:o.id,opening:o.name,name,color:o.color,id,attempts:r.attempts,perfect:r.perfect,errors:r.errors,hints:r.hints,rate:rate(r.perfect,r.attempts),due:r.due}]})).sort((a,b)=>a.rate-b.rate||b.attempts-a.attempts);}
export function weaknessCSV(rows){const quote=x=>{let s=String(x??'');if(/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};return ['Signal,Source,Affected games,Eligible games,Rate percent,Interpretation',...rows.map(r=>[r.label,r.source,r.n,r.denom,r.rate==null?'':(100*r.rate).toFixed(2),r.detail].map(quote).join(','))].join('\r\n');}
