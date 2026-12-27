// Winning a pot earns a drink, and drinks make players less rational.
// No DOM here, so it can be tested.

export const MAX_DRINKS = 6;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** 0 (sober) to 1 (hammered). */
export const drunkness = (drinks) => clamp(drinks / MAX_DRINKS, 0, 1);

export const addDrink = (drinks) => Math.min(MAX_DRINKS, drinks + 1);

export function drunkLabel(drinks) {
  if (drinks <= 0) return 'Sober';
  if (drinks <= 2) return 'Tipsy';
  if (drinks <= 4) return 'Buzzed';
  return 'Hammered';
}

/** A playing style after `drinks` drinks: looser, pushier and harder to scare off. */
export function drunkStyle(style, drinks) {
  const t = drunkness(drinks);
  if (!t) return style;
  return {
    ...style,
    open: clamp(style.open - 0.2 * t, 0.03, 0.8),
    raise: clamp(style.raise - 0.18 * t, 0.15, 0.9),
    value: clamp(style.value - 0.2 * t, 0.4, 0.92),
    bluff: clamp(style.bluff + 0.22 * t, 0.01, 0.65),
    sticky: style.sticky + 0.18 * t,
    aggression: clamp(style.aggression + 0.2 * t, 0.08, 0.95),
    sizes: [style.sizes[0], style.sizes[1], style.sizes[2] + 3 * t],
  };
}

/** How wrong someone can be about their own hand, either way. */
export const misread = (drinks, rng = Math.random) => (rng() - 0.5) * 0.45 * drunkness(drinks) || 0; // never -0

/** Slurred speech. Deterministic for a given rng, and gentle enough to read. */
export function slur(text, drinks, rng = Math.random) {
  if (drinks < 3) return text;
  const t = drunkness(drinks);
  let out = text.replace(/s(?=[a-z' ])/g, (s) => (rng() < 0.45 * t ? 'sh' : s));
  out = out.replace(/\b(\w*?)([aeiou])(\w+)\b/g, (word, a, v, b) => (rng() < 0.16 * t ? `${a}${v}${v}${v}${b}` : word));
  if (rng() < 0.5 * t) out = `${out} *hic*`;
  return out;
}

/** The hint under your own cards gets less helpful as you drink. */
export function hazyHint(hint, drinks) {
  if (drinks < 3) return hint;
  if (drinks < 5) return `${hint}… probably?`;
  return 'You are fairly sure those are cards.';
}
