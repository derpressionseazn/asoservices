// A card is { r: 2..14, s: 0..3 }.

export const RANK_LABELS = { 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9', 10: '10', 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
export const SUIT_SYMBOLS = ['♠', '♥', '♦', '♣'];

export function makeDeck() {
  const deck = [];
  for (let s = 0; s < 4; s++) for (let r = 2; r <= 14; r++) deck.push({ r, s });
  return deck;
}

export function shuffle(deck, rng = Math.random) {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

/** Parses "As", "Td", "10h" — used by tests. */
export function parseCard(text) {
  const rank = text.slice(0, -1);
  const r = { A: 14, K: 13, Q: 12, J: 11, T: 10 }[rank] ?? Number(rank);
  const s = 'shdc'.indexOf(text.slice(-1));
  if (!(r >= 2 && r <= 14) || s < 0) throw new Error(`Bad card: ${text}`);
  return { r, s };
}

export const parseCards = (text) => text.trim().split(/\s+/).map(parseCard);
