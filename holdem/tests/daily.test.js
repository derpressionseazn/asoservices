import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import * as board from '../../worker/board.js';
import { dayOf } from '../src/tournament.js';
import { loadDaily, addWin } from '../src/daily.js';

function memory() {
  const db = new DatabaseSync(':memory:');
  const sql = (query, ...args) => db.prepare(query).all(...args);
  board.setUp(sql);
  return sql;
}

const noon = Date.parse('2026-12-30T18:00:00Z');
const win = (sql, extra) => board.winChips(sql, { player: 'aaaaaaaa', name: 'Sam', chips: 100, day: dayOf(extra?.now ?? noon), visitor: 'v', now: noon, ...extra });

test('a day starts at midnight in Chicago', () => {
  assert.equal(dayOf(Date.parse('2026-12-31T05:59:00Z')), '2026-12-30');
  assert.equal(dayOf(Date.parse('2026-12-31T06:00:00Z')), '2026-12-31');
});

test('the daily board ranks by chips and keeps each player’s highest total', () => {
  const sql = memory();
  win(sql, { chips: 500 });
  win(sql, { chips: 200 });
  win(sql, { player: 'bbbbbbbb', name: 'Jo', chips: 900 });
  assert.deepEqual(board.topChips(sql, noon).map((r) => [r.name, r.chips]), [['Jo', 900], ['Sam', 500]]);
  assert.equal(board.topChips(sql, noon + 24 * 3600_000).length, 0);
});

test('the daily board turns away bad entries', () => {
  const sql = memory();
  assert.equal(win(sql, { chips: 0 }).status, 422);
  assert.equal(win(sql, { chips: 2_000_000 }).status, 422);
  assert.equal(win(sql, { name: '' }).status, 422);
  assert.equal(win(sql, { player: 'x' }).status, 400);
  assert.equal(win(sql, { day: '2026-12-29' }).status, 409);
  for (let i = 0; i < 10; i++) assert.equal(win(sql, { player: `player-${i}` }).status, 200);
  assert.equal(win(sql, { player: 'player-99' }).status, 429);
});

test('today’s tally starts over each day and keeps the player id', () => {
  const data = new Map();
  const storage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
  const first = addWin(storage, loadDaily(storage, '2026-12-30', () => 'me'), 300);
  assert.equal(loadDaily(storage, '2026-12-30').chips, 300);
  assert.deepEqual(loadDaily(storage, '2026-12-31'), { player: first.player, day: '2026-12-31', chips: 0 });
});
