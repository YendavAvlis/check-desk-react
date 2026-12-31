import {labDefaults,readLab} from './lab-state.mjs';
import {mentorDefaults,validateMentor} from './mentor-state.mjs';
import {applyStats, pendingRatings, ratingMetadata, ratingView, recordGameRating} from './rating-sync.mjs';
import {blankPractice,validatePractice} from './practice-model.mjs';
import {blankAdaptive,validateAdaptive} from './sparring-model.mjs';
import {blankAcademy,validateAcademy} from './academy-model.mjs';
import {blankTactics,validateTactics} from './tactics-model.mjs';
import {blankTal,validateTal} from './tal-model.mjs';
import {blankAdvanced,validateAdvanced} from './advanced-model.mjs';
import {validPlan} from './training-model.mjs';
import {validReport} from './engine-model.mjs';
import {validateOpeningExtras} from './repertoire-model.mjs';
export const KEY='chessdesk-v1', defaults=()=>({version:2,lab:labDefaults(),mentor:mentorDefaults(),practice:blankPractice(),adaptive:blankAdaptive(),academy:blankAcademy(),tactics:blankTactics(),tal:blankTal(),advanced:blankAdvanced(),trainingPlan:null,engineReports:{},user:'Mr_SV',target:1600,baseline:1301,baselineDate:'2026-12-09',months:6,games:[],stats:{},snapshots:[],reviews:{},sessions:[],repertoire:[{id:'scotch',name:'Scotch Game',color:'White',against:'1...e5 2...Nc6',line:'1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Nxd4',match:'Scotch',level:0,notes:'Study 4...Nf6 and 4...Bc5 first.'},{id:'caro',name:'Caro-Kann Defense',color:'Black',against:'1.e4',line:'1. e4 c6 2. d4 d5',match:'Caro-Kann',level:0,notes:'Advance, Classical, Exchange and Fantasy variations.'},{id:'qgd',name:"Queen’s Gambit Declined",color:'Black',against:'1.d4 2.c4',line:'1. d4 d5 2. c4 e6',match:'Queen|Gambit Declined',level:0,notes:'Exchange and Orthodox variations; prepare separately against the London.'}]});
export function summary(a){const w=a.filter(g=>g.result==='win').length,d=a.filter(g=>g.result==='draw').length,l=a.filter(g=>g.result==='loss').length;return {w,d,l,n:a.length,score:a.length?(w+d/2)/a.length:NaN}}
function outcome(r){if(r==='win')return'win';if(['agreed','repetition','stalemate','insufficient','50move','timevsinsufficient'].includes(r))return'draw';if(['checkmated','timeout','resigned','lose','abandoned','kingofthehill','threecheck','bughouse'].includes(r))return'loss';return null}
const tag=(pgn,k)=>String(pgn||'').match(new RegExp('^\\['+k+' "([^"\\r\\n]*)"\\]','m'))?.[1]||'';
export function normalize(g,user){if(g.rules&&g.rules!=='chess'||g.rated===false)return null;let white=g.white?.username?.toLowerCase()===user.toLowerCase(),black=g.black?.username?.toLowerCase()===user.toLowerCase();if(!white&&!black)return null;let me=white?g.white:g.black,opp=white?g.black:g.white,r=outcome(me.result);if(!r||!g.end_time||!g.url)return null;let opening=tag(g.pgn,'Opening')||decodeURIComponent((g.eco||tag(g.pgn,'ECOUrl')).split('/').pop()||'').replace(/-/g,' ')||tag(g.pgn,'ECO')||'Unknown';return{id:g.url,url:g.url,end:g.end_time,mode:g.time_class,color:white?'White':'Black',rating:Number(me.rating)||null,opponent:opp.username,oppRating:Number(opp.rating)||null,result:r,reason:me.result,opening,eco:tag(g.pgn,'ECO'),accuracy:Number.isFinite(g.accuracies?.[white?'white':'black'])?g.accuracies[white?'white':'black']:null,pgn:g.pgn||'',time:g.time_control||''}}
export function matches(r, g) {
  if (g.color !== r.color) return false;
  const text = g.opening.toLowerCase();
  if (r.color === 'Black') {
    const pterodactyl = /\b(?:hyper[ -]?accelerated[ -]pterodactyl|pterodactyl(?:[ -]defen[cs]e)?[: -]+western|rhamph?orhynchus)\b/.test(text)
      || text === 'pterodactyl';
    if (r.name === 'Hyperaccelerated Pterodactyl' && r.match === 'Pterodactyl') return pterodactyl;
    if (r.name === 'Sicilian Defence' && r.match === 'Sicilian' && pterodactyl) return false;
  }
  const norwegian = /\b(?:norwegian[ -](?:rat|defen[cs]e|gambit)|north[ -]sea[ -]defen[cs]e|horseshoe[ -]variation)\b/.test(text);
  if (r.color === 'Black' && r.name === 'Norwegian Rat' && r.match === 'Norwegian Rat')
    return norwegian;
  if (r.color === 'Black' && /^modern defen[cs]e$/i.test(r.name) && /^modern defen[cs]e$/i.test(r.match))
    return !norwegian && /\bmodern[ -]defen[cs]e\b/.test(text);
  if (r.color === 'Black' && /^pirc defen[cs]e$/i.test(r.name) && r.match === 'Pirc')
    return /\bpirc\b/.test(text);
  if (r.color === 'White' && r.name === 'Jobava London System' && r.match === 'Jobava')
    return /\bjobava\b/.test(text);
  const terms = r.match.toLowerCase().split('|').map((x) => x.trim()).filter(Boolean);
  if (!terms.length || !terms.every((x) => text.includes(x))) return false;
  // Keep imported opening tags separate even when they share the word Vienna.
  if (r.name === 'Vienna System' && r.match === 'Vienna')
    return !/gambit|qgd/.test(text);
  if (r.name === 'Vienna Gambit' && r.match === 'Vienna|Gambit')
    return !/queen.?s gambit|qgd/.test(text);
  return true;
}
export const categories=['Opening knowledge','Tactics / calculation','Time management','Middlegame planning','Endgame','Blunder / hanging piece','Conversion','Defense','Other'];
export const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random();
export const pct=x=>Number.isFinite(x)?(x*100).toFixed(1)+'%':'—';
export const date=t=>new Date(t*1000).toLocaleDateString();
export const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN;
export const today=()=>new Date().toLocaleDateString('en-CA');
export function mergeGames(existing, incoming){const map=new Map(existing.map(g=>[g.id,g]));for(const g of incoming)if(g)map.set(g.id,{...map.get(g.id),...g});return [...map.values()];}
export function filtered(s,mode,period){return s.games.filter(g=>g.mode===mode&&(period==='all'||g.end>=Date.now()/1000-Number(period)*86400)).sort((a,b)=>a.end-b.end);}
export function migrate(b){if(!b||![1,2].includes(b.version)||typeof b.user!=='string'||!/^[\w-]+$/.test(b.user)||!Array.isArray(b.games)||!Array.isArray(b.repertoire)||!Array.isArray(b.sessions)||!Array.isArray(b.snapshots)||!b.stats||!b.reviews||Array.isArray(b.reviews)||!b.games.every(g=>g&&typeof g.id==='string'&&Number.isFinite(g.end)&&['win','loss','draw'].includes(g.result)&&['White','Black'].includes(g.color)&&typeof g.opening==='string')||!b.repertoire.every(r=>r&&typeof r.id==='string'&&typeof r.name==='string'&&typeof r.match==='string'&&Number.isFinite(r.level)))throw Error('Invalid Chess Desk backup');b.repertoire.forEach(validateOpeningExtras);const engineReports=b.engineReports??{};if(!engineReports||typeof engineReports!=='object'||Array.isArray(engineReports)||!Object.values(engineReports).every(validReport))throw Error('Invalid engine report in backup');const trainingPlan=b.trainingPlan??null;if(!validPlan(trainingPlan))throw Error('Invalid training plan in backup');return {...defaults(),...b,lab:readLab(b.lab),mentor:validateMentor(b.mentor),...(b.ratingSync ? {ratingSync:ratingMetadata(b)} : {}),practice:validatePractice(b.practice),adaptive:validateAdaptive(b.adaptive),academy:validateAcademy(b.academy),tactics:validateTactics(b.tactics),tal:validateTal(b.tal),advanced:validateAdvanced(b.advanced),engineReports,trainingPlan,version:2};}
export async function fetchJSON(url) {
  const r = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(25000) });
  if (!r.ok) throw Object.assign(Error('Chess.com HTTP ' + r.status), { status: r.status });
  return r.json();
}

