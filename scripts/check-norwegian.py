"""Norwegian Rat regression. After the production build, run in an isolated Chromium profile."""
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
    import { norwegianBook } from './src/norwegian-book.mjs';
    console.log(JSON.stringify(norwegianBook.lines.map(l => {
        const board = new Chess();
        board.loadPgn(l.replayLine || l.line, {strict:true});
        return {...l, plies: board.history().length};
    })));
    """
    return json.loads(subprocess.check_output(
        ['node', '--input-type=module', '-e', script], cwd=Path(__file__).resolve().parents[1]))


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
    family = pane.locator('.op-pickers select').first
    variation = pane.locator('.op-pickers select').last
    chapter = pane.get_by_role('combobox', name='Chapter')

    def button(name):
        return page.get_by_role('button', name=name, exact=True)

    def nav(group, label):
        page.set_viewport_size({'width': 1440, 'height': 980})
        entry = page.locator('.gm-sidebar').get_by_role('button', name=label, exact=True)
        if not entry.is_visible():
            page.get_by_title(group, exact=True).click()
        entry.click()

    def backup():
        nav('Workspace', 'Settings & backups')
        with page.expect_download() as out:
            button('Export JSON backup').click()
        return json.loads(out.value.path().read_text())

    def layout():
        for width in [320, 393, 768, 1440]:
            page.set_viewport_size({'width': width, 'height': 900})
            bounds = pane.evaluate("""p => {
                const b = p.querySelector('.board');
                return [document.documentElement.scrollWidth-innerWidth, p.scrollWidth-p.clientWidth,
                    Math.abs(b.offsetWidth-b.offsetHeight), 240-b.offsetWidth];
            }""")
            assert max(bounds) <= 1, (width, bounds)

    initial = backup()
    button('Search workspace').click()
    search = page.locator('.gm-command')
    for term in ('Norwegian Defense', 'North Sea Defence', 'Horseshoe Variation', 'Norwegian Gambit'):
        search.get_by_role('textbox').fill(term)
        expect(search.get_by_role('button', name='Norwegian Rat', exact=True)).to_be_visible()
    search.get_by_role('button', name='Norwegian Rat', exact=True).click()
    expect(family).to_have_value('norwegian')
    expect(chapter.locator('option')).to_have_count(9)
    expect(variation.locator('option')).to_have_count(15)
    expect(pane.locator('.op-board [data-cell]').first).to_have_attribute('data-cell','h1')
    layout()
    button('Compare the Modern').click()
    expect(family).to_have_value('modern')
    button('Try 2…Nf6').click()
    variation.select_option('2')
    button('Compare the Pirc setup').click()
    expect(family).to_have_value('pirc')
    button('Compare the Norwegian Rat').click()
    expect(family).to_have_value('norwegian')
    expect(variation).to_have_value('2')
    print('PASS  Search aliases, orientation and links from Modern and Pirc')
    total = 0
    previous = None
    for i, line in enumerate(lessons()):
        if line['chapter'] != previous:
            chapter.select_option(str(line['chapter']))
        else:
            variation.select_option(str(i))
        previous = line['chapter']
        expect(variation).to_have_value(str(i))
        expect(pane.locator('.op-info a')).to_have_attribute('href',line['url'])
        for j, step in enumerate([line, *line.get('followUps', [])]):
            if j:
                button('Next decision').click()
            expect(pane.locator('#modern-prompt')).to_have_text(step['question'])
            choices = pane.locator('.modern-answers button')
            feedback = pane.locator('.modern-question [role=status]')
            for k, option in enumerate(step['options']):
                if k != step['answer']:
                    choices.nth(k).focus()
                    page.keyboard.press('Enter')
                    expect(feedback).to_contain_text(step.get('hints',{}).get(option,step['explain']))
                    expect(button('Next decision')).to_have_count(0)
            if len(step['options']) == 5:
                layout()
            choices.nth(step['answer']).click()
            expect(feedback).to_contain_text(step['feedback'])
            total += 1
        button('Replay line').click()
        button('Last position').click()
        expect(pane).to_contain_text(f"{line['plies']}/{line['plies']} plies")
        button('Back to question').click()
    assert total == 47
    button('Continue the gambit').click()
    expect(chapter).to_have_value('4')
    print('PASS  47 questions, all alternatives, all 15 replays and four screen widths')

    chapter.select_option('1')
    pane.locator('.uc-face').get_by_text('Full line',exact=True).click()
    page.set_viewport_size({'width':393, 'height':860})
    for sq in ['g7','g6','g8','f6']:
        pane.locator(f'.op-board [data-cell="{sq}"]').tap()
    expect(pane).to_contain_text('Perfect recall!')
    button('Save attempt & schedule review').click()
    expect(strip).to_contain_text('Saved locally')
    button('Add 14 lines to repertoire').click()
    expect(button('All lines in repertoire')).to_be_disabled()
    expect(strip).to_contain_text('Saved locally')
    button('Mix replies').click()
    adaptive = page.locator('.at-page')
    pool = adaptive.get_by_label('Opening pool')
    expect(pool).to_have_value('norwegian')
    for key,count in [('',15),('-setup',5),('-gambit',5),('-f4',2),('-games',3)]:
        pool.select_option('norwegian'+key)
        expect(adaptive.locator('.at-mastery progress')).to_have_count(count)
    page.reload()
    final = backup()
    assert final['repertoire'][:-1] == initial['repertoire']
    entry = final['repertoire'][-1]
    assert entry['name'] == 'Norwegian Rat' and len(entry['variants']) == 14
    assert entry['training']['main']['perfect'] == 1
    page.get_by_label('Restore Chess Desk JSON backup').set_input_files({
        'name':'rat.json', 'mimeType':'application/json', 'buffer':json.dumps(final).encode()})
    expect(page.get_by_text('Backup restored and verified in IndexedDB.', exact=True)).to_be_visible()
    page.reload()
    nav('Train','Opening repertoire')
    page.locator('.op-shortcuts').get_by_text('Norwegian Rat',exact=True).click()
    expect(pane).to_contain_text('1 perfect / 1 saved')
    expect(pane).to_contain_text('1 / 15 practiced')
    button('In repertoire').click()
    expect(page.locator('.rep-tree svg')).to_be_visible()
    assert not errors,errors
    print('PASS  Touch input, practice groups, backup restore, review progress and D3 repertoire')


if __name__ == '__main__':
    with host() as url, sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM'),headless=True)
        ctx = browser.new_context(viewport={'width':1440,'height':980},has_touch=True,reduced_motion='reduce')
        check(ctx.new_page(),ctx,url)
        browser.close()
