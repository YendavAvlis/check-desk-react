"""Chromium regression checks for the adaptive trainer, analytics and sparring.
Serve the production app under a subpath. All test data lives in a temporary profile.
"""
import json
import os
import runpy
import subprocess
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

host = runpy.run_path(str(Path(__file__).with_name('check-tal.py')))['host']


def example_backup():
    script = """
    import {defaults} from './src/model.mjs';
    import {ENGINE,fingerprint} from './src/engine-model.mjs';
    const s=defaults(); delete s.adaptive;
    const lines=['1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. h3','1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. h3',
      '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. b4 Bxb4 5. c3 Ba5 6. d4',
      '1. e4 c5 2. Nf3 d6 3. d4 cxd4','1. e4 c6 2. d4 d5 3. Nc3 dxe4',
      '1. d4 Nf6 2. c4 e6 3. Nc3 Bb4 4. e3 O-O'];
    s.games=lines.map((pgn,i)=>{
      const id='demo-'+i;
      if(i<2)s.engineReports[id]={engine:ENGINE,signature:fingerprint(pgn),depth:10,at:Date.now(),
        positions:[0,0,0,0,0,0,30,-70].map((value,j)=>({kind:'cp',value,depth:10,pv:j===6?['c2c3']:[]}))};
      return {id,pgn,opponent:'Practice '+(i+1),end:Math.floor(Date.now()/1000)-i*100,
        mode:i>3?'blitz':'rapid',color:i>2?'Black':'White',result:['win','loss','win','draw','win','loss'][i],
        rating:null,oppRating:null,time:'600',eco:'',accuracy:null,opening:'Unclassified'};
    });
    console.log(JSON.stringify(s));
    """
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',script],
                                               cwd=Path(__file__).resolve().parents[1]))


