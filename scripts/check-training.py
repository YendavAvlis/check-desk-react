"""Run after npm run build. Uses only an isolated Playwright profile and a synthetic report."""
import os, re, json, subprocess, runpy
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
host=runpy.run_path(str(Path(__file__).with_name('check-tal.py')))['host']

def fixture():
    setup="""
    import {defaults} from './src/model.mjs'
    import {ENGINE,fingerprint} from './src/engine-model.mjs'
    const game={id:'game',mode:'rapid',color:'White',opponent:'Demo',end:100,result:'loss',opening:'Test',pgn:'1. f3 e5 2. g4 Qh4# 0-1'}
    const ev=(value,pv=[])=>({kind:'cp',depth:12,value,best:pv[0],pv})
    const report={engine:ENGINE,depth:12,signature:fingerprint(game.pgn),at:5,positions:[ev(0),ev(-20),ev(-20,['e2e4','g8f6','b1c3']),{...ev(-1,['d8h4']),kind:'mate'}]}
    const state={...defaults(),games:[game],engineReports:{game:report},reviews:{game:{notes:'Original',tags:[],reviewed:true}}}
    delete state.lab
    console.log(JSON.stringify(state))
    """
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',setup],cwd=Path(__file__).resolve().parents[1]))

def check(context,url):
    p=context.new_page()
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_default_timeout(5400)
    def btn(name):
        return p.get_by_role('button',name=name,exact=True).first
    def go(title):
        p.locator('.gm-mobile').get_by_role('button',name='Train',exact=True).click()
        p.locator('.gm-sheet').get_by_role('button',name=title,exact=True).click()
        expect(p.locator('.lt h1')).to_have_text(title)
    def snap(name):
        assert p.evaluate('document.body.scrollWidth<=innerWidth+1'),name
        if os.environ.get('PREVIEWS'):
            p.screenshot(path=os.environ['PREVIEWS']+'/lab-'+name+'.png')
    def cell(square):
        return p.locator('[data-cell="'+square+'"]')
    def play(s):
        cell(s[:2]).click()
        cell(s[2:]).click()
    def saved():
        return p.evaluate("""async()=>{const db=await new Promise(r=>indexedDB.open('chess-desk-react').onsuccess=e=>r(e.target.result));return new Promise(r=>db.transaction('data').objectStore('data').get('state').onsuccess=e=>r(e.target.result))}""")
    try:
        p.goto(url+'manifest.webmanifest')
        p.evaluate("s=>localStorage.setItem('chessdesk-v1',JSON.stringify(s))",fixture())
        p.goto(url)
        p.evaluate('async()=>{await navigator.serviceWorker.ready}')
        context.set_offline(True)
        p.reload()
        go('Defensive Training')
        snap('defense')
        btn('Start lesson').click()
        snap('shelter')
        play('h2h4')
        expect(p.locator('.lt-status')).to_contain_text('outside')
        play('h2h3')
        expect(p.locator('.lt-idea')).to_contain_text('Completed with help')
        btn('Retry').click()
        play('h2h3')
        expect(p.locator('.lt-idea')).to_contain_text('Solved')
        btn('Next lesson').click()
        play('g7g6')
        play('g8f6')
        expect(p.locator('.lt-idea')).to_contain_text('Solved')
        btn('Lessons').click()
        btn('My games · 1').click()
        p.locator('.lt-row').first.click()
        play('e2e4')
        expect(p.locator('.lt-idea')).to_contain_text('forced mate')
        btn('Lessons').click()
        btn('Escape').click()
        p.locator('.lt-row').filter(has_text='The last half point').click()
        play('g1g6')
        expect(p.locator('.lt-idea')).to_contain_text('Solved')
        expect(p.locator('.lt-idea')).to_contain_text('no move')
        btn('Lessons').click()
        btn('My games · 1').click()
        p.locator('.lt-row').first.click()
        btn('Defend against Stockfish').click()
        play('g2g4')
        expect(p.get_by_text('Checkmated',exact=True)).to_be_visible(timeout=15000)
        expect(p.get_by_text('Try a new defense',exact=True)).to_be_visible()
        btn('Back to lesson').click()
        print('PASS  Mobile offline defense, black replies, retries and personal drill',flush=True)
        go('Middlegame Strategy')
        btn('Jobava London').click()
        btn('Start lesson').click()
        snap('plan')
        p.locator('.lt-options button').filter(has_text='Install a knight').click()
        play('f3e5')
        play('d4e5')
        expect(p.locator('.lt-idea')).to_contain_text('Solved')
        btn('Start').click()
        expect(cell('f3')).to_have_attribute('aria-label',re.compile('White knight'))
        snap('plan-solved')
        print('PASS  Jobava London planning, knight capture and replay',flush=True)
        go('Visualization')
        snap('vision')
        p.set_viewport_size({'width':320,'height':700})
        snap('compact')
        p.set_viewport_size({'width':390,'height':844})
        btn('Start exercise').click()
        for i in range(3):
            q=p.locator('.lt-play h2').inner_text()
            cell(q[-2:]).click()
        expect(p.locator('.lt-play h2')).to_have_text('Correct')
        btn('Next exercise · Level 1').click()
        expect(p.locator('.lt-play h2')).to_contain_text('Find ')
        btn('Exercises').click()
        for mode in ['Disappearing pieces','Position memory','Blindfold','Mental calculation']:
            p.locator('.lt-row').filter(has_text=mode).click()
            btn('Start exercise').click()
            if mode in ['Disappearing pieces','Position memory']:
                btn('Hide pieces').click()
            if mode=='Blindfold':
                for _ in range(3):btn('Next move').click()
                btn('Answer question').click()
            snap(mode.split(' ')[0])
            for square in (['a1','b2','c3'] if mode=='Position memory' else ['e4']):cell(square).click()
            expect(p.get_by_text('Answer key',exact=True)).to_be_visible()
            btn('Exercises').click()
        print('PASS  All visualization modes and answer review',flush=True)
        go('Puzzle Rush')
        btn('My games · 1').click()
        p.locator('.lt-formats button').filter(has_text='Survival').click()
        snap('rush')
        btn('Start survival · 1 puzzle').click()
        snap('round')
        play('e2e4')
        play('b1c3')
        expect(p.locator('.lt h2')).to_contain_text('Deck complete')
        expect(p.locator('.pr-signal')).to_contain_text('Correct')
        snap('correct')
        btn('New round').click()
        btn('Start survival · 1 puzzle').click()
        play('g2g4')
        expect(p.locator('.pr-signal')).to_contain_text('Qh4#', timeout=20000)
        expect(p.locator('.lt-idea')).to_contain_text('forced mate')
        snap('miss')
        btn('Reference · e4').click()
        expect(cell('e4')).to_have_attribute('aria-label',re.compile('White pawn'))
        btn('Your line · g4').click()
        btn('Qh4#').click()
        expect(cell('h4')).to_have_attribute('aria-label',re.compile('Black queen'))
        btn('Review a miss').click()
        play('e2e4')
        play('b1c3')
        expect(p.locator('.pr-signal')).to_contain_text('Correct')
        btn('Back to Rush').first.click()
        btn('Master games · 88').click()
        btn('Start survival · 88 puzzles').click()
        for i in range(3):
            btn('Skip · miss').click()
            if i<2:btn('Next puzzle').click()
        expect(p.locator('.lt h2')).to_contain_text('Three misses')
        btn('New round').click()
        p.locator('.lt-formats button').first.click()
        btn('Start 3 minutes · 88 puzzles').click()
        p.clock.install()
        p.clock.fast_forward(182000)
        expect(p.locator('.lt h2')).to_contain_text('Time is up')
        p.reload()
        go('Puzzle Rush')
        expect(btn('My games · 1')).to_be_visible()
        state=saved()
        assert state['reviews']['game']['notes']=='Original'
        assert len(state['lab']['misses'])==3
        assert len(state['lab']['runs'])==4
        assert next(x for x in state['lab']['records'] if x['pool']=='personal')['score']==1
        assert len(state['lab']['attempts'])==13,state['lab']['attempts']
        p.set_viewport_size({'width':1440,'height':980})
        snap('desktop')
        assert not errors,errors
        print('PASS  Personal puzzle line, survival lives, timer, review, records and offline persistence',flush=True)
    except Exception:
        print(errors,p.locator('body').inner_text()[-810:],flush=True)
        snap('error')
        raise
if __name__=='__main__':
    with host() as url,sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),headless=True)
        try:check(b.new_context(viewport={'width':390,'height':844},reduced_motion='reduce'),url)
        finally:b.close()
