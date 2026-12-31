"""Exercise Chess Desk's Pirc course in an isolated browser after going offline."""
import json
import os
from pathlib import Path
import runpy
import subprocess

from playwright.sync_api import expect, sync_playwright

host = runpy.run_path(str(Path(__file__).with_name('check-tal.py')))['host']


def lessons():
    script = """
    import { Chess } from 'chess.js';
    import { pircBook } from './src/pirc-book.mjs';
    console.log(JSON.stringify(pircBook.lines.map(l => {
        const board = new Chess();
        board.loadPgn(l.replayLine || l.line, {strict:true});
        return {...l, plies: board.history().length};
    })));
    """
    return json.loads(subprocess.check_output(
        ['node', '--input-type=module', '-e', script], cwd=Path(__file__).resolve().parents[1]))


def check(page, context, url):
    errors = []
    page.set_default_timeout(8000)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('dialog', lambda d: d.accept())
    page.goto(url)
    page.wait_for_function("""navigator.serviceWorker.controller !== null ||
        document.body.innerText.includes('Offline cache prepared')""", timeout=45000)
    page.evaluate("async () => { await navigator.serviceWorker.ready }")
    context.set_offline(True)
    page.reload()
    strip = page.locator('.pwa-strip')
    expect(strip).to_contain_text('Offline')
    pane = page.locator('.op-practice')

    def button(name):
        return page.get_by_role('button', name=name, exact=True)

    def nav(group, label):
        page.set_viewport_size({'width': 1440, 'height': 980})
        entry = page.locator('.gm-sidebar').get_by_role('button', name=label, exact=True)
        if not entry.is_visible():
            page.get_by_title(group, exact=True).click()
        entry.click()

    def export():
        nav('Workspace', 'Settings & backups')
        with page.expect_download() as out:
            button('Export JSON backup').click()
        return json.loads(out.value.path().read_text())

    def play(moves, board):
        for move in moves.split():
            for square in [move[:2], move[2:]]:
                page.locator(f'{board} [data-cell="{square}"]').click()

    def layout(tag):
        for width in [320, 393, 768, 1440]:
            page.set_viewport_size({'width': width, 'height': 910})
            bounds = pane.evaluate("""p => {
                const b = p.querySelector('.board');
                return [document.documentElement.scrollWidth-innerWidth, p.scrollWidth-p.clientWidth,
                    Math.abs(b.offsetWidth-b.offsetHeight), 240-b.offsetWidth];
            }""")
            assert max(bounds) <= 1, (tag, width, bounds)
            if os.environ.get('CHESS_QA_DIR') and width in [393, 1440]:
                page.screenshot(path=str(Path(os.environ['CHESS_QA_DIR'])/f'{tag}{width}.png'), animations='disabled')

    initial = export()
    button('Search workspace').click()
    search = page.locator('.gm-command')
    search.get_by_role('textbox').fill('Pirc Defense')
    search.get_by_role('button', name='Pirc Defence', exact=True).click()
    family = pane.locator('.op-pickers select').first
    variation = pane.locator('.op-pickers select').last
    chapter = pane.get_by_role('combobox', name='Chapter')
    expect(family).to_have_value('pirc')
    expect(chapter.locator('option')).to_have_count(6)
    expect(variation.locator('option')).to_have_count(18)
    expect(pane.locator('.op-board [data-cell]').first).to_have_attribute('data-cell', 'h1')
    layout('PircIntro')
    button('Compare the Modern move order').click()
    expect(family).to_have_value('modern')
    expect(pane).to_contain_text('Classical · A route into the Pirc')
    button('Study the Pirc move order').click()
    expect(family).to_have_value('pirc')
    print('PASS  Offline search, Black orientation, four widths and Modern cross-links')

    total = 0
    for i, line in enumerate(lessons()):
        if i == 0 or line['chapter'] != previous:
            chapter.select_option(str(line['chapter']))
        else:
            variation.select_option(str(i))
        previous = line['chapter']
        expect(variation).to_have_value(str(i))
        expect(pane.locator('.op-info a')).to_have_attribute('href', line['url'])
        for j, step in enumerate([line, *line.get('followUps', [])]):
            if j:
                button('Next decision').click()
            expect(pane.locator('#modern-prompt')).to_have_text(step['question'])
            choices = pane.locator('.modern-answers button')
            choices.nth(1-step['answer']).focus()
            page.keyboard.press('Enter')
            expect(pane.locator('.modern-question [role=status]')).to_contain_text(step['explain'])
            expect(button('Next decision')).to_have_count(0)
            choices.nth(step['answer']).click()
            expect(pane.locator('.modern-question [role=status]')).to_contain_text(step['feedback'])
            total += 1
        if i == 4:
            layout('PircPromotion')
        button('Replay line').click()
        button('Last position').click()
        expect(pane).to_contain_text(f"{line['plies']}/{line['plies']} plies")
        button('Back to question').click()
    assert total == 46
    print('PASS  46 correct and incorrect answers, 18 complete replays and source links')

    button('Return to first lesson').click()
    expect(variation).to_have_value('0')
    pane.locator('.uc-face').get_by_text('Full line', exact=True).click()
    play('d7d6 g8f6 g7g6 f8g7', '.op-board')
    expect(pane).to_contain_text('Perfect recall!')
    button('Save attempt & schedule review').click()
    expect(strip).to_contain_text('Saved locally')
    button('Add 17 lines to repertoire').click()
    expect(button('All lines in repertoire')).to_be_disabled()
    expect(strip).to_contain_text('Saved locally')
    button('Mix replies').click()
    adaptive = page.locator('.at-page')
    pool = adaptive.get_by_label('Opening pool')
    expect(pool).to_have_value('pirc')
    for label, count in [('pirc',18), ('pirc-classical',4), ('pirc-150',3),
                         ('pirc-austrian',5), ('pirc-chinese',4), ('pirc-bc4',2)]:
        pool.select_option(label)
        expect(adaptive.locator('.at-mastery progress')).to_have_count(count)
    adaptive.locator('.uc-face').get_by_text('Traps & refutations', exact=True).click()
    adaptive.locator('.at-controls select').select_option(label='Pirc Defence · The knight escapes')
    for role, moves in [('Punish', 'f6e4 d5e4'), ('Avoid', 'e4e5 c3e4')]:
        adaptive.locator('.uc-face').get_by_text(role, exact=True).click()
        play(moves, '.at-board')
        expect(adaptive.locator('.at-board')).to_contain_text('Clean solution!')
        expect(strip).to_contain_text('Saved locally')
    page.reload()
    final = export()
    assert final['repertoire'][:-1] == initial['repertoire']
    entry = final['repertoire'][-1]
    assert entry['name'] == 'Pirc Defence' and len(entry['variants']) == 17
    assert entry['training']['main']['perfect'] == 1
    assert len([k for k in final['adaptive']['practice'] if k.startswith('trap-pirc-')]) == 2
    page.get_by_label('Restore Chess Desk JSON backup').set_input_files({
        'name': 'pirc.json', 'mimeType': 'application/json', 'buffer': json.dumps(final).encode()})
    expect(page.get_by_text('Backup restored and verified in IndexedDB.', exact=True)).to_be_visible()
    page.reload()
    nav('Train', 'Opening repertoire')
    page.locator('.op-shortcuts').get_by_text('Pirc Defence', exact=True).click()
    expect(pane).to_contain_text('1 perfect / 1 saved')
    expect(pane).to_contain_text('1 / 18 practiced')
    button('In repertoire').click()
    expect(page.locator('.rep-tree svg')).to_be_visible()
    assert not errors, errors
    print('PASS  Adaptive pools, both trap roles, JSON backup, progress and repertoire tree')


if __name__ == '__main__':
    with host() as url, sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM'), headless=True)
        ctx = browser.new_context(viewport={'width': 1440, 'height': 980}, reduced_motion='reduce')
        check(ctx.new_page(), ctx, url)
        browser.close()
