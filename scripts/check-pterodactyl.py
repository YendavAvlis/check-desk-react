"""Run after npm run build. All scores and backups use a fresh Chromium profile."""
import json
import os
from pathlib import Path
import runpy
from playwright.sync_api import expect, sync_playwright

host = runpy.run_path(str(Path(__file__).with_name('check-tal.py')))['host']
title = 'Hyperaccelerated Pterodactyl'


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
    for term in ('Pterodactyl', 'Sicilian Defense', 'Maroczy Bind', 'Maróczy Bind',
                 'Rhamphorhynchus', 'Rhamporhynchus', 'Hyper-Accelerated'):
        search.get_by_role('textbox').fill(term)
        expect(search.get_by_role('button', name=title, exact=True)).to_be_visible()
    search.get_by_role('button', name=title, exact=True).click()
    expect(family).to_have_value('pterodactyl')
    expect(chapter.locator('option')).to_have_count(3)
    expect(board.locator('[data-cell]').first).to_have_attribute('data-cell', 'h1')
    widths()
    button('Compare Tal’s Dragon').click()
    expect(family).to_have_value('sicilian')
    expect(pane.locator('.op-info h2')).to_have_text('Dragon · Yugoslav Attack')
    button('Try the Pterodactyl').click()
    expect(family).to_have_value('pterodactyl')
    print('PASS  Search, Black orientation and two-way navigation to Tal’s Dragon')

    for i, (chapter_id, answers, size) in enumerate([
        ('K6nK5fGt', ['c5', 'g6', 'Bg7'], 6),
        ('4EqFB4tz', ['cxd4', 'Nc6'], 10),
        ('AyBsNXOs', ['Qa5+'], 9),
    ], 1):
        chapter.select_option(str(i))
        expect(pane.locator('.op-info a')).to_have_attribute('href', 'https://lichess.org/study/xx4SSf6K/' + chapter_id)
        for j, correct in enumerate(answers):
            if j:
                button('Next decision').click()
            buttons = board.locator('.modern-answers button')
            status = board.locator('.modern-question [role=status]')
            wrong = set()
            for choice in buttons.all():
                if choice.inner_text() == correct:
                    continue
                choice.press('Enter')
                expect(status).to_contain_text('Try again.')
                wrong.add(status.inner_text())
                expect(button('Next decision')).to_have_count(0)
            assert len(wrong) == 2
            button(correct).click()
            expect(status).to_contain_text('Correct.')
        button('Replay line').click()
        button('Last position').click()
        expect(board).to_contain_text(f'{size}/{size} plies')
        if i == 2:
            expect(board.locator('.moves [aria-current]')).to_have_text('Nc6')
            button('Compare Accelerated Dragon').click()
            expect(board).to_contain_text('0/10 plies')
            expect(board.get_by_text('Practice from move 5')).to_have_count(0)
            button('Last position').click()
            expect(board.locator('.moves [aria-current]')).to_have_text('Bg7')
            widths()
            button('Return to study line').click()
            expect(board).to_contain_text('0/10 plies')
            widths()
        if i == 3:
            expect(board.locator('.moves [aria-current]')).to_have_text('5. c3')
            expect(board.locator('[data-cell="c3"] img')).to_have_count(1)
        button('Back to question').click()
    print('PASS  Six questions, 12 distinct alternative responses, three chapter replays and the comparison')

    page.set_viewport_size({'width': 393, 'height': 860})
    button('Practice from move 4').click()
    play('d8c7')
    expect(board).to_contain_text('Qc7 is legal')
    expect(board).to_contain_text('0/1 recalled')
    button('Reveal hint').click()
    expect(board).to_contain_text('Qa5+ (d8 → a5)')
    button('Flip board').click()
    play('d8a5')
    expect(board).to_contain_text('Key position complete')
    button('Try full line').click()
    play('c7c5 g7g6 f8g7 d8a5')
    expect(board).to_contain_text('Perfect recall!')
    expect(board).to_contain_text('4 decisions')
    button('Save attempt & schedule review').click()
    expect(strip).to_contain_text('Saved locally')
    button('Add 2 lines to repertoire').click()
    expect(button('All lines in repertoire')).to_be_disabled()
    expect(strip).to_contain_text('Saved locally')
    button('Mix replies').click()
    pool = page.get_by_label('Opening pool')
    expect(pool).to_have_value('pterodactyl')
    expect(page.locator('.at-mastery progress')).to_have_count(3)
    pool.select_option('pterodactyl-replies')
    expect(page.locator('.at-mastery progress')).to_have_count(2)
    nav('Workspace', 'Settings & backups')
    with page.expect_download() as out:
        button('Export JSON backup').click()
    data = json.loads(out.value.path().read_text())
    entry, = [item for item in data['repertoire'] if item['name'] == title]
    assert len(entry['variants']) == 2 and entry['line'].endswith('Qa5+')
    assert entry['training']['main']['perfect'] == 1
    page.get_by_label('Restore Chess Desk JSON backup').set_input_files({
        'name': 'practice.json', 'mimeType': 'application/json', 'buffer': json.dumps(data).encode()})
    expect(page.get_by_text('Backup restored and verified in IndexedDB.', exact=True)).to_be_visible()
    page.reload()
    nav('Train', 'Opening repertoire')
    page.locator('.op-shortcuts').get_by_text(title, exact=True).click()
    chapter.select_option('3')
    expect(pane).to_contain_text('1 perfect / 1 saved')
    expect(pane).to_contain_text('1 / 3 practiced')
    button('In repertoire').click()
    expect(page.locator('.rep-tree svg')).to_be_visible()
    assert not errors, errors
    print('PASS  Touch, flipped board, wrong move, hint, full review, mixed replies, restored score and D3 tree')


if __name__ == '__main__':
    with host() as url, sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM'), headless=True)
        ctx = browser.new_context(viewport={'width': 1440, 'height': 980}, has_touch=True, reduced_motion='reduce')
        check(ctx.new_page(), ctx, url)
        browser.close()
