// The venues and who sits down at each. Seats 1-4 are the opponents.

import { PROFILES } from './ai/profiles.js';

export const FRIENDS = ['rae', 'ashley', 'gretchen', 'tara'].map((id) => PROFILES.find((p) => p.id === id));

/** `count` different people drawn from `pool`. */
function draw(pool, count, rng) {
  const left = [...pool];
  return Array.from({ length: count }, () => left.splice(Math.floor(rng() * left.length), 1)[0]);
}

const byId = (id) => PROFILES.find((p) => p.id === id);
const seatAll = (list) => list.map((p, i) => ({ ...p, seat: i + 1 }));

/** The player's choice of opponents: real people, not the player, four at most. */
const picked = (ids, me) => [...new Set(ids)].filter((id) => id !== me && byId(id)).slice(0, 4).map(byId);

// Murphy's is Tony's place. He only sits anywhere else if you pick him.
const REGULAR = 'tony';

// Everywhere outside the apartment fills empty chairs at random.
function anyone(rng = Math.random, me = null, chosen = []) {
  const mine = picked(chosen, me);
  const rest = PROFILES.filter((p) => p.id !== me && p.id !== REGULAR && !mine.includes(p));
  return seatAll([...mine, ...draw(rest, 4 - mine.length, rng)]);
}

const HOME_PROPS = ['Nigel', 'toaster', 'fridge', 'knife block', 'kettle'];
const PUB_PROPS = ['Murphy', 'pool table', 'darts', ' pub', 'Pub'];

/** Tony takes a free chair at Murphy's, unless you filled all four without him. */
function murphys(rng = Math.random, me = null, chosen = []) {
  const mine = picked(chosen, me);
  const seated = mine.length < 4 && me !== REGULAR && !mine.some((p) => p.id === REGULAR);
  return anyone(rng, me, seated ? [...mine.map((p) => p.id), REGULAR] : chosen);
}

export const LEVELS = {
  kitchen: {
    id: 'kitchen',
    name: 'Kitchen Table',
    /**
     * Anyone you picked sits down. Empty chairs go to the four friends first,
     * as this is their apartment, then to a guest.
     */
    cast(rng = Math.random, me = null, chosen = []) {
      const mine = picked(chosen, me);
      const free = (p) => p.id !== me && p.id !== REGULAR && !mine.includes(p);
      if (!mine.length) {
        const [guest] = draw(PROFILES.filter((p) => !FRIENDS.includes(p) && p.id !== me && p.id !== REGULAR), 1, rng);
        return FRIENDS.map((p) => (p.id === me ? { ...guest, seat: p.seat } : p));
      }
      const friends = draw(FRIENDS.filter(free), Math.min(4 - mine.length, FRIENDS.filter(free).length), rng);
      const guests = draw(PROFILES.filter((p) => free(p) && !FRIENDS.includes(p)), 4 - mine.length - friends.length, rng);
      return seatAll([...mine, ...friends, ...guests]);
    },
    // Words that would make no sense here.
    offstage: [],
  },
  pub: { id: 'pub', name: 'Mrs. Murphy’s', cast: murphys, offstage: HOME_PROPS },
  boat: { id: 'boat', name: 'Lake Michigan', cast: anyone, offstage: [...HOME_PROPS, ...PUB_PROPS] },
  casino: { id: 'casino', name: 'The Casino', cast: anyone, offstage: [...HOME_PROPS, ...PUB_PROPS] },
};

/** Lines that mention these must not be spoken: absent people and props. */
export function awayWords(level, cast) {
  const here = new Set(cast.map((p) => p.id));
  return [...level.offstage, ...PROFILES.filter((p) => !here.has(p.id)).map((p) => p.name)];
}
