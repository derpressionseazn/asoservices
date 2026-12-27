import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, FRIENDS, awayWords } from '../src/levels.js';
import { LINES, LORE, Script } from '../src/ai/dialogue.js';
import { PROFILES } from '../src/ai/profiles.js';
import { seeded } from './game.test.js';

const casts = (id) => FRIENDS.map((_, i) => LEVELS[id].cast(() => (i + 0.5) / FRIENDS.length));

test('the kitchen seats the four friends', () => {
  assert.deepEqual(LEVELS.kitchen.cast().map((p) => p.id), ['rae', 'ashley', 'gretchen', 'tara']);
});

test('the pub seats Tony and three friends, one per chair', () => {
  const satOut = new Set();
  for (const cast of casts('pub')) {
    assert.deepEqual(cast.map((p) => p.seat), [1, 2, 3, 4]);
    assert.equal(cast.filter((p) => p.id === 'tony').length, 1);
    satOut.add(FRIENDS.find((f) => !cast.some((p) => p.id === f.id)).id);
  }
  assert.equal(satOut.size, 4);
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
