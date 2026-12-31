import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { Game } from '../src/game/state.js';
import * as t from '../src/tournament.js';
import * as board from '../../worker/board.js';

const players = () => ['you', 'a', 'b', 'c', 'd'].map((id) => ({ id, name: id, isHuman: id === 'you' }));
const game = () => new Game({ players: players(), handsPerLevel: t.HANDS_PER_LEVEL });
const fresh = () => ({ stacks: [1000, 1000, 1000, 1000, 1000], handNo: 0, dealer: -1, committed: 0 });

test('leaving mid-hand forfeits what you put in, and chips are conserved', () => {
  const table = fresh();
  const g = game();
  g.startHand();
  while (g.actor !== 0) g.act({ type: 'fold' });
  g.act({ type: 'raise', amount: 200 });
  t.checkpoint(table, g);
  assert.equal(table.committed, 210); // you dealt, so the ante is yours too
  const again = game();
  assert.equal(t.restore(again, table), true);
  assert.equal(again.players[0].stack, 790);
  assert.equal(again.players.reduce((s, p) => s + p.stack, 0), 5000);
  assert.equal(again.handNo, 1);
});

test('forfeiting your whole stack ends the run', () => {
  assert.equal(t.restore(game(), { ...fresh(), handNo: 4, dealer: 2, committed: 1000 }), false);
});

test('the clock only counts while running', () => {
  let now = 0;
  const clock = t.createClock(() => now);
  clock.reset(500);
  now = 100;
  assert.equal(clock.read(), 500);
  clock.start(); now = 1100; clock.stop(); now = 9000;
  assert.equal(clock.read(), 1500);
  assert.equal(t.formatTime(3_725_000), '1:02:05');
});

function memory() {
  const db = new DatabaseSync(':memory:');
  const sql = (query, ...args) => db.prepare(query).all(...args);
  board.setUp(sql);
  return sql;
}

test('the board ranks each name once and refuses bad entries', () => {
  const sql = memory();
  const run = (id, name, ms, now = 1_000_000) => {
    board.start(sql, { visitor: 'v', now: 0, id });
    return board.finish(sql, { runId: id, name, ms, now });
  };
  assert.equal(run('1', 'Sam', 600_000).body.rank, 1);
  assert.equal(run('2', 'Ari', 500_000).body.rank, 1);
  assert.equal(run('3', 'sam', 400_000).body.rank, 1);
  assert.deepEqual(board.top(sql).map((r) => r.ms), [400_000, 500_000]);
  assert.equal(board.finish(sql, { runId: '1', name: 'Sam', ms: 600_000, now: 1_000_000 }).status, 409);
  assert.equal(run('4', 'Sh1t', 600_000).status, 422);
  assert.equal(run('5', 'Quick', 1000).status, 422);
  assert.equal(run('6', 'Liar', 600_000, 200_000).status, 422);
  assert.equal(board.finish(sql, { runId: 'nope', name: 'Sam', ms: 600_000, now: 1 }).status, 404);
});

test('the kitchen starts everyone even', () => {
  const run = t.newRun('Sam', null);
  const table = t.seatTable(run, ['a', 'b', 'c', 'd']);
  assert.deepEqual(table.stacks, [1000, 1000, 1000, 1000, 1000]);
  assert.equal(table.scale, 1);
});

test('chips you win carry to the next table, with the stakes and blinds raised to match', () => {
  const run = t.newRun('Sam', null);
  const won = game();
  won.players.forEach((p, i) => { p.stack = i === 0 ? 5000 : 0; p.out = i > 0; });
  assert.equal(t.carryOut(run, won), 5000);
  run.stage = 1;
  const table = t.seatTable(run, ['a', 'b', 'c', 'd']);
  assert.deepEqual(table.stacks, [5000, 2500, 2500, 2500, 2500]);
  assert.equal(table.scale, 3);
  const g = new Game({ players: players(), handsPerLevel: t.HANDS_PER_LEVEL, blindScale: table.scale });
  assert.equal(t.restore(g, table), true);
  assert.deepEqual(g.players.map((p) => p.stack), table.stacks);
  assert.deepEqual(g.blinds, [30, 60]);
  // Winning every table: 1000, then 5000, 15000 and 45000 into the casino.
  run.chips = 15000; run.stage = 2;
  assert.equal(t.seatTable(run, ['a', 'b', 'c', 'd']).scale, 9);
  run.chips = 45000; run.stage = 3;
  assert.deepEqual(t.seatTable(run, ['a', 'b', 'c', 'd']).stacks, [45000, 22500, 22500, 22500, 22500]);
});

test('a run saved before chips carried over plays on as it did', () => {
  const { chips, ...old } = t.newRun('Sam', null);
  const table = t.seatTable({ ...old, stage: 2 }, ['a', 'b', 'c', 'd']);
  assert.deepEqual(table.stacks, [1000, 1000, 1000, 1000, 1000]);
  assert.equal(table.scale, 1);
});

test('a bigger table conserves chips through a reload and to the end', () => {
  let seed = 9;
  const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const run = { ...t.newRun('Sam', null), stage: 1, chips: 5000 };
  const table = t.seatTable(run, ['a', 'b', 'c', 'd']);
  let g = new Game({ players: players(), handsPerLevel: t.HANDS_PER_LEVEL, blindScale: table.scale, rng });
  t.restore(g, table);
  const total = 15000;
  for (let hand = 0; !g.over && hand < 400; hand++) {
    g.startHand();
    while (g.actor !== null) {
      const legal = g.legalActions();
      const r = rng();
      const move = r < 0.15 && legal.canRaise ? { type: 'raise', amount: legal.minRaiseTo }
        : legal.canCheck ? { type: 'check' } : r < 0.6 ? { type: 'call' } : { type: 'fold' };
      g.act(move);
      t.checkpoint(table, g);
    }
    if (hand === 3) { // reload between hands
      g = new Game({ players: players(), handsPerLevel: t.HANDS_PER_LEVEL, blindScale: table.scale, rng });
      t.restore(g, table);
    }
    assert.equal(g.players.reduce((s, p) => s + p.stack, 0), total);
  }
});

test('a full six-seat table carries over the same way', () => {
  const run = { ...t.newRun('Sam', null), stage: 1, chips: 6000 };
  const table = t.seatTable(run, ['a', 'b', 'c', 'd', 'e']);
  assert.deepEqual(table.stacks, [6000, 3000, 3000, 3000, 3000, 3000]);
  assert.equal(table.scale, 4); // 21,000 on the table against 6,000 in the kitchen
  assert.equal(table.drinks.length, 6);
});
