"""Check the production audio graph in an isolated offline Chromium profile."""
from pathlib import Path
import os
import runpy

from playwright.sync_api import expect, sync_playwright

host = runpy.run_path(str(Path(__file__).with_name('check-tal.py')))['host']

# Observe real Web Audio samples and output, leaving native playback running.
PROBE = """{
  window.clips = [];
  window.peaks = [];
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function(dest, ...args) {
    const result = connect.call(this, dest, ...args);
    if (this instanceof AudioBufferSourceNode) this.probeGain = dest;
    if (this instanceof GainNode && dest === this.context.destination) {
      const meter = this.context.createAnalyser();
      meter.fftSize = 4096;
      connect.call(this, meter);
      const samples = new Float32Array(meter.fftSize);
      const start = performance.now();
      const sample = () => {
        meter.getFloatTimeDomainData(samples);
        if (Math.max(...samples) > 0.01) window.peaks.push(Math.max(...samples));
        else if (performance.now() - start < 500) requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    }
    return result;
  };
  const start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function(...args) {
    const result = start.apply(this, args);
    window.clips.push({ms:Math.round(this.buffer.duration*1000),
        gain:this.probeGain.gain.value, time:performance.now(),
        signature:[...this.buffer.getChannelData(0).slice(0,128)].join(), state:this.context.state});
    return result;
  };
}"""


def check(page, ctx, url):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script(PROBE)
    page.set_default_timeout(8000)
    page.goto(url)
    page.evaluate('async () => {await navigator.serviceWorker.ready}')
    ctx.set_offline(True)
    page.reload()
    expect(page.locator('.pwa-strip')).to_contain_text('Offline')

    def button(name):
        return page.get_by_role('button', name=name, exact=True)

    def clips(expected):
        if expected:
            page.wait_for_function('n=>clips.length>=n', arg=len(expected))
        page.wait_for_timeout(230)
        events = page.evaluate('clips.splice(0)')
        assert [s['ms'] for s in events] == expected, events
        assert all(s['state']=='running' for s in events)
        return events

    def settings():
        button('Search workspace').tap()
        search = page.locator('.gm-command').get_by_role('textbox')
        search.fill('Settings')
        search.press('Enter')
        expect(panel).to_be_visible()

    panel = page.locator('.board-audio')
    grid = page.locator('.op-board .gm-art-board')

    def play(squares):
        for sq in squares.split():
            grid.locator(f'[data-cell="{sq}"]').tap()

    button('Practice openings').tap()
    play('e2 e3')
    clips([])
    play('e2 e4')
    pair = clips([124,124])
    assert pair[1]['time'] - pair[0]['time'] > 75
    page.wait_for_function('peaks.length>0')
    button('Flip board').tap()
    clips([])
    page.emulate_media(reduced_motion='reduce')
    play('g1 f3')
    pair = clips([124,124])
    assert pair[1]['time'] - pair[0]['time'] > 75
    print('PASS  Actual output, rejected move, flip, paired replies and reduced motion')
    page.emulate_media(reduced_motion='no-preference')
    settings()
    for width in (320,393,768,1440):
        page.set_viewport_size({'width':width,'height':860})
        assert panel.evaluate('e=>e.scrollWidth<=e.clientWidth+1 && document.documentElement.scrollWidth<=innerWidth+1'),width
    page.set_viewport_size({'width':393,'height':860})
    vol = panel.get_by_role('slider', name='Sound volume')
    vol.press('Home')
    expect(button('Test move sound')).to_be_disabled()
    expect(button('Test capture sound')).to_be_disabled()
    vol.press('End')
    vol.press('ArrowLeft')
    signatures = {}
    expect(panel.get_by_role('radio',name='Wood')).to_be_checked()
    panel.get_by_role('radio',name='Wood').press('ArrowRight')
    expect(panel.get_by_role('radio',name='Felt')).to_be_checked()
    for name in ('Felt', 'Glass', 'Wood', 'Arcade', 'Blitz', 'Forge', 'Thunder'):
        panel.get_by_text(name, exact=True).tap()
        expect(panel.get_by_role('radio',name=name)).to_be_checked()
        button('Test move sound').tap()
        button('Test capture sound').tap()
        events = clips([124,185])
        assert all(abs(s['gain']-.95)<.001 for s in events)
        signatures[name] = [s['signature'] for s in events]
    assert len({sig for pair in signatures.values() for sig in pair}) == 14
    print('PASS  Seven selectable sets, keyboard navigation and fourteen distinct previews')
    preview = page.locator('.motion-preview')
    preview.locator('summary').tap()
    button('Play demo').tap()
    demo = clips([124,124,185,185,124,124])
    assert [s['signature'] for s in demo] == [signatures['Thunder'][i] for i in [0,0,1,1,0,0]]
    print('PASS  Mobile previews, volume and all six demo moves')

    def toggle(label):
        panel.get_by_text(label,exact=True).tap()

    toggle('Move sound')
    expect(button('Test move sound')).to_be_disabled()
    expect(button('Test capture sound')).to_be_enabled()
    page.get_by_label('Piece animation').select_option('0')
    button('Reset preview').tap()
    button('Play e4').tap()
    button('Play d5').tap()
    clips([])
    button('Play exd5').tap()
    assert clips([185])[0]['signature'] == signatures['Thunder'][1]
    toggle('Move sound')
    toggle('Capture sound')
    button('Play Qxd5').tap()
    clips([])
    button('Play Nc3').tap()
    clips([124])
    toggle('Move and capture sounds')
    expect(button('Test capture sound')).to_have_count(0)
    button('Play Qa5').tap()
    clips([])
    page.reload()
    settings()
    expect(panel.get_by_role('switch', name='Move and capture sounds')).not_to_be_checked()
    toggle('Move and capture sounds')
    expect(panel.get_by_role('switch', name='Capture sound',exact=True)).not_to_be_checked()
    expect(vol).to_have_value('95')
    expect(panel.get_by_role('radio',name='Thunder')).to_be_checked()
    button('Test move sound').tap()
    assert clips([124])[0]['signature'] == signatures['Thunder'][0]
    expect(button('Test move sound')).to_be_enabled()
    assert not errors, errors
    print('PASS  Per-event switches, instant moves, mute and preferences after offline reload')


if __name__ == '__main__':
    with host() as url, sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM'),headless=True,
            args=['--autoplay-policy=user-gesture-required'])
        ctx = browser.new_context(viewport={'width':393,'height':860}, is_mobile=True, has_touch=True)
        check(ctx.new_page(),ctx,url)
        browser.close()
