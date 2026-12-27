// Betting-round rules and pot splitting. Pure functions over player objects:
// { stack, bet (this street), total (this hand), folded, allIn, out, acted }

export const isLive = (p) => !p.out && !p.folded;
export const canAct = (p) => isLive(p) && !p.allIn;

export function needsAction(players, i, currentBet) {
  const p = players[i];
  if (!canAct(p)) return false;
  if (p.bet < currentBet) return true;
  return !p.acted && players.filter(canAct).length >= 2;
}

export function legalActions(players, i, { currentBet, minRaise }) {
  const p = players[i];
  const toCall = Math.min(Math.max(0, currentBet - p.bet), p.stack);
  const maxRaiseTo = p.bet + p.stack;
  const someoneCanRespond = players.some((q, j) => j !== i && canAct(q));
  // `acted` stays true after a short all-in, so it does not reopen the betting.
  const canRaise = !p.acted && maxRaiseTo > currentBet && someoneCanRespond;
  return {
    toCall,
    canCheck: toCall === 0,
    canRaise,
    minRaiseTo: Math.min(currentBet + minRaise, maxRaiseTo),
    maxRaiseTo,
  };
}

export function commit(p, amount) {
  const paid = Math.min(amount, p.stack);
  p.stack -= paid;
  p.bet += paid;
  p.total += paid;
  if (p.stack === 0) p.allIn = true;
  return paid;
}

/** Splits everything committed this hand into main and side pots. */
export function buildPots(players) {
  const levels = [...new Set(players.filter((p) => isLive(p) && p.total > 0).map((p) => p.total))].sort((a, b) => a - b);
  const pots = [];
  let prev = 0;
  for (const level of levels) {
    let amount = 0;
    for (const p of players) amount += Math.max(0, Math.min(p.total, level) - prev);
    const eligible = players.flatMap((p, i) => (isLive(p) && p.total >= level ? [i] : []));
    const contributors = players.filter((p) => p.total > prev).length;
    pots.push({ amount, eligible, refund: contributors === 1 });
    prev = level;
  }
  // Chips a folded player put in above every live player's total.
  let extra = 0;
  for (const p of players) extra += Math.max(0, p.total - prev);
  if (extra && pots.length) pots[pots.length - 1].amount += extra;
  return pots;
}

/** Even split; odd chips go to the first winners left of the dealer. */
export function splitPot(amount, winners, dealer, seats) {
  const ordered = [...winners].sort((a, b) => ((a - dealer - 1 + seats) % seats) - ((b - dealer - 1 + seats) % seats));
  const base = Math.floor(amount / ordered.length);
  let odd = amount - base * ordered.length;
  return ordered.map((seat) => ({ seat, amount: base + (odd-- > 0 ? 1 : 0) }));
}
