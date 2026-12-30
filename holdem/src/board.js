// Talks to the leaderboard. Every call resolves to null if it can't be reached.

async function call(path, body) {
  try {
    const res = await fetch(`/holdem/api/${path}`, {
      method: body ? 'POST' : 'GET',
      headers: body ? { 'content-type': 'application/json' } : {},
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });
    const data = await res.json();
    return res.ok || data.error ? data : null;
  } catch { return null; }
}

export const startRanked = () => call('start', {});
export const submitTime = (entry) => call('finish', entry);
export const topTimes = () => call('board');
export const submitChips = (entry) => call('chips', entry);
export const topChips = () => call('chips');
