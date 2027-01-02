"""Run against npm run build with Python Playwright and an isolated profile."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

host = runpy.run_path(str(Path(__file__).with_name('check-tal.py')))['host']


def check(page, context, url, design="Ninja"):
    key = design.lower()
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.set_default_timeout(10000)
    page.goto(url)
    page.evaluate('async () => { await navigator.serviceWorker.ready }')
    context.set_offline(True)
    page.reload()
    expect(page.locator('.pwa-strip')).to_contain_text('Offline')

    def click(name, owner=page):
        owner.get_by_role('button', name=name, exact=True).click()

    def settings():
        click('Search workspace')
        box = page.locator('.gm-command').get_by_role('textbox')
        box.fill('Settings')
        box.press('Enter')

    def verify_images(selector, count):
        page.wait_for_function("""([selector,count,key])=>{
            const images = [...document.querySelectorAll(selector+' img')];
            return images.length===count && images.every(i=>i.complete && i.naturalWidth>0 && i.src.includes('/pieces/'+key+'/'));
        }""", arg=[selector, count, key])

    settings()
    dropdown = page.get_by_role('combobox', name='Piece set', exact=True)
    expect(dropdown).to_have_value('cburnett')
    click('Open gallery')
    gallery = page.locator('.ps-studio')
    gallery.get_by_placeholder('Name or artist').fill(design.swapcase())
    expect(gallery.locator('.ps-card')).to_have_count(1)
    gallery.locator('.ps-pick').click()
    click(f'Add {design} to favorites')
    click('Flip preview')
    expect(dropdown).to_have_value('cburnett')
    preview = gallery.locator('.ps-workbench .ps-preview')
    verify_images('.ps-workbench .ps-preview', 32)
    assert preview.locator('img').first.get_attribute('src').endswith('/wR.svg')
    click('Flip preview')
    verify_images('.ps-gallery', 12)
    assert len(set(gallery.locator('.ps-gallery img').evaluate_all('els=>els.map(i=>i.src)'))) == 12
    for width in (320, 393, 768, 1366):
        page.set_viewport_size({'width':width, 'height':910})
        assert gallery.evaluate('g=>g.scrollWidth<=g.clientWidth+1 && document.documentElement.scrollWidth<=innerWidth+1'), width
    for board in ('sage','walnut','marble','tournament','royal','midnight'):
        gallery.get_by_role('combobox',name='Preview board').select_option(board)
        expect(preview).to_have_attribute('aria-label',design+' starting position on '+board)
        verify_images('.ps-workbench .ps-preview',32)
        if os.getenv('PIECE_SHOTS'):
            preview.screenshot(path=os.path.join(os.environ['PIECE_SHOTS'], board+'.png'))
    click('Apply selection')
    expect(dropdown).to_have_value(key)
    verify_images('.piece-preview',12)
    print('PASS offline gallery, search, favourite, flip, six boards, four widths and 12 SVGs')
    page.set_viewport_size({'width':393, 'height':910})
    page.reload()
    settings()
    expect(dropdown).to_have_value(key)
    click('Open gallery')
    expect(gallery.get_by_role('button', name=f'Remove {design} from favorites')).to_have_count(1)
    click('Close gallery')
    dropdown.select_option('merida')
    dropdown.select_option(key)
    verify_images('.piece-preview',12)
    click('Signature')
    panel = page.locator('.signature-preview')
    panel.get_by_text('Ninja',exact=True).click()
    expect(panel.get_by_role('radio',name='Ninja')).to_be_checked()
    for role, name, move, capture in [('p','Pawn','d5','e5'),('n','Knight','b5','f5'),('b','Bishop','b6','g7'),
                                     ('r','Rook','d7','g4'),('q','Queen','f6','d7'),('k','King','d5','e5')]:
        click(name,panel)
        for action, square in [('Move',move),('Capture',capture)]:
            click(action,panel)
            panel.locator('.sig-trace.sig-variant-ninja').wait_for(state='attached')
            panel.locator('.motion-plane').wait_for(state='detached')
            img = panel.locator(f'[data-square="{square}"] img')
            assert img.get_attribute('src').endswith(f'/{key}/w{role.upper()}.svg')
            assert img.evaluate('i=>i.complete && i.naturalWidth>0')
        print('PASS', design, 'with Ninja Signature', name, 'move and capture')
    page.reload()
    click('Practice openings')
    grid = page.locator('.op-board .gm-art-board')
    click('Flip board')
    verify_images('.op-board .gm-art-board .piece-slot',32)
    for square in ('e2','e4'):
        grid.locator(f'[data-cell="{square}"]').click()
    expect(grid.locator('[data-square="e4"]')).to_have_attribute('data-piece','wp')
    grid.locator('.motion-plane').wait_for(state='detached')
    verify_images('.op-board .gm-art-board .piece-slot',32)
    assert not errors, errors
    print('PASS saved selection, quick selector and flipped opening practice')


if __name__ == '__main__':
    with host() as url, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'), headless=True)
        ctx = browser.new_context(viewport={'width':393, 'height':910},is_mobile=True,has_touch=True)
        check(ctx.new_page(),ctx,url,os.getenv('PIECE_DESIGN','Ninja'))
        browser.close()
