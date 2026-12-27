// Who the opponents are. `base` is their personality; `styles` weights which
// style profile they pick for any given hand (see style.js).
//
//   open / raise   preflop strength (0..1) needed to enter / to raise
//   value          postflop equity needed to bet or raise for value
//   bluff          chance to bet or raise with a weak hand
//   sticky         willingness to continue after a bet (higher = calls more)
//   aggression     chance to actually fire when the hand qualifies
//   sizes          weights for [small, medium, overbet]

export const PROFILES = [
  {
    id: 'rae', name: 'Rae', seat: 1,
    color: 0xa3263a, css: '#d63a50', hair: 0x1c3372, shine: 0x35559f, skin: 0xeab694, eyes: '#4d7fc4', lips: '#b3324a',
    blurb: 'Loves a big raise. Sometimes even has the cards for it.',
    emote: '😏', tell: { bubble: '💅', move: 'tap' },
    base: { open: 0.3, raise: 0.45, value: 0.64, bluff: 0.24, sticky: 0.04, aggression: 0.7, sizes: [2, 4, 3] },
    styles: { maniac: 4, bully: 3, balanced: 2, passive: 1 },
  },
  {
    id: 'ashley', name: 'Ashley', seat: 2,
    color: 0x3f6fae, css: '#3d8bff', hair: 0x17151d, shine: 0x35323f, skin: 0xd9a074, eyes: '#5a3a22', lips: '#b5525a',
    blurb: 'Careful. Folds a lot, and usually means it when staying in.',
    emote: '😬', tell: { bubble: '💧', move: 'shake' },
    base: { open: 0.39, raise: 0.56, value: 0.74, bluff: 0.03, sticky: -0.07, aggression: 0.5, sizes: [5, 4, 0] },
    styles: { rock: 5, balanced: 3, passive: 2, bully: 1 },
  },
  {
    id: 'gretchen', name: 'Gretchen', seat: 3,
    color: 0x4f7a55, css: '#ffb020', hair: 0xa8321a, shine: 0xd0552e, skin: 0xf6cdb0, eyes: '#4c8a56', lips: '#c4484a',
    blurb: 'Happy to see every flop. Hardly ever raises.',
    emote: '👋', tell: { bubble: '🎵', move: 'sway' },
    base: { open: 0.17, raise: 0.72, value: 0.8, bluff: 0.04, sticky: 0.17, aggression: 0.25, sizes: [7, 2, 0] },
    styles: { station: 5, passive: 3, balanced: 2, rock: 1 },
  },
  {
    id: 'tara', name: 'Tara', seat: 4,
    color: 0x6d4a94, css: '#b45cff', hair: 0x4d2c1a, shine: 0x6b4028, skin: 0xe6b08a, eyes: '#6b4a26', lips: '#b34d5c',
    blurb: 'Nobody knows what Tara will do. Including Tara.',
    emote: '😉', tell: { bubble: '🤷', move: 'shrug' },
    base: { open: 0.32, raise: 0.52, value: 0.68, bluff: 0.16, sticky: 0.03, aggression: 0.55, sizes: [3, 3, 2] },
    styles: { maniac: 1, bully: 1, balanced: 1, passive: 1, station: 1, rock: 1 },
  },
  {
    // Plays only at Mrs. Murphy's. The level decides which chair he takes.
    id: 'tony', name: 'Tony', seat: 1, male: true, sunny: true,
    color: 0x1f8f8a, css: '#149e96', hair: 0x131116, shine: 0x34313b, skin: 0xbd8258, eyes: '#4a2c17', lips: '#9c5a4b',
    blurb: 'Relentlessly upbeat. Believes in every hand, and in you.',
    emote: '😄', tell: { bubble: '👍', move: 'hop' },
    base: { open: 0.25, raise: 0.52, value: 0.66, bluff: 0.1, sticky: 0.1, aggression: 0.55, sizes: [3, 4, 1] },
    styles: { balanced: 3, station: 3, bully: 2, maniac: 1 },
  },
];
