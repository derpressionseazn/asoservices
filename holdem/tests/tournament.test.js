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
