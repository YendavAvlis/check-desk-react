"""Offline acceptance checks using an isolated browser and synthetic training data."""
import os, runpy, re
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

training = runpy.run_path(str(Path(__file__).with_name('check-training.py')))


def check(context, url):
    p = context.new_page()
    p.set_default_timeout(9000)
    errors = []
    p.on("pageerror", lambda exc: errors.append(str(exc)))
    state = training['fixture']()
    # A full pre-training report plus three old-format review cards.
    state['engineReports']['game']['positions'].append(dict(kind='mate', value=-1, depth=0, pv=[]))
    # Only the oldest game in a 101-report archive has a qualifying mistake.
    for i in range(100):
        key = 'newer-'+str(i)
        state['games'].append({**state['games'][0], 'id':key, 'mode':'bullet', 'end':101+i})
        state['engineReports'][key] = {**state['engineReports']['game'], 'positions':[
            dict(kind='cp', value=0, depth=12, pv=[]) for _ in range(5)]}
    initial = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
    state['lab'] = dict(attempts=[], records=[], runs=[], misses=[
        dict(id='alt', source='Candidate', fen=initial, line='a2a3'),
        dict(id='mates', source='Mate', fen='7k/5K2/8/8/8/8/8/6Q1 w - - 0 1', line='g1g7'),
        dict(id='branch', source='Branch', fen=initial, line='f2f3 e7e5 g2g3')])

    def btn(text):
        return p.locator('.lt').get_by_role('button', name=text, exact=True).first

    def check_width(tag):
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'), tag
        if os.environ.get('PREVIEWS'):
            p.screenshot(path=os.environ['PREVIEWS']+'/lab-'+tag+'.png')

    def open_rush():
        p.locator('.gm-mobile').get_by_role('button', name='Train', exact=True).click()
        p.locator('.gm-sheet').get_by_role('button', name='Puzzle Rush', exact=True).click()
        expect(btn('My games · 1')).to_be_visible()

    def play(move):
        for sq in (move[:2], move[2:]):
            p.locator('[data-cell="'+sq+'"]').click()

    def stored():
        return p.evaluate("""async()=>{const db=await new Promise(r=>indexedDB.open('chess-desk-react').onsuccess=e=>r(e.target.result));return new Promise(r=>db.transaction('data').objectStore('data').get('state').onsuccess=e=>r(e.target.result.lab.rush))}""")

    def review(name):
        btn(re.compile('^Review')).click()
        p.locator('.lt-scroll button').filter(has_text=name).first.click()

    try:
        p.goto(url+'manifest.webmanifest')
        p.evaluate("s=>localStorage.setItem('chessdesk-v1',JSON.stringify(s))",state)
        p.goto(url)
        p.evaluate('async()=>{await navigator.serviceWorker.ready}')
        context.set_offline(True)
        p.reload()
        open_rush()
        check_width('small')
        expect(p.locator('.lt')).to_contain_text('101 matching reports')
        review('Candidate')
        # Fail just the first local Stockfish boot. It must be safe to retry the same move.
        p.evaluate("""() => {const Original=window.Worker; window.Worker=class extends Original{
            constructor(url,options){
                if(String(url).includes('stockfish-')){window.Worker=Original;throw Error('Test offline cache miss')}
                super(url,options)
            }
        }}""")
        play('e2e4')
        expect(p.locator('.lt-idea')).to_contain_text('Move unscored')
        assert not stored()['history']
        btn('Retry analysis').click()
        expect(p.locator('.pr-signal')).to_contain_text('alternative accepted',timeout=20000)
        expect(p.locator('.lt-idea')).to_contain_text('Depth 13')
        btn('Hard · 3d').click()
        expect(btn('Hard · 3d')).to_have_attribute('aria-pressed','true')
        check_width('alternative')
        btn('Back to Rush').click()
        assert stored()['history'][0]['days']==3
        assert stored()['rated']==0
        review('Mate')
        play('g1g8')
        expect(p.locator('.pr-signal')).to_contain_text('checkmate')
        btn('Back to Rush').click()
        review('Branch')
        play('e2e4')
        expect(p.locator('.pr-signal')).to_contain_text('follow-up',timeout=20000)
        expect(p.locator('[data-cell="e4"]')).to_have_attribute('aria-label',re.compile('White pawn'))
        btn('Hint').click()
        btn('Skip · miss').click()
        expect(p.locator('.pr-signal')).to_contain_text('Skipped')
        btn('Back to Rush').click()
        print('PASS  Local Stockfish alternative, second mating move, branch reply and review intervals',flush=True)
        btn('Play').click()
        btn('Train 1 puzzle').click()
        btn('Hint').click()
        play('e2e4')
        play('b1c3')
        expect(p.locator('.pr-signal')).to_contain_text('Solved with a hint')
        expect(p.locator('.pr-schedule')).to_contain_text('tomorrow')
        btn('Back to Rush').click()
        assert stored()['history'][0]['days']==1
        btn('Progress').click()
        expect(p.locator('.pr-metric').first).to_contain_text('1 before · 0 after')
        p.locator('select[aria-label="Time control for progress"]').select_option('blitz')
        expect(p.locator('.pr-metric').first).to_contain_text('0 before · 0 after')
        check_width('progress')
        btn('Play').click()
        btn('Start daily practice').click()
        play('e2e4')
        play('b1c3')
        expect(p.locator('.pr-signal')).to_contain_text('Correct')
        check_width('daily')
        btn('Next puzzle').click()
        expect(p.locator('.lt-live h2')).to_contain_text('Puzzle 2 of 10')
        before=stored()
        assert len(before['daily']['done'])==1
        assert before['daily']['solved']==1
        assert before['rated']==0
        p.reload()
        open_rush()
        btn('Resume daily practice').click()
        expect(p.locator('.lt-live h2')).to_contain_text('Puzzle 1 of 9')
        assert stored()['daily']==before['daily']
        btn('End round').click()
        btn('Back to Rush').click()
        btn('Master games · 88').click()
        btn('Start 3 minutes · 88 puzzles').click()
        btn('Skip · miss').click()
        expect(p.locator('.lt-live .pr-signal')).to_contain_text('Skipped')
        expect(p.locator('.lt-live h2')).to_contain_text('Puzzle 2 of 88')
        btn('End round').click()
        expect(p.locator('.pr-signal')).to_contain_text('Skipped')
        btn('New round').click()
        btn(re.compile('^Review')).click()
        check_width('queue')
        assert not errors,errors
        print('PASS  Weakness Hunter, game history, daily resume, timed feedback, 320px and offline reload',flush=True)
    except Exception:
        print(errors,p.locator('body').inner_text()[-900:],flush=True)
        if os.environ.get('PREVIEWS'):
            p.screenshot(path=os.environ['PREVIEWS']+'/rush-error.png')
        raise


if __name__=='__main__':
    with training['host']() as url, sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),headless=True)
        try:
            check(b.new_context(viewport={'width':320,'height':720}, reduced_motion='reduce'),url)
        finally:
            b.close()
