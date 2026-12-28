"""Endgame course regression on the built PWA under a Pages subpath, disconnected after install."""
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

    nav('Train','Endgame Course')
    expect(pane).to_contain_text('Silman’s Endgame Course')
    expect(combo('Course part').locator('option')).to_have_count(9)
    expect(combo('Endgame lesson').locator('option')).to_have_count(40)
    for part in range(1,10):
        combo('Course part').select_option(str(part))
        expect(pane.locator('.sc-path button[aria-pressed=true]')).to_have_text(str(part))
        btn('Last position').click()
    combo('Course part').select_option('3')
    combo('Endgame lesson').select_option('knight-net')
    choose('Test')
    play('d3c2','e2c1','c1b3')
    expect(pane).to_contain_text('3 / 3 independent decisions')
    saved()
    choose('Workbook')
    quiz=combo('Workbook position')
    expect(quiz.locator('option')).to_have_count(127)
    quiz.select_option('p4-12a')
    expect(combo('Course part')).to_have_value('4')
    expect(pane).not_to_contain_text('corner stalemate')
    play('d4g4')
    btn('Reveal solution').click()
    expect(pane).to_contain_text('corner stalemate')
    btn('Last position').click()
    btn('Review again').click()
    saved()
    widths('Workbook')
    btn('Next position').click()
    expect(quiz).to_have_value('p4-12b')
    btn('Review list · 1').click()
    expect(quiz).to_have_value('p4-12a')
    quiz.select_option('p9-40')
    btn('Reveal solution').click()
    btn('Last position').click()
    expect(pane).to_contain_text('cxd8=N+')
    btn('Solved').click()
    saved()
    print('PASS  Guided chapters, test, workbook moves, comparison boards, review queue, underpromotion and layouts',flush=True)
    btn('Solution · p. 463').click()
    reader=page.get_by_role('dialog',name='Book reader')
    expect(reader).to_be_visible()
    picker=reader.locator('input[type=file]')
    picker.set_input_files({'name':'wrong.pdf','mimeType':'application/pdf','buffer':b'%PDF-wrong'})
    expect(reader.get_by_role('alert')).to_contain_text('543-page')
    doc=os.environ.get('CHESS_BOOK')
    if doc:
        def rendered(n):
            expect(reader).to_contain_text('Printed p. '+str(n),timeout=30000)
            expect(reader.locator('canvas')).to_be_visible(timeout=25000)
            assert reader.locator('canvas').evaluate('c=>c.width>700 && c.height>1000 && c.getContext("2d").getImageData(0,0,c.width,c.height).data.some((x,i)=>i%4===0&&x<110)')
        picker.set_input_files(doc)
        rendered(463)
        btn('Previous page').click()
        rendered(462)
        btn('Next page').click()
        rendered(463)
        reader.get_by_label('Jump to book section').select_option('105')
        rendered(91)
        reader.get_by_label('PDF page').fill('107')
        btn('Go').click()
        rendered(93)
        page.set_viewport_size({'width':360,'height':740})
        btn('Zoom in').click()
        btn('Zoom out').click()
        if os.environ.get('CHESS_QA_DIR'):
            page.screenshot(path=str(Path(os.environ['CHESS_QA_DIR'])/'Reader.png'))
        assert reader.evaluate('n=>n.scrollWidth<=n.clientWidth+1')
        expect(reader).to_contain_text('Saved on this device')
    page.keyboard.press('Escape')
    expect(reader).not_to_be_visible()
    page.reload()
    nav('Train','Endgame Course')
    expect(quiz).to_have_value('p9-40')
    expect(pane).to_contain_text('Marked solved')
    if doc:
        btn('Read p. 463').click()
        rendered(463)
        btn('Remove PDF').click()
        expect(picker).to_be_visible()
        btn('Close reader').click()
        print('PASS  Private scan, page mapping, zoom, offline persistence and removal',flush=True)
    data=backup()
    assert data['practice']['workbook']=={'p4-12a':'retry','p9-40':'solved'}
    assert len(json.dumps(data))<1_000_000
    assert data['practice']['attempts'][0]['id']=='knight-net'
    restore(data)
    nav('Train','Endgame Course')
    expect(pane).to_contain_text('1 / 127 positions solved')
    assert not errors,errors
    print('PASS  Workbook and guided progress round trip without PDF bytes',flush=True)


if __name__=='__main__':
    with host() as url, sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'),headless=True)
        context=browser.new_context(viewport={'width':1440,'height':975},reduced_motion='reduce')
        page=context.new_page()
        try:
            check(page,context,url)
        finally:
            browser.close()
