"""Offline-capable mobile test, synthetic public archives and real local Stockfish."""
import os, runpy, time, re
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

host = runpy.run_path(str(Path(__file__).with_name('check-tal.py')))['host']
BASE = 'https://api.chess.com/pub/player/mr_sv'
MONTH = BASE + '/games/2026/12'
PGN = """[White "Mr_SV"]
[Black "Test"]
[Result "0-1"]
[TimeControl "600"]

1. e4 {[%clk 0:09:59]} e5 {[%clk 0:09:53]} 2. Bc4 {[%clk 0:09:50]} Nc6 3. Qh5 {[%clk 0:09:46]} Nf6 4. Qxe5+ {[%clk 0:09:45]} Nxe5 5. Bxf7+ {[%clk 0:00:40]} Kxf7 0-1"""

def check(page, context, url):
    page.set_default_timeout(8500)
    errors = []
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('dialog',lambda d:d.accept())
    def mock(route):
        game={'url':'https://www.chess.com/game/live/1','end_time':int(time.time())-300,'rules':'chess','rated':True,'time_class':'rapid','pgn':PGN,'time_control':'600',
              'white':{'username':'Mr_SV','rating':1273,'result':'resigned'},'black':{'username':'Test','rating':1310,'result':'win'}}
        u=route.request.url.lower()
        data={'archives':[MONTH]} if u.endswith('/archives') else {'games':[game]} if u==MONTH else {'code':0}
        route.fulfill(status=404 if u.endswith('/stats') else 200,json=data,headers={'Access-Control-Allow-Origin':'*'})
    context.route('https://api.chess.com/**',mock)
    def save(n):
        if os.environ.get('PREVIEWS'):
            page.screenshot(path=os.environ['PREVIEWS']+'/'+n+'.png')
    def btn(label):
        return page.get_by_role('button',name=label,exact=True).first
    def read():
        return page.evaluate("""async()=>{const db=await new Promise(r=>indexedDB.open('chess-desk-react').onsuccess=e=>r(e.target.result));return new Promise(r=>db.transaction('data').objectStore('data').get('state').onsuccess=e=>r(e.target.result))}""")
    def fits():
        assert page.evaluate('document.body.scrollWidth<=innerWidth+1'),page.evaluate("Array.from(document.querySelectorAll('*')).filter(e=>e.getBoundingClientRect().right>innerWidth+2).slice(-4).map(e=>e.className)")
    def tool(label):
        page.locator('.mc-tabs').get_by_role('button',name=label,exact=True).click()
    try:
        page.goto(url)
        page.evaluate('async()=>{await navigator.serviceWorker.ready}')
        btn('Sync Chess.com').click()
        expect(page.locator('.mc-queue-link')).to_be_visible()
        page.locator('.mc-queue-link').click()
        btn('Pause analysis').click()
        expect(btn('Resume analysis')).to_be_visible()
        save('analysis')
        context.set_offline(True)
        page.reload()
        page.locator('.mc-queue-link').click()
        btn('Resume analysis').click()
        expect(page.locator('.mc-coverage')).to_contain_text('1/1 games',timeout=60000)
        tool('Today')
        expect(page.locator('.mc-coverage')).to_contain_text('5 analyzed turns',timeout=15000)
        assert len(read()['engineReports'])==1
        fits()
        save('plan')
        print('PASS  Sync, pause, offline reload, automatic Stockfish report',flush=True)
        tool('Patterns')
        expect(btn('Retry move')).to_be_visible()
        fits()
        save('patterns')
        tool('Clock')
        expect(page.locator('.mc-time')).to_contain_text('4.Qxe5+')
        fits()
        save('clock')
        tool('Conversion')
        btn('Play advantage').click()
        btn('Focus mode').click()
        fits()
        save('board')
        page.locator('[data-square="h5"]').first.click()
        page.locator('[data-square="f7"]').first.click()
        expect(page.locator('.mc-indicator')).to_contain_text('Checkmate')
        btn('Exit focus').click()
        btn('End practice').click()
        assert read()['mentor']['attempts'][0]['result']=='won'
        print('PASS  Clock timeline, pattern drills and conversion checkmate',flush=True)
        tool('Openings')
        fits()
        tool('Mindset')
        btn('Save check-in').click()
        expect(page.get_by_text('Check-in saved',exact=True)).to_be_visible()
        tool('Roadmap')
        fits()
        tool('Sync history')
        expect(page.locator('.mc-panel')).to_contain_text('latest archived game')
        btn('Backups and recovery').click()
        expect(page.get_by_text('Automatic recovery',exact=True)).to_be_visible()
        expect(page.locator('.mc').get_by_role('button',name='Restore',exact=True)).to_be_visible()
        page.reload()
        page.locator('.mc-strip').click()
        page.locator('.mc-plan label').first.click()
        expect(page.locator('.mc-panel')).to_contain_text('1/5 complete')
        expect(page.locator('.mc-coverage')).to_contain_text('5 analyzed turns',timeout=15000)
        page.set_viewport_size({'width':1440,'height':950})
        fits()
        save('desktop')
        assert len(read()['mentor']['checkins'])==1
        assert not errors,errors
        print('PASS  Check-in, roadmap, history, recovery and plan persistence',flush=True)
    except Exception:
        save('error')
        print(errors, page.locator('body').inner_text()[:880],flush=True)
        raise
if __name__=='__main__':
    with host() as url, sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'),headless=True)
        try:
            context=browser.new_context(viewport={'width':393,'height':875},reduced_motion='reduce')
            check(context.new_page(),context,url)
        finally:
            browser.close()
