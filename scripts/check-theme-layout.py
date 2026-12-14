"""Optional layout fixture test: pip install playwright; install Chromium separately.
Uses actual CSS and palette tokens, not the React runtime or Stockfish.
Run from repository root: python scripts/check-theme-layout.py.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess,json,os
root=Path(__file__).resolve().parents[1]
js="import {THEMES,cssTokens} from './src/theme-model.mjs';console.log(JSON.stringify(Object.fromEntries(Object.entries(THEMES).map(([k,t])=>[k,cssTokens(t)]))))"
themes=json.loads(subprocess.check_output(['node','--input-type=module','-e',js],cwd=root,text=True))
css='\n'.join((root/'src'/f).read_text() for f in ['style.css','grandmaster.css','visual-lab.css','controls.css','theme-studio.css'])
choices=''.join(f'<article class="theme-tile"><button class="theme-choice" type="button" aria-pressed="false"><span class="theme-swatches"><i style="background:{t["--green"]}"></i><i style="background:{t["--bg"]}"></i></span><span class="theme-tile-title"><b>{name.replace("-"," ").title()}</b></span><small>Theme</small></button><button class="theme-favorite" type="button" aria-pressed="false" aria-label="Add {name} to favorites">♡ <span>Favorite</span></button></article>' for name,t in themes.items())
filters='<fieldset class="uc-group uc-segment-group"><legend>Filter application themes</legend><div class="uc-options">'+''.join(f'<label class="uc-option"><input class="uc-native" type="radio" name="filter" {"checked" if i==0 else ""}/><span class="uc-face"><span class="uc-title">{n}</span><span class="uc-radio-mark"></span></span></label>' for i,n in enumerate(["All","Dark","Light","Favorites"]))+'</div></fieldset>' 
html=f'''<!doctype html><html data-board="marble"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>{css}</style></head><body><main class="gm-main"><section class="card stack"><div class="theme-studio stack"><h2>Theme Studio</h2>{filters}<div class="theme-choice-grid">{choices}</div><div class="theme-studio-columns"><div class="stack"><div class="theme-contrast"><b>Text contrast checks passed</b><small>Lowest ratio 4.5:1</small></div><div class="actions wrap"><button class="primary">Apply theme</button><button>Export theme JSON</button><button>Import theme JSON</button></div></div><div class="theme-preview"><div class="theme-preview-heading"><b>CHESS DESK</b></div><div class="theme-preview-card"><small>Rapid rating · sample data</small><strong class="theme-preview-number">1,362</strong><svg viewBox="0 0 280 84"><path id="line" d="M5 70L275 5" stroke="var(--green)" stroke-width="3" fill="none"/><rect id="heat" x="5" y="5" width="25" height="20" fill="var(--heat-win)"/><text x="8" y="18" fill="var(--ink)" font-size="9">50</text></svg><div class="theme-preview-action">Continue training</div></div></div></div></div><div class="square light" style="width:40px;height:40px"></div></section></main></body></html>'''
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
 for name,t in themes.items():
  for width in [320,393,768,1440]:
   page=browser.new_page(viewport={'width':width,'height':900},reduced_motion='reduce')
   page.set_content(html)
   page.evaluate('([n,t])=>{document.documentElement.dataset.theme=n;for(const [k,v] of Object.entries(t))document.documentElement.style.setProperty(k,v)}',[name,t])
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(name,width,'overflow')
   result=page.evaluate('''()=>{const get=(s,p)=>getComputedStyle(document.querySelector(s)).getPropertyValue(p);return [get('#line','stroke'),get('.primary','color'),get('.primary','background-color'),get('.square','background-color'),get('.theme-preview-card','background-color')]}''')
   def rgb(h):return 'rgb('+', '.join(str(int(h[i:i+2],16)) for i in [1,3,5])+')'
   assert result==[rgb(t['--green']),rgb(t['--on-accent']),rgb(t['--green']),'rgb(228, 226, 224)',rgb(t['--panel'])],(name,width,result)
   assert page.locator('.theme-favorite').first.bounding_box()['height']>=44,(name,width,'favorite hit target')
   # Native radio and button interaction, not a React handler test.
   page.locator('.uc-native').first.focus();page.keyboard.press('ArrowRight');assert page.locator('.uc-native').nth(1).is_checked()
   page.evaluate("document.querySelector('.theme-favorite').addEventListener('click',e=>e.currentTarget.setAttribute('aria-pressed',e.currentTarget.getAttribute('aria-pressed')==='true'?'false':'true'))")
   page.locator('.theme-favorite').first.focus();page.keyboard.press('Space');assert page.locator('.theme-favorite').first.get_attribute('aria-pressed')=='true'
   if width==393 and name=='obsidian-copper':page.screenshot(path='/tmp/chess53-obsidian-preview.png',full_page=True)
   page.close();print('PASS',name,width)
 browser.close()
