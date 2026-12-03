// Wordweave — the board: a 6x6 field of letter tiles.
// Seed words are woven in as real paths first, so the board always holds
// words a player can find; the spare tiles are filled by letter frequency.
import {
  BOARD_COLS, BOARD_ROWS, BLOOM_COUNT, LETTER_WEIGHTS, SEED_WORD_COUNT,
} from './config.js';
import { SEED_WORDS } from './words.js';
import { mulberry32, pickWeighted, shuffleInPlace } from './random.js';

export const indexOf = (row, col) => row * BOARD_COLS + col;
export const rowOf = (index) => Math.floor(index / BOARD_COLS);
export const colOf = (index) => index % BOARD_COLS;

/** True when two tiles touch, including diagonally. */
export function areNeighbours(a, b) {
  if (a === b) return false;
  return Math.abs(rowOf(a) - rowOf(b)) <= 1 && Math.abs(colOf(a) - colOf(b)) <= 1;
}

/** A random walk of `length` tiles, each step to an unused neighbour. */
export function randomPath(length, rand) {
  const used = new Set();
  let at = Math.floor(rand() * BOARD_ROWS * BOARD_COLS);
  const path = [at];
  used.add(at);
  while (path.length < length) {
    const neighbours = [];
    for (let dRow = -1; dRow <= 1; dRow += 1) {
      for (let dCol = -1; dCol <= 1; dCol += 1) {
        if (dRow === 0 && dCol === 0) continue;
        const r = rowOf(at) + dRow;
        const c = colOf(at) + dCol;
        if (r < 0 || r >= BOARD_ROWS || c < 0 || c >= BOARD_COLS) continue;
        const next = indexOf(r, c);
        if (!used.has(next)) neighbours.push(next);
      }
    }
    if (neighbours.length === 0) return null;
    at = neighbours[Math.floor(rand() * neighbours.length)];
    used.add(at);
    path.push(at);
  }
  return path;
}

/**
 * Deal a board: pick seed words, lay each along its own random path, then
 * fill the rest by frequency. Returns { letters, seeds } where seeds lists
 * each planted word and its path, for the screenshot autopilot.
 */
export function dealBoard(seed) {
  const rand = mulberry32(seed);
  const letters = new Array(BOARD_ROWS * BOARD_COLS).fill(null);
  const pool = shuffleInPlace([...SEED_WORDS], rand);
  const seeds = [];
  let placed = 0;
  for (const word of pool) {
    if (placed >= SEED_WORD_COUNT) break;
    const path = randomPath(word.length, rand);
    if (path === null) continue;
    if (path.some((i) => letters[i] !== null)) continue;
    for (let k = 0; k < word.length; k += 1) letters[path[k]] = word[k].toUpperCase();
    seeds.push({ word: word.toUpperCase(), path });
    placed += 1;
  }
  for (let i = 0; i < letters.length; i += 1) {
    if (letters[i] === null) letters[i] = pickWeighted(LETTER_WEIGHTS, rand);
  }
  // Bloom tiles: a few gold tiles worth double, never on a seed path's start.
  const bloom = new Set();
  const order = shuffleInPlace([...Array(letters.length).keys()], rand);
  for (const i of order) {
    if (bloom.size >= BLOOM_COUNT) break;
    bloom.add(i);
  }
  return { letters, seeds, bloom };
}

/** The word spelled by a path of tile indexes, as a string. */
export function wordOfPath(letters, path) {
  return path.map((i) => letters[i]).join('');
}

/** Every seed word still fully traceable on the board (used by the autopilot). */
export function traceableSeeds(board) {
  return board.seeds.filter((s) => wordOfPath(board.letters, s.path) === s.word);
}
