// Third-party SVGs remain independently licensed; do not recolor or modify them.
export const REV='eab0a91b911ee3ff50b29743fe017000c4e68932';
export const GIF_REV='d2665934f2467e570ccc325e943bcecc0a72fe3b';
const LILA=`https://raw.githubusercontent.com/lichess-org/lila/${REV}/public/piece/`;
const GIF=`https://raw.githubusercontent.com/lichess-org/lila-gif/${GIF_REV}/theme/piece/`;
const nc='CC-BY-NC-SA-4.0';
const entries=[
 ['cburnett','Cburnett','Classical','Colin M. L. Burnett','GPL-2.0-or-later'],['chessnut','Chessnut','Modern','Alexis Luengas','Apache-2.0'],['merida','Merida','Classical','Armando Hernandez Marroquin','GPL-2.0-or-later'],['fantasy','Fantasy','Artistic','Maurizio Monge','MIT'],['rhosgfx','RhosGFX','Artistic','RhosGFX','CC0-1.0'],['spatial','Spatial','Modern','Maurizio Monge','MIT'],
 ['maestro','Maestro','Classical','sadsnake1',nc],['staunty','Staunty','Classical','sadsnake1',nc],['california','California','Classical','Jerry S.',nc],['dubrovny','Dubrovny','Classical','sadsnake1',nc],['cardinal','Cardinal','Modern','sadsnake1',nc],['fresca','Fresca','Modern','sadsnake1',nc],['gioco','Gioco','Modern','sadsnake1',nc],['tatiana','Tatiana','Modern','sadsnake1',nc],['pirouetti','Pirouetti','Minimalist','pirouetti','AGPL-3.0-or-later'],['shapes','Shapes','Minimalist','flugsio','CC-BY-SA-4.0'],['minimal-warmth','Minimal Warmth','Minimalist','blunder_reign',nc],['firi','Firi','Minimalist','James Faure','CC-BY-4.0'],['celtic','Celtic','Artistic','Maurizio Monge','MIT'],['monarchy','Monarchy','Artistic','slither77',nc],['anarcandy','Anarcandy','Artistic','caderek',nc],['pixel','Pixel','Artistic','therealqtpi','AGPL-3.0-or-later'],
 ['ninja','Ninja','Artistic','Chess Desk','Original artwork'],
 ['medieval','Medieval','Artistic','Chess Desk','Original artwork'],
 ['barbarian','Barbarian','Artistic','Chess Desk','Original artwork']
];
export const CATALOG=entries.map(([id,name,category,author,license],i)=>({id,name,category,author,license,original:i<6,nonCommercial:license===nc,source:license==='Original artwork'?`scripts/${id}-pieces.mjs`:(id==='monarchy'?GIF:LILA)+id+'/'}));
export const PIECE_SETS=CATALOG.map(x=>x.id);
export const CATEGORIES=['All','Favorites','Classical','Modern','Minimalist','Artistic'];
export const BOARD_COLORS={sage:['#e8e6d5','#78947e'],walnut:['#e7c79e','#8c5939'],midnight:['#b9c9d9','#465c78'],marble:['#e4e2e0','#81818a'],tournament:['#eeeed2','#769656'],royal:['#e7d9bc','#776489']};
export const COMBINATIONS=[['grandmaster','maestro','sage'],['ivory','staunty','walnut'],['oled','cardinal','marble'],['arctic-blue','fresca','midnight'],['amethyst','celtic','royal'],['coastal','minimal-warmth','sage'],['midnight-amber','chessnut','midnight'],['crimson-atlantic','monarchy','royal'],['terracotta','tatiana','walnut'],['obsidian-copper','maestro','walnut'],['nordic-frost','fresca','midnight'],['deep-ocean','cardinal','sage'],['graphite-lime','staunty','tournament'],['royal-violet','celtic','royal'],['bordeaux','monarchy','royal'],['mocha-night','tatiana','walnut'],['cyber-dusk','spatial','marble']].map(([theme,pieceSet,board])=>({theme,pieceSet,board}));
export function favoritesOf(x){return Array.isArray(x)?[...new Set(x.filter(id=>PIECE_SETS.includes(id)))]:[]}
export function toggleFavorite(x,id){const f=favoritesOf(x);return !PIECE_SETS.includes(id)?f:f.includes(id)?f.filter(v=>v!==id):[...f,id]}
export function filterCatalog(category,query,favorites){const q=String(query||'').trim().toLowerCase(),f=favoritesOf(favorites);return CATALOG.filter(s=>(category==='All'||category==='Favorites'&&f.includes(s.id)||s.category===category)&&(!q||`${s.name} ${s.author} ${s.category}`.toLowerCase().includes(q)))}
export function applyPieceSelection(p,pieceSet,board,theme){if(!PIECE_SETS.includes(pieceSet)||!Object.hasOwn(BOARD_COLORS,board))return p;return {...p,pieceSet,board,...(COMBINATIONS.some(c=>c.theme===theme&&c.pieceSet===pieceSet&&c.board===board)?{theme}:{})}}
