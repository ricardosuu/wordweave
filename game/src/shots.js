// Wordweave — staged screenshot scenes behind ?shot=howto|play|combo|end.
// Every scene plays the real rules forward: the solver below finds real
// words on the real board and traces them with the same pick/submit calls a
// player makes, so each frame is what a short game really looks like. The
// same seed always gives the same frame.
import { WORD_SET } from './words.js';
import { colOf, rowOf } from './board.js';
import {
  endGame, pickTile, startGame, submitWord, tick,
} from './game.js';

const PREFIXES = new Set();
for (const word of WORD_SET) {
  for (let i = 1; i < word.length; i += 1) PREFIXES.add(word.slice(0, i));
}

/**
 * Find a word on the board starting at `start` (or anywhere when null):
 * depth-first over neighbour tiles, pruned by the word list's prefixes,
 * keeping the longest word found. Returns { word, path } or null.
 */
export function solveWord(game, start, minLen = 3, maxLen = 6) {
  const letters = game.board.letters;
  const starts = start === null
    ? [...Array(letters.length).keys()]
    : [start];
  let best = null;
  for (const first of starts) {
    const found = searchFrom(game, first, minLen, maxLen);
    if (found !== null && (best === null || found.word.length > best.word.length)) {
      best = found;
      if (best.word.length >= maxLen) break;
    }
  }
  return best;
}

function searchFrom(game, first, minLen, maxLen) {
  const letters = game.board.letters;
  let best = null;
  const path = [first];
  const used = new Set([first]);

  function visit(word) {
    const lower = word.toLowerCase();
    if (word.length >= minLen && WORD_SET.has(lower)) {
      if (best === null || word.length > best.word.length) {
        best = { word, path: [...path] };
      }
    }
    if (word.length >= maxLen) return;
    if (!PREFIXES.has(lower)) return;
    const last = path[path.length - 1];
    for (let dRow = -1; dRow <= 1; dRow += 1) {
      for (let dCol = -1; dCol <= 1; dCol += 1) {
        if (dRow === 0 && dCol === 0) continue;
        const r = rowOf(last) + dRow;
        const c = colOf(last) + dCol;
        if (r < 0 || r >= 6 || c < 0 || c >= 6) continue;
        const next = r * 6 + c;
        if (used.has(next)) continue;
        used.add(next);
        path.push(next);
        visit(word + letters[next]);
        path.pop();
        used.delete(next);
      }
    }
  }

  visit(letters[first]);
  return best;
}

/** Trace a path with the real input calls. */
function tracePath(game, path) {
  for (const index of path) pickTile(game, index);
}

/** Find a seed whose board chains `count` words in a row from the anchor. */
export function findChainSeed(gameFactory, count) {
  for (let seed = 1; seed <= 40; seed += 1) {
    const game = gameFactory(seed);
    startGame(game);
    let ok = true;
    for (let n = 0; n < count; n += 1) {
      const found = solveWord(game, game.anchor, 4, 6);
      if (found === null) {
        ok = false;
        break;
      }
      tracePath(game, found.path);
      submitWord(game);
    }
    if (ok) return seed;
  }
  return 1;
}

/**
 * Set `game` to the named scene and return the mode to show.
 * howto: the title screen. play: one word woven, a second half-traced.
 * combo: three words chained, combo running. end: a finished game.
 */
export function stageShot(name, game) {
  if (name === 'play' || name === 'combo' || name === 'end') {
    startGame(game);
    const chain = name === 'play' ? 1 : name === 'combo' ? 3 : 2;
    for (let n = 0; n < chain; n += 1) {
      const found = solveWord(game, game.anchor, 4, 6);
      if (found === null) break;
      tracePath(game, found.path);
      submitWord(game);
    }
    if (name === 'play') {
      const next = solveWord(game, game.anchor, 4, 6)
        ?? solveWord(game, game.anchor, 3, 6);
      if (next !== null) tracePath(game, next.path.slice(0, 3));
    }
    if (name === 'end') {
      game.timeLeft = 0.4;
      tick(game, 1);
    }
    return { mode: game.mode };
  }
  return { mode: 'title' };
}