// Both the sync button and manual monthly JSON imports use this path.
// A repeated game can refresh a rating even if the game count stays the same.
export function mergeArchive(s, raw, checkedModes = new Set()) {
  if (!Array.isArray(raw?.games)) throw Error('Missing games in archive');
  const ratingSync = ratingMetadata(s);
  const incoming = [];
  for (const g of raw.games) {
    try {
      const game = normalize(g, s.user);
      if (!game) continue;
      if (recordGameRating(ratingSync, g, game)) checkedModes.add(game.mode);
      incoming.push(game);
    } catch {
      /* One malformed game must not discard the rest of the month. */
    }
  }
  return { ...s, games: mergeGames(s.games, incoming), ratingSync };
}

// Retain the text-only API for existing callers.
export async function synchronize(s, update, progress, selected = 'rapid') {
  return (await syncWithNotice(s, update, progress, selected)).message;
}

export async function syncWithNotice(s, update, progress, selected = 'rapid') {
  // This set only contains ratings verified by this attempt, never cached ones.
  const checkedModes = new Set();
  const player = (name) => 'https://api.chess.com/pub/player/' + encodeURIComponent(name);
  const base = player(s.user.toLowerCase());
  let next = pendingRatings(s);
  let statsError,
    archiveError,
    limited = false;
  const errors = [];

  async function ratings(url) {
    try {
      next = applyStats(next, await fetchJSON(url + '/stats'));
      statsError = null;
    } catch (e) {
      statsError = e;
      limited = e.status === 429;
    }
  }

  progress('Fetching official ratings…');
  await ratings(base);
  if (!statsError) update(next);

  if (!limited) {
    try {
      const { archives } = await fetchJSON(base + '/games/archives');
      if (!Array.isArray(archives)) throw Error('Missing archive list');
      const urls = archives.slice(-Number(s.months));
      for (const [i, url] of urls.entries()) {
        progress(`Importing archive ${i + 1} of ${urls.length}…`);
        try {
          next = mergeArchive(next, await fetchJSON(url), checkedModes);
          update(next);
        } catch (e) {
          errors.push(e.status === 404 ? 'A monthly game archive is unavailable.' : e.message);
          if (e.status === 429) {
            limited = true;
            break;
          }
        }
      }
    } catch (e) {
      archiveError = e;
      limited = e.status === 429;
      errors.push(e.status === 404 ? 'The game archive is unavailable.' : 'Archives: ' + e.message);
    }
  }

  // Chess.com can return an internal error as HTTP 404 while the same
  // account's archives work. Retry once after the archive requests, in series.
  if (statsError?.status === 404 && !archiveError && !limited) {
    progress('Rechecking official ratings…');
    await ratings(player(s.user));
  }

  const view = ratingView(next, selected);
  const mode = selected.charAt(0).toUpperCase() + selected.slice(1);
  const added = next.games.length - s.games.length;
  const stored = next.games.length;
  const counts = added + (added === 1 ? ' new game. ' : ' new games. ') + stored + ' stored.';

  // Only soften a stats 404 when all archives loaded and the selected
  // rating was actually verified. Do not advance the full-sync timestamp.
  if (
    statsError?.status === 404 &&
    !errors.length &&
    view.source === 'archive' &&
    checkedModes.has(selected)
  ) {
    update(next);
    const summary = added ? counts : stored + (stored === 1 ? ' game stored.' : ' games stored.');
    return {
      message: mode + ' rating from your latest archived game. ' + summary,
      temporary: true,kind:'archive',
    };
  }

  const hint =
    view.source === 'archive'
      ? 'Showing your saved ' + mode + ' archive rating.'
      : view.source === 'saved'
        ? 'Showing your saved ' + mode + ' rating.'
        : '';
  if (statsError) {
    if (statsError.status === 404) {
      errors.unshift(
        archiveError?.status === 404
          ? 'Check the Chess.com username. Local data kept.'
          : ['Official ratings unavailable.', hint, 'Try again later.'].filter(Boolean).join(' '),
      );
    } else {
      errors.unshift(('Official ratings unavailable (' + statsError.message + '). ' + hint).trim());
    }
  } else if (view.source === 'saved' || view.source === 'archive') {
    errors.unshift('Official ' + mode + ' stats are missing or older. ' + hint);
  }
  if (limited) errors.push('Rate limited. Try again later.');
  if (!errors.length) next = { ...next, lastSync: Date.now() };
  update(next);
  const outcome = errors.length ? 'Partial sync: ' + errors.join(' ') : 'Synchronization complete.';
  return { message: counts + ' ' + outcome, kind: errors.length ? "partial":"official",temporary: errors.length === 0 };
}
export { tag };
