import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, FRIENDS, awayWords } from '../src/levels.js';
import { LINES, LORE, Script } from '../src/ai/dialogue.js';
import { PROFILES } from '../src/ai/profiles.js';
import { seeded } from './game.test.js';

const PLAYERS = [null, ...PROFILES.map((p) => p.id)];
const casts = (id) => PLAYERS.flatMap((me) => Array.from({ length: 12 }, (_, i) => LEVELS[id].cast(seeded(i * 97 + 5), me)));

test('the apartment seats the four friends', () => {
  assert.deepEqual(LEVELS.kitchen.cast().map((p) => p.id), ['rae', 'ashley', 'gretchen', 'tara']);
});

test('playing as a friend puts a guest in that chair', () => {
  for (const [i, friend] of FRIENDS.entries()) {
    const cast = LEVELS.kitchen.cast(seeded(i + 1), friend.id);
    assert.ok(!cast.some((p) => p.id === friend.id));
    assert.deepEqual(cast.map((p) => p.seat), [1, 2, 3, 4]);
    assert.equal(cast.filter((p) => FRIENDS.some((f) => f.id === p.id)).length, 3);
  }
});

test('outside the apartment anyone but you can turn up', () => {
  for (const me of PLAYERS) {
    const seen = new Set();
    for (let i = 0; i < 200; i++) {
      const cast = LEVELS.pub.cast(seeded(i * 31 + 7), me);
      assert.deepEqual(cast.map((p) => p.seat), [1, 2, 3, 4]);
      assert.equal(new Set(cast.map((p) => p.id)).size, 4);
      cast.forEach((p) => seen.add(p.id));
    }
    assert.ok(!seen.has(me));
    assert.equal(seen.size, me ? PROFILES.length - 1 : PROFILES.length);
  }
});

test('everyone present still has lines, and nobody mentions who is away', () => {
  for (const id of ['kitchen', 'pub']) {
    for (const cast of casts(id)) {
      const script = new Script(seeded(2));
      script.away = awayWords(LEVELS[id], cast);
      assert.ok(LORE.some((l) => script.fits(l)));
      for (const p of cast) {
        for (const situation of Object.keys(LINES[p.id])) {
          if (situation === 'nigel' && id === 'pub') continue;
          if (situation === 'pub' && id === 'kitchen') continue;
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
