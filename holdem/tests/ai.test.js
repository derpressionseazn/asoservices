import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/state.js';
import { FRIENDS as PROFILES } from '../src/levels.js';
import { chooseStyle } from '../src/ai/style.js';
import { decide, preflopStrength, equity } from '../src/ai/decide.js';
import { parseCards } from '../src/game/deck.js';
import { seeded } from './game.test.js';

test('preflop strength orders hands sensibly', () => {
  const s = (t) => preflopStrength(parseCards(t));
  assert.equal(s('As Ah'), 1);
  assert.ok(s('Ks Kh') > s('As Ks'));
  assert.ok(s('As Ks') > s('9h 8h'));
  assert.ok(s('9h 8h') > s('7h 2d'));
});

test('equity reflects made hands', () => {
  const rng = seeded(9);
  assert.ok(equity(parseCards('As Ah'), parseCards('Ad 7c 2s'), rng) > 0.9);
  assert.ok(equity(parseCards('3s 4h'), parseCards('Ad Kc 9s Jh Qd'), rng) < 0.2);
});

/** Plays AI-only tables and counts what each character does. */
function measure(hands) {
  const rng = seeded(42);
  const stats = Object.fromEntries(PROFILES.map((p) => [p.id, {
    hands: 0, entered: 0, raisedPre: 0, raises: 0, calls: 0, folds: 0, bluffs: 0, styles: new Set(),
  }]));
  const seats = [{ name: 'bot', isHuman: false }, ...PROFILES.map((p) => ({ id: p.id, name: p.name }))];
  let game;
  for (let h = 0; h < hands; h++) {
    if (!game || game.over || game.players.some((p) => p.out)) {
      game = new Game({ players: seats, rng, handsPerLevel: 8 });
    }
    const styles = PROFILES.map((p) => chooseStyle(p, rng));
    PROFILES.forEach((p, i) => { stats[p.id].hands++; stats[p.id].styles.add(styles[i].name); });
    const entered = new Set();
    const raisedPre = new Set();
    game.startHand();
    while (game.actor !== null) {
      const seat = game.actor;
      const profile = PROFILES[seat - 1];
      if (!profile) { game.act({ type: 'call' }); continue; }
      const st = stats[profile.id];
      const preflop = game.street === 'preflop';
      const move = decide(game, profile, styles[seat - 1], rng);
      if (move.type === 'raise') { st.raises++; if (preflop) raisedPre.add(profile.id); }
      if (move.type === 'call') st.calls++;
      if (move.type === 'fold') st.folds++;
      if (move.bluff) st.bluffs++;
      if (preflop && (move.type === 'call' || move.type === 'raise')) entered.add(profile.id);
      game.act(move);
    }
    for (const id of entered) stats[id].entered++;
    for (const id of raisedPre) stats[id].raisedPre++;
  }
  return stats;
}

test('the four characters play measurably differently', () => {
  const s = measure(600);
  const vpip = (id) => s[id].entered / s[id].hands;
  const raiseShare = (id) => s[id].raises / (s[id].raises + s[id].calls);
  const bluffRate = (id) => s[id].bluffs / s[id].hands;
  for (const p of PROFILES) {
    console.log(`${p.name.padEnd(9)} plays ${(vpip(p.id) * 100).toFixed(0)}%  raise share ${(raiseShare(p.id) * 100).toFixed(0)}%  bluffs/100 ${(bluffRate(p.id) * 100).toFixed(0)}  styles ${s[p.id].styles.size}`);
    assert.ok(s[p.id].styles.size >= 4, `${p.name} should vary style between hands`);
  }
  assert.ok(vpip('gretchen') > vpip('rae'), 'Gretchen is the loosest of the two');
  assert.ok(vpip('ashley') < vpip('rae') && vpip('ashley') < vpip('gretchen') && vpip('ashley') < vpip('tara'), 'Ashley is tightest');
  assert.ok(raiseShare('rae') > raiseShare('tara') && raiseShare('rae') > raiseShare('gretchen') * 2, 'Rae raises most');
  assert.ok(raiseShare('ashley') < raiseShare('tara') && raiseShare('ashley') < raiseShare('rae') / 2, 'Ashley is timid: she mostly calls');
  assert.ok(raiseShare('gretchen') < raiseShare('ashley') && raiseShare('gretchen') < raiseShare('tara'), 'Gretchen rarely raises');
  assert.ok(bluffRate('rae') > bluffRate('tara') && bluffRate('rae') > bluffRate('ashley') * 4, 'Rae bluffs most');
});
