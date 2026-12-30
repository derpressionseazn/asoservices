// The tournament: four tables in order against the clock. No DOM in here.

export const STAGES = ['kitchen', 'pub', 'boat', 'casino'];
export const HANDS_PER_LEVEL = 3; // blinds rise faster than in a single game
export const SAVE_KEY = 'holdem-tournament';
export const NAME_MAX = 14;

export const cleanName = (name) => String(name ?? '').replace(/[^\p{L}\p{N} .'_-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX).trim();

/** The daily leaderboard's date. A new day starts at midnight in Chicago. */
export const dayOf = (now = Date.now()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);

export function formatTime(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const pad = (n) => String(n).padStart(2, '0');
  const hours = Math.floor(total / 3600);
  return `${hours ? `${hours}:` : ''}${pad(Math.floor(total / 60) % 60)}:${pad(total % 60)}`;
}

export const START_STACK = 1000;
// At every table after the kitchen, each opponent sits down with this share of
// the chips you bring. A placeholder: one number to tune how big your lead is.
export const RIVAL_SHARE = 0.5;

/** `chips` is what you carry from table to table. */
export const newRun = (name, me) => ({ v: 1, name, me, runId: null, stage: 0, elapsed: 0, chips: START_STACK, table: null });

/**
 * Sits a run down at its next table. You bring every chip you won; each
 * opponent brings RIVAL_SHARE of that. The blinds grow with the chips on the
 * table, so a table takes about as many hands as the kitchen did.
 * Runs saved before chips carried over have no `chips` and play as they did.
 */
export function seatTable(run, cast) {
  const carried = run.chips ?? START_STACK;
  const rival = run.stage > 0 && run.chips != null ? Math.round(carried * RIVAL_SHARE) : carried;
  const stacks = [carried, ...cast.map(() => rival)];
  const scale = Math.max(1, Math.round(stacks.reduce((a, b) => a + b, 0) / (stacks.length * START_STACK)));
  return { cast: [...cast], stacks, committed: 0, handNo: 0, dealer: -1, scale, drinks: stacks.map(() => 0) };
}

/** What you carry out of a table you won: everything in front of you. */
export function carryOut(run, game) {
  run.chips = game.players[0].stack;
  return run.chips;
}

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
