import { makeDeck } from '../game/deck.js';
import { evaluate } from '../game/evaluator.js';
import { isLive } from '../game/betting.js';
import { weightedPick, applyStyle, STYLES } from './style.js';
import { drunkStyle, drunkness, misread } from './drinks.js';

/** Starting-hand strength 0..1, based on the Chen formula. AA is 1, 72o is 0. */
export function preflopStrength([a, b]) {
  const hi = Math.max(a.r, b.r);
  const lo = Math.min(a.r, b.r);
  let pts = { 14: 10, 13: 8, 12: 7, 11: 6 }[hi] ?? hi / 2;
  if (hi === lo) {
    pts = Math.max(5, pts * 2);
  } else {
    if (a.s === b.s) pts += 2;
    const gap = hi - lo - 1;
    pts -= [0, 1, 2, 4][gap] ?? 5;
    if (gap <= 1 && hi < 12) pts += 1;
  }
  return Math.max(0, Math.min(1, (pts + 1) / 21));
}

/** Win chance against one random hand, by dealing out the rest many times. */
export function equity(hole, board, rng = Math.random, iterations = 220) {
  const known = new Set([...hole, ...board].map((c) => c.r * 4 + c.s));
  const deck = makeDeck().filter((c) => !known.has(c.r * 4 + c.s));
  const need = 2 + (5 - board.length);
  let wins = 0;
  for (let n = 0; n < iterations; n++) {
    for (let i = 0; i < need; i++) {
      const j = i + Math.floor(rng() * (deck.length - i));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    const runout = board.concat(deck.slice(2, need));
    const mine = evaluate(hole.concat(runout)).score;
    const theirs = evaluate([deck[0], deck[1], ...runout]).score;
    wins += mine > theirs ? 1 : mine === theirs ? 0.5 : 0;
  }
  return wins / iterations;
}

function raiseTo(game, legal, style, rng) {
  const bb = game.blinds[1];
  const size = weightedPick([['small', style.sizes[0]], ['medium', style.sizes[1]], ['over', style.sizes[2]]], rng);
  let to;
  if (game.street === 'preflop') {
    const mult = game.currentBet <= bb ? { small: 2.5, medium: 3.5, over: 6 } : { small: 2.2, medium: 3, over: 4.5 };
    to = game.currentBet * mult[size];
  } else {
    const frac = { small: 0.4, medium: 0.7, over: 1.5 }[size] * (0.9 + rng() * 0.25);
    to = game.currentBet + frac * (game.potWithBets + legal.toCall);
  }
  to = Math.round(to / 5) * 5;
  return { size, amount: Math.max(legal.minRaiseTo, Math.min(to, legal.maxRaiseTo)) };
}

/**
 * Chooses an action for the seat whose turn it is.
 * Returns { type, amount?, bluff, size? } — `type` and `amount` feed game.act().
 */
export function decide(game, profile, handStyle, rng = Math.random, drinks = 0) {
  const seat = game.actor;
  const p = game.players[seat];
  const legal = game.legalActions(seat);
  let style = handStyle;
  // Tara sometimes changes their mind in the middle of a hand.
  if (profile.id === 'tara' && rng() < 0.25) {
    const names = Object.keys(STYLES);
    style = applyStyle(profile, names[Math.floor(rng() * names.length)]);
  }
  style = drunkStyle(style, drinks);

  const opponents = game.players.filter((q, i) => i !== seat && isLive(q)).length;
  const bb = game.blinds[1];
  const passive = legal.canCheck ? { type: 'check', bluff: false } : { type: 'fold', bluff: false };
  const call = { type: legal.canCheck ? 'check' : 'call', bluff: false };
  const stackShare = legal.toCall / Math.max(1, p.stack);
  const raise = (bluff) => {
    let { amount, size } = raiseTo(game, legal, style, rng);
    // Bluffs rarely put the whole stack at risk.
    if (bluff && size !== 'over') amount = Math.max(legal.minRaiseTo, Math.min(amount, p.bet + Math.round(p.stack * 0.5)));
    return { type: 'raise', amount, size, bluff };
  };

  // Past a few drinks, sometimes the hand just goes on instinct.
  if (rng() < drunkness(drinks) * 0.1) {
    if (legal.canRaise && rng() < 0.35) return raise(true);
    return call;
  }

  if (game.street === 'preflop') {
    const s = preflopStrength(p.hole) + (rng() - 0.5) * 0.06 + misread(drinks, rng);
    const shorthanded = Math.max(0, 4 - opponents) * 0.035;
    const priceUp = Math.max(0, Math.log2(game.currentBet / bb)) * 0.045;
    const openNeed = style.open - shorthanded + priceUp + stackShare * 0.3 - style.sticky * 0.5;
    const raiseNeed = style.raise - shorthanded + game.raises * 0.11 + stackShare * 0.2;

    if (p.stack <= bb * 8 && legal.canRaise && s >= style.open + 0.06 - shorthanded) {
      return { type: 'raise', amount: legal.maxRaiseTo, size: 'over', bluff: false };
    }
    if (legal.canRaise && s >= raiseNeed && rng() < style.aggression) return raise(false);
    if (legal.canRaise && game.raises === 0 && s < style.open && rng() < style.bluff * 0.4) return raise(true);
    if (legal.canCheck) return call;
    if (s >= openNeed) return call;
    if (legal.toCall <= bb / 2 && rng() < 0.4 + style.sticky) return call;
    return passive;
  }

  const eq = Math.max(0, Math.min(1, equity(p.hole, game.board, rng) + misread(drinks, rng)));
  const adjusted = eq - (opponents - 1) * 0.05;

  if (legal.toCall === 0) {
    if (legal.canRaise && adjusted >= style.value - 0.04 && rng() < style.aggression) return raise(false);
    if (legal.canRaise && eq < 0.5 && rng() < style.bluff / (1 + (opponents - 1) * 0.3)) return raise(true);
    return call;
  }

  const potBefore = Math.max(1, game.potWithBets - legal.toCall);
  const potOdds = legal.toCall / (game.potWithBets + legal.toCall);
  const need = 0.2 + potOdds * 0.6 + Math.min(1.5, legal.toCall / potBefore) * 0.1 + stackShare * 0.14 - style.sticky;

  if (legal.canRaise && game.raises < 3 && adjusted >= style.value + 0.08 && rng() < style.aggression) return raise(false);
  if (legal.canRaise && game.raises < 2 && eq < 0.42 && rng() < style.bluff * 0.3) return raise(true);
  if (adjusted >= need) return call;
  return passive;
}
