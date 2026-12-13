// Semantic names consumed by the statically imported Lucide registry.
export const ACHIEVEMENT_ICONS=Object.freeze({elo1400:'medal',elo1500:'trophy',elo1600:'crown',recall:'book',review:'review',puzzles:'target',endgames:'flag',study:'calendar'});
export function achievementIcon(id){return Object.hasOwn(ACHIEVEMENT_ICONS,id)?ACHIEVEMENT_ICONS[id]:'star'}
