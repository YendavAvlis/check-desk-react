"""Test the real offline board, not a separate animation mock. Set CHROMIUM as needed."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

host = runpy.run_path(str(Path(__file__).with_name('check-tal.py')))['host']


def check(page, context, url):
    errors = []
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_default_timeout(9000)
    page.add_init_script("""{
       window.tracks=[];
       const original=Element.prototype.animate;
       Element.prototype.animate=function(frames,opts){
         const anim=original.call(this,frames,opts);
         if (this.classList.contains('motion-actor')) {
           window.tracks.push([this.className,this.style.left,this.style.top,
             this.querySelector('img')?.getAttribute('src'),opts.duration,frames[0].transform]);
         }
         return anim;
       }
    }""")
    page.goto(url)
    page.evaluate('async()=>{await navigator.serviceWorker.ready}')
    context.set_offline(True)
    page.reload()
    expect(page.locator('.pwa-strip')).to_contain_text('Offline')
    def button(name):
        return page.get_by_role('button',name=name,exact=True)
    def reset():
        page.evaluate('window.tracks=[]')
    def tracks():
        page.wait_for_function("!document.querySelector('.motion-plane')")
        assert not page.locator('[data-masked]').count()
        return page.evaluate('window.tracks')
    for width in (320,360,393,600,768,910,1024,1440):
        page.set_viewport_size({'width':width,'height':900})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'), width
    page.set_viewport_size({'width':393,'height':852})
    button('Practice openings').tap()
    grid=page.locator('.op-board .gm-art-board')
    expect(grid.locator('.coordinate')).to_have_count(16)
    def sq(name):
        return grid.locator('[data-cell="'+name+'"]')
    sq('e2').tap()
    sq('e4').tap()
    a=tracks()
    assert [t[3].split('/')[-1] for t in a]==['wP.svg','bP.svg'],a
    assert [t[2] for t in a]==['50%','37.5%'], a
    print('PASS  Offline tap, move and automatic reply in order',flush=True)
    reset()
    button('Flip board').click()
    assert not tracks()
    def center(label):
        b=sq(label).bounding_box()
        return b['x']+b['width']*.5,b['y']+b['height']*.5
    page.mouse.move(*center('g1'))
    page.mouse.down()
    page.mouse.move(*center('f3'),steps=6)
    expect(grid.locator('.drag-ghost')).to_be_visible()
    page.mouse.up()
    a=tracks()
    assert a[0][3].endswith('wN.svg') and a[0][4]<=135 and a[0][1]=='25%',a
    assert not grid.locator('.drag-ghost').count()
    print('PASS  Flipped board and drag release',flush=True)
    page.set_viewport_size({'width':1440,'height':980})
    button('Search workspace').click()
    search=page.get_by_role('dialog',name='Search workspace').get_by_role('textbox')
    search.fill('no-such-result')
    expect(page.get_by_text('No matches.',exact=False)).to_be_visible()
    search.fill('Settings')
    search.press('Enter')
    preview=page.locator('.motion-preview')
    preview.locator('summary').click()
    speed=page.get_by_label('Piece animation',exact=False)
    speed.select_option('250')
    def play(san):
        preview.get_by_role('button',name='Play '+san,exact=True).click()
    play('e4')
    play('d5')
    tracks()
    reset()
    play('exd5')
    a=tracks()
    assert [t[0].split()[-1] for t in a]==['motion-taken','motion-ripple','motion-flight'],a
    assert a[0][3].endswith('bP.svg') and a[2][3].endswith('wP.svg')
    assert all(t[4]==250 for t in a)
    play('Qxd5')
    button('Reset preview').click()
    tracks()
    expect(preview.locator('[data-square="d8"]')).to_have_attribute('data-piece','bq')
    print('PASS  Capture, impact, recapture, interruption and cleanup',flush=True)
    page.emulate_media(reduced_motion='reduce')
    reset()
    play('e4')
    assert not tracks()
    page.emulate_media(reduced_motion='no-preference')
    speed.select_option('0')
    play('d5')
    assert not tracks()
    speed.select_option('150')
    play('exd5')
    assert tracks()[-1][4]==150
    assert not errors,errors
    print('PASS  Reduced motion, instant and balanced timing',flush=True)


if __name__=='__main__':
    with host() as url, sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'),headless=True)
        ctx=browser.new_context(viewport={'width':1440,'height':980},has_touch=True)
        page=ctx.new_page()
        try:
            check(page,ctx,url)
        finally:
            browser.close()
