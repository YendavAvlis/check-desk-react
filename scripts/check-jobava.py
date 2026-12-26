"""Test Jobava lessons and persistence with Chromium offline after first load."""
import json
import os
from pathlib import Path
import runpy
from playwright.sync_api import expect, sync_playwright

helpers = runpy.run_path(str(Path(__file__).with_name('check-openings.py')))
host = helpers['host']


def check(page, context, url):
    errors = []
    page.set_default_timeout(10000)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('dialog', lambda d: d.accept())
    page.goto(url)
    page.wait_for_function("navigator.serviceWorker.controller !== null || document.body.innerText.includes('Offline cache prepared')", timeout=45000)
    page.evaluate("async () => { await navigator.serviceWorker.ready }")
    context.set_offline(True)
    page.reload()
    strip = page.locator('.pwa-strip')
    expect(strip).to_contain_text('Offline')
    pane = page.locator('.op-practice')

    def button(name):
        return page.get_by_role('button', name=name, exact=True)

    def nav(group, label):
        page.set_viewport_size({'width':1440,'height':980})
        item=page.locator('.gm-sidebar').get_by_role('button',name=label,exact=True)
        if not item.is_visible():
            page.get_by_title(group,exact=True).click()
        item.click()

    def export():
        nav('Workspace','Settings & backups')
        with page.expect_download() as out:
            button('Export JSON backup').click()
        return json.loads(out.value.path().read_text())

    def play(moves,board='.op-board'):
        for move in moves.split():
            for square in [move[:2],move[2:]]:
                page.locator(f'{board} [data-cell="{square}"]').click()

    def layout(tag):
        for width in [320,393,768,910,1024,1440]:
            page.set_viewport_size({'width':width,'height':930})
            bounds=pane.evaluate("""p=>{
                const b=p.querySelector('.board');
                return [document.documentElement.scrollWidth-innerWidth,p.scrollWidth-p.clientWidth,
                    Math.abs(b.offsetWidth-b.offsetHeight),240-b.offsetWidth];
            }""")
            assert max(bounds)<=1, (tag,width,bounds)
            if os.environ.get('CHESS_QA_DIR') and width in [393,1440]:
                page.screenshot(path=str(Path(os.environ['CHESS_QA_DIR'])/f'{tag}{width}.png'),animations='disabled')

    initial=export()
    button('Search workspace').click()
    search=page.locator('.gm-command')
    search.get_by_role('textbox').fill('Rapport-Jobava')
    search.get_by_role('button',name='Jobava London System',exact=True).click()
    expect(pane.locator('.op-pickers select').first).to_have_value('jobava')
    expect(pane.locator('.op-info a')).to_have_attribute('href','https://lichess.org/study/u9MrHDFP/Xwh7ezhS')
    expect(pane).to_contain_text('White to move · After 4…e6')
    expect(pane.locator('.op-board [data-cell]').first).to_have_attribute('data-cell','a8')
    chapter=pane.get_by_role('combobox',name='Chapter')
    variation=pane.locator('.op-pickers select').last
    expect(chapter.locator('option')).to_have_count(8)
    expect(variation.locator('option')).to_have_count(24)
    expect(pane.locator('.op-list button')).to_have_count(3)
    layout('Jobava')
    button('Flip board').click()
    expect(pane.locator('.op-board [data-cell]').first).to_have_attribute('data-cell','h1')
    button('Flip board').click()
    button('Na4').focus()
    page.keyboard.press('Enter')
    expect(pane).to_contain_text('Try again.')
    expect(button('Next decision')).to_have_count(0)
    button('Nb5').click()
    expect(pane).to_contain_text('10.h4')
    button('Next decision').click()
    expect(pane).to_contain_text('White to move · After 10…Nd7')
    expect(pane).to_contain_text('Decision 2 of 3')
    button('Qh5').click()
    button('Next decision').click()
    expect(pane).to_contain_text('After 11…f5')
    button('Previous decision').click()
    expect(pane).to_contain_text('Decision 2 of 3')
    button('Qh5').click()
    button('Next decision').click()
    button('g4').click()
    expect(pane).to_contain_text('12.g4 challenges')
    layout('JobavaSolved')
    button('Replay line').click()
    button('Last position').click()
    expect(pane).to_contain_text('23/23 plies')
    button('Back to question').click()
    button('Practice from move 12').click()
    expect(pane).to_contain_text('White to move · 0/1')
    play('g2g4')
    expect(button('Save attempt & schedule review')).to_have_count(0)
    button('Try full line').click()
    play('d2d4 b1c3 c1f4 e2e3 c3b5 c2c3 f1d3 a2a4 g1f3 f3e5 d1h5 g2g4')
    expect(pane).to_contain_text('Perfect recall!')
    button('Save attempt & schedule review').click()
    expect(strip).to_contain_text('Saved locally')
    button('Add 23 lines to repertoire').click()
    expect(button('All lines in repertoire')).to_be_disabled()
    expect(pane).to_contain_text('1 / 24 practiced')
    pane.locator('.uc-face').get_by_text('Study',exact=True).click()
    chapter.select_option('8')
    expect(variation).to_have_value('21')
    expect(pane).to_contain_text('Nakamura')
    expect(button('Next decision')).to_have_count(0)
    button('Be2').click()
    button('Next lesson').click()
    expect(variation).to_have_value('22')
    print('PASS  Source, quiz, keyboard, three decisions, replay, key and full recall, six widths',flush=True)
    button('Mix replies').click()
    adaptive=page.locator('.at-page')
    pool=adaptive.get_by_label('Opening pool')
    expect(pool).to_have_value('jobava')
    for name,count in [('jobava',24),('jobava-centre',9),('jobava-bishop',6),('jobava-indian',6),('jobava-games',3)]:
        pool.select_option(name)
        expect(adaptive.locator('.at-mastery progress')).to_have_count(count)
    button('Reveal hint').click()
    expect(adaptive.locator('.at-board')).to_contain_text('Book choices · d4')
    play('d2d4','.at-board')
    expect(adaptive.locator('.at-board')).to_contain_text('Opponent played')
    adaptive.locator('.uc-face').get_by_text('Traps & refutations',exact=True).click()
    for name,attack,avoid in [('The queen raid','b2b4 c2c3 a1b1 b5c7','b8a6 f8e7'),
                              ('Recover the queen','c3b5 f4e5 d4e5 d1d5 b5c7 c7d5','a7a6 b8c6')]:
        adaptive.locator('.at-controls select').select_option(label='Jobava London · '+name)
        for role,moves in [('Punish',attack),('Avoid',avoid)]:
            adaptive.locator('.uc-face').get_by_text(role,exact=True).click()
            play(moves,'.at-board')
            expect(adaptive.locator('.at-board')).to_contain_text('Clean solution!')
            expect(strip).to_contain_text('Saved locally')
    page.reload()
    final=export()
    assert final['repertoire'][:-1]==initial['repertoire']
    entry=final['repertoire'][-1]
    assert entry['name']=='Jobava London System' and len(entry['variants'])==23
    assert entry['training']['main']['perfect']==1
    assert len([key for key in final['adaptive']['practice'] if key.startswith('trap-jobava-')])==4
    page.get_by_label('Restore Chess Desk JSON backup').set_input_files({
        'name':'jobava.json','mimeType':'application/json','buffer':json.dumps(final).encode()})
    expect(page.get_by_text('Backup restored and verified in IndexedDB.',exact=True)).to_be_visible()
    page.reload()
    nav('Train','Opening repertoire')
    page.locator('.op-shortcuts').get_by_text('Jobava London System',exact=True).click()
    expect(pane).to_contain_text('1 perfect / 1 saved')
    expect(pane).to_contain_text('1 / 24 practiced')
    button('In repertoire').click()
    expect(page.locator('.rep-tree svg')).to_be_visible()
    assert not errors,errors
    print('PASS  All reply groups, four trap roles, saved progress, JSON restore and D3 repertoire',flush=True)


if __name__=='__main__':
    with host() as url, sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'),headless=True)
        context=browser.new_context(viewport={'width':1440,'height':980},reduced_motion='reduce')
        check(context.new_page(),context,url)
        browser.close()
