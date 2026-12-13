from pathlib import Path
from playwright.sync_api import sync_playwright
import html
import os
root=Path(__file__).resolve().parents[1]
css='\n'.join((root/'src'/f).read_text() for f in ['style.css','grandmaster.css','visual-lab.css'])
names=['White · Queen’s Gambit Declined: Exchange Variation 3.Nf3 Nf6','Black · Caro-Kann Defense: Exchange Variation 3.exd5 exd5','White · '+('UnbrokenOpeningName'*12)]
items=''.join(f'<li class="rep-gap-item"><div class="rep-gap-name">{html.escape(n)}</div><div class="rep-gap-count"><span class="rep-gap-number">{i+1}</span><span>unmatched game'+('s' if i else '')+'</span></div><button class="rep-gap-review">Review latest</button></li>' for i,n in enumerate(names))
page_html=f'<!doctype html><html data-theme="grandmaster"><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>{css}</style></head><body><div class="gm-shell"><aside class="gm-sidebar"></aside><main class="gm-main"><div class="stack repertoire-lab"><section class="card stack"><h2>Move-order coverage gaps</h2><p class="notice">Most frequent opening labels among games not matching a saved line.</p><ul class="rep-gap-list">{items}</ul></section></div></main></div></body></html>'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,args=['--no-sandbox'])
 for theme in ['grandmaster','ivory','oled']:
  for width in [320,360,393,768,1024,1440]:
   page=browser.new_page(viewport={'width':width,'height':850},device_scale_factor=1)
   page.set_content(page_html);page.evaluate('(t)=>document.documentElement.dataset.theme=t',theme)
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (theme,width,'page overflow')
   for item in page.locator('.rep-gap-item').all():
    box=item.bounding_box();btn=item.locator('button');b=btn.bounding_box();n=item.locator('.rep-gap-name')
    assert b['height']>=44 and b['height']<65,(theme,width,b)
    assert b['x']>=box['x'] and b['x']+b['width']<=box['x']+box['width']+.5,(theme,width,'button overflow')
    assert n.evaluate('(e)=>e.scrollWidth<=e.clientWidth+1'),(theme,width,'name clipped')
    assert btn.evaluate('(e)=>e.scrollWidth<=e.clientWidth+1 && getComputedStyle(e).whiteSpace==="nowrap"'),(theme,width,'button clipped')
   page.close()
   print(f'PASS {theme} {width}px')
 browser.close()
