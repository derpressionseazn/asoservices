import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LINES, BANTER, Script, betLine, isScary } from '../src/ai/dialogue.js';
import { PROFILES } from '../src/ai/profiles.js';
import { parseCards } from '../src/game/deck.js';
import { seeded } from './game.test.js';

test('every character has something to say in every situation', () => {
  const situations = Object.keys(LINES.rae).sort();
  for (const { id } of PROFILES) {
    assert.deepEqual(Object.keys(LINES[id]).sort(), situations, id);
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
