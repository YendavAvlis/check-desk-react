// Appearance-only data. No changes to the game database or backup format.
export const THEME_VERSION=1;
export const THEME_FIELDS=['bg','panel','ink','accent','muted','gold','red','positive'];
const hex=/^#[0-9a-f]{6}$/i;
const validHex=x=>typeof x==='string'&&hex.test(x);
export function rgb(x){if(!validHex(x))throw Error('Expected a six-digit HEX color');return [1,3,5].map(i=>parseInt(x.slice(i,i+2),16))}
export function mix(a,b,t){const x=rgb(a),y=rgb(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')}
export function luminance(c){return rgb(c).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0)}
export function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
export function onColor(c){return contrast(c,'#000000')>=contrast(c,'#ffffff')?'#000000':'#ffffff'}
const derive=(p)=>({surface:mix(p.panel,p.ink,.055),input:mix(p.bg,p.panel,.35),chrome:mix(p.bg,p.panel,.6),border:mix(p.panel,p.ink,.24)});
const presets=[
 ['grandmaster','Grandmaster','dark',['#101714','#1b2821','#91cda6','#ddb879','#f0f4ed'],{bg:'#101714',panel:'#1b2821',ink:'#f0f4ed',accent:'#91cda6',muted:'#aabbb0',gold:'#ddb879',red:'#f0a39e',positive:'#91cda6'},{surface:'#202f27',input:'#141f19',chrome:'#141e18',border:'#35463c'}],
 ['ivory','Ivory','light',['#f3f1e9','#fffdf7','#286443','#78551c','#22392c'],{bg:'#f3f1e9',panel:'#fffdf7',ink:'#22392c',accent:'#286443',muted:'#4f6255',gold:'#78551c',red:'#a13235',positive:'#286443'},{surface:'#e6ecdf',input:'#f6f6ef',chrome:'#e8ebdf',border:'#d4d9ce'}],
 ['oled','OLED','dark',['#000000','#101713','#91cda6','#ddb879','#f0f4ed'],{bg:'#000000',panel:'#101713',ink:'#f0f4ed',accent:'#91cda6',muted:'#aabbb0',gold:'#ddb879',red:'#f0a39e',positive:'#91cda6'},{surface:'#19231c',input:'#050906',chrome:'#080d09',border:'#35443a'}],
 ['arctic-blue','Arctic Blue','light',['#282642','#ffffff','#e5f6f5','#bee7e7','#37698b'],{bg:'#e5f6f5',panel:'#ffffff',ink:'#282642',accent:'#37698b',muted:'#49616b',gold:'#76521b',red:'#a02e43',positive:'#246348'}],
 ['amethyst','Amethyst','dark',['#e2f0e9','#99adbd','#57517a','#4f3b64','#3c2c4d'],{bg:'#3c2c4d',panel:'#4f3b64',ink:'#e2f0e9',accent:'#b7c9d8',muted:'#c6c9d8',gold:'#f1ce9a',red:'#ffc0c6',positive:'#b9e2cc'}],
 ['coastal','Coastal','light',['#f4b5ad','#fcebd5','#304d6f','#6a9184','#bdd5cf'],{bg:'#fcebd5',panel:'#eaf2ec',ink:'#263d59',accent:'#304d6f',muted:'#445c5b',gold:'#765123',red:'#a13e40',positive:'#326451'}],
 ['midnight-amber','Midnight Amber','dark',['#000000','#17203d','#f6a433','#e5e5e5','#ffffff'],{bg:'#000000',panel:'#17203d',ink:'#ffffff',accent:'#f6a433',muted:'#e5e5e5',gold:'#ffd080',red:'#ffaaa9',positive:'#9cdec0'}],
 ['crimson-atlantic','Crimson Atlantic','dark',['#720a08','#ba2029','#fcf0d9','#0b3048','#6e9cba'],{bg:'#0b3048',panel:'#164058',ink:'#fcf0d9',accent:'#a8cce2',muted:'#c2d6df',gold:'#f3cf8b',red:'#ffb3b3',positive:'#a8dfc5'}],
 ['terracotta','Terracotta','light',['#b3523e','#21211f','#f7f3eb','#8c9385','#fdfbf9'],{bg:'#f7f3eb',panel:'#fdfbf9',ink:'#21211f',accent:'#9f4533',muted:'#555e51',gold:'#765018',red:'#a12842',positive:'#3b6553'}]
];
export const THEMES=Object.fromEntries(presets.map(([id,name,mode,swatches,palette,extras])=>[id,{id,name,mode,swatches,palette,extras}]));
export const THEME_IDS=Object.keys(THEMES);
export function themeTokens(theme){const p=theme.palette;const extras=theme.extras||derive(p);return {...p,...extras,onAccent:onColor(p.accent),shadow:theme.id==='oled'?'none':'0 6px 24px #0002'};}
export function contrastChecks(theme){const t=themeTokens(theme),surfaces=['bg','panel','surface','input','chrome'];const out=[];for(const fg of ['ink','muted','accent','gold','red','positive'])for(const bg of surfaces)out.push({label:`${fg} on ${bg}`,ratio:contrast(t[fg],t[bg]),minimum:4.5});out.push({label:'Button text on accent',ratio:contrast(t.onAccent,t.accent),minimum:4.5});return out.map(r=>({...r,pass:r.ratio>=r.minimum}));}
export function validateCustom(input){if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Invalid theme');const name=typeof input.name==='string'?input.name.trim():'';if(!name||name.length>60)throw Error('Theme name must contain 1–60 characters');if(!['light','dark'].includes(input.mode))throw Error('Select light or dark mode');const palette={};for(const k of THEME_FIELDS){const v=input.palette?.[k];if(!validHex(v))throw Error(`Invalid ${k} color; use #RRGGBB`);palette[k]=v.toLowerCase()}return {id:'custom',name,mode:input.mode,palette};}
export function customDraft(theme){return validateCustom({name:theme.id==='custom'?theme.name:theme.name+' Custom',mode:theme.mode,palette:{...theme.palette}})}
export function safeCustom(input){try{const t=validateCustom(input);return contrastChecks(t).every(r=>r.pass)?t:null}catch{return null}}
export function normalizeThemePrefs(p){const customTheme=safeCustom(p?.customTheme);const theme=THEME_IDS.includes(p?.theme)||p?.theme==='custom'&&customTheme?p.theme:'grandmaster';return {theme,customTheme}}
export function resolveTheme(p){const n=normalizeThemePrefs(p);return n.theme==='custom'?n.customTheme:THEMES[n.theme]}
export function exportTheme(theme){const t=validateCustom(theme);return JSON.stringify({kind:'chessdesk-theme',version:THEME_VERSION,name:theme.name,mode:t.mode,palette:t.palette},null,2)}
export function importTheme(text){if(typeof text!=='string'||text.length>32768)throw Error('Theme file too large (32 KB limit)');let x;try{x=JSON.parse(text)}catch{throw Error('Invalid theme JSON')};if(x?.kind!=='chessdesk-theme'||x.version!==THEME_VERSION)throw Error('Unsupported theme file');return validateCustom(x)}
// Keep labels legible even when custom colors are just above the 4.5:1 threshold.
export function heatTint(surface,ink,accent){for(let i=30;i>=0;i--){const c=mix(surface,accent,i/100);if(contrast(ink,c)>=4.5)return c}return surface}
export function cssTokens(theme){const t=themeTokens(theme);return {'--bg':t.bg,'--panel':t.panel,'--ink':t.ink,'--green':t.accent,'--gold':t.gold,'--red':t.red,'--muted':t.muted,'--positive':t.positive,'--surface':t.surface,'--input':t.input,'--chrome':t.chrome,'--border':t.border,'--on-accent':t.onAccent,'--shadow':t.shadow,'--chart-win':t.positive,'--chart-draw':t.muted,'--chart-loss':t.red,'--heat-win':heatTint(t.surface,t.ink,t.positive),'--heat-loss':heatTint(t.surface,t.ink,t.red),'color-scheme':theme.mode}}
