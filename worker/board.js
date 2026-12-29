// Leaderboard rules, kept apart from Cloudflare so they can be tested in Node.
// `sql(query, ...args)` runs one statement and returns the rows.

import { cleanName } from '../holdem/src/tournament.js';

export const MIN_MS = 90_000; // nobody wins four tables faster than this
const SLACK_MS = 5000;
const STARTS_PER_HOUR = 30;
const KEEP_RUNS_MS = 30 * 24 * 3600_000;
const SHOWN = 50;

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
