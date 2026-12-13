import test from 'node:test';import assert from 'node:assert/strict';
import {parseInfo,moveLoss,severity,fingerprint,validReport,reportMatches,ENGINE} from '../src/engine-model.mjs';import {createEngine} from '../src/engine-worker.mjs';import {defaults,migrate} from '../src/model.mjs';
const cp=value=>({kind:'cp',value,depth:10,pv:['e2e4']});
test('UCI scores convert black to white perspective once',()=>{assert.equal(parseInfo('info depth 12 score cp 40 pv e7e5','b').value,-40);assert.equal(parseInfo('info depth 12 score mate -3 pv e7e5','b').value,3);assert.equal(parseInfo('info depth 12 score cp 30 lowerbound pv e2e4','w'),null);assert.equal(parseInfo('info depth 12 multipv 2 score cp 30 pv e2e4','w'),null)});
test('centipawn drop is from mover perspective; mate excluded',()=>{assert.equal(moveLoss(cp(80),cp(-20),'w'),100);assert.equal(moveLoss(cp(-80),cp(20),'b'),100);assert.equal(moveLoss(cp(20),cp(80),'w'),0);assert.equal(moveLoss(cp(20),{kind:'mate',value:3},'w'),null);assert.equal(severity(200),'Large swing')});
test('reports validate and reject stale PGN',()=>{const r={signature:fingerprint('pgn'),engine:ENGINE,depth:10,at:1,positions:[cp(0)]};assert(validReport(r));assert(reportMatches(r,'pgn'));assert(!reportMatches(r,'another'));assert(!validReport({...r,positions:[{kind:'x'}]}));assert.deepEqual(migrate({...defaults(),engineReports:{g:r}}).engineReports.g,r);assert.throws(()=>migrate({...defaults(),engineReports:{g:{}}}));});
class FakeWorker{terminated=false;commands=[];postMessage(c){this.commands.push(c);if(c==='uci')queueMicrotask(()=>this.onmessage({data:'uciok'}));if(c==='isready')queueMicrotask(()=>this.onmessage({data:'readyok'}));if(c.startsWith('go'))queueMicrotask(()=>this.onmessage({data:'info depth 10 score cp 44 pv e2e4\nbestmove e2e4'}));}terminate(){this.terminated=true;}}
test('worker handshake, search and cleanup',async()=>{const w=new FakeWorker(),e=createEngine(w);await e.ready();const r=await e.evaluate('8/8/8/8/8/8/8/K6k w - - 0 1',10);assert.equal(r.value,44);assert.equal(r.best,'e2e4');assert(w.commands.includes('setoption name MultiPV value 1'));e.close();assert(w.terminated)});
test('cancellation rejects pending search and terminates',async()=>{const w=new FakeWorker(),e=createEngine(w);await e.ready();const p=e.evaluate('8/8/8/8/8/8/8/K6k w - - 0 1',10);e.close();await assert.rejects(p,/stopped/);assert(w.terminated)});
test('timeout terminates a hung worker',async()=>{const w=new FakeWorker();w.postMessage=()=>{};const e=createEngine(w,{timeout:5});await assert.rejects(e.ready(),/timed out/);assert(w.terminated)});

// CI installs dependencies; exercise the actual pinned engine using its Node UCI CLI.
import {existsSync} from 'node:fs';
import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
const cli='node_modules/stockfish/bin/stockfish-19-lite-single.js';
test('real Stockfish lite UCI smoke test',{timeout:65000},async t=>{
 if(!existsSync(cli)){if(process.env.CI)assert.fail('Stockfish package or engine binary missing');t.skip('Stockfish dependency not installed locally');return;}
 const child=spawn(process.execPath,[cli],{stdio:['pipe','pipe','pipe']});const lines=createInterface({input:child.stdout});
 const w={postMessage:m=>child.stdin.write(m+'\n'),terminate:()=>{lines.close();child.kill();}};
 lines.on('line',data=>w.onmessage?.({data}));child.on('error',e=>w.onerror?.(e));child.on('exit',(code)=>{if(code!==null&&code!==0)w.onerror?.({message:'Stockfish exited '+code});});child.stderr.resume();
 const e=createEngine(w,{timeout:30000});try{await e.ready();const r=await e.evaluate('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',8);assert.equal(r.kind,'cp');assert.ok(/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(r.best));assert.ok(r.depth>=8);}finally{e.close();}
});
