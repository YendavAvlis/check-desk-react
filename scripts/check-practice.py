"""Practice regression on the built PWA under a Pages subpath, disconnected after install."""
import json
import os
import runpy
import subprocess
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

host = runpy.run_path(str(Path(__file__).with_name('check-tal.py')))['host']


def check(page, context, url):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('dialog', lambda d: d.accept())
    page.set_default_timeout(8000)
    page.goto(url)
    page.wait_for_function("navigator.serviceWorker.controller !== null || document.body.innerText.includes('Offline cache prepared')", timeout=45000)
    page.evaluate("async () => { await navigator.serviceWorker.ready }")
    context.set_offline(True)
    page.reload()
    expect(page.locator('.pwa-strip')).to_contain_text('Offline')
    pane=page.locator('.pc-page')

    def btn(name):
        return pane.get_by_role('button', name=name, exact=True)

    def combo(name):
        return pane.get_by_role('combobox',name=name,exact=True)

    def choose(value):
        pane.locator('.uc-face').get_by_text(value, exact=True).click()

    def saved():
        expect(page.locator('.pwa-strip')).to_contain_text('Saved locally')

    def nav(group,title):
        page.set_viewport_size({'width':1440,'height':980})
        entry=page.locator('.gm-sidebar').get_by_role('button', name=title, exact=True)
        if not entry.is_visible():
            page.get_by_title(group, exact=True).click()
        entry.click()

    def backup():
        nav('Workspace','Settings & backups')
        with page.expect_download() as download:
            page.get_by_role('button',name='Export JSON backup',exact=True).click()
        return json.loads(download.value.path().read_text())

    def restore(data):
        page.get_by_label('Restore Chess Desk JSON backup').set_input_files({
            'name':'practice.json','mimeType':'application/json','buffer':json.dumps(data).encode()})
        expect(page.get_by_text('Backup restored and verified in IndexedDB.',exact=True)).to_be_visible()
        saved()
        page.reload()

    def play(*moves):
        for m in moves:
            for sq in [m[:2],m[2:4]]:
                pane.locator('[data-cell="'+sq+'"]').click()

    def widths(name):
        for width in [320,393,768,910,1024,1440]:
            page.set_viewport_size({'width':width,'height':975})
            page.wait_for_timeout(80)
            issues=page.evaluate("""() => {
             const nodes=document.querySelectorAll('.pc-page,.pc-page .card,.pc-page .board,.pc-page .pc-task,.pc-page .pc-step,.pc-page .pc-grid,.pc-page .pc-evals');
             return [document.documentElement.scrollWidth-innerWidth,...Array.from(nodes).map(n=>
               Math.max(n.scrollWidth-n.offsetWidth,n.matches('.board')?Math.abs(n.offsetWidth-n.offsetHeight):0))];
            }""")
            if os.environ.get('CHESS_QA_DIR') and width in (320,393,1440):
                page.screenshot(path=str(Path(os.environ['CHESS_QA_DIR'])/(name+str(width)+'.png')), animations='disabled')
            assert max(issues)<=1,(name,width,issues)

    page.set_viewport_size({'width':393,'height':875})
    page.locator('.gm-mobile').get_by_role('button',name='Home',exact=True).click()
    page.locator('.gm-sheet').get_by_role('button',name='Daily coach',exact=True).click()
    expect(pane).to_contain_text('Session preview')
    expect(pane.locator('.pc-task')).to_have_count(3)
    combo('Focus').select_option('Endgames')
    expect(pane.locator('.pc-task').first).to_contain_text('rook ladder')
    combo('Focus').select_option('Automatic')
    widths('Daily')
    combo('Time available').select_option('10')
    btn('Start today’s plan').click()
    expect(pane).to_contain_text('0 / 2 completed')
    expect(pane.locator('.pc-bars svg')).to_have_count(7)
    saved()
    page.reload()
    nav('Home','Daily coach')
    btn('Continue training').click()
    expect(pane).to_contain_text('Greek Gift')
    widths('Calculate')
    btn('Hide position').click()
    expect(pane.locator('.board')).to_have_count(0)
    btn('Show position').click()
    expect(pane.locator('.board button')).to_have_count(0)
    area=pane.locator('textarea')
    area.fill('e4 e5 g4')
    btn('Visualise position').click()
    expect(pane).to_contain_text('illegal or ambiguous')
    area.fill('8. Bxh7+ Kxh7 9. Ng5+')
    btn('Visualise position').click()
    expect(pane).to_contain_text('Picture the final position')
    expect(pane.locator('[data-square="h7"]')).to_have_attribute('data-piece','bp')
    for title,value in [('Your first move','Check and capture'), ('Square h7','Black king'),
                        ('Square g5','White knight'),('Square g8','Empty')]:
        combo(title).select_option(value)
    btn('Check & compare').click()
    expect(pane).to_contain_text('4 / 4 correct')
    expect(pane).to_contain_text('White evaluation', timeout=45000)
    expect(pane.locator('button.pc-evals')).to_have_count(3)
    widths('Compare')
    choose('Stockfish')
    btn('Next move').click()
    expect(pane.locator('.pc-step')).to_contain_text('1 /')
    choose('Study line')
    btn('Last position').click()
    expect(pane.locator('[data-square="h7"]')).to_have_attribute('data-piece','bk')
    btn('Next position').click()
    combo('Line length').select_option('7')
    expect(pane).to_contain_text('7 moves')
    btn('Daily coach').click()
    expect(pane).to_contain_text('1 / 2 completed')
    print('PASS  Offline mobile coach, saved plan, hidden board, illegal input, four answers, real Stockfish comparison and playback',flush=True)

    btn('Continue training').click()
    expect(pane).to_contain_text('Recall the technique')
    choose('Study')
    widths('Study')
    btn('Next move').click()
    btn('Last position').click()
    expect(pane).to_contain_text('Rb8#')
    btn('Test yourself').click()
    play('a3a5')
    expect(pane).to_contain_text('differs from this lesson')
    btn('Hint').click()
    expect(pane).to_contain_text('Try Ra7')
    btn('Retry lesson').click()
    # Keyboard moves using the board's normal selection controls.
    a3=pane.locator('[data-cell="a3"]')
    a3.focus()
    page.keyboard.press('Enter')
    for _ in range(4):
        page.keyboard.press('ArrowUp')
    page.keyboard.press('Enter')
    play('b2b8')
    expect(pane).to_contain_text('2 / 2 independent decisions')
    saved()
    btn('Daily coach').click()
    expect(pane).to_contain_text('Today’s plan complete')
    expect(pane).to_contain_text('1 day in a row')
    pane.locator('textarea').fill('Look for checks before recapturing.')
    btn('Save reflection').click()
    saved()
    widths('Done')
    btn('Endgame Academy').click()
    combo('Endgame lesson').select_option('underpromotion')
    choose('Test')
    play('c7c8')
    pane.locator('.promotion-art button').filter(has_text='Promote to Q').click()
    expect(pane).to_contain_text('differs from this lesson')
    play('c7c8')
    pane.locator('.promotion-art button').filter(has_text='Promote to R').click()
    play('c8a8')
    expect(pane).to_contain_text('1 / 2 independent decisions')
    combo('Endgame lesson').select_option('square')
    expect(pane.locator('[data-cell]').first).to_have_attribute('data-cell','h1')
    play('e6d6','d6c6','c6b7')
    expect(pane).to_contain_text('3 / 3 independent decisions')
    print('PASS  Guided steps, keyboard moves, hints, underpromotion, Black defence, automatic credit and reflection',flush=True)

    combo('Endgame lesson').select_option('ladder')
    choose('Play')
    combo('Search depth').select_option('8')
    btn('Start endgame').click()
    play('a3a7')
    expect(pane).to_contain_text('Your move · White',timeout=30000)
    widths('Live')
    saved()
    page.reload()
    nav('Train','Endgame Academy')
    btn('Saved board · The rook ladder').click()
    expect(pane).to_contain_text('Game paused')
    btn('Resume endgame').click()
    btn('Take back').click()
    expect(pane).to_contain_text('Starting position')
    play('a3a7')
    expect(pane).to_contain_text('Your move · White',timeout=30000)
    play('b2b8')
    expect(pane).to_contain_text('Goal reached')
    saved()
    state=backup()
    p=state['practice']
    assert p['days'][0]['note'].startswith('Look for checks')
    assert len(p['attempts'])==5 and len(p['play']['moves'])==3
    assert all(t['done'] for t in p['days'][0]['tasks'])
    assert not state['games']
    restore(state)
    nav('Home','Daily coach')
    expect(pane).to_contain_text('Today’s plan complete')
    expect(pane.locator('textarea')).to_have_value('Look for checks before recapturing.')
    old=backup()
    assert old['practice']==p
    del old['practice']
    restore(old)
    nav('Home','Daily coach')
    expect(pane).to_contain_text('Session preview')
    # Exercise the same migration with a partial Stockfish report. Seeded values
    # isolate the recommendation logic from the live comparison already tested.
    old['games']=[dict(id='test',end=1700000000,mode='rapid',color='White',opponent='Test opponent',
                       result='loss',opening='Test game',pgn='1. d4 d5 2. c4 e6',time='600',eco='',
                       rating=None,oppRating=None,accuracy=None)]
    report_script="""
    import {ENGINE,fingerprint} from './src/engine-model.mjs';
    console.log(JSON.stringify({engine:ENGINE,signature:fingerprint(process.argv[1]),depth:10,at:Date.now(),
      positions:[{kind:'cp',value:40,depth:10,pv:['e2e4','e7e5','g1f3','b8c6']},
                 {kind:'cp',value:-100,depth:10,pv:[]}]}));
    """
    old['engineReports']['test']=json.loads(subprocess.check_output(
        ['node','--input-type=module','-e',report_script,old['games'][0]['pgn']],
        cwd=Path(__file__).resolve().parents[1]))
    nav('Workspace','Settings & backups')
    restore(old)
    nav('Home','Daily coach')
    expect(pane.locator('.pc-task').first).to_contain_text('140 cp')
    btn('Start today’s plan').click()
    btn('Continue training').click()
    expect(pane).to_contain_text('Revisit this decision')
    btn('Hint').click()
    btn('Fill in study line').click()
    expect(pane.locator('textarea')).to_have_value('e4 e5 Nf3')
    btn('Visualise position').click()
    for title,value in [('Your first move','Neither'),('Square e4','White pawn'),
                        ('Square f3','White knight'),('Square e7','Empty')]:
        combo(title).select_option(value)
    btn('Check & compare').click()
    expect(pane).to_contain_text('With hint')
    expect(pane).to_contain_text('4 / 4 correct')
    btn('Daily coach').click()
    expect(pane).to_contain_text('1 / 3 completed')
    saved()
    result=backup()
    assert result['games']==old['games'] and result['engineReports']==old['engineReports']
    assert result['practice']['attempts'][0]['assisted']
    print('PASS  Imported game to personalised line, assisted scoring, coach credit and intact original report',flush=True)
    assert not errors,errors
    print('PASS  Live play, resume, takeback, checkmate, v6.3 and v6.6 backups, 36 offline layouts',flush=True)


if __name__=='__main__':
    with host() as url, sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'),headless=True)
        context=browser.new_context(viewport={'width':1440,'height':975},reduced_motion='reduce')
        page=context.new_page()
        try:
            check(page,context,url)
        finally:
            browser.close()
