// Chips you have won today, kept on this phone. No DOM in here.

export const DAILY_KEY = 'holdem-daily';

/** Today's tally. The player id stays the same from day to day. */
export function loadDaily(storage, day, makeId = () => crypto.randomUUID()) {
  let saved = null;
  try { saved = JSON.parse(storage.getItem(DAILY_KEY)); } catch { /* blocked */ }
  return { player: saved?.player ?? makeId(), day, chips: saved?.day === day ? saved.chips : 0 };
}

export function addWin(storage, tally, gain) {
  const next = { ...tally, chips: tally.chips + gain };
  try { storage.setItem(DAILY_KEY, JSON.stringify(next)); } catch { /* blocked */ }
  return next;
}
