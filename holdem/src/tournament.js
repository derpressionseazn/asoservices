// The tournament: four tables in order against the clock. No DOM in here.

export const STAGES = ['kitchen', 'pub', 'boat', 'casino'];
export const HANDS_PER_LEVEL = 3; // blinds rise faster than in a single game
export const SAVE_KEY = 'holdem-tournament';
export const NAME_MAX = 14;

export const cleanName = (name) => String(name ?? '').replace(/[^\p{L}\p{N} .'_-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX).trim();

export function formatTime(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const pad = (n) => String(n).padStart(2, '0');
  const hours = Math.floor(total / 3600);
  return `${hours ? `${hours}:` : ''}${pad(Math.floor(total / 60) % 60)}:${pad(total % 60)}`;
}

export const newRun = (name, me) => ({ v: 1, name, me, runId: null, stage: 0, elapsed: 0, table: null });

/** Adds up time only while it is running. */
export function createClock(now = () => Date.now()) {
  let banked = 0;
  let since = null;
  return {
    reset(ms = 0) { banked = ms; since = null; },
    start() { since ??= now(); },
    stop() { if (since !== null) banked += now() - since; since = null; },
    read: () => banked + (since === null ? 0 : now() - since),
  };
}

/**
 * Records where a table stands after the engine has moved. Mid-hand, `stacks`
 * stay as they were before the deal and `committed` is what you have put in.
 */
export function checkpoint(table, game) {
  Object.assign(table, { handNo: game.handNo, dealer: game.dealer });
  if (game.street === 'idle') {
    table.stacks = game.players.map((p) => p.stack);
    table.committed = 0;
  } else table.committed = table.stacks[0] - game.players[0].stack;
}

/**
 * Puts a saved table back into a fresh game. Leaving in the middle of a hand
 * forfeits what you had put in, so reloading is never a way out of a bad one.
 * Returns false if that leaves you with nothing.
 */
export function restore(game, table) {
  const stacks = [...table.stacks];
  if (table.committed > 0) {
    const others = stacks.map((s, i) => i).filter((i) => i > 0 && stacks[i] > 0);
    stacks[0] -= table.committed;
    others.forEach((seat, n) => {
      stacks[seat] += Math.floor(table.committed / others.length) + (n < table.committed % others.length ? 1 : 0);
    });
    table.stacks = stacks;
    table.committed = 0;
  }
  game.players.forEach((p, i) => { p.stack = stacks[i]; p.out = stacks[i] <= 0; });
  game.handNo = table.handNo;
  game.dealer = table.dealer;
  game.level = Math.max(0, Math.floor((table.handNo - 1) / game.handsPerLevel));
  game.level = Math.min(game.level, 9);
  return stacks[0] > 0;
}

export function loadRun(storage) {
  try {
    const run = JSON.parse(storage.getItem(SAVE_KEY));
    return run?.v === 1 && run.stage < STAGES.length ? run : null;
  } catch { return null; }
}

export function saveRun(storage, run) {
  try {
    if (run) storage.setItem(SAVE_KEY, JSON.stringify(run));
    else storage.removeItem(SAVE_KEY);
  } catch { /* storage can be blocked */ }
}
