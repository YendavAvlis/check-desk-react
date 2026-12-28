"""Run after npm run build. Simulated Chess.com, real PWA, private test browser."""
import json
import os
import runpy
import subprocess
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

host = runpy.run_path(str(Path(__file__).with_name('check-tal.py')))['host']
BASE = 'https://api.chess.com/pub/player/test_player'
MONTH = BASE + '/games/2026/12'


def test_data():
    fixture = """
      import {defaults,normalize} from './src/model.mjs';
      const user='Test_Player', date=Date.UTC(2026,11,28,10,13,11)/1000;
      const raw={url:'https://www.chess.com/game/live/494',time_class:'rapid',
        end_time:date, rules:'chess', rated:true,
        white:{username:user,rating:1273,result:'win'},
        black:{username:'Opponent',rating:1300,result:'resigned'}};
      const games=Array.from({length:494},(_,i)=>normalize({...raw,
        url:'https://www.chess.com/game/live/'+(i+1),end_time:date-(493-i)*86400},user));
      const last={date:date-86400,rating:1267};
      const state={...defaults(),user,games,stats:{chess_rapid:{last,best:{rating:1362}}},
        snapshots:[{mode:'rapid',t:last.date,rating:last.rating}],
        reviews:{[raw.url]:{notes:'Keep this review',tags:[],reviewed:true}}};
      console.log(JSON.stringify([state,raw]));
    """
    return json.loads(subprocess.check_output(['node', '--input-type=module', '-e', fixture],
                                               cwd=Path(__file__).resolve().parents[1]))


def check(context, url):
    page = context.new_page()
    page.set_default_timeout(9000)
    errors, requests = [], []
    page.on('pageerror', lambda error: errors.append(str(error)))
    state, raw = test_data()
    recovered = False
    archive_down = False

    def mock_api(route):
        request = route.request.url
        requests.append(request)
        status = 200
        if request.lower() == BASE + '/stats':
            if recovered:
                data = {'chess_rapid': {'last': {'rating': 1275, 'date': raw['end_time']},
                                        'best': {'rating': 1362}}}
            else:
                data = {'code': 0, 'message': 'An internal error has occurred.'}
                status = 404
        elif request == BASE + '/games/archives':
            data = {'archives': [MONTH]}
        elif request == MONTH:
            if archive_down:
                status, data = 404, {'message': 'Unavailable'}
            else:
                data = {'games': [raw]}
        else:
            raise AssertionError(request)
        route.fulfill(status=status, json=data, headers={'Access-Control-Allow-Origin': '*'})

    context.route('https://api.chess.com/**', mock_api)
    page.goto(url + 'manifest.webmanifest')
    page.evaluate("x=>localStorage.setItem('chessdesk-v1',JSON.stringify(x))", state)
    page.goto(url)
    current = page.locator('.metrics .card').filter(has_text='Current rating').first
    best = page.locator('.metrics .card').filter(has_text='Best rating').first
    notice = page.locator('.notice[role="status"]').first
    sync = page.get_by_role('button', name='Sync Chess.com', exact=True)
    expect(current.locator('.metric span')).to_have_attribute('aria-label', '1267')
    page.evaluate("localStorage.removeItem('chessdesk-v1')")
    sync.click()
    confirmation = 'Rapid rating from your latest archived game. 494 games stored.'
    expect(notice).to_have_text(confirmation)
    expect(current).to_contain_text('Archive · 28 Dec 2026')
    expect(current.locator('.metric span')).to_have_attribute('aria-label', '1273')
    expect(best).to_contain_text('Saved official best')
    expect(best.locator('.metric span')).to_have_attribute('aria-label', '1362')
    assert len(requests) == 4, requests
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    expect(notice).to_be_hidden(timeout=7000)
    expect(current).to_contain_text('Archive · 28 Dec 2026')
    print('PASS  Archive confirmation disappears without removing its source label', flush=True)
    page.get_by_label('Time class', exact=True).select_option('blitz')
    expect(current).to_contain_text('Not synchronized')
    page.get_by_label('Time class', exact=True).select_option('rapid')
    expect(current).to_contain_text('Archive')
    print('PASS  Mobile 404 with 494 existing games, separate time classes and saved best', flush=True)
    page.evaluate("async ()=>{await navigator.serviceWorker.ready}")
    context.set_offline(True)
    page.reload()
    expect(current).to_contain_text('Archive · 28 Dec 2026')
    expect(current.locator('.metric span')).to_have_attribute('aria-label','1273')
    context.set_offline(False)
    # A new failure immediately after a success must outlast the previous timer.
    sync.click()
    expect(notice).to_have_text(confirmation)
    archive_down = True
    sync.click()
    expect(notice).to_contain_text('A monthly game archive is unavailable.')
    expect(notice).not_to_contain_text('404')
    page.wait_for_timeout(5400)
    expect(notice).to_be_visible()
    expect(current.locator('.metric span')).to_have_attribute('aria-label','1273')
    print('PASS  Failed archive refresh stays visible beyond an earlier success timer', flush=True)
    archive_down = False
    recovered = True
    sync.click()
    expect(notice).to_contain_text('Synchronization complete.')
    expect(current).to_contain_text('Official · 28 Dec 2026')
    expect(current.locator('.metric span')).to_have_attribute('aria-label', '1275')
    expect(best).to_contain_text('Official Chess.com best')
    stored = page.evaluate("""async () => {
        const db=await new Promise(resolve=>{
          indexedDB.open('chess-desk-react').onsuccess=e=>resolve(e.target.result)
        });
        return await new Promise(resolve=>{
          db.transaction('data').objectStore('data').get('state').onsuccess=e=>resolve(e.target.result)
        })
    }""")
    expect(notice).to_be_hidden(timeout=7000)
    assert len(stored['games']) == 494 and stored['reviews'] == state['reviews']
    assert [s['rating'] for s in stored['snapshots']] == [1267, 1275]
    assert stored['lastSync'] and not errors, errors
    print('PASS  Offline reload, official recovery, saved reviews and official snapshots', flush=True)


if __name__ == '__main__':
    with host() as url, sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM'), headless=True)
        try:
            check(browser.new_context(viewport={'width':393, 'height':875},
                                      timezone_id='Africa/Johannesburg', reduced_motion='reduce'), url)
        finally:
            browser.close()
