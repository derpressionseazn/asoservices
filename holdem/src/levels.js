// The two venues and who sits down at each. Seats 1-4 are the opponents.

import { PROFILES } from './ai/profiles.js';

export const FRIENDS = PROFILES.filter((p) => p.id !== 'tony');
const TONY = PROFILES.find((p) => p.id === 'tony');

export const LEVELS = {
  kitchen: {
    id: 'kitchen',
    name: 'Kitchen Table',
    cast: () => FRIENDS,
    // Words that would make no sense here.
    offstage: [],
  },
  pub: {
    id: 'pub',
    name: 'Mrs. Murphy’s',
    /** Tony takes one friend's chair, a different one from game to game. */
    cast(rng = Math.random) {
      const out = FRIENDS[Math.floor(rng() * FRIENDS.length)];
      return FRIENDS.map((p) => (p === out ? { ...TONY, seat: out.seat } : p));
    },
    offstage: ['Nigel', 'toaster', 'fridge', 'knife block', 'kettle'],
  },
};

/** Lines that mention these must not be spoken: absent people and props. */
export function awayWords(level, cast) {
  const here = new Set(cast.map((p) => p.id));
  return [...level.offstage, ...PROFILES.filter((p) => !here.has(p.id)).map((p) => p.name)];
}
