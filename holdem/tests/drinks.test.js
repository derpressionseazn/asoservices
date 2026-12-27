import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_DRINKS, addDrink, drunkStyle, slur, hazyHint, misread } from '../src/ai/drinks.js';
import { decide } from '../src/ai/decide.js';
import { PROFILES } from '../src/ai/profiles.js';
import { applyStyle } from '../src/ai/style.js';
import { Game } from '../src/game/state.js';
import { seeded } from './game.test.js';

test('drinks stack up to a cap', () => {
  let d = 0;
  for (let i = 0; i < 20; i++) d = addDrink(d);
  assert.equal(d, MAX_DRINKS);
});

test('sober players are unaffected', () => {
  const style = applyStyle(PROFILES[1], 'rock');
  assert.equal(drunkStyle(style, 0), style);
  assert.equal(misread(0), 0);
  assert.equal(slur('This is a sentence.', 2), 'This is a sentence.');
  assert.equal(hazyHint('Pair of Kings', 0), 'Pair of Kings');
});

test('drunk players slur and doubt their own cards', () => {
  assert.notEqual(slur('She sells seashells by the seashore all night.', 6, seeded(2)), 'She sells seashells by the seashore all night.');
  assert.notEqual(hazyHint('Pair of Kings', 6), 'Pair of Kings');
});

/** How often each character puts chips in preflop when facing the big blind. */
function entryRate(profile, drinks) {
  const rng = seeded(11);
  const style = applyStyle(profile, 'balanced');
  let entered = 0;
  for (let i = 0; i < 1500; i++) {
    const g = new Game({ players: Array.from({ length: 5 }, (_, k) => ({ name: `${k}` })), rng });
    g.startHand();
    const move = decide(g, profile, style, rng, drinks);
    if (move.type === 'call' || move.type === 'raise') entered++;
  }
  return entered / 1500;
}

test('every character plays looser the more they drink', () => {
  for (const p of PROFILES) {
    const [sober, mid, hammered] = [0, 3, MAX_DRINKS].map((d) => entryRate(p, d));
    console.log(`${p.name.padEnd(9)} enters ${[sober, mid, hammered].map((v) => `${Math.round(v * 100)}%`).join(' -> ')}`);
    assert.ok(mid > sober && hammered > mid, p.name);
  }
});
