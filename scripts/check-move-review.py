"""Run against the production PWA with Playwright and an isolated offline profile."""
import json
import os
import runpy
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

helpers = runpy.run_path(str(Path(__file__).with_name('check-development.py')))
host, fixture = helpers['host'], helpers['fixture']


def check(page, context, url):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('dialog', lambda d: d.accept())
    page.set_default_timeout(10000)
    page.goto(url)
    page.evaluate("async () => { await navigator.serviceWorker.ready }")
    context.set_offline(True)
    page.reload()
    expect(page.locator('.pwa-strip')).to_contain_text('Offline')

    def button(name):
        return page.get_by_role('button', name=name, exact=True)

    def nav(group, name):
        page.set_viewport_size({'width':1440,'height':950})
        entry=page.locator('.gm-sidebar').get_by_role('button',name=name,exact=True)
        if not entry.is_visible():
            page.get_by_title(group,exact=True).click()
        entry.click()

    nav('Workspace', 'Settings & backups')
    page.get_by_label('Restore Chess Desk JSON backup').set_input_files({
        'name':'test.json','mimeType':'application/json','buffer':json.dumps(fixture()).encode()})
    expect(page.get_by_text('Backup restored and verified in IndexedDB.',exact=True)).to_be_visible()
    page.reload()
    nav('Review','Stockfish analysis')
    selector=page.get_by_label('Select game',exact=True)
    selector.select_option('sample0')
    summary=page.locator('.mr-summary')
    expect(summary).to_be_visible()
    expect(summary.locator('.mr-counts button')).to_have_count(10)
    summary.locator('summary').click()
    expect(summary).to_contain_text('older reports')
    selector.select_option('short')
    expect(summary).to_have_count(0)
    page.get_by_label('Search depth',exact=True).select_option('10')
    button('Analyze game').click()
    expect(page.get_by_text('Analysis finished',exact=False)).to_be_visible(timeout=60000)
    expect(summary).to_contain_text('4 rated moves')
    button('White').click()
    expect(summary).to_contain_text('2 rated moves')
    summary.locator('button[data-grade="Blunder"]').click()
    button('2. g4').click()
    detail=page.locator('.mr-detail')
    expect(detail).to_contain_text('Blunder')
    expect(detail).to_contain_text('Compare')
    marker=page.locator('.mr-marker')
    expect(marker).to_be_visible()
    x = marker.bounding_box()['x']
    button('Flip').click()
    assert abs(marker.bounding_box()['x']-x)>10
    detail.locator('button').click()
    expect(detail).to_contain_text('1… e5')
    button('Next').click()
    expect(detail).to_contain_text('2. g4')
    button('Both').click()
    button('Next').click()
    expect(detail).to_contain_text('Qh4#')
    grade = detail.get_attribute('data-grade')
    assert grade in ('Best','Great'),grade
    expect(marker).to_have_text('!' if grade=='Great' else '★')
    expect(page.locator('.moves .mr-grade')).to_have_count(4)
    for w in (320,360,393,768,1024,1440):
        page.set_viewport_size({'width':w,'height':900})
        page.wait_for_timeout(150)
        info=page.evaluate("""() => [document.documentElement.scrollWidth-innerWidth,
            ...Array.from(document.querySelectorAll('.mr-summary,.mr-detail,.mr-counts button'),
              n=>n.scrollWidth-n.clientWidth)]""")
        assert max(info)<=1,(w,info)
        if os.environ.get('CHESS_QA_DIR') and w in (393,1440):
            for selector_name in ['.mr-summary','.mr-detail','.live-board-layout']:
                page.locator(selector_name).screenshot(path=str(Path(os.environ['CHESS_QA_DIR'])/(selector_name[1:]+str(w)+'.png')),animations='disabled')
    button('Save report').click()
    expect(page.get_by_text('Added to backup state',exact=False)).to_be_visible()
    page.reload()
    nav('Review','Stockfish analysis')
    selector.select_option('short')
    expect(summary).to_contain_text('4 rated moves')
    summary.locator(f'button[data-grade="{grade}"]').click()
    button('2… Qh4#').click()
    expect(detail).to_contain_text(grade)
    assert not errors, errors
    print('PASS  Real offline Stockfish, legacy grades, both colors, move links, flip, comparison, six widths, IndexedDB reload')


if __name__ == '__main__':
    with host() as url, sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'),headless=True)
        context=browser.new_context(viewport={'width':1440,'height':950},reduced_motion='reduce',has_touch=True)
        page=context.new_page()
        try:
            check(page, context, url)
        except Exception:
            print(page.locator('body').inner_text()[-1450:])
            raise
        finally:
            browser.close()
