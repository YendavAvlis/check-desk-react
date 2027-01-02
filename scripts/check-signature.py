"""Use the production board offline to check all 36 Signature actions."""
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
      window.ninjaArt = {silk: {}, blade: {}};
      const animate = Element.prototype.animate;
      Element.prototype.animate = function(frames, options) {
        const animation = animate.call(this, frames, options);
        if (this.closest('.motion-plane')) {
          effects.push([this.getAttribute('class'), options.delay, options.duration]);
          if (this.classList.contains('sig-variant-ninja')) {
            const art = this.querySelector('.silk, .blade');
            if (art) {
              const role = [...this.classList].find(c => /^sig-[pnbrqk]$/.test(c));
              ninjaArt[art.getAttribute('class')][role] = art.getAttribute('d');
            }
          }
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
    samples = [
        ('p','Pawn','d5','e5'), ('n','Knight','b5','f5'), ('b','Bishop','b6','g7'),
        ('r','Rook','d7','g4'), ('q','Queen','f6','d7'), ('k','King','d5','e5')
    ]
    for role, name, move, capture in samples:
        button(name).tap()
        expect(button(name)).to_have_attribute('aria-pressed', 'true')
        for action, square in [('Move',move), ('Capture',capture)]:
            button(action).tap()
            expect(panel.locator('[data-square="'+square+'"]')).to_have_attribute('data-piece', 'w'+role)
            events = finished()
            assert ['motion-actor motion-flight', 0, 360] in events, events
            assert ['motion-actor sig-mark sig-'+role, 274, 264 if action=='Capture' else 184] in events, events
            assert any('motion-taken' in event[0] for event in events) == (action=='Capture')
            assert ['motion-actor sig-wake sig-'+role, 0, 274] in events
            assert sum(e[0]=='edge' for e in events)==(0 if role=='k' else 2 if role in 'rq' else 1)
            taking = action=='Capture'
            assert sum('sig-chip' in e[0] for e in events)==((10 if role=='q' else 8) if taking else 0)
            assert (['motion-actor sig-fragment',274,196] in events)==(taking and role=='b')
            assert (['motion-actor motion-taken',274,196] in events)==taking
        print('PASS',name,'move and capture')
    button('Half speed').tap()
    expect(button('Half speed')).to_have_attribute('aria-pressed','true')
    button('Bishop').tap()
    button('Capture').tap()
    expect(panel.locator('[data-square="g7"]')).to_have_attribute('data-piece','wb')
    # Once flight has settled, keep the actual artwork over the fading cut.
    page.wait_for_function("""() => {
        const flyer = document.querySelector('.motion-flight');
        const mark = document.querySelector('.sig-mark.sig-b');
        return flyer && mark && flyer.getAnimations()[0]?.playState === 'finished'
            && +getComputedStyle(flyer).zIndex > +getComputedStyle(mark).zIndex;
    }""")
    events=finished()
    assert ['motion-actor motion-flight',0,720] in events
    assert ['motion-actor sig-fragment',548,392] in events
    assert ['motion-actor sig-mark sig-b',548,528] in events
    button('Capture').tap()
    page.wait_for_selector('.motion-plane .sig-fragment',state='attached')
    button('Rook').tap()
    assert panel.locator('.motion-plane,[data-masked]').count()==0
    expect(panel.locator('[data-square="d4"]')).to_have_attribute('data-piece','wr')
    finished()
    print('PASS Half-speed contact, capture split and interruption')
    page.reload()
    settings()
    expect(button('Half speed')).to_have_attribute('aria-pressed','false')
    expect(style).to_have_attribute('aria-pressed', 'true')
    page.emulate_media(reduced_motion='reduce')
    button('Capture').tap()
    expect(panel.locator('[data-square="e5"]')).to_have_attribute('data-piece','wp')
    assert not finished()
    page.emulate_media(reduced_motion='no-preference')
    # Default to Classic on an existing profile, then compare the same piece
    # across both new variants without changing speed or resetting the board set.
    def option(name):
        return panel.get_by_role('radio', name=name, exact=True)

    expect(option('Classic')).to_be_checked()
    expect(option('Tempest')).to_have_count(0)
    for variant in ('Ninja', 'Ink'):
        ninja = variant == 'Ninja'
        travel, hit = (280, 224) if ninja else (360, 274)
        panel.get_by_text(variant, exact=True).tap()
        expect(option(variant)).to_be_checked()
        suffix = ' sig-variant-'+variant.lower()
        for role, name, move, capture in samples:
            button(name).tap()
            for action, target in [('Move', move), ('Capture', capture)]:
                button(action).tap()
                expect(panel.locator('[data-square="'+target+'"]')).to_have_attribute('data-piece','w'+role)
                events = finished()
                taking = action == 'Capture'
                assert ['motion-actor motion-flight',0,travel] in events, events
                assert any('motion-taken' in e[0] and e[1]==hit for e in events) == taking
                if ninja:
                    assert ['motion-actor sig-trace sig-'+role+suffix,0,hit] in events
                    assert ['motion-actor sig-shadow sig-'+role+suffix,0,hit] in events
                    assert not any('sig-spray' in e[0] or 'sig-fragment' in e[0] for e in events)
                    assert any('sig-seal' in e[0] for e in events) == taking
                    if taking:
                        assert ['motion-actor sig-seal sig-'+role+suffix,hit,158] in events
                        assert ['motion-actor motion-taken',hit,138] in events
                else:
                    assert ['motion-actor sig-crest sig-'+role+suffix,0,hit] in events
                    assert ['motion-actor sig-seal sig-'+role+suffix,hit,288 if taking else 206] in events
                    assert any(e[0]=='carbon' for e in events)
                    assert any('sig-spray' in e[0] for e in events) == taking
            print('PASS',variant,name,'move and capture')
        if ninja:
            for drawings in page.evaluate('ninjaArt').values():
                assert set(drawings) == {'sig-'+role for role, *_ in samples}
                assert len(set(drawings.values())) == 6, drawings
            print('PASS Six distinct Ninja trails and six distinct capture shapes')
            page.emulate_media(reduced_motion='reduce')
            button('Move').tap()
            expect(panel.locator('[data-square="d5"]')).to_have_attribute('data-piece','wk')
            assert not finished()
            page.emulate_media(reduced_motion='no-preference')
        button('Half speed').tap()
        button('Capture').tap()
        page.wait_for_selector('.sig-seal'+'.sig-variant-'+variant.lower(),state='attached')
        events=finished()
        assert ['motion-actor sig-seal sig-k'+suffix,2*hit,316 if ninja else 576] in events
        page.reload()
        settings()
        expect(option(variant)).to_be_checked()
        expect(button('Half speed')).to_have_attribute('aria-pressed','false')
    option('Ink').press('ArrowLeft')
    expect(option('Ninja')).to_be_checked()
    button('Capture').tap()
    page.wait_for_selector('.sig-trace.sig-variant-ninja',state='attached')
    panel.get_by_text('Ink',exact=True).tap()
    assert not panel.locator('.motion-plane,[data-masked]').count()
    expect(panel.locator('[data-square="d4"]')).to_have_attribute('data-piece','wp')
    finished()
    page.emulate_media(reduced_motion='reduce')
    button('Capture').tap()
    expect(panel.locator('[data-square="e5"]')).to_have_attribute('data-piece','wp')
    assert not finished()
    page.emulate_media(reduced_motion='no-preference')
    print('PASS Variant persistence, half speed, keyboard switching, interruption and reduced motion')
    page.reload()
    page.get_by_role('button', name='Practice openings', exact=True).tap()
    grid=page.locator('.op-board .gm-art-board')
    page.get_by_role('button',name='Flip board',exact=True).tap()
    for sq in ('e2','e4'):
        grid.locator('[data-cell="'+sq+'"]').tap()
    page.wait_for_function("effects.filter(e=>e[0].includes('sig-seal sig-p sig-variant-ink')).length===2")
    events=finished()
    assert len([e for e in events if 'motion-flight' in e[0]]) == 2
    assert all(e[2]==360 for e in events if 'motion-flight' in e[0])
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
