"""Use the production board offline to check all twelve Signature actions."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

host = runpy.run_path(str(Path(__file__).with_name('check-tal.py')))['host']


def check(page, context, url):
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.on('console', lambda msg: errors.append(msg.text) if 'Board animation interrupted' in msg.text else None)
    page.add_init_script("""{
      window.effects = [];
      const animate = Element.prototype.animate;
      Element.prototype.animate = function(frames, options) {
        const animation = animate.call(this, frames, options);
        if (this.closest('.motion-plane')) {
          effects.push([this.className, options.delay, options.duration]);
        }
        return animation;
      };
    }""")
    page.goto(url)
    page.evaluate('async()=>{await navigator.serviceWorker.ready}')
    context.set_offline(True)
    page.reload()
    expect(page.locator('.pwa-strip')).to_contain_text('Offline')

    def settings():
        page.get_by_role('button', name='Search workspace').tap()
        search = page.locator('.gm-command').get_by_role('textbox')
        search.fill('Settings')
        search.press('Enter')

    def button(name):
        return panel.get_by_role('button', name=name, exact=True)

    def finished():
        page.wait_for_function("!document.querySelector('.motion-plane,[data-masked]')")
        return page.evaluate('effects.splice(0)')

    settings()
    style = page.get_by_role('button', name='Signature', exact=True)
    style.tap()
    panel = page.locator('.signature-preview')
    expect(panel).to_be_visible()
    for width in (320, 393, 768, 1440, 393):
        page.set_viewport_size({'width': width, 'height': 920})
        assert panel.evaluate("el=>el.scrollWidth<=el.clientWidth+1 && document.documentElement.scrollWidth<=innerWidth+1"),width
    for role, name, move, capture in [
        ('p','Pawn','d5','e5'), ('n','Knight','b5','f5'), ('b','Bishop','b6','g7'),
        ('r','Rook','d7','g4'), ('q','Queen','f6','a7'), ('k','King','d5','e5')
    ]:
        button(name).tap()
        expect(button(name)).to_have_attribute('aria-pressed', 'true')
        for action, square in [('Move',move), ('Capture',capture)]:
            button(action).tap()
            expect(panel.locator('[data-square="'+square+'"]')).to_have_attribute('data-piece', 'w'+role)
            events = finished()
            assert ['motion-actor motion-flight', 0, 360] in events, events
            assert ['motion-actor sig-mark sig-'+role, 274, 264 if action=='Capture' else 184] in events, events
            assert any('motion-taken' in event[0] for event in events) == (action=='Capture')
        print('PASS',name,'move and capture')
    page.reload()
    settings()
    expect(style).to_have_attribute('aria-pressed', 'true')
    page.emulate_media(reduced_motion='reduce')
    button('Capture').tap()
    expect(panel.locator('[data-square="e5"]')).to_have_attribute('data-piece','wp')
    assert not finished()
    page.emulate_media(reduced_motion='no-preference')
    page.reload()
    page.get_by_role('button', name='Practice openings', exact=True).tap()
    grid=page.locator('.op-board .gm-art-board')
    page.get_by_role('button',name='Flip board',exact=True).tap()
    for sq in ('e2','e4'):
        grid.locator('[data-cell="'+sq+'"]').tap()
    page.wait_for_function("effects.filter(e=>e[0].includes('sig-mark')).length===2")
    events=finished()
    assert len([e for e in events if 'motion-flight' in e[0]]) == 2
    assert not errors, errors
    print('PASS Offline reload, reduced motion and two-color reply on a flipped board')


if __name__=='__main__':
    with host() as url, sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'),headless=True)
        ctx=browser.new_context(viewport={'width':393,'height':920},is_mobile=True,has_touch=True)
        page=ctx.new_page()
        page.set_default_timeout(8000)
        check(page,ctx,url)
        browser.close()
