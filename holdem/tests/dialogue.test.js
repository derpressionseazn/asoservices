import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LINES, BANTER, LORE, STAR_SIGN, starTier, Script, betLine, isScary } from '../src/ai/dialogue.js';
import { PROFILES } from '../src/ai/profiles.js';
import { parseCards } from '../src/game/deck.js';
import { seeded } from './game.test.js';

test('every character has something to say in every situation', () => {
  const situations = Object.keys(LINES.rae).sort();
  for (const { id, parody } of PROFILES) {
    // The parodies of real people stay out of the Omegaverse chat.
    const expected = parody ? situations.filter((s) => s !== 'loreReact') : situations;
    assert.deepEqual(Object.keys(LINES[id]).sort(), expected, id);
    for (const [k, lines] of Object.entries(LINES[id])) {
      assert.ok(lines.length, `${id}/${k}`);
      for (const l of lines) assert.ok(l.length <= 72, `too long for a phone bubble: ${l}`);
    }
  }
  for (const scene of BANTER) for (const [id] of scene) assert.ok(LINES[id]);
});

test('lines do not repeat until the set is used up, and placeholders are filled', () => {
  const s = new Script(seeded(3));
  const n = LINES.rae.fold.length;
  assert.equal(new Set(Array.from({ length: n }, () => s.line('rae', 'fold'))).size, n);
  for (let i = 0; i < 8; i++) assert.doesNotMatch(s.line('tara', 'reactRaise', { who: 'Rae', amt: 50 }), /[{}]/);
});

test('banter only involves players still at the table', () => {
  const s = new Script(seeded(4));
  for (let i = 0; i < 20; i++) for (const [id] of s.banter(['rae', 'gretchen']) ?? []) assert.ok(['rae', 'gretchen'].includes(id));
  assert.equal(s.banter(['rae']), null);
});

test('bluff talk is a hint, not proof', () => {
  const rng = seeded(5);
  const rate = (bluff) => Array.from({ length: 2000 }, () => betLine(bluff, rng)).filter((l) => l === 'bluff').length / 2000;
  assert.ok(rate(true) > 0.5 && rate(true) < 0.7);
  assert.ok(rate(false) > 0.05 && rate(false) < 0.2);
});

test('scary boards', () => {
  assert.equal(isScary(parseCards('Ah 9h 2h')), true);
  assert.equal(isScary(parseCards('Ah Ad 2c')), true);
  assert.equal(isScary(parseCards('5h 6d 7c 9s')), true);
  assert.equal(isScary(parseCards('Ah 9d 2c')), false);
});

test('Gretchen\'s lore fits a bubble and stays family friendly', () => {
  assert.ok(LORE.length >= 12);
  for (const l of LORE) {
    assert.ok(l.length <= 92, l);
    assert.doesNotMatch(l, /\b(sex|heats?|knot\w*|mating|rut\w*|breed\w*)\b/i, l);
  }
});

test('Tara gets angrier as the game goes on', () => {
  const tiers = [1, 4, 7, 10, 13, 99].map(starTier);
  assert.deepEqual(tiers, [0, 1, 2, 3, 4, 4]);
  const shouting = (tier) => STAR_SIGN[tier].join('').replace(/[^A-Z]/g, '').length / STAR_SIGN[tier].join('').replace(/[^a-z]/gi, '').length;
  assert.ok(shouting(4) > 0.8 && shouting(0) < 0.2);
});

test('Aunt Megan and Aunt Kaela ask you things, and Megan pours', async () => {
  const { ASKS, POUR_FOR_YOU } = await import('../src/ai/dialogue.js');
  assert.deepEqual(Object.keys(ASKS).sort(), ['kaela', 'megan']);
  for (const l of [...Object.values(ASKS).flat(), ...POUR_FOR_YOU]) assert.ok(l.length <= 72, l);
  assert.ok(PROFILES.find((p) => p.id === 'casey').sober, 'Casey is California sober');
});
