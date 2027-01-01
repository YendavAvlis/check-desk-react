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
         if (this.classList.contains('motion-actor') || this.classList.contains('motion-tail') ||
             this.closest('.motion-burst') || this.closest('.motion-flight')) {
           window.tracks.push([this.closest('.motion-burst') ? 'spark' : this.className,this.style.left,this.style.top,
             this.querySelector('img')?.getAttribute('src'),opts.duration,frames[0].transform,opts.delay,frames[1]?.transform]);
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
    def actors(events,cls):
        return [t for t in events if cls in t[0].split()]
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
    events=tracks()
    assert len(actors(events,'motion-tail'))==2
    assert len(actors(events,'motion-arrival'))==2
    a=actors(events,'motion-flight')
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
    events=tracks()
    assert len(actors(events,'motion-tail'))==1,events # Only the opponent's reply.
    a=actors(events,'motion-flight')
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
    panel = page.locator('.board-effects')
    for width in (320,360,393,600,768,910,1024,1440):
        page.set_viewport_size({'width':width,'height':900})
        assert panel.evaluate('e=>e.scrollWidth<=e.clientWidth+1'),width
        assert panel.locator('.uc-title').evaluate_all('a=>a.every(e=>e.clientHeight<27)'),width
    expect(button('Dash + Impact')).to_have_attribute('aria-pressed','true')
    speed.select_option('250')
    def play(san):
        preview.get_by_role('button',name='Play '+san,exact=True).click()
    play('e4')
    play('d5')
    tracks()
    reset()
    play('exd5')
    a=tracks()
    victim, = actors(a,'motion-taken')
    ring, = actors(a,'motion-ripple')
    flyer, = actors(a,'motion-flight')
    assert victim[3].endswith('bP.svg') and flyer[3].endswith('wP.svg')
    assert flyer[4]==284 and victim[6]==ring[6]==204
    assert len(actors(a,'spark'))==11 and all(t[6]==204 for t in actors(a,'spark'))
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
    assert actors(tracks(),'motion-flight')[0][4]==215
    for style, delay, strength, sparks, ghosts in [
        ('Glide',310,'Bold',0,0), ('Dash',215,'Subtle',0,0),
        ('Impact',265,'Bold',15,2), ('Dash + Impact',215,'Subtle',7,0)]:
        button('Reset preview').click()
        button(style).click()
        panel.locator('.uc-face').get_by_text(strength,exact=True).click()
        play('e4')
        tracks()
        play('d5')
        tracks()
        reset()
        play('exd5')
        events=tracks()
        assert actors(events,'motion-flight')[0][4]==delay
        assert len(actors(events,'motion-tail'))==int(style!='Glide')
        assert len(actors(events,'motion-ripple'))==int(style!='Glide')
        assert len(actors(events,'spark'))==sparks
        assert len(actors(events,'motion-echo'))==ghosts*2
        assert not page.locator('.motion-plane,[data-masked]').count()
    print('PASS  All four presets, strength, capture timing and board cleanup',flush=True)
    button('Impact').click()
    page.reload()
    button('Search workspace').click()
    search.fill('Settings')
    search.press('Enter')
    expect(button('Impact')).to_have_attribute('aria-pressed','true')
    expect(panel.get_by_role('radio',name='Subtle')).to_be_checked()
    preview.locator('summary').click()
    reset()
    button('Play demo').click()
    expect(button('Replay demo')).to_be_visible(timeout=8000)
    a=tracks()
    assert len(actors(a,'motion-flight'))==6 and len(actors(a,'spark'))==14
    assert any('translateY(-' in str(t[7]) and '17.98' in str(t[7]) for t in a)
    button('Replay demo').click()
    page.wait_for_selector('.motion-flight')
    page.emulate_media(reduced_motion='reduce')
    tracks()
    button('Reset preview').click()
    assert not page.locator('.motion-plane,[data-masked]').count()
    print('PASS  Preference reload, capture demo, knight lift and interruption',flush=True)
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
