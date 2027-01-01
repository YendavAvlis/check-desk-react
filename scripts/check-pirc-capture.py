"""Check input, scoring and both animation destinations in the Pirc 150 Attack."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

host = runpy.run_path(str(Path(__file__).with_name('check-tal.py')))['host']


def check(page, context, url):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(8000)
    page.add_init_script("""{
        window.flights = [];
        window.contacts = [];
        const start = AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start = function(...args) {
            const result = start.apply(this, args);
            window.contacts.push(Math.round(1000 * this.buffer.duration));
            return result;
        };
        const animate = Element.prototype.animate;
        Element.prototype.animate = function(frames, options) {
            if (this.classList.contains('motion-flight')) {
                const board = this.closest('.gm-art-board');
                const x = Math.round(parseFloat(this.style.left) / 12.5);
                const y = Math.round(parseFloat(this.style.top) / 12.5);
                const sq = board.querySelectorAll('[data-cell]')[8*y+x].dataset.cell;
                window.flights.push([this.querySelector('img').src.split('/').pop(), sq]);
            }
            return animate.call(this, frames, options);
        };
    }""")
    page.goto(url)
    page.evaluate('async()=>{await navigator.serviceWorker.ready}')
    context.set_offline(True)
    page.reload()
    expect(page.locator('.pwa-strip')).to_contain_text('Offline')
    pane = page.locator('.op-board')
    board = pane.locator('.trainer-board')
    status = pane.locator('p.notice')
    button = lambda name: page.get_by_role('button', name=name, exact=True)
    square = lambda name: board.locator(f'[data-cell="{name}"]')
    button('Search workspace').tap()
    search = page.locator('.gm-command')
    search.get_by_role('textbox').fill('Pirc')
    search.get_by_role('button', name='Pirc Defence', exact=True).tap()
    page.locator('.op-pickers select').last.select_option('5')
    expect(page.locator('.op-info h2')).to_have_text('Clear the g7–d4 diagonal')
    pane.locator('.uc-face').get_by_text('Full line', exact=True).tap()
    cdp = context.new_cdp_session(page)

    def drag(start, end):
        board.evaluate("b=>b.scrollIntoView({block:'center',behavior:'instant'})")
        def centre(sq):
            box = square(sq).bounding_box()
            return (box['x'] + box['width']/2, box['y'] + box['height']/2)
        a, b = centre(start), centre(end)
        for i in range(5):
            x, y = [p+(q-p)*i/4 for p, q in zip(a, b)]
            cdp.send('Input.dispatchTouchEvent', {
                'type': 'touchMove' if i else 'touchStart', 'touchPoints': [{'x': x, 'y': y}]})
        # Settle on the destination before lifting to mimic a deliberate drop.
        page.wait_for_timeout(120)
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})

    def tap(start, end):
        board.evaluate("b=>b.scrollIntoView({block:'center',behavior:'instant'})")
        square(start).tap()
        expect(square(start)).to_have_attribute('aria-pressed', 'true')
        square(end).tap()

    def flights():
        page.wait_for_function("!document.querySelector('.motion-plane')")
        return page.evaluate('window.flights')

    for i, move in enumerate([tap, drag, drag, tap]):
        if i:
            button('Restart attempt').evaluate("b=>b.scrollIntoView({block:'center',behavior:'instant'})")
            button('Restart attempt').tap()
            expect(pane).to_contain_text('0/13 recalled')
        if i == 2:
            button('Flip board').tap()
        expect(board.locator('[data-cell]').first).to_have_attribute('data-cell', 'h1' if i < 2 else 'a8')
        board.evaluate("""async b => {
            for (const m of 'd7d6 g8f6 g7g6 f8g7 b8d7 c7c5 a7a6 b7b5 b5b4 d8b6 c5d4'.split(' '))
              for (const sq of [m.slice(0,2),m.slice(2)]) {
                b.querySelector('[data-cell="'+sq+'"]').click();
                await new Promise(r=>setTimeout(r,0));
              }
        }""")
        expect(pane).to_contain_text('11/13 recalled')
        flights()
        page.evaluate('window.flights=[]; window.contacts=[]')
        if i % 2:
            button('Reveal hint').tap()
            expect(status).to_contain_text('Nxe4 (f6 → e4)')
        move('f6', 'g4')
        expect(status).to_contain_text('Nxg4 is legal')
        expect(pane).to_contain_text('11/13 recalled')
        expect(pane).to_contain_text('1 wrong')
        assert flights() == []
        assert page.evaluate('window.contacts') == []
        print('PASS', move.__name__, 'g4 rejected without advancing')
        if i == 0:
            button('Reveal hint').tap()
            expect(status).to_contain_text('Expected move · Nxe4 (f6 → e4)')
        move('f6', 'e4')
        expect(pane).to_contain_text('12/13 recalled')
        expect(status).to_contain_text('Correct · Nxe4 · opponent plays fxe4')
        actual = flights()
        print(move.__name__, status.inner_text(), actual)
        assert page.evaluate('window.contacts') == [185,185], 'Expected two capture sounds on e4'
        assert actual == [['bN.svg','e4'],['wP.svg','e4']], actual
        for sq, code in [('f6',''),('f3',''),('e4','wp'),('g4','wp')]:
            expect(square(sq).locator('[data-piece]')).to_have_attribute('data-piece', code)
        move('g7', 'd4')
        expect(pane).to_contain_text('Line completed')
        expect(status).to_contain_text('Correct · Bxd4')
        expect(pane).to_contain_text('1 wrong')
        assert flights()[-1] == ['bB.svg', 'd4']
        assert page.evaluate('window.contacts') == [185,185,185]
    assert not errors, errors
    print('PASS  Mobile touch, reversed board, hint, recapture, capture sounds and score offline')


if __name__ == '__main__':
    with host() as url, sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM'), headless=True)
        ctx = browser.new_context(viewport={'width':393,'height':852}, has_touch=True,
                                  is_mobile=True, device_scale_factor=2, reduced_motion='no-preference')
        check(ctx.new_page(), ctx, url)
        browser.close()
