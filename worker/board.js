// Leaderboard rules, kept apart from Cloudflare so they can be tested in Node.
// `sql(query, ...args)` runs one statement and returns the rows.

import { cleanName, dayOf } from '../holdem/src/tournament.js';

export const MIN_MS = 90_000; // nobody wins four tables faster than this
const SLACK_MS = 5000;
const STARTS_PER_HOUR = 30;
const KEEP_RUNS_MS = 30 * 24 * 3600_000;
const SHOWN = 50;
const MAX_DAY_CHIPS = 1_000_000;
const PLAYERS_PER_DAY = 10; // from one address
const KEEP_DAYS_MS = 7 * 24 * 3600_000;

// Stored rot13 so the source isn't a page of swearing.
const BLOCKED = 'shpx fuvg phag ovgpu avttre avttn snttbg ergneq encvfg uvgyre anmv chffl juber fyhg qvpx pbpx cravf intvan xvxr puvax genaal'
  .split(' ').map((w) => w.replace(/[a-z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 97 + 13) % 26) + 97)));
const LOOKALIKES = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't' };

export function nameAllowed(name) {
  const flat = name.toLowerCase().replace(/[013457]/g, (c) => LOOKALIKES[c]).replace(/[^\p{L}]/gu, '');
  return !BLOCKED.some((word) => flat.includes(word));
}

export function setUp(sql) {
  sql('CREATE TABLE IF NOT EXISTS runs (id TEXT PRIMARY KEY, started INTEGER NOT NULL, visitor TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0)');
  sql('CREATE TABLE IF NOT EXISTS times (id TEXT PRIMARY KEY, name TEXT NOT NULL, ms INTEGER NOT NULL, finished INTEGER NOT NULL)');
  sql('CREATE TABLE IF NOT EXISTS chips (day TEXT NOT NULL, player TEXT NOT NULL, name TEXT NOT NULL, chips INTEGER NOT NULL, visitor TEXT NOT NULL, updated INTEGER NOT NULL, PRIMARY KEY (day, player))');
}

/** Most chips won today, for each name. */
export const topChips = (sql, now) => sql(
  'SELECT name, SUM(chips) AS chips FROM chips WHERE day = ? GROUP BY lower(name) ORDER BY chips DESC, MAX(updated) LIMIT ?', dayOf(now), SHOWN,
);

/**
 * Records a player's running total for today. The game runs on the player's
 * phone, so the total is taken on trust within these limits.
 */
export function winChips(sql, { player, name, chips, day, visitor, now }) {
  const fail = (status, error) => ({ status, body: { error } });
  const clean = cleanName(name);
  if (!clean || !nameAllowed(clean)) return fail(422, 'Pick a different name.');
  if (!/^[a-z0-9-]{8,40}$/i.test(String(player))) return fail(400, 'Bad request');
  if (!Number.isInteger(chips) || chips < 1 || chips > MAX_DAY_CHIPS) return fail(422, 'That total doesn’t add up.');
  const today = dayOf(now);
  if (day !== today) return fail(409, 'That day is over.');
  sql('DELETE FROM chips WHERE updated < ?', now - KEEP_DAYS_MS);
  const [known] = sql('SELECT chips FROM chips WHERE day = ? AND player = ?', today, player);
  if (!known) {
    const [{ n }] = sql('SELECT COUNT(*) AS n FROM chips WHERE day = ? AND visitor = ?', today, visitor);
    if (n >= PLAYERS_PER_DAY) return fail(429, 'Too many players from here today.');
  }
  sql(
    'INSERT INTO chips (day, player, name, chips, visitor, updated) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (day, player) DO UPDATE SET name = excluded.name, chips = MAX(chips.chips, excluded.chips), updated = CASE WHEN excluded.chips > chips.chips THEN excluded.updated ELSE chips.updated END',
    today, player, clean, chips, visitor, now,
  );
  return { status: 200, body: { name: clean, board: topChips(sql, now) } };
}

export function start(sql, { visitor, now, id }) {
  sql('DELETE FROM runs WHERE started < ?', now - KEEP_RUNS_MS);
  const [{ n }] = sql('SELECT COUNT(*) AS n FROM runs WHERE visitor = ? AND started > ?', visitor, now - 3600_000);
  if (n >= STARTS_PER_HOUR) return { status: 429, body: { error: 'Too many new runs. Try again later.' } };
  sql('INSERT INTO runs (id, started, visitor) VALUES (?, ?, ?)', id, now, visitor);
  return { status: 200, body: { runId: id } };
}

/** Best time for each name, fastest first. */
export const top = (sql) => sql(
  'SELECT name, MIN(ms) AS ms FROM times GROUP BY lower(name) ORDER BY ms, finished LIMIT ?', SHOWN,
);

export function finish(sql, { runId, name, ms, now }) {
  const fail = (status, error) => ({ status, body: { error } });
  const clean = cleanName(name);
  if (!clean || !nameAllowed(clean)) return fail(422, 'Pick a different name.');
  const [run] = sql('SELECT started, done FROM runs WHERE id = ?', String(runId));
  if (!run) return fail(404, 'That run isn’t on record.');
  if (run.done) return fail(409, 'That run is already on the board.');
  if (!Number.isInteger(ms) || ms < MIN_MS || ms > now - run.started + SLACK_MS) return fail(422, 'That time doesn’t add up.');
  sql('UPDATE runs SET done = 1 WHERE id = ?', String(runId));
  sql('INSERT INTO times (id, name, ms, finished) VALUES (?, ?, ?, ?)', String(runId), clean, ms, now);
  const [{ n }] = sql('SELECT COUNT(*) AS n FROM (SELECT MIN(ms) AS best FROM times GROUP BY lower(name)) WHERE best < ?', ms);
  return { status: 200, body: { name: clean, rank: n + 1, board: top(sql) } };
}
