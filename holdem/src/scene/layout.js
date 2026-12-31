// World-space positions. The table top is y = 0, the player sits at +z.
// Seat 0 is the human, seats 1-5 go clockwise around the table: two down the
// left side, one at the far end, two down the right.

export const TABLE = { rx: 2.85, rz: 3.95 };

export const SEATS = [
  { body: null,            cards: [0, 2.6],      bet: [0, 1.45],      stack: [1.5, 2.95] },
  { body: [-2.78, 1.25],   cards: [-1.6, 1.4],   bet: [-0.7, 1.25],   stack: [-2.15, 2.15] },
  { body: [-2.78, -2.05],  cards: [-1.45, -1.45],  bet: [-0.95, -0.55], stack: [-1.95, -2.2] },
  { body: [0, -4.2],       cards: [0, -2.5],     bet: [0, -1.95],     stack: [-0.95, -2.85] },
  { body: [2.78, -2.05],   cards: [1.45, -1.45],   bet: [0.95, -0.55],  stack: [1.95, -2.2] },
  { body: [2.78, 1.25],    cards: [1.6, 1.4],    bet: [0.7, 1.25],    stack: [2.15, 2.15] },
];

// The dealer button and the deck travel together to whoever is dealing.
export const DEALER = [[-1.35, 3.1], [-1.65, 2.5], [-1.3, -2.0], [0.6, -2.15], [1.3, -2.0], [1.8, 2.55]];
export const DECK = [[-1.6, 2.6], [-1.5, 2.05], [-0.85, -1.85], [0.5, -1.75], [0.85, -1.85], [1.4, 2.0]];

// Each player's drinks: the corner of a two-by-two cluster of mugs.
export const GLASSES = [[-1.85, 2.35], [-2.45, 0.15], [-2.45, -0.95], [0.95, -3.0], [2.15, -0.95], [2.15, 0.15]];

export const POT = [0, -1.35];
export const MUCK = [-0.6, -2.35]; // folded cards slide here
export const BOARD_Z = 0.1;
export const boardX = (i) => (i - 2) * 0.86;
