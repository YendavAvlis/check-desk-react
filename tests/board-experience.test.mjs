import test from 'node:test';import assert from 'node:assert/strict';import {mkdtemp,readFile,readdir,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';import {PIECE_SETS,PIECE_CODES,BOARD_THEMES,BOARD_DEFAULTS,normalizeBoardPrefs,piecePath,squareAt,dropChoices,effectiveDuration} from '../src/board-prefs.mjs';import {normalizePrefs} from '../src/ux-model.mjs';import {defaults,migrate} from '../src/model.mjs';import {prepare,validSvg,LICENSE_DOWNLOADS} from '../scripts/prepare-pieces.mjs';
test('all six board themes and 22 sets, exactly 264 asset paths',()=>{assert.equal(PIECE_SETS.length,22);assert.equal(BOARD_THEMES.length,6);const paths=PIECE_SETS.flatMap(set=>PIECE_CODES.map(code=>piecePath(set,code.toLowerCase())));assert.equal(new Set(paths).size,264);assert(paths.every(p=>p?.endsWith('.svg')));assert.equal(piecePath('../evil','wk'),null);assert.equal(piecePath('cburnett','wking'),null);assert.equal(piecePath('cburnett','xx'),null)});
test('requested default preferences and old board migration',()=>{assert.deepEqual(normalizeBoardPrefs(null),BOARD_DEFAULTS);assert.equal(normalizePrefs({board:'classic'}).board,'walnut');assert.equal(normalizePrefs({board:'sage'}).board,'sage');assert.equal(normalizePrefs({motion:'reduced'}).motion,'reduced')});
test('appearance preferences sanitize invalid settings and persist valid selections',()=>{assert.deepEqual(normalizeBoardPrefs({pieceSet:'bad',board:'bad',animationMs:1,sounds:'yes',volume:NaN}),BOARD_DEFAULTS);const p=normalizePrefs({pieceSet:'spatial',board:'royal',animationMs:250,sounds:false,volume:0,coordinates:false,shadows:false,drag:false});assert.deepEqual(normalizePrefs(JSON.parse(JSON.stringify(p))),p);assert.equal(normalizeBoardPrefs({volume:150}).volume,100);assert.equal(normalizeBoardPrefs({volume:-10}).volume,0)});
test('pointer coordinates map all 64 squares and flipped orientation',()=>{const r={left:40,top:30,width:320,height:320};for(let row=0;row<8;row++)for(let col=0;col<8;col++){const x=40+col*40+20,y=30+row*40+20;assert.equal(squareAt(x,y,r),'abcdefgh'[col]+(8-row));assert.equal(squareAt(x,y,r,true),'abcdefgh'[7-col]+(row+1))}});
test('drop outside board, zero bounds and origin cannot make a move',()=>{const r={left:40,top:30,width:320,height:320};assert.equal(squareAt(39,31,r),null);assert.equal(squareAt(360,350,r),null);assert.equal(squareAt(40,30,{...r,width:0}),null);assert.deepEqual(dropChoices([{from:'e2',to:'e4'}],'e2','e2'),[]);assert.deepEqual(dropChoices([{from:'e2',to:'e4'}],'e2','e5'),[])});
test('drag choices preserve legal moves including all four promotions',()=>{const m=['q','r','b','n'].map(promotion=>({from:'a7',to:'a8',promotion}));assert.deepEqual(dropChoices([...m,{from:'e2',to:'e4'}],'a7','a8'),m);assert.equal(dropChoices([{from:'e1',to:'g1'}],'e1','g1').length,1)});
test('reduced motion and instant animation take precedence',()=>{assert.equal(effectiveDuration({}),215);assert.equal(effectiveDuration({animationMs:250},true),0);assert.equal(effectiveDuration({motion:'reduced',animationMs:250}),0);assert.equal(effectiveDuration({animationMs:0}),0)});
test('appearance preferences do not modify IndexedDB backup schema',()=>{const s=defaults(),before=JSON.stringify(s);normalizePrefs({pieceSet:'fantasy',board:'marble',volume:75});assert.equal(JSON.stringify(s),before);assert.equal(migrate(JSON.parse(before)).version,2)});
test('SVG preparation rejects HTML and executable SVG',()=>{assert(validSvg('<svg xmlns="http://www.w3.org/2000/svg"><path/></svg>'));assert(!validSvg('<html>error</html>'));assert(!validSvg('<svg><script>alert(1)</script></svg>'))});

test('a clean checkout prepares all 264 SVGs and five license texts with zero HTTP requests', async t => {
  const outputRoot = await mkdtemp(join(tmpdir(), 'chess-art-test-'));
  t.after(() => rm(outputRoot, { recursive: true, force: true }));
  const network = t.mock.method(globalThis, 'fetch', async () => new Response('', {status: 503}));
  await prepare({outputRoot});
  for (const set of PIECE_SETS) {
    const dir = join(outputRoot, 'pieces', set);
    assert.equal((await readdir(dir)).length, 12);
    for (const code of PIECE_CODES) {
      const path = join(dir, code + '.svg');
      assert(validSvg(await readFile(path, 'utf8')), path);
    }
  }
  for (const [file,,validate] of LICENSE_DOWNLOADS) {
    assert(validate(await readFile(join(outputRoot, 'piece-licenses', file), 'utf8')), file);
  }
  await prepare({outputRoot});
  assert.equal(network.mock.callCount(), 0);
});
