// Semantic icon assignments; no custom SVG geometry.
export const GROUP_ICONS=Object.freeze({home:'home',review:'review',train:'target',insights:'chart',workspace:'layers'});
export const ADVANCED_ICONS=Object.freeze({Puzzles:'puzzle',Opponent:'users',Endgames:'flag','Review+':'review',Library:'library',Sync:'sync',Transpositions:'branch',Weekly:'report',Forecast:'forecast'});
export const TAB_ICONS=Object.freeze({Defense:'shield',Vision:'grid',Rush:'swing',Strategy:'book',Mentor:'target',Overview:'home',Daily:'calendar',Calculate:'review',EndgameAcademy:'flag',Games:'games',Engine:'cpu',Training:'plan',Coach:'review',Academy:'library',DNA:'chart',Tal:'crown',Tactics:'swing',Openings:'branch',Adaptive:'target',Spar:'crown',Performance:'chart',Repertoire:'book',Analytics:'chart',Weaknesses:'warning',Development:'history',Settings:'settings'});
export function routeIcon(tab,section){return tab==='Advanced'?(Object.hasOwn(ADVANCED_ICONS,section)?ADVANCED_ICONS[section]:'layers'):(Object.hasOwn(TAB_ICONS,tab)?TAB_ICONS[tab]:'info')}
export const TAG_ICONS=Object.freeze({'Opening knowledge':'book','Tactics / calculation':'target','Time management':'clock','Middlegame planning':'plan',Endgame:'flag','Blunder / hanging piece':'swing',Conversion:'trophy',Defense:'shield',Other:'info'});
export function tagIcon(tag){return Object.hasOwn(TAG_ICONS,tag)?TAG_ICONS[tag]:'review'}
export const TRAINING_ICONS=Object.freeze({engine:'cpu',clock:'clock',recall:'book',opening:'branch','review-tag':'review',review:'review',baseline:'baseline'});
const TITLES=Object.freeze({'Calculation & critical moves':'cpu','Clock management':'clock','Opening recall':'book','Opening repair':'branch','Review your losses':'review','Build a training baseline':'baseline'});
// Saved plans have generated item IDs rather than recommendation IDs; use their existing titles.
export function trainingIcon(task){const title=task?.title||'';if(title.startsWith('Review focus: '))return tagIcon(title.slice(14));if(Object.hasOwn(TRAINING_ICONS,task?.id))return TRAINING_ICONS[task.id];if(Object.hasOwn(TITLES,title))return TITLES[title];return 'plan'}
export const RESULT_ICONS=Object.freeze({win:'win',loss:'loss',draw:'draw'});
export function resultIcon(result){return Object.hasOwn(RESULT_ICONS,result)?RESULT_ICONS[result]:'info'}
export function reviewIcon(reviewed){return reviewed?'check':'pending'}
export function severityIcon(cp){return cp==null?'info':cp>=200?'swing':cp>=100?'mistake':cp>=50?'inaccuracy':'small'}
