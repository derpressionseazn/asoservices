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
    blurb: 'Sweet, chatty and easily spooked. When she finally bets, believe her.',
    emote: '😊', tell: { bubble: '🙈', move: 'shake' }, sunny: true,
    base: { open: 0.37, raise: 0.6, value: 0.72, bluff: 0.03, sticky: -0.1, aggression: 0.38, sizes: [6, 3, 0] },
    styles: { passive: 4, rock: 4, balanced: 2, station: 1 },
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
    id: 'tony', name: 'Tony', seat: 1, male: true, sunny: true,
    color: 0x1f8f8a, css: '#149e96', hair: 0x131116, shine: 0x34313b, skin: 0xbd8258, eyes: '#4a2c17', lips: '#9c5a4b',
    blurb: 'Relentlessly upbeat. Believes in every hand, and in you.',
    emote: '😄', tell: { bubble: '👍', move: 'hop' },
    base: { open: 0.25, raise: 0.52, value: 0.66, bluff: 0.1, sticky: 0.1, aggression: 0.55, sizes: [3, 4, 1] },
    styles: { balanced: 3, station: 3, bully: 2, maniac: 1 },
  },
  {
    id: 'seamus', name: 'Seamus', seat: 1, male: true,
    color: 0x2f6b3a, css: '#3f9b52', hair: 0x7a3a18, shine: 0xa4572a, skin: 0xf0c3a2, eyes: '#3f7d6a', lips: '#b0645a',
    blurb: 'Tells a long story, then calls you anyway.',
    emote: '😁', tell: { bubble: '🎶', move: 'sway' }, beard: 'stubble',
    base: { open: 0.24, raise: 0.55, value: 0.68, bluff: 0.14, sticky: 0.1, aggression: 0.5, sizes: [3, 4, 1] },
    styles: { station: 3, balanced: 3, bully: 2, maniac: 1 },
  },
  {
    id: 'austin', name: 'Austin', seat: 2, male: true, glasses: true,
    color: 0xb5562f, css: '#e07a3f', hair: 0xe3b857, shine: 0xf6d98a, skin: 0xf2c7a5, eyes: '#4a7fb5', lips: '#b86a62',
    blurb: 'Has a spreadsheet for this. Ignores it when excited.',
    emote: '🤓', tell: { bubble: '📊', move: 'tap' },
    base: { open: 0.34, raise: 0.5, value: 0.68, bluff: 0.12, sticky: -0.02, aggression: 0.6, sizes: [4, 4, 1] },
    styles: { balanced: 4, rock: 2, bully: 2, maniac: 1 },
  },
  {
    id: 'brandon', name: 'Brandon', seat: 3, male: true, parody: true,
    color: 0x1f2f55, css: '#3457b2', hair: 0x141014, shine: 0x2b262b, skin: 0x7d4b30, eyes: '#35200f', lips: '#7a3f38',
    blurb: 'A cartoon Chicago mayor. Wants a motion to raise.',
    emote: '🤝', tell: { bubble: '📋', move: 'tap' }, beard: 'goatee',
    base: { open: 0.3, raise: 0.5, value: 0.66, bluff: 0.13, sticky: 0.05, aggression: 0.6, sizes: [3, 4, 2] },
    styles: { balanced: 4, bully: 3, station: 1, rock: 1 },
  },
  {
    id: 'timothee', name: 'Timothée', seat: 4, male: true, parody: true, slim: true,
    color: 0x23222b, css: '#6a6488', hair: 0x2e1a10, shine: 0x513120, skin: 0xf1c9ac, eyes: '#4f6b55', lips: '#b4676a',
    blurb: 'A cartoon movie star. Plays every hand like an audition.',
    emote: '🎬', tell: { bubble: '✨', move: 'shrug' },
    base: { open: 0.26, raise: 0.5, value: 0.66, bluff: 0.2, sticky: 0.04, aggression: 0.55, sizes: [2, 3, 3] },
    styles: { maniac: 2, balanced: 2, passive: 2, bully: 2 },
  },
  {
    id: 'matt', name: 'Matt', seat: 1, male: true, glasses: true, beard: 'full',
    color: 0x4a6478, css: '#5b86a6', hair: 0x35211a, shine: 0x54372a, skin: 0xedbd9a, eyes: '#5b4632', lips: '#a8605a',
    blurb: 'Married to Sian. Plays it sensible, and gets told about it.',
    emote: '🧔', tell: { bubble: '☕', move: 'tap' },
    base: { open: 0.35, raise: 0.55, value: 0.7, bluff: 0.08, sticky: 0, aggression: 0.55, sizes: [4, 4, 1] },
    styles: { balanced: 4, rock: 3, passive: 2, bully: 1 },
  },
  {
    id: 'sian', name: 'Sian', seat: 2,
    color: 0xa0456b, css: '#e0629a', hair: 0x231712, shine: 0x443026, skin: 0xe6b08a, eyes: '#5a3d24', lips: '#b0455c',
    blurb: 'Married to Matt, sister to Tara. Keeps score on both.',
    emote: '😌', tell: { bubble: '💍', move: 'tap' },
    base: { open: 0.3, raise: 0.48, value: 0.65, bluff: 0.18, sticky: 0.03, aggression: 0.65, sizes: [3, 4, 2] },
    styles: { bully: 3, balanced: 3, maniac: 2, station: 1 },
  },
  {
    id: 'leslie', name: 'Leslie', seat: 3,
    color: 0xd61f8c, css: '#f02ea0', hair: 0x4a2a17, shine: 0xe7c06a, skin: 0xcf9568, eyes: '#4a2a14', lips: '#c22a52',
    blurb: 'Over the top. Every hand is the biggest moment of her life.',
    emote: '💃', tell: { bubble: '💋', move: 'wave' },
    base: { open: 0.24, raise: 0.44, value: 0.63, bluff: 0.22, sticky: 0.07, aggression: 0.72, sizes: [2, 3, 4] },
    styles: { maniac: 4, bully: 3, balanced: 2, station: 1 },
  },
];
