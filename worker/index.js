// Serves the static site, plus the Hold'em leaderboard under /holdem/api/.
// Entries can be removed in the Cloudflare dashboard: Durable Objects > Data Studio > table "times".

import { DurableObject } from 'cloudflare:workers';
import * as board from './board.js';

const API = '/holdem/api/';
const reply = (body, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });

export class Leaderboard extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = (query, ...args) => ctx.storage.sql.exec(query, ...args).toArray();
    board.setUp(this.sql);
  }

  start(visitor) {
    return board.start(this.sql, { visitor, now: Date.now(), id: crypto.randomUUID() });
  }

  finish(entry) {
    return board.finish(this.sql, { ...entry, now: Date.now() });
  }

  top() {
    return board.top(this.sql);
  }

  winChips(entry) {
    return board.winChips(this.sql, { ...entry, now: Date.now() });
  }

  topChips() {
    return board.topChips(this.sql, Date.now());
  }
}

/** Enough to rate-limit by, without keeping anyone's address. */
async function fingerprint(request) {
  const text = `holdem:${request.headers.get('cf-connecting-ip') ?? 'local'}`;
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(hash).slice(0, 8)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith(API)) return env.ASSETS.fetch(request);
    const route = `${request.method} ${url.pathname.slice(API.length)}`;
    const store = env.LEADERBOARD.get(env.LEADERBOARD.idFromName('main'));
    if (route === 'GET board') return reply({ board: await store.top() });
    if (route === 'GET chips') return reply({ board: await store.topChips() });
    if (request.method !== 'POST') return reply({ error: 'Not found' }, 404);
    // Only pages on this site may write.
    const origin = request.headers.get('origin');
    if (origin && origin !== url.origin) return reply({ error: 'Not allowed' }, 403);
    if (route === 'POST start') {
      const out = await store.start(await fingerprint(request));
      return reply(out.body, out.status);
    }
    if (route === 'POST finish') {
      const text = await request.text();
      let entry;
      try { entry = JSON.parse(text.slice(0, 1000)); } catch { return reply({ error: 'Bad request' }, 400); }
      const out = await store.finish({ runId: entry?.runId, name: entry?.name, ms: entry?.ms });
      return reply(out.body, out.status);
    }
    if (route === 'POST chips') {
      const text = await request.text();
      let entry;
      try { entry = JSON.parse(text.slice(0, 1000)); } catch { return reply({ error: 'Bad request' }, 400); }
      const out = await store.winChips({ player: entry?.player, name: entry?.name, chips: entry?.chips, day: entry?.day, visitor: await fingerprint(request) });
      return reply(out.body, out.status);
    }
    return reply({ error: 'Not found' }, 404);
  },
};
