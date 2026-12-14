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
 ['terracotta','Terracotta','light',['#b3523e','#21211f','#f7f3eb','#8c9385','#fdfbf9'],{bg:'#f7f3eb',panel:'#fdfbf9',ink:'#21211f',accent:'#9f4533',muted:'#555e51',gold:'#765018',red:'#a12842',positive:'#3b6553'}],
 ["obsidian-copper","Obsidian Copper","dark",["#141211","#211c19","#e8ad83","#bdb0a6","#f7eee8"],{"bg":"#141211","panel":"#211c19","ink":"#f7eee8","accent":"#e8ad83","muted":"#bdb0a6","gold":"#f0c77c","red":"#ffaaa9","positive":"#a8dfc5"},{"border":"#4b3b32"}],
 ["nordic-frost","Nordic Frost","dark",["#111923","#202c3b","#9cc8ef","#acbdcf","#eef4fa"],{"bg":"#111923","panel":"#202c3b","ink":"#eef4fa","accent":"#9cc8ef","muted":"#acbdcf","gold":"#b8dcd0","red":"#ffaaa9","positive":"#a8dfc5"},{"border":"#3b4e64"}],
 ["deep-ocean","Deep Ocean","dark",["#081c23","#112d36","#67dfd3","#a4c2ca","#e8f7f8"],{"bg":"#081c23","panel":"#112d36","ink":"#e8f7f8","accent":"#67dfd3","muted":"#a4c2ca","gold":"#e1ca86","red":"#ffaaa9","positive":"#a8dfc5"},{"border":"#31515b"}],
 ["graphite-lime","Graphite Lime","dark",["#121416","#222629","#c4e879","#b4bdb5","#f2f5ef"],{"bg":"#121416","panel":"#222629","ink":"#f2f5ef","accent":"#c4e879","muted":"#b4bdb5","gold":"#f0c68c","red":"#ffaaa9","positive":"#a8dfc5"},{"border":"#41494a"}],
 ["royal-violet","Royal Violet","dark",["#161224","#251e39","#c2a8ff","#bcb0d4","#f2edff"],{"bg":"#161224","panel":"#251e39","ink":"#f2edff","accent":"#c2a8ff","muted":"#bcb0d4","gold":"#e8c890","red":"#ffaaa9","positive":"#a8dfc5"},{"border":"#4a3d62"}],
 ["bordeaux","Bordeaux","dark",["#1c1017","#301c27","#f0a3b5","#c7adb8","#f9edf1"],{"bg":"#1c1017","panel":"#301c27","ink":"#f9edf1","accent":"#f0a3b5","muted":"#c7adb8","gold":"#e8c18d","red":"#ffaaa9","positive":"#a8dfc5"},{"border":"#573745"}],
 ["mocha-night","Mocha Night","dark",["#1b1715","#2c2420","#e5c394","#c2b2a2","#f5ebe0"],{"bg":"#1b1715","panel":"#2c2420","ink":"#f5ebe0","accent":"#e5c394","muted":"#c2b2a2","gold":"#b9d3a5","red":"#ffaaa9","positive":"#a8dfc5"},{"border":"#504239"}],
 ["cyber-dusk","Cyber Dusk","dark",["#0c1120","#1a2239","#7ce0ff","#a6b4d4","#edf3ff"],{"bg":"#0c1120","panel":"#1a2239","ink":"#edf3ff","accent":"#7ce0ff","muted":"#a6b4d4","gold":"#d3a7ff","red":"#ffaaa9","positive":"#a8dfc5"},{"border":"#394a70"}]
];
export const THEMES=Object.fromEntries(presets.map(([id,name,mode,swatches,palette,extras])=>[id,{id,name,mode,swatches,palette,extras}]));
export const THEME_IDS=Object.keys(THEMES);
export function themeTokens(theme){const p=theme.palette;const extras={...derive(p),...theme.extras};return {...p,...extras,onAccent:onColor(p.accent),shadow:theme.id==='oled'?'none':'0 6px 24px #0002'};}
export function contrastChecks(theme){const t=themeTokens(theme),surfaces=['bg','panel','surface','input','chrome'];const out=[];for(const fg of ['ink','muted','accent','gold','red','positive'])for(const bg of surfaces)out.push({label:`${fg} on ${bg}`,ratio:contrast(t[fg],t[bg]),minimum:4.5});out.push({label:'Button text on accent',ratio:contrast(t.onAccent,t.accent),minimum:4.5});return out.map(r=>({...r,pass:r.ratio>=r.minimum}));}
export function validateCustom(input){if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Invalid theme');const name=typeof input.name==='string'?input.name.trim():'';if(!name||name.length>60)throw Error('Theme name must contain 1–60 characters');if(!['light','dark'].includes(input.mode))throw Error('Select light or dark mode');const palette={};for(const k of THEME_FIELDS){const v=input.palette?.[k];if(!validHex(v))throw Error(`Invalid ${k} color; use #RRGGBB`);palette[k]=v.toLowerCase()}return {id:'custom',name,mode:input.mode,palette};}
export function customDraft(theme){return validateCustom({name:theme.id==='custom'?theme.name:theme.name+' Custom',mode:theme.mode,palette:{...theme.palette}})}
export function safeCustom(input){try{const t=validateCustom(input);return contrastChecks(t).every(r=>r.pass)?t:null}catch{return null}}
export const THEME_FILTERS=['All','Dark','Light','Favorites'];
export function themeFavoritesOf(value,hasCustom=false){const ids=hasCustom?[...THEME_IDS,'custom']:THEME_IDS;return Array.isArray(value)?[...new Set(value.filter(id=>ids.includes(id)))]:[]}
export function toggleThemeFavorite(value,id,hasCustom=false){const f=themeFavoritesOf(value,hasCustom);return !(THEME_IDS.includes(id)||id==='custom'&&hasCustom)?f:f.includes(id)?f.filter(v=>v!==id):[...f,id]}
export function themeOptions(p,filter='All'){const custom=safeCustom(p?.customTheme),favorites=themeFavoritesOf(p?.themeFavorites,!!custom);const options=[...Object.values(THEMES),...(custom?[custom]:[])];return options.filter(t=>filter==='Favorites'?favorites.includes(t.id):filter==='Dark'?t.mode==='dark':filter==='Light'?t.mode==='light':true)}
export function normalizeThemePrefs(p){const customTheme=safeCustom(p?.customTheme);const theme=THEME_IDS.includes(p?.theme)||p?.theme==='custom'&&customTheme?p.theme:'grandmaster';return {theme,customTheme,themeFavorites:themeFavoritesOf(p?.themeFavorites,!!customTheme)}}
export function resolveTheme(p){const n=normalizeThemePrefs(p);return n.theme==='custom'?n.customTheme:THEMES[n.theme]}
export function exportTheme(theme){const t=validateCustom(theme);return JSON.stringify({kind:'chessdesk-theme',version:THEME_VERSION,name:theme.name,mode:t.mode,palette:t.palette},null,2)}
export function importTheme(text){if(typeof text!=='string'||text.length>32768)throw Error('Theme file too large (32 KB limit)');let x;try{x=JSON.parse(text)}catch{throw Error('Invalid theme JSON')};if(x?.kind!=='chessdesk-theme'||x.version!==THEME_VERSION)throw Error('Unsupported theme file');return validateCustom(x)}
// Keep labels legible even when custom colors are just above the 4.5:1 threshold.
export function heatTint(surface,ink,accent){for(let i=30;i>=0;i--){const c=mix(surface,accent,i/100);if(contrast(ink,c)>=4.5)return c}return surface}
export function cssTokens(theme){const t=themeTokens(theme);return {'--bg':t.bg,'--panel':t.panel,'--ink':t.ink,'--green':t.accent,'--gold':t.gold,'--red':t.red,'--muted':t.muted,'--positive':t.positive,'--surface':t.surface,'--input':t.input,'--chrome':t.chrome,'--border':t.border,'--on-accent':t.onAccent,'--shadow':t.shadow,'--chart-win':t.positive,'--chart-draw':t.muted,'--chart-loss':t.red,'--heat-win':heatTint(t.surface,t.ink,t.positive),'--heat-loss':heatTint(t.surface,t.ink,t.red),'color-scheme':theme.mode}}
