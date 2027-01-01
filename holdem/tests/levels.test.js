import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, FRIENDS, MAX_OPPONENTS, awayWords } from '../src/levels.js';
import { LINES, LORE, KIN, BANTER, Script } from '../src/ai/dialogue.js';
import { PROFILES } from '../src/ai/profiles.js';
import { seeded } from './game.test.js';

const PLAYERS = [null, ...PROFILES.map((p) => p.id)];
const casts = (id) => PLAYERS.flatMap((me) => Array.from({ length: 12 }, (_, i) => LEVELS[id].cast(seeded(i * 97 + 5), me)));

const SEATS = [1, 2, 3, 4, 5];

test('the apartment seats the four friends, with a guest at the far end', () => {
  for (let i = 0; i < 20; i++) {
    const cast = LEVELS.kitchen.cast(seeded(i + 11));
    assert.deepEqual(cast.map((p) => p.seat), SEATS);
    assert.deepEqual([0, 1, 3, 4].map((k) => cast[k].id), ['rae', 'ashley', 'gretchen', 'tara']);
    assert.ok(!FRIENDS.some((f) => f.id === cast[2].id) && cast[2].id !== 'tony');
  }
});

test('playing as a friend puts a guest in that chair', () => {
  for (const [i, friend] of FRIENDS.entries()) {
    const cast = LEVELS.kitchen.cast(seeded(i + 1), friend.id);
    assert.ok(!cast.some((p) => p.id === friend.id));
    assert.deepEqual(cast.map((p) => p.seat), SEATS);
    assert.equal(new Set(cast.map((p) => p.id)).size, MAX_OPPONENTS);
    assert.equal(cast.filter((p) => FRIENDS.some((f) => f.id === p.id)).length, 3);
  }
});

test('outside the apartment anyone but you can turn up', () => {
  for (const me of PLAYERS) {
    const seen = new Set();
    for (let i = 0; i < 200; i++) {
      const cast = LEVELS.pub.cast(seeded(i * 31 + 7), me);
      assert.deepEqual(cast.map((p) => p.seat), SEATS);
      assert.equal(new Set(cast.map((p) => p.id)).size, MAX_OPPONENTS);
      cast.forEach((p) => seen.add(p.id));
    }
    assert.ok(!seen.has(me));
    assert.equal(seen.size, me ? PROFILES.length - 1 : PROFILES.length);
  }
});

test('Tony is always at Murphy’s, and elsewhere only if picked', () => {
  for (const id of Object.keys(LEVELS)) {
    for (const me of PLAYERS.filter((p) => p !== 'tony')) {
      for (let i = 0; i < 100; i++) {
        const tony = (chosen) => LEVELS[id].cast(seeded(i * 13 + 3), me, chosen).some((p) => p.id === 'tony');
        assert.equal(tony([]), id === 'pub', `${id} ${me}`);
        assert.equal(tony(['gretchen']), id === 'pub', `${id} ${me}`);
        assert.ok(tony(['tony']));
      }
    }
  }
  const full = LEVELS.pub.cast(seeded(1), null, ['rae', 'matt', 'sian', 'tara', 'megan']);
  assert.ok(!full.some((p) => p.id === 'tony'));
});

test('everyone present still has lines, and nobody mentions who is away', () => {
  for (const id of Object.keys(LEVELS)) {
    for (const cast of casts(id)) {
      const script = new Script(seeded(2));
      script.away = awayWords(LEVELS[id], cast);
      assert.ok(LORE.some((l) => script.fits(l)));
      for (const p of cast) {
        for (const situation of Object.keys(LINES[p.id])) {
          if (situation === 'nigel' && id !== 'kitchen') continue;
          if (situation === 'pub' && id !== 'pub') continue;
          const line = script.line(p.id, situation, { who: 'Them', amt: 5 });
          assert.ok(line && script.fits(line), `${id}: ${p.id}/${situation}`);
        }
      }
    }
  }
});

test('Tony is a person at the table like any other', () => {
  const tony = PROFILES.find((p) => p.id === 'tony');
  assert.ok(tony.styles && tony.base && LINES.tony.pub.length);
  for (const lines of Object.values(LINES.tony)) for (const l of lines) assert.ok(l.length <= 72, l);
});

test('picked opponents sit down, and empty chairs are filled', () => {
  for (const id of ['kitchen', 'pub']) {
    for (let n = 1; n <= MAX_OPPONENTS; n++) {
      const chosen = ['matt', 'sian', 'tara', 'brandon', 'casey'].slice(0, n);
      const cast = LEVELS[id].cast(seeded(n), 'rae', chosen);
      assert.deepEqual(cast.slice(0, n).map((p) => p.id), chosen);
      assert.deepEqual(cast.map((p) => p.seat), SEATS);
      assert.equal(new Set(cast.map((p) => p.id)).size, MAX_OPPONENTS);
      assert.ok(!cast.some((p) => p.id === 'rae'));
    }
  }
  const home = LEVELS.kitchen.cast(seeded(3), null, ['matt']).map((p) => p.id);
  assert.equal(home.filter((id) => FRIENDS.some((f) => f.id === id)).length, 4);
  assert.ok(!LEVELS.pub.cast(seeded(1), 'matt', ['matt', 'matt']).some((p) => p.id === 'matt'));
});

test('family and roommates have words for each other', () => {
  const homes = [['matt', 'sian'], ['sian', 'tara'], ['leslie', 'ashley', 'seamus'], ['tara', 'rae', 'gretchen'], ['gretchen', 'monica']]; // the last pair are best friends
  const pairs = homes.flatMap((home) => home.flatMap((a) => home.filter((b) => b !== a).map((b) => `${a}>${b}`)));
  for (const pair of pairs) assert.ok(KIN[pair], pair);
  // Tara, Sian and Gretchen's aunts, uncles and cousin.
  const family = ['tara', 'sian', 'gretchen', 'megan', 'john', 'kaela', 'andy', 'casey', 'delaney'];
  for (const pair of Object.keys(KIN)) {
    const [a, b] = pair.split('>');
    assert.ok(pairs.includes(pair) || (family.includes(a) && family.includes(b)), pair);
  }
  for (const couple of ['megan>john', 'john>megan', 'kaela>andy', 'andy>kaela', 'megan>gretchen', 'gretchen>john', 'kaela>delaney', 'delaney>andy']) assert.ok(KIN[couple], couple);
  const script = new Script(seeded(4));
  for (const pair of homes) {
    for (let i = 0; i < 4; i++) {
      const scene = script.banter(pair, true);
      assert.ok(scene.every(([who]) => pair.includes(who)));
    }
  }
  assert.ok(BANTER.length > 9);
});
