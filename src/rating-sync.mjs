// Only the player stats endpoint supplies official ratings, peaks and snapshots.
// A game's rating is a separate, dated observation, never an inferred Elo change.
const modes = ['rapid', 'blitz', 'bullet', 'daily'];
const rating = (n) => Number.isSafeInteger(n) && n > 0;
const timestamp = (n) => Number.isSafeInteger(n) && n > 0 && n <= 8640000000000;
const dated = (date) =>
  timestamp(date)
    ? ' · ' +
      new Date(date * 1000).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '';

export function ratingMetadata(s) {
  const user = s.user.toLowerCase();
  const saved = s.ratingSync?.user === user ? s.ratingSync : null;
  const archive = {};
  for (const mode of modes) {
    const row = saved?.archive?.[mode];
    if (rating(row?.rating) && timestamp(row?.date))
      archive[mode] = { rating: row.rating, date: row.date };
  }
  const valid = (a) => (Array.isArray(a) ? modes.filter((m) => a.includes(m)) : []);
  return { user, archive, refreshed: valid(saved?.refreshed), peaks: valid(saved?.peaks) };
}

export function recordGameRating(meta, raw, game) {
  if (
    raw.rated !== true ||
    raw.rules !== 'chess' ||
    !modes.includes(game.mode) ||
    !timestamp(game.end) ||
    !rating(game.rating)
  )
    return false;
  const old = meta.archive[game.mode];
  if (old && game.end < old.date) return false;
  meta.archive[game.mode] = { date: game.end, rating: game.rating };
  // An unchanged game still verifies the displayed value on a repeat sync.
  return true;
}

export function pendingRatings(s) {
  return { ...s, ratingSync: { ...ratingMetadata(s), refreshed: [], peaks: [] } };
}

export function applyStats(s, data) {
  if (!data || typeof data !== 'object' || Array.isArray(data) || data.message || data.error)
    throw Error('Invalid ratings response');
  const { ratingSync } = pendingRatings(s);
  const stats = { ...s.stats };
  const snapshots = [...s.snapshots];
  for (const mode of modes) {
    const key = 'chess_' + mode;
    const incoming = data[key];
    const last = incoming?.last;
    if (!rating(last?.rating) || !timestamp(last.date)) continue;
    const previous = s.stats[key];
    if (timestamp(previous?.last?.date) && previous.last.date > last.date) continue;
    const entry = { ...previous, ...incoming };
    if (rating(incoming.best?.rating)) ratingSync.peaks.push(mode);
    else if (previous?.best) entry.best = previous.best;
    else delete entry.best;
    stats[key] = entry;
    ratingSync.refreshed.push(mode);
    const row = { mode, t: last.date, rating: last.rating };
    if (!snapshots.some((a) => a.mode === mode && a.t === row.t && a.rating === row.rating))
      snapshots.push(row);
  }
  if (!ratingSync.refreshed.length) throw Error('No current ratings returned');
  // Retain other Chess.com fields (tactics, puzzles, etc.) without replacing
  // missing or invalid time classes with empty or older results.
  for (const [key, value] of Object.entries(data)) {
    if (!modes.some((mode) => key === 'chess_' + mode) && key !== '__proto__') stats[key] = value;
  }
  return { ...s, stats, snapshots, ratingSync };
}

export function ratingView(s, mode) {
  const meta = ratingMetadata(s);
  const stats = s.stats['chess_' + mode];
  const official = rating(stats?.last?.rating) ? stats.last : null;
  const game = meta.archive[mode];
  const best = rating(stats?.best?.rating) ? stats.best.rating : null;
  const peak = {
    best,
    bestLabel: !best
      ? 'Not synchronized'
      : meta.peaks.includes(mode)
        ? 'Official Chess.com best'
        : 'Saved official best',
  };
  if (game && (!official || !timestamp(official.date) || game.date > official.date)) {
    return { ...peak, value: game.rating, source: 'archive', label: 'Archive' + dated(game.date) };
  }
  if (official) {
    const fresh = meta.refreshed.includes(mode);
    return {
      ...peak,
      value: official.rating,
      source: fresh ? 'official' : 'saved',
      label: (fresh ? 'Official' : 'Saved official') + dated(official.date),
    };
  }
  if (mode === 'rapid' && rating(s.baseline))
    return { ...peak, value: s.baseline, source: 'reference', label: 'Reference · ' + s.baselineDate };
  return { ...peak, value: null, source: 'none', label: 'Not synchronized' };
}
