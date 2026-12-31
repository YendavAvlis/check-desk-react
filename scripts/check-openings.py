"""Exercise the built Chess Desk opening trainer in an isolated, offline Chromium profile."""
import json
import os
from pathlib import Path
import runpy
import subprocess

from playwright.sync_api import expect, sync_playwright

host = runpy.run_path(str(Path(__file__).with_name('check-tal.py')))['host']


def variations():
    script = """
    import { Chess } from 'chess.js';
    import { openingBook } from './src/opening-book.mjs';
    const rows=openingBook.flatMap(f=>f.lines.map((l,i)=>{
      const c=new Chess();
      c.loadPgn(l.line,{strict:true});
      const moves=c.history({verbose:true})
        .filter(m=>m.color===f.color[0].toLowerCase()).map(m=>m.lan);
      return {family:f.id,color:f.color,index:i,name:l.name,turn:l.turn,moves,url:l.url};
    }));
    console.log(JSON.stringify(rows));
    """
    return json.loads(subprocess.check_output(
        ['node', '--input-type=module', '-e', script], cwd=Path(__file__).resolve().parents[1]))


def check(page, context, url):
    errors = []
    page.set_default_timeout(6500)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('dialog', lambda d: d.accept())
    page.goto(url)
    page.wait_for_function("navigator.serviceWorker.controller !== null || document.body.innerText.includes('Offline cache prepared')", timeout=45000)
    page.evaluate("async () => { await navigator.serviceWorker.ready }")
    context.set_offline(True)
    page.reload()
    expect(page.locator('.pwa-strip')).to_contain_text('Offline')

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

    def saved():
        expect(page.locator('.pwa-strip')).to_contain_text('Saved locally')

    def choose(name):
        page.locator('.op-practice .uc-face').get_by_text(name, exact=True).click()

    def cell(sq):
        return page.locator(f'.op-board [data-cell="{sq}"]')

    def play(moves):
        for m in moves.split():
            cell(m[:2]).click()
            cell(m[2:]).click()

    def widths(state):
        for w in (320, 393, 768, 910, 1024, 1440):
            page.set_viewport_size({'width': w, 'height': 930})
            bounds = page.evaluate("""() => {
              const pane=document.querySelector('.op-practice'), b=pane.querySelector('.board');
              return [document.documentElement.scrollWidth-innerWidth,pane.scrollWidth-pane.offsetWidth,
                Math.abs(b.offsetWidth-b.offsetHeight),b.offsetWidth<240?10:0];
            }""")
            assert max(bounds) <= 1, (state, w, bounds)
            if os.environ.get('CHESS_QA_DIR') and w in (393,1440):
                page.wait_for_timeout(150)
                page.screenshot(path=str(Path(os.environ['CHESS_QA_DIR'])/(state+str(w)+'.png')),
                                animations='disabled')

    original = backup()
    nav('Train', 'Opening practice')
    op = page.locator('.op-practice')
    family = page.locator('.op-pickers select').first
    variation = page.locator('.op-pickers select').last
    expect(family).to_have_value('italian')
    expect(page.locator('.op-list button')).to_have_count(12)
    widths('Italian')
    choose('Study')
    button('Last position').click()
    expect(op).to_contain_text('9/9 plies')
    button('First position').click()
    button('Next').click()
    expect(op).to_contain_text('1/9 plies')
    widths('Study')
    button('Practice from move 4').click()
    expect(op).to_contain_text('White to move · 0/2')
    play('c2c3 d2d4')
    expect(button('Try full line')).to_be_visible()
    expect(button('Save attempt & schedule review')).to_have_count(0)
    button('Try full line').click()
    expect(op).to_contain_text('White to move · 0/5')
    button('Shuffle variations').click()
    assert variation.input_value() != '0'
    assert backup()['repertoire'] == original['repertoire']
    print('PASS  Offline navigation, study replay, key position, shuffle and unchanged repertoire', flush=True)

    page.set_viewport_size({'width': 393, 'height': 860})
    page.locator('.gm-mobile').get_by_role('button',name='Train',exact=True).click()
    page.locator('.gm-sheet').get_by_role('button',name='Opening practice',exact=True).click()
    family.select_option('evans')
    expect(page.locator('.op-list button')).to_have_count(8)
    play('d2d4')
    expect(op).to_contain_text('1 wrong')
    button('Reveal hint').click()
    expect(op).to_contain_text('Expected move · e4')
    button('Restart attempt').click()
    cell('e2').focus()
    for key in ['Enter','ArrowUp','ArrowUp','Enter']:
        page.keyboard.press(key)
    expect(op).to_contain_text('opponent plays e5')
    play('g1f3 f1c4 b2b4 c2c3 d2d4')
    expect(op).to_contain_text('Perfect recall!')
    button('Save attempt & schedule review').click()
    saved()
    expect(button('Attempt saved ✓')).to_be_disabled()
    button('Add 7 lines to repertoire').click()
    saved()
    expect(button('All lines in repertoire')).to_be_disabled()
    button('Next variation').click()
    expect(variation).to_have_value('1')
    button('In repertoire').click()
    expect(page.locator('.repertoire-lab .rep-line').first).to_contain_text('10. Ba3')
    expect(page.locator('.repertoire-lab .trainer-board')).to_be_visible()
    expect(page.locator('.rep-tree svg')).to_be_visible()
    page.reload()
    nav('Train', 'Opening repertoire')
    page.locator('.op-shortcuts').get_by_text('Evans Gambit',exact=True).click()
    expect(op).to_contain_text('1 perfect / 1 saved')
    expect(button('All lines in repertoire')).to_be_disabled()
    print('PASS  Mobile Evans recall, keyboard moves, hint, retry, bulk save, D3 deep link and reload', flush=True)

    choose('Black')
    expect(family).to_have_value('sicilian')
    expect(page.locator('.op-info a')).to_contain_text('Bobby Fischer')
    expect(page.locator('.op-board [data-cell]').first).to_have_attribute('data-cell','h1')
    expect(op).to_contain_text('Black to move · 0/10')
    widths('Sicilian')
    button('Flip board').click()
    expect(page.locator('.op-board [data-cell]').first).to_have_attribute('data-cell','a8')
    button('Flip board').click()
    button('Reveal hint').click()
    play('c7c5 d7d6 c5d4 g8f6 a7a6 e7e6 f8e7 e8g8 d8c7 b7b5')
    expect(op).to_contain_text('Next review in 10 minutes')
    button('Save attempt & schedule review').click()
    saved()
    data = backup()
    evans = next(r for r in data['repertoire'] if r['name']=='Evans Gambit')
    assert len(evans['variants'])==7 and evans['training']['main']['streak']==1
    sicilian = next(r for r in data['repertoire'] if r['name']=='Sicilian Defence')
    record = sicilian['training']['main']
    assert record['hints']==1 and record['due']-record['last']==600000
    assert len(data['repertoire'])==len(original['repertoire'])+2
    assert data['repertoire'][:len(original['repertoire'])]==original['repertoire']
    page.get_by_label('Restore Chess Desk JSON backup').set_input_files({
        'name':'exercises.json','mimeType':'application/json','buffer':json.dumps(data).encode()})
    expect(page.get_by_text('Backup restored and verified in IndexedDB.',exact=True)).to_be_visible()
    saved()
    page.reload()
    nav('Train','Play like Tal')
    page.locator('.tal-nav').get_by_role('button',name='Playbook',exact=True).click()
    page.get_by_label('Choose a line').select_option('5')
    button('Practice variations').click()
    expect(page.locator('.op-info h2')).to_contain_text('Dragon')
    print('PASS  Black castling, hint scheduling, JSON restore and Playbook shortcut', flush=True)

    nav('Train', 'Opening repertoire')
    page.locator('.op-shortcuts').get_by_text('Vienna System', exact=True).click()
    expect(family).to_have_value('vienna-system')
    expect(page.locator('.op-list button')).to_have_count(10)
    variation.select_option('1')
    choose('Study')
    expect(page.locator('.op-tip')).to_contain_text('Qh4+')
    button('Practice from move 5').click()
    play('g1e2 e1g1')
    expect(op).to_contain_text('Perfect recall!')
    widths('ViennaSystem')
    button('Mix both Vienna openings').click()
    pool = page.locator('.at-page').get_by_label('Opening pool')
    expect(pool).to_have_value('vienna-mix')
    expect(page.locator('.at-mastery progress')).to_have_count(20)
    page.set_viewport_size({'width': 320, 'height': 780})
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    pool.select_option('vienna-system')
    expect(page.locator('.at-mastery progress')).to_have_count(10)
    nav('Train', 'Play like Tal')
    page.locator('.tal-nav').get_by_role('button',name='Playbook',exact=True).click()
    page.get_by_label('Choose a line').select_option(label='White · Vienna Gambit')
    button('Practice variations').click()
    expect(family).to_have_value('vienna-gambit')
    widths('ViennaGambit')
    button('Mix replies').click()
    expect(pool).to_have_value('vienna-gambit')
    for sq in ('e2','e4','b1','c3'):
        page.locator(f'.at-board [data-cell="{sq}"]').click()
    expect(page.locator('.at-board')).to_contain_text('Opponent played Nf6')
    button('Reveal hint').click()
    expect(page.locator('.at-board')).to_contain_text('Book choices · f4')
    page.locator('.at-page .uc-face').get_by_text('Traps & refutations',exact=True).click()
    trap = page.locator('.at-page .at-controls select')
    for title, attack, defence in [
        ('Vienna Gambit · Two knights under fire', 'f4e5 d2d4 e4e5', 'd7d5 f6e4'),
        ('Vienna System · The h4 check', 'c5g1 d8h4', 'g1e2 e1g1'),
        ('Modern Defence · The f7 warning', 'f3f7', 'e7e6 b7b5'),
    ]:
        trap.select_option(label=title)
        for role, moves in [('Punish', attack), ('Avoid', defence)]:
            page.locator('.at-page .uc-face').get_by_text(role,exact=True).click()
            for move in moves.split():
                for sq in (move[:2],move[2:]):
                    page.locator(f'.at-board [data-cell="{sq}"]').click()
            expect(page.locator('.at-board')).to_contain_text('Clean solution!')
            saved()
    button('Search workspace').click()
    dialog = page.locator('.gm-command')
    dialog.get_by_role('textbox').fill('vienna')
    expect(dialog.get_by_role('button', name='Vienna Gambit',exact=True)).to_be_visible()
    dialog.get_by_role('button',name='Vienna System',exact=True).click()
    expect(family).to_have_value('vienna-system')
    print('PASS  Vienna and Modern trap exercises for both sides and offline search',flush=True)
    print('PASS  Vienna shortcuts, study, key recall, mixed pool, Gambit hint and mobile layout', flush=True)

    # Play every position through actual board buttons. Click once per browser
    # task so React commits the selected piece before the destination.
    rows = variations()
    assert len(rows)==149
    for mode in ['Key position','Full line']:
        choose(mode)
        for row in rows:
            if row['index']==0:
                choose('White' if row['color']=='White' else 'Black')
                family.select_option(row['family'])
                choose(mode)
            variation.select_option(str(row['index']))
            expect(page.locator('.op-info h2')).to_have_text(row['name'])
            expect(page.locator('.op-info a')).to_have_attribute('href',row['url'])
            moves=row['moves'][row['turn']-1:] if mode=='Key position' else row['moves']
            expect(op).to_contain_text(f"{row['color']} to move · 0/{len(moves)}")
            page.evaluate("""async moves => {
                for(const move of moves) for(const sq of [move.slice(0,2),move.slice(2,4),...(move.length===5?[null]:[])]) {
                  if (sq) document.querySelector('.op-board [data-cell="'+sq+'"]').click();
                  else Array.from(document.querySelectorAll('.op-board button')).find(b=>b.textContent.trim()==='Promote '+move[4].toUpperCase()).click();
                  await new Promise(r=>setTimeout(r,0));
                }
            }""",moves)
            assert 'Perfect recall!' in op.inner_text(), (mode,row['name'],op.inner_text()[:440])
            assert button('Save attempt & schedule review').count()==int(mode=='Full line')
        print(f'PASS  All {len(rows)} variations completed offline in {mode}', flush=True)
    assert backup()['repertoire']==data['repertoire']
    nav('Train', 'Opening practice')
    family.select_option('vienna-gambit')
    play('e2e4 b1c3 f2f4 e4e5 g1f3 d2d4')
    button('Save attempt & schedule review').click()
    saved()
    button('Add 9 lines to repertoire').click()
    saved()
    family.select_option('vienna-system')
    button('Add all 10 lines to repertoire').click()
    saved()
    page.reload()
    restored = backup()
    for name in ('Vienna Gambit','Vienna System'):
        entry, = [r for r in restored['repertoire'] if r['name']==name]
        assert len(entry['variants'])==9
        if name=='Vienna Gambit':
            assert entry['training']['main']['perfect']==1
    assert restored['repertoire'][:-2]==data['repertoire']
    print('PASS  Saved Vienna recall and both books survive offline reload without overwriting earlier training',flush=True)
    button('Search workspace').click()
    dialog.get_by_role('textbox').fill('modern defense')
    dialog.get_by_role('button',name='Modern Defence',exact=True).click()
    expect(family).to_have_value('modern')
    expect(op).to_contain_text('Cyrus Lakdawala')
    expect(op).not_to_contain_text('Tal as Black')
    expect(page.locator('.op-list button')).to_have_count(2)
    chapter = op.get_by_role('combobox', name='Chapter')
    expect(chapter.locator('option')).to_have_count(12)
    expect(op).to_contain_text('After 7.h4')
    widths('Modern')
    button('Flip board').click()
    expect(page.locator('.op-board [data-cell]').first).to_have_attribute('data-cell', 'a8')
    button('Flip board').click()
    answers = op.locator('.modern-answers button')
    answers.first.focus()
    page.keyboard.press('Enter')
    expect(op.locator('.modern-question')).to_contain_text('Try again.')
    answers.last.click()
    expect(op.locator('.modern-question')).to_contain_text('Fix the h4-pawn')
    widths('ModernAnswer')
    button('Next lesson').click()
    expect(variation).to_have_value('1')
    expect(button('Next lesson')).to_have_count(0)
    chapter.select_option('12')
    expect(variation).to_have_value('22')
    expect(op.locator('.op-info h2')).to_contain_text('London')
    chapter.select_option('1')
    button('Replay line').click()
    button('Last position').click()
    expect(op).to_contain_text('14/14 plies')
    button('Back to question').click()
    button('Practice from move 7').click()
    play('h7h5')
    expect(button('Save attempt & schedule review')).to_have_count(0)
    button('Try full line').click()
    play('g7g6 f8g7 d7d6 a7a6 b7b5 b8d7 h7h5')
    expect(op).to_contain_text('Perfect recall!')
    button('Save attempt & schedule review').click()
    saved()
    button('Add 23 lines to repertoire').click()
    saved()
    expect(op).to_contain_text('1 / 24 practiced')
    expect(button('All lines in repertoire')).to_be_disabled()
    button('Mix replies').click()
    expect(pool).to_have_value('modern')
    for pool_id, count in [('modern',24),('modern-e4',13),('modern-d4',7),('modern-flank',4),('tal-mix',28),('black-mix',85)]:
        pool.select_option(pool_id)
        expect(page.locator('.at-mastery progress')).to_have_count(count)
    page.reload()
    final = backup()
    assert final['repertoire'][:-1]==restored['repertoire']
    entry = final['repertoire'][-1]
    assert entry['name']=='Modern Defence' and len(entry['variants'])==23
    assert entry['training']['main']['perfect']==1
    page.get_by_label('Restore Chess Desk JSON backup').set_input_files({
        'name':'modern.json','mimeType':'application/json','buffer':json.dumps(final).encode()})
    expect(page.get_by_text('Backup restored and verified in IndexedDB.',exact=True)).to_be_visible()
    page.reload()
    nav('Train', 'Opening repertoire')
    page.locator('.op-shortcuts').get_by_text('Modern Defence', exact=True).click()
    expect(op).to_contain_text('1 perfect / 1 saved')
    expect(op).to_contain_text('1 / 24 practiced')
    print('PASS  Modern search, quiz, chapter navigation, replay, recall, reply pools and backup restore',flush=True)
    assert not errors,errors
    print('PASS  No automatic score writes, no browser errors, six phone to desktop widths',flush=True)


if __name__=='__main__':
    with host() as url, sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM'), headless=True)
        context = browser.new_context(viewport={'width':1440,'height':980}, reduced_motion='reduce')
        page = context.new_page()
        try:
            check(page, context, url)
        finally:
            browser.close()
