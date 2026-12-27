// World-space positions. The table top is y = 0, the player sits at +z.
// Seat 0 is the human, seats 1-4 go clockwise around the table.

export const TABLE = { rx: 2.85, rz: 3.95 };

export const SEATS = [
  { body: null,            cards: [0, 2.6],      bet: [0, 1.45],     stack: [1.5, 2.95] },
  { body: [-2.76, 1.1],    cards: [-1.55, 1.35],  bet: [-0.65, 1.3], stack: [-2.15, 2.05] },
  { body: [-1.6, -3.75],    cards: [-1.45, -1.88], bet: [-1.2, -1.05], stack: [-2.3, -1.6] },
  { body: [1.6, -3.75],     cards: [1.45, -1.88],  bet: [1.2, -1.05],  stack: [2.3, -1.6] },
  { body: [2.76, 1.1],     cards: [1.55, 1.35],   bet: [0.65, 1.3],  stack: [2.15, 2.05] },
];

// The dealer button and the deck travel together to whoever is dealing.
export const DEALER = [[-1.35, 3.1], [-1.5, 2.5], [-0.5, -2.55], [0.5, -2.55], [1.8, 2.55]];
export const DECK = [[-1.6, 2.6], [-1.45, 2.05], [-0.42, -1.95], [0.42, -1.95], [1.4, 2.0]];

// Each player's drinks: the corner of a two-by-two cluster of mugs.
export const GLASSES = [[-1.85, 2.35], [-2.45, -0.98], [-0.9, -3.1], [0.6, -3.1], [2.15, -0.98]];

export const POT = [0, -1.35];
export const MUCK = [0, -2.35]; // folded cards slide here
export const BOARD_Z = 0.1;
export const boardX = (i) => (i - 2) * 0.86;
