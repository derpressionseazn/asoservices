// Best five-card poker hand from 5-7 cards. Higher `score` wins; equal is a tie.

import { RANK_LABELS } from './deck.js';

export const CATEGORY_NAMES = [
  'High Card', 'Pair', 'Two Pair', 'Three of a Kind', 'Straight',
  'Flush', 'Full House', 'Four of a Kind', 'Straight Flush', 'Royal Flush',
];

const PLURAL = { 2: 'Twos', 3: 'Threes', 4: 'Fours', 5: 'Fives', 6: 'Sixes', 7: 'Sevens', 8: 'Eights', 9: 'Nines', 10: 'Tens', 11: 'Jacks', 12: 'Queens', 13: 'Kings', 14: 'Aces' };

/** Highest card of a straight in the set of ranks, or 0. The wheel (A-5) is 5. */
function straightHigh(ranks) {
  let mask = 0;
  for (const r of ranks) mask |= 1 << r;
  if (mask & (1 << 14)) mask |= 1 << 1;
  for (let high = 14; high >= 5; high--) {
    if (((mask >> (high - 4)) & 31) === 31) return high;
  }
  return 0;
}

const score = (cat, ranks) => {
  let s = cat;
  for (let i = 0; i < 5; i++) s = s * 15 + (ranks[i] || 0);
  return s;
};

export function evaluate(cards) {
  const sorted = [...cards].sort((a, b) => b.r - a.r);
  const byRank = new Map();
  const bySuit = [[], [], [], []];
  for (const c of sorted) {
    if (!byRank.has(c.r)) byRank.set(c.r, []);
    byRank.get(c.r).push(c);
    bySuit[c.s].push(c);
  }
  // Larger groups first, then higher rank.
  const groups = [...byRank.values()].sort((a, b) => b.length - a.length || b[0].r - a[0].r);
  const flush = bySuit.find((s) => s.length >= 5);

  const runCards = (pool, high) => {
    const out = [];
    for (let r = high; r > high - 5; r--) out.push(pool.find((c) => c.r === (r === 1 ? 14 : r)));
    return out;
  };
  const result = (cat, ranks, used, name) => ({ category: cat, score: score(cat, ranks), name, cards: used });
  const kickers = (used, n) => sorted.filter((c) => !used.includes(c)).slice(0, n);

  if (flush) {
    const high = straightHigh(flush.map((c) => c.r));
    if (high === 14) return result(9, [14], runCards(flush, high), 'Royal Flush');
    if (high) return result(8, [high], runCards(flush, high), `Straight Flush, ${RANK_LABELS[high]} high`);
  }
  const [g0, g1] = groups;
  if (g0.length === 4) {
    const k = kickers(g0, 1);
    return result(7, [g0[0].r, ...k.map((c) => c.r)], [...g0, ...k], `Four ${PLURAL[g0[0].r]}`);
  }
  if (g0.length === 3 && g1 && g1.length >= 2) {
    return result(6, [g0[0].r, g1[0].r], [...g0, ...g1.slice(0, 2)], `Full House, ${PLURAL[g0[0].r]} over ${PLURAL[g1[0].r]}`);
  }
  if (flush) {
    const used = flush.slice(0, 5);
    return result(5, used.map((c) => c.r), used, `Flush, ${RANK_LABELS[used[0].r]} high`);
  }
  const high = straightHigh(byRank.keys());
  if (high) return result(4, [high], runCards(sorted, high), `Straight, ${RANK_LABELS[high]} high`);
  if (g0.length === 3) {
    const k = kickers(g0, 2);
    return result(3, [g0[0].r, ...k.map((c) => c.r)], [...g0, ...k], `Three ${PLURAL[g0[0].r]}`);
  }
  if (g0.length === 2 && g1 && g1.length === 2) {
    const used = [...g0, ...g1];
    const k = kickers(used, 1);
    return result(2, [g0[0].r, g1[0].r, ...k.map((c) => c.r)], [...used, ...k], `Two Pair, ${PLURAL[g0[0].r]} and ${PLURAL[g1[0].r]}`);
  }
  if (g0.length === 2) {
    const k = kickers(g0, 3);
    return result(1, [g0[0].r, ...k.map((c) => c.r)], [...g0, ...k], `Pair of ${PLURAL[g0[0].r]}`);
  }
  const used = sorted.slice(0, 5);
  return result(0, used.map((c) => c.r), used, `${RANK_LABELS[used[0].r]} high`);
}
