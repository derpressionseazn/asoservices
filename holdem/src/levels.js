// The two venues and who sits down at each. Seats 1-4 are the opponents.

import { PROFILES } from './ai/profiles.js';

export const FRIENDS = ['rae', 'ashley', 'gretchen', 'tara'].map((id) => PROFILES.find((p) => p.id === id));

/** `count` different people drawn from `pool`. */
function draw(pool, count, rng) {
  const left = [...pool];
  return Array.from({ length: count }, () => left.splice(Math.floor(rng() * left.length), 1)[0]);
}

export const LEVELS = {
  kitchen: {
    id: 'kitchen',
    name: 'Kitchen Table',
    /** The apartment is for the four friends. Play as one and a guest takes that chair. */
    cast(rng = Math.random, me = null) {
      const [guest] = draw(PROFILES.filter((p) => !FRIENDS.includes(p) && p.id !== me), 1, rng);
      return FRIENDS.map((p) => (p.id === me ? { ...guest, seat: p.seat } : p));
    },
    // Words that would make no sense here.
    offstage: [],
  },
  // Everywhere outside the apartment draws its opponents at random.
  pub: {
    id: 'pub',
    name: 'Mrs. Murphy’s',
    cast(rng = Math.random, me = null) {
      return draw(PROFILES.filter((p) => p.id !== me), 4, rng).map((p, i) => ({ ...p, seat: i + 1 }));
    },
    offstage: ['Nigel', 'toaster', 'fridge', 'knife block', 'kettle'],
  },
};

/** Lines that mention these must not be spoken: absent people and props. */
export function awayWords(level, cast) {
  const here = new Set(cast.map((p) => p.id));
  return [...level.offstage, ...PROFILES.filter((p) => !here.has(p.id)).map((p) => p.name)];
}