def check(page, context, url):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('dialog', lambda d: d.accept())
    page.set_default_timeout(9000)
    page.goto(url)
    page.wait_for_function("navigator.serviceWorker.controller !== null || document.body.innerText.includes('Offline cache prepared')", timeout=45000)
    page.evaluate("async () => { await navigator.serviceWorker.ready }")
    context.set_offline(True)
    page.reload()
    expect(page.locator('.pwa-strip')).to_contain_text('Offline')
    pane = page.locator('.at-page')

    def button(name):
        return pane.get_by_role('button',name=name,exact=True)

    def choose(name):
        pane.locator('.uc-face').get_by_text(name,exact=True).click()

    def nav(group,title):
        page.set_viewport_size({'width':1440,'height':980})
        entry=page.locator('.gm-sidebar').get_by_role('button',name=title,exact=True)
        if not entry.is_visible():
            page.get_by_title(group,exact=True).click()
        entry.click()

    def play(*moves):
        for m in moves:
            for sq in [m[:2],m[2:]]:
                pane.locator('[data-cell="'+sq+'"]').click()

    def saved():
        expect(page.locator('.pwa-strip')).to_contain_text('Saved locally')

    def backup():
        nav('Workspace','Settings & backups')
        with page.expect_download() as download:
            page.get_by_role('button',name='Export JSON backup',exact=True).click()
        return json.loads(download.value.path().read_text())

    def restore(data):
        page.get_by_label('Restore Chess Desk JSON backup').set_input_files({
            'name':'fixture.json','mimeType':'application/json','buffer':json.dumps(data).encode()})
        expect(page.get_by_text('Backup restored and verified in IndexedDB.',exact=True)).to_be_visible()
        saved()
        page.reload()

    def widths(state):
        for width in [320,393,768,910,1024,1440]:
            page.set_viewport_size({'width':width,'height':975})
            page.wait_for_timeout(70)
            issues=page.evaluate("""() => {
              const nodes=document.querySelectorAll('.at-page,.at-page .card,.at-page .board,.at-page .at-rank');
              return [document.documentElement.scrollWidth-innerWidth,...Array.from(nodes).map(n=>
                Math.max(n.scrollWidth-n.offsetWidth,n.matches('.board')?Math.abs(n.offsetWidth-n.offsetHeight):0))];
            }""")
            assert max(issues)<=1,(state,width,issues)
            if state=='Results':
                row=pane.locator('.at-rank').first
                expect(row).to_have_css('display','grid')
                if width<=393:
                    bar=row.locator('.at-bar').bounding_box()
                    assert bar['width']>row.bounding_box()['width']*.85,(width,bar)
            if os.environ.get('CHESS_QA_DIR') and width in (393,1440):
                page.screenshot(path=str(Path(os.environ['CHESS_QA_DIR'])/(state+str(width)+'.png')),
                                animations='disabled')

    page.set_viewport_size({'width':393,'height':870})
    page.locator('.gm-mobile').get_by_role('button',name='Train',exact=True).click()
    page.locator('.gm-sheet').get_by_role('button',name='Adaptive openings',exact=True).click()
    expect(pane).to_contain_text('Variation hidden')
    expect(pane.locator('.at-mastery progress')).to_have_count(21)
    widths('Mixed')
    play('d2d4')
    expect(pane).to_contain_text('White evaluation',timeout=30000)
    expect(pane).to_contain_text('Outside the line')
    button('Retry position').click()
    play('e2e4','g1f3','f1c4')
    expect(pane).to_contain_text('White to move · 4')
    button('Reveal hint').click()
    expect(pane).to_contain_text('Book choices')
    button('Reveal names · 1 hint').click()
    expect(pane).to_contain_text('2 hints')
    # Complete a randomly chosen branch without revealing its name.
    moves_script = """
    import {Chess} from 'chess.js';
    import {poolRows,moveText} from './src/adaptive-book.mjs';
    const moves={};
    for(const row of poolRows('italian-mix',new Map())) {
      const board=new Chess();
      row.moves.forEach((move,i)=>{
        const m=board.move(move);
        if(i%2===0) moves[moveText(row.moves.slice(0,i))||'Starting position']=m.lan;
      });
    }
    console.log(JSON.stringify(moves));
    """
    choices=json.loads(subprocess.check_output(['node','--input-type=module','-e',moves_script],
                                                 cwd=Path(__file__).resolve().parents[1]))
    button('New round').click()
    for _ in range(20):
        if button('Save attempt & schedule review').count():
            break
        play(choices[pane.locator('.at-notation').first.inner_text()])
    button('Save attempt & schedule review').click()
    expect(pane).to_contain_text('20% mastery')
    saved()
    pane.get_by_label('Opening pool').select_option('black-mix')
    expect(pane.locator('[data-cell]').first).to_have_attribute('data-cell','h1')
    expect(pane.locator('.at-mastery progress')).to_have_count(28)
    expect(pane).to_contain_text('Black to move')
    choose('Traps & refutations')
    play('d8g5','g5g2','g2e4','d4f3')
    expect(pane).to_contain_text('Clean solution!')
    expect(pane).to_contain_text('How to avoid it')
    button('Play the other side').click()
    play('f3d4','e1g1')
    expect(pane).to_contain_text('Clean solution!')
    saved()
    widths('Trap')
    button('Continue against Stockfish').click()
    expect(pane).to_contain_text('The poisoned e5 pawn')
    expect(pane.locator('.at-board [data-cell="g1"] .piece-art')).to_have_count(1)
    pane.get_by_label('Difficulty').select_option('club')
    button('Start sparring').click()
    expect(pane).to_contain_text('Your move · White',timeout=30000)
    button('Finish & review').click()
    expect(pane).to_contain_text('before you made a move')
    button('New session').click()
    button('Reset position').click()
    choose('Tal style')
    print('PASS  Offline routing, hidden lines, White and Black pools, alternative evaluation, both trap roles, castling and handoff',flush=True)

    button('Start sparring').click()
    play('e2e4')
    expect(pane).to_contain_text('Your move · White',timeout=20000)
    button('Take back').click()
    expect(pane).to_contain_text('Starting position')
    play('d2d4')
    expect(pane).to_contain_text('Your move · White',timeout=20000)
    saved()
    widths('Sparring')
    page.reload()
    nav('Train','Tal sparring')
    expect(button('Resume game')).to_be_visible()
    button('Resume game').click()
    expect(pane).to_contain_text('Your move · White')
    button('Flip board').click()
    expect(pane.locator('[data-cell]').first).to_have_attribute('data-cell','h1')
    button('Finish & review').click()
    expect(pane).to_contain_text('Your move · d4',timeout=30000)
    button('Show line on board').click()
    expect(pane).to_contain_text('Candidate line')
    button('Return to decision').click()
    with page.expect_download() as pgn:
        button('Export PGN').click()
    assert '1. d4' in pgn.value.path().read_text()
    widths('Comparison')
    button('Retry this position').click()
    button('Resign').click()
    button('Confirm resignation').click()
    expect(pane).to_contain_text('Resignation · 0-1')
    button('New session').click()
    choose('Black')
    button('Start sparring').click()
    expect(pane).to_contain_text('Your move · Black',timeout=20000)
    button('Pause').click()
    saved()
    first=backup()
    assert len(first['adaptive']['history'])==3
    assert first['adaptive']['match']['color']=='Black'
    assert not first['games']
    assert len(first['adaptive']['practice'])==2
    print('PASS  Real MultiPV replies, takeback, paused reload, post-game comparison, replay, PGN and resignation',flush=True)

    old=example_backup()
    restore(old)
    nav('Insights','Opening performance')
    expect(pane).to_contain_text('8 measured moves',timeout=20000)
    expect(pane.locator('.at-bar svg')).to_have_count(5)
    expect(pane).to_contain_text('4. h3')
    expect(pane).to_contain_text('75%')
    expect(pane).to_contain_text('2 games')
    widths('Results')
    pane.get_by_label('Minimum games').select_option('2')
    expect(pane.locator('.at-bar svg')).to_have_count(1)
    pane.get_by_label('Minimum games').select_option('1')
    pane.get_by_role('combobox',name='Side',exact=True).select_option('Black')
    expect(pane.locator('.at-bar svg')).to_have_count(3)
    pane.get_by_role('combobox',name='Side',exact=True).select_option('all')
    pane.locator('.at-rank').filter(has_text='Italian Game').click()
    expect(button('All openings')).to_be_visible()
    pane.locator('.at-history .at-row').first.click()
    expect(pane).to_contain_text('Find the move from your Stockfish report.')
    play('b2b4')
    expect(pane).to_contain_text('outside this target')
    play('c2c3')
    expect(pane).to_contain_text('Matched c3')
    saved()
    widths('Exercise')
    button('Opening report').click()
    button('All openings').click()
    pane.get_by_label('Scan depth').select_option('8')
    button('Analyse next game').click()
    expect(pane).to_contain_text('Saved 1 opening report.',timeout=60000)
    saved()
    pane.locator('button').filter(has_text='Analyse next 3 games').click()
    button('Stop scan').click()
    expect(pane).to_contain_text('Scan stopped')
    result=backup()
    assert result['games']==old['games']
    assert len(result['engineReports'])==3
    assert result['engineReports']['demo-0']==old['engineReports']['demo-0']
    assert len(result['engineReports']['demo-2']['positions'])==12
    assert list(result['adaptive']['practice'].values())[0]['clean']==0
    restore(result)
    nav('Insights','Opening performance')
    expect(pane).to_contain_text('0 clean / 1 attempt',timeout=12000)
    pane.get_by_label('Scan depth').select_option('8')
    button('Analyse next 3 games').click()
    expect(pane).to_contain_text('Saved 3 opening reports.',timeout=60000)
    saved()
    scanned=backup()
    assert len(scanned['engineReports'])==6
    assert all(scanned['engineReports'][k]==v for k,v in result['engineReports'].items())
    assert not errors,errors
    print('PASS  Legacy import, D3 results, filters, recurring mistakes, correction, real opening scan, cancellation and JSON restore',flush=True)
    print('PASS  36 layouts at six screen widths with the network disconnected',flush=True)


if __name__=='__main__':
    with host() as url, sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'),headless=True)
        context=browser.new_context(viewport={'width':1440,'height':975},reduced_motion='reduce')
        page=context.new_page()
        try:
            check(page,context,url)
        finally:
            browser.close()
