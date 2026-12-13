// Original, local 24×24 outline icons. No fonts, network assets or dependencies.
export const ACHIEVEMENT_ICONS = Object.freeze({
  elo1400: 'M8 3h8l-3 7h-2L8 3ZM4 3h4l3 7M20 3h-4l-3 7M19 16a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM12 13l1 2 2 .3-1.5 1.5.3 2.2-1.8-1-1.8 1 .3-2.2L9 15.3l2-.3 1-2Z',
  elo1500: 'M7 3h10v6a5 5 0 0 1-10 0V3ZM7 5H3v2a4 4 0 0 0 4 4M17 5h4v2a4 4 0 0 1-4 4M12 14v5M8 21h8M9 19h6v2H9Z',
  elo1600: 'M3 6 4 4 5-7 5 7 4-4-2 13H5L3 6ZM5 16h14M5 22h14',
  recall: 'M12 6C9 3 5 3 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-3-1-7-1-10 2Zm0 0v15M5 8c2-.4 3 0 4 1M5 12c2-.4 3 0 4 1M15 9c1-1 2-1.4 4-1M15 13c1-1 2-1.4 4-1',
  review: 'M12 5c-2-4-7-2-7 2-4 1-4 6-1 8-1 4 4 7 7 4l1-1 1 1c3 3 8 0 7-4 3-2 3-7-1-8 0-4-5-6-7-2ZM12 5v13M5 7l3 2v3M4 15l4-1M19 7l-3 2v3M20 15l-4-1',
  puzzles: 'M22 12a10 10 0 1 1-10-10 10 10 0 0 1 10 10ZM18 12a6 6 0 1 1-6-6 6 6 0 0 1 6 6ZM14 12a2 2 0 1 1-2-2 2 2 0 0 1 2 2Z',
  endgames: 'M5 22V3M5 4c6-4 9 4 15 0v11c-6 4-9-4-15 0M2 22h8',
  study: 'M3 6h18v15H3ZM7 3v6M17 3v6M3 10h18m-13 5 3 3 5-5',
});
export function achievementIcon(id){return Object.hasOwn(ACHIEVEMENT_ICONS,id)?ACHIEVEMENT_ICONS[id]:'M12 3l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z'}
