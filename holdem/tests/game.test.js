import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/state.js';
import { buildPots, splitPot } from '../src/game/betting.js';

export function seeded(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const seats = (n) => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `P${i}`, isHuman: false }));
const player = (total, folded = false) => ({ total, folded, out: false });

test('side pots and uncalled bets', () => {
  const pots = buildPots([player(100), player(300), player(500), player(50, true)]);
  assert.deepEqual(pots.map((p) => [p.amount, p.eligible, p.refund]), [
    [350, [0, 1, 2], false],
    [400, [1, 2], false],
    [200, [2], true],
  ]);
});

test('odd chips go left of the dealer', () => {
  assert.deepEqual(splitPot(101, [0, 3], 1, 5), [{ seat: 3, amount: 51 }, { seat: 0, amount: 50 }]);
});

test('blinds, first actor and big blind option', () => {
  const g = new Game({ players: seats(5), rng: seeded(1) });
  g.startHand(); // dealer 0, blinds 1 and 2
  assert.equal(g.actor, 3);
  for (let i = 0; i < 4; i++) g.act({ type: 'call' });
  assert.equal(g.actor, 2);
  assert.equal(g.legalActions().canCheck, true);
  assert.equal(g.legalActions().canRaise, true);
  g.act({ type: 'check' });
  assert.equal(g.street, 'flop');
  assert.equal(g.board.length, 3);
  assert.equal(g.actor, 1);
});

test('heads-up: dealer posts the small blind and acts first preflop', () => {
  const g = new Game({ players: seats(2), rng: seeded(2) });
  const events = g.startHand();
  const hand = events.find((e) => e.type === 'hand');
  assert.equal(hand.sb, hand.dealer);
  assert.equal(g.actor, hand.dealer);
  g.act({ type: 'call' });
  g.act({ type: 'check' });
  assert.notEqual(g.actor, hand.dealer);
});

test('a short all-in does not reopen the betting', () => {
  const g = new Game({ players: seats(3), rng: seeded(3) });
  g.players[0].stack = 1000;
  g.players[1].stack = 1000;
  g.players[2].stack = 90;
  g.startHand(); // dealer 0, sb 1, bb 2
  g.act({ type: 'raise', amount: 60 }); // seat 0
  g.act({ type: 'call' }); // seat 1
  g.act({ type: 'raise', amount: 90 }); // seat 2, all in for 30 more (less than a full raise)
  assert.equal(g.actor, 0);
  assert.equal(g.legalActions().canRaise, false);
});

test('everyone folding awards the pot without a showdown', () => {
  const g = new Game({ players: seats(3), rng: seeded(4) });
  g.startHand();
  g.act({ type: 'fold' });
  const events = g.act({ type: 'fold' });
  assert.ok(!events.some((e) => e.type === 'showdown'));
  assert.equal(g.players[2].stack, 1020); // small blind plus the dealer's ante
  assert.equal(g.street, 'idle');
});

test('the ante is paid by the dealer and rotates with the deal', () => {
  const g = new Game({ players: seats(4), rng: seeded(6) });
  const payers = [];
  for (let h = 0; h < 5; h++) {
    const events = g.startHand();
    const ante = events.find((e) => e.type === 'ante');
    assert.equal(ante.amount, 10);
    assert.equal(ante.seat, g.dealer);
    assert.equal(ante.snap.bets[ante.seat], 0, 'an ante is not a bet');
    assert.equal(g.potWithBets, 40);
    payers.push(ante.seat);
    while (g.actor !== null) g.act({ type: 'fold' });
    assert.equal(g.players.reduce((s, p) => s + p.stack, 0), 4000);
  }
  assert.deepEqual(payers, [0, 1, 2, 3, 0]);
});

test('a dealer who cannot cover ante plus big blind skips the ante', () => {
  const g = new Game({ players: seats(3), rng: seeded(7) });
  g.players[0].stack = 25;
  assert.ok(!g.startHand().some((e) => e.type === 'ante'));
});

test('blinds rise every N hands', () => {
  const g = new Game({ players: seats(2), handsPerLevel: 2, rng: seeded(5) });
  const blinds = [];
  for (let h = 0; h < 5; h++) {
    g.startHand();
    blinds.push(g.blinds[1]);
    g.act({ type: 'fold' });
  }
  assert.deepEqual(blinds, [20, 20, 30, 30, 50]);
});

test('random games conserve chips and always finish', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const rng = seeded(seed);
    const g = new Game({ players: seats(2 + (seed % 5)), rng }); // two to six at a table
    const total = g.players.length * 1000;
    let hands = 0;
    while (!g.over && hands++ < 500) {
      g.startHand();
      let actions = 0;
      while (g.actor !== null) {
        assert.ok(actions++ < 200, 'betting loop');
        const legal = g.legalActions();
        const roll = rng();
        if (roll < 0.15) g.act({ type: 'fold' });
        else if (roll < 0.35 && legal.canRaise) {
          g.act({ type: 'raise', amount: legal.minRaiseTo + Math.floor(rng() * (legal.maxRaiseTo - legal.minRaiseTo + 1)) });
        } else g.act({ type: 'call' });
      }
      assert.equal(g.players.reduce((s, p) => s + p.stack, 0), total, `seed ${seed}`);
    }
    assert.ok(g.over, `seed ${seed} did not finish`);
  }
});
