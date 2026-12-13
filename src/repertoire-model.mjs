// Pure repertoire operations; SAN arrays must come from a legal chess.js replay.
export const DAY=86400000;
export const signature=moves=>moves.join(' ');
export const prefix=(line,moves)=>line.length>0&&line.length<=moves.length&&line.every((m,i)=>m===moves[i]);
export function lineStats(line,games){const matched=games.filter(g=>prefix(line,g.moves));const w=matched.filter(g=>g.result==='win').length,d=matched.filter(g=>g.result==='draw').length,l=matched.filter(g=>g.result==='loss').length;return {n:matched.length,w,d,l,score:matched.length?(w+d/2)/matched.length:null};}
export function coverage(lines,games){const valid=lines.filter(l=>l.moves.length);const matched=games.filter(g=>valid.some(l=>l.color===g.color&&prefix(l.moves,g.moves)));return {n:games.length,matched:matched.length,rate:games.length?matched.length/games.length:null};}
export function makeTree(lines){const root={name:'Start',path:[],lineIds:[],children:[]};for(const line of lines){let node=root;for(const move of line.moves){let next=node.children.find(c=>c.name===move);if(!next){next={name:move,path:[...node.path,move],lineIds:[],children:[]};node.children.push(next)}node=next;}if(line.moves.length)node.lineIds.push(line.id);}return root;}
export function recordAttempt(previous,sig,attempt,now=Date.now()){
 const {questions,errors,hints}=attempt;
 if(!Number.isInteger(questions)||questions<1||!Number.isInteger(errors)||errors<0||!Number.isInteger(hints)||hints<0||!Number.isFinite(now))throw Error('Invalid training attempt');
 const old=previous?.signature===sig?previous:null,perfect=errors===0&&hints===0;
 const streak=perfect?(old?.streak||0)+1:0,days=perfect?[1,3,7,14,30][Math.min(4,streak-1)]:0;
 const due=now+(perfect?days*DAY:10*60000);
 const entry={at:now,questions,errors,hints,perfect};
 return {signature:sig,attempts:(old?.attempts||0)+1,perfect:(old?.perfect||0)+Number(perfect),questions:(old?.questions||0)+questions,errors:(old?.errors||0)+errors,hints:(old?.hints||0)+hints,streak,last:now,due,history:[...(old?.history||[]),entry].slice(-20)};
}
export function dueStatus(record,sig,now=Date.now()){return !record||record.signature!==sig?'New':record.due<=now?'Due':'Scheduled';}
export function validateOpeningExtras(r){
 if(r.variants!==undefined){if(!Array.isArray(r.variants)||!r.variants.every(v=>v&&typeof v.id==='string'&&v.id!=='main'&&typeof v.name==='string'&&typeof v.line==='string'&&typeof v.notes==='string')||new Set(r.variants.map(v=>v.id)).size!==r.variants.length)throw Error('Invalid repertoire variations in backup');}
 if(r.training!==undefined){if(!r.training||typeof r.training!=='object'||Array.isArray(r.training)||!Object.values(r.training).every(t=>t&&typeof t.signature==='string'&&['attempts','perfect','questions','errors','hints','streak','last','due'].every(k=>Number.isFinite(t[k])&&t[k]>=0)&&Array.isArray(t.history)&&t.history.every(h=>h&&Number.isFinite(h.at)&&Number.isInteger(h.questions)&&h.questions>0&&Number.isInteger(h.errors)&&h.errors>=0&&Number.isInteger(h.hints)&&h.hints>=0&&typeof h.perfect==='boolean')))throw Error('Invalid repertoire training in backup');}
 return r;
}
// Optional starter lines, not silently inserted into a user's repertoire.
export const starters={
 scotch:[['Schmidt / Mieses','1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Nxd4 Nf6 5. Nxc6 bxc6 6. e5 Qe7 7. Qe2 Nd5 8. c4 Ba6','Challenge the knight and watch the a6–f1 diagonal.'],['Classical','1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Nxd4 Bc5 5. Be3 Qf6 6. c3','Support d4 and watch pressure from the queen and bishop.'],['Steinitz','1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Nxd4 Qh4 5. Nc3','Protect e4 and develop.']],
 caro:[['Advance','1. e4 c6 2. d4 d5 3. e5 Bf5 4. Nf3 e6 5. Be2 c5','Develop the bishop before ...e6; challenge d4.'],['Classical','1. e4 c6 2. d4 d5 3. Nc3 dxe4 4. Nxe4 Bf5 5. Ng3 Bg6','Develop actively and preserve the bishop.'],['Exchange','1. e4 c6 2. d4 d5 3. exd5 cxd5 4. Bd3 Nc6','Develop and contest the center.'],['Fantasy','1. e4 c6 2. d4 d5 3. f3 e6 4. Nc3 Bb4','Develop and pressure the center.'],['Panov','1. e4 c6 2. d4 d5 3. exd5 cxd5 4. c4 Nf6 5. Nc3 e6','Prepare development against the isolated-pawn structure.']],
 qgd:[['Exchange','1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. cxd5 exd5 5. Bg5 c6 6. e3 Be7 7. Bd3 O-O','Prepare counterplay against a possible minority attack.'],['Orthodox','1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. Bg5 Be7 5. e3 O-O 6. Nf3 Nbd7','Castle and prepare central pawn breaks.'],['Harrwitz','1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. Bf4 Be7 5. e3 O-O','Complete development and challenge the center.'],['Catalan setup','1. d4 d5 2. c4 e6 3. Nf3 Nf6 4. g3 Be7 5. Bg2 O-O','Develop safely while respecting pressure on the long diagonal.']]
};
