// Each hand every character picks a style, weighted toward their personality.
// A style shifts the personality's numbers, so Gretchen on a "maniac" hand is
// still gentler than Rae on one.

export const STYLES = {
  maniac:   { open: -0.08, raise: -0.11, value: -0.06, bluff: 0.18,  sticky: 0.08,  aggression: 0.15,  sizes: [0, 1, 4] },
  bully:    { open: 0,     raise: -0.05, value: -0.02, bluff: 0.08,  sticky: 0,     aggression: 0.12,  sizes: [0, 4, 1] },
  balanced: { open: 0,     raise: 0,     value: 0,     bluff: 0,     sticky: 0,     aggression: 0,     sizes: [1, 1, 0] },
  passive:  { open: -0.02, raise: 0.12,  value: 0.08,  bluff: -0.1,  sticky: 0.03,  aggression: -0.25, sizes: [4, 1, 0] },
  rock:     { open: 0.09,  raise: 0.06,  value: 0.04,  bluff: -0.1,  sticky: -0.08, aggression: -0.05, sizes: [2, 2, 0] },
  station:  { open: -0.09, raise: 0.08,  value: 0.05,  bluff: -0.05, sticky: 0.14,  aggression: -0.18, sizes: [3, 1, 0] },
};

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function weightedPick(entries, rng) {
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let roll = rng() * total;
  for (const [value, weight] of entries) {
    roll -= weight;
    if (roll < 0) return value;
  }
  return entries[entries.length - 1][0];
}

export function applyStyle(profile, name) {
  const b = profile.base;
  const s = STYLES[name];
  return {
    name,
    open: clamp(b.open + s.open, 0.05, 0.8),
    raise: clamp(b.raise + s.raise, 0.2, 0.9),
    value: clamp(b.value + s.value, 0.5, 0.92),
    bluff: clamp(b.bluff + s.bluff, 0.01, 0.6),
    sticky: b.sticky + s.sticky,
    aggression: clamp(b.aggression + s.aggression, 0.08, 0.95),
    sizes: b.sizes.map((w, i) => w + s.sizes[i]),
  };
}

export function chooseStyle(profile, rng = Math.random) {
  return applyStyle(profile, weightedPick(Object.entries(profile.styles), rng));
}

/**
 * What the player gets to see. Deliberately unreliable: most bluffs and style
 * changes leak something, and once in a while an honest hand does too.
 */
export function pickTell({ bluff = false, styleChanged = false }, rng = Math.random) {
  if (bluff) return rng() < 0.65 ? 'bluff' : null;
  if (styleChanged) return rng() < 0.7 ? 'change' : null;
  return rng() < 0.04 ? 'bluff' : null;
}
