from pathlib import Path
from playwright.sync_api import sync_playwright
import json,subprocess,os
root=Path(__file__).resolve().parents[1]
tokens=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {THEMES,cssTokens,customDraft} from './src/theme-model.mjs';console.log(JSON.stringify([...Object.values(THEMES),customDraft(THEMES.terracotta)].map(t=>[t.name,cssTokens(t)])))"],cwd=root,text=True))
css='\n'.join((root/'src'/f).read_text() for f in ['controls.css','style.css','grandmaster.css','theme-studio.css','live-engine.css','visual-lab.css'])
# Representative DOM structure matching controls.tsx; native input interaction, not React state integration.
check_svg='<svg class="gm-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 12 4 4L19 6"/></svg>'
icon='<svg class="gm-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/></svg>'
def choice(n,label,kind='card',checked=False,description='',disabled=False):
 return f'<label class="uc-choice uc-{kind}"><input class="uc-native" id="{n}" type="checkbox" {"role=switch" if kind=="switch" else ""} aria-labelledby="{n}-label" {"checked" if checked else ""} {"disabled" if disabled else ""}><span class="uc-face">'+(f'<span class="uc-icon">{icon}</span>' if kind!='check' else '')+f'<span class="uc-copy"><span class="uc-title" id="{n}-label">{label}</span>'+ (f'<small>{description}</small>' if description else '')+f'</span><span class="uc-mark" aria-hidden="true">{check_svg}</span></span></label>'
def group(id,variant='segment'):
 return f'<fieldset class="uc-group uc-{variant}-group"><legend>{id}</legend><div class="uc-options">'+''.join(f'<label class="uc-option"><input class="uc-native" type="radio" name="{id}" value="{i}" {"checked" if i==0 else ""}><span class="uc-face"><span class="uc-title">{v}</span><span class="uc-radio-mark"></span></span></label>' for i,v in enumerate(['Balanced','Reduced']))+'</div></fieldset>'
markup='<main class="gm-main stack"><section class="card stack"><h2>Self-review</h2><div class="uc-card-grid">'+''.join(choice('cat'+str(i),label,checked=i in [1,5]) for i,label in enumerate(['Opening knowledge','Tactics / calculation','Time management','Middlegame planning','Endgame','Blunder / hanging piece','Conversion','Defense','Other']))+'</div>'+choice('review','Mark reviewed','check')+'</section><section class="card stack"><h2>Board preferences</h2><div class="uc-switch-list">'+''.join(choice('sw'+str(i),name,'switch',True,desc) for i,(name,desc) in enumerate([('Board coordinates','Display square labels on the board'),('Piece shadows','Add subtle depth to chess pieces'),('Drag and drop','Move pieces using touch or mouse'),('Move and capture sounds','Play movement and capture audio')]))+'<label>Sound volume · 95%<input class="uc-range" type="range" min="0" max="100" step="5" value="95" style="--uc-fill:95%"></label></div>'+group('Motion')+group('Mode','radio')+choice('disabled','Disabled choice','check',disabled=True)+'</section></main>'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,args=['--no-sandbox'])
 page=browser.new_page()
 count=0
 for name,t in tokens:
  for width in [320,393,768,1440]:
   page.set_viewport_size({'width':width,'height':850})
   page.set_content('<!doctype html><html style="'+ ';'.join(k+':'+v for k,v in t.items())+'"><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style>'+markup+'</html>')
   page.wait_for_timeout(40)
   errors=page.evaluate('''()=>{const e=[];for(const el of document.querySelectorAll('.uc-face')){const b=el.getBoundingClientRect();if(b.height<43.9||b.left<0||b.right>innerWidth+1||el.scrollWidth>el.clientWidth+2)e.push([el.innerText,b.width,b.height,el.scrollWidth,el.clientWidth])}return e}''')
   assert not errors,(name,width,errors)
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(name,width,'overflow')
   page.locator('label.uc-card').first.click();assert page.locator('#cat0').is_checked()
   page.locator('#cat0').focus();page.keyboard.press('Space');assert not page.locator('#cat0').is_checked()
   page.locator('label.uc-switch').last.click();assert not page.locator('#sw3').is_checked()
   page.locator('input[name=Motion]').first.focus();page.keyboard.press('ArrowRight');assert page.locator('input[name=Motion]').nth(1).is_checked()
   page.locator('input[type=range]').focus();page.keyboard.press('ArrowLeft');assert page.locator('input[type=range]').input_value()=='90'
   assert page.locator('#disabled').is_disabled()
   count+=1
   if name=='Terracotta' and width==393 and os.environ.get('CONTROLS_SCREENSHOT'):
    page.locator('main').screenshot(path=os.environ['CONTROLS_SCREENSHOT'],animations='disabled')
 print(f'{count}/{count} Chromium fixture combinations passed (layout, click, Space, radio arrows, slider arrows, disabled state)')
 browser.close()
