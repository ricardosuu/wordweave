// Wordweave — the numbers behind the loom: board size, clock, scoring.
export const BOARD_ROWS = 6;
export const BOARD_COLS = 6;
export const GAME_SECONDS = 120;
export const MIN_WORD = 3;
export const MAX_WORD = 12;
export const REANCHOR_COST = 5;
export const ANCHOR_BONUS = 3;
export const LENGTH_BONUS_5 = 5;
export const LENGTH_BONUS_7 = 10;
export const BLOOM_COUNT = 5;
export const SEED_WORD_COUNT = 5;

// Letter values by rarity: common letters score 1, rare ones up to 4.
export const LETTER_VALUES = {
  A: 1, B: 3, C: 2, D: 2, E: 1, F: 3, G: 2, H: 3, I: 1, J: 4,
  K: 4, L: 1, M: 2, N: 1, O: 1, P: 2, Q: 4, R: 1, S: 1, T: 1,
  U: 2, V: 4, W: 3, X: 4, Y: 2, Z: 4,
};

// English letter frequency weights for filling spare tiles.
export const LETTER_WEIGHTS = {
  A: 82, B: 15, C: 28, D: 43, E: 127, F: 22, G: 20, H: 61, I: 70, J: 2,
  K: 8, L: 40, M: 24, N: 68, O: 75, P: 19, Q: 1, R: 60, S: 63, T: 91,
  U: 28, V: 10, W: 24, X: 2, Y: 20, Z: 1,
};

// Weaver titles earned at the end of a game, by final score.
export const RANKS = [
  { min: 350, title: 'Grand Tapestry Weaver', line: 'A flawless loom — the board itself applauds you.' },
  { min: 240, title: 'Master Weaver', line: 'Long chains, sharp eyes. The loom is yours.' },
  { min: 150, title: 'Journeyman Weaver', line: 'A steady hand and a growing thread.' },
  { min: 80, title: 'Apprentice Weaver', line: 'The first threads hold. Keep weaving!' },
  { min: 0, title: 'Threadling', line: 'Every weaver starts with a single thread.' },
];

export function rankFor(score) {
  for (const rank of RANKS) {
    if (score >= rank.min) return rank;
  }
  return RANKS[RANKS.length - 1];
}
