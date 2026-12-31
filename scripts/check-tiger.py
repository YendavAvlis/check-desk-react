"""Run after npm run build. All scores and backups use a fresh Chromium profile."""
import json
import os
from pathlib import Path
import runpy
from playwright.sync_api import expect, sync_playwright

host = runpy.run_path(str(Path(__file__).with_name('check-tal.py')))['host']
title = 'The Modern Tiger'


def check(page, context, url):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('dialog', lambda d: d.accept())
    page.set_default_timeout(10000)
    page.goto(url)
    page.evaluate("async () => { await navigator.serviceWorker.ready }")
    context.set_offline(True)
    page.reload()
    strip = page.locator('.pwa-strip')
    expect(strip).to_contain_text('Offline')
    pane = page.locator('.op-practice')
    board = pane.locator('.op-board')
    family = pane.locator('.op-pickers select').first
    chapter = pane.get_by_role('combobox', name='Chapter')

    def button(name):
        return page.get_by_role('button', name=name, exact=True)

    def nav(group, name):
        page.set_viewport_size({'width': 1440, 'height': 980})
        item = page.locator('.gm-sidebar').get_by_role('button', name=name, exact=True)
        if not item.is_visible():
            page.get_by_title(group, exact=True).click()
        item.click()

    def play(moves):
        for move in moves.split():
            for sq in (move[:2], move[2:]):
                board.locator(f'[data-cell="{sq}"]').tap()

    def widths():
        for w in (320, 393, 768, 1440):
            page.set_viewport_size({'width': w, 'height': 900})
            bounds = pane.evaluate("""p => {
                const b = p.querySelector('.board');
                return [document.documentElement.scrollWidth - innerWidth, p.scrollWidth - p.clientWidth,
                    Math.abs(b.offsetWidth - b.offsetHeight), 240 - b.offsetWidth,
                    ...[...p.querySelectorAll('.op-board button')].map(e => e.scrollWidth-e.clientWidth)];
            }""")
            assert max(bounds) <= 1, (w, bounds)

    button('Search workspace').click()
    search = page.locator('.gm-command')
    for term in ('Tiger', 'Averbakh', 'Hippopotamus'):
        search.get_by_role('textbox').fill(term)
        expect(search.get_by_role('button', name=title, exact=True)).to_be_visible()
    search.get_by_role('button', name=title, exact=True).click()
    expect(family).to_have_value('tiger')
    expect(chapter.locator('option')).to_have_count(12)
    expect(board.locator('[data-cell]').first).to_have_attribute('data-cell', 'h1')
    widths()
    for i in range(1,13):
        chapter.select_option(str(i))
        expect(pane.locator('.op-info')).to_contain_text(f'Chapter {i} / 12')
    chapter.select_option('11')
    pane.locator('.op-list').get_by_text('Grand Prix · f4 without d4').click()
    button('d6').click()
    expect(board).to_contain_text('Try again.')
    button('c5').click()
    expect(board).to_contain_text('Correct.')
    button('Replay line').click()
    button('Compare Grand Prix move order').click()
    button('Last position').click()
    expect(board).to_contain_text('6/6 plies')
    button('Back to question').click()
    print('PASS  Offline chapters, search, replay and comparison')
    page.set_viewport_size({'width': 393, 'height': 860})
    button('Practice from move 3').click()
    play('c7c5')
    expect(board).to_contain_text('Key position complete')
    button('Try full line').click()
    play('g7g6 f8g7 c7c5')
    expect(board).to_contain_text('Perfect recall!')
    button('Save attempt & schedule review').click()
    expect(strip).to_contain_text('Saved locally')
    button('Add chapter 11 to repertoire').click()
    expect(button('Add chapter 11 to repertoire')).to_be_disabled()
    button('Add 58 lines to repertoire').click()
    expect(button('All lines in repertoire')).to_be_disabled()
    expect(strip).to_contain_text('Saved locally')
    button('Mix replies').click()
    pool = page.get_by_label('Opening pool')
    expect(pool).to_have_value('tiger')
    pool.select_option('tiger-averbakh')
    expect(page.locator('.at-mastery progress')).to_have_count(6)
    nav('Workspace', 'Settings & backups')
    with page.expect_download() as out:
        button('Export JSON backup').click()
    data = json.loads(out.value.path().read_text())
    entry, = [item for item in data['repertoire'] if item['name'] == 'Modern Defence']
    assert len(entry['variants']) == 63 and entry['line'].endswith('c5')
    assert entry['training']['main']['perfect'] == 1
    page.get_by_label('Restore Chess Desk JSON backup').set_input_files({
        'name': 'practice.json', 'mimeType': 'application/json', 'buffer': json.dumps(data).encode()})
    expect(page.get_by_text('Backup restored and verified in IndexedDB.', exact=True)).to_be_visible()
    page.reload()
    nav('Train', 'Opening repertoire')
    page.locator('.op-shortcuts').get_by_text(title, exact=True).click()
    chapter.select_option('11')
    pane.locator('.op-list').get_by_text('Grand Prix · f4 without d4').click()
    expect(pane).to_contain_text('1 perfect / 1 saved')
    expect(pane).to_contain_text('1 / 64 practiced')
    button('In repertoire').click()
    expect(page.locator('.rep-tree svg')).to_be_visible()
    assert not errors, errors
    print('PASS  Touch, chapter save, full review, mixed replies, restored score and D3 tree')


if __name__ == '__main__':
    with host() as url, sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM'), headless=True)
        ctx = browser.new_context(viewport={'width': 1440, 'height': 980}, has_touch=True, reduced_motion='reduce')
        check(ctx.new_page(), ctx, url)
        browser.close()
