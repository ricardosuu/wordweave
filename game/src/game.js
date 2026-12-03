// Wordweave — the game itself: state, scoring, the anchor chain, the clock.
// One game: 120 seconds, words of 3+ letters traced on the board. Every word
// ends on a tile; that tile becomes the anchor, and the next word must start
// there. Valid words in a row raise the combo; a miss resets it.
import {
  ANCHOR_BONUS, GAME_SECONDS, LENGTH_BONUS_5, LENGTH_BONUS_7,
  LETTER_VALUES, MAX_WORD, MIN_WORD, REANCHOR_COST, rankFor,
} from './config.js';
import { areNeighbours, dealBoard, wordOfPath } from './board.js';
import { WORD_SET } from './words.js';

export const MODE_TITLE = 'title';
export const MODE_PLAY = 'play';
export const MODE_END = 'end';

/** Points for a word on this board: letter values, bloom doubles, length and chain bonuses. */
export function scoreWord(word, path, board, anchorUsed) {
  let points = 0;
  for (let k = 0; k < word.length; k += 1) {
    let value = LETTER_VALUES[word[k]] ?? 1;
    if (board.bloom.has(path[k])) value *= 2;
    points += value;
  }
  if (word.length >= 7) points += LENGTH_BONUS_7;
  else if (word.length >= 5) points += LENGTH_BONUS_5;
  if (anchorUsed) points += ANCHOR_BONUS;
  return points;
}

export function comboMultiplier(combo) {
  return 1 + 0.25 * Math.max(0, combo - 1);
}

export function createGame(seed) {
  const game = {
    seed,
    mode: MODE_TITLE,
    board: dealBoard(seed),
    path: [],
    anchor: null,
    score: 0,
    combo: 0,
    bestCombo: 0,
    longestChain: 0,
    chain: 0,
    bestWord: null,
    bestPoints: 0,
    found: [],
    foundSet: new Set(),
    timeLeft: GAME_SECONDS,
    message: { text: 'Weave your first word — any 3+ letters.', kind: 'info' },
    soundOn: true,
    audio: null,
    onChange: null,
  };
  return game;
}

function blip(game, kind) {
  if (!game.soundOn) return;
  try {
    game.audio = game.audio ?? new (window.AudioContext ?? window.webkitAudioContext)();
    const ctx = game.audio;
    if (ctx.state === 'suspended') void ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const notes = { pick: 660, good: 880, bad: 180, end: 523 };
    osc.frequency.value = notes[kind] ?? 440;
    osc.type = kind === 'bad' ? 'sawtooth' : 'sine';
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (kind === 'good' ? 0.35 : 0.12));
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.4);
  } catch {
    // No audio device: the game plays on silently.
  }
}

export function currentWord(game) {
  return wordOfPath(game.board.letters, game.path);
}

export function currentValue(game) {
  const word = currentWord(game);
  if (word.length < MIN_WORD) return 0;
  const anchorUsed = game.anchor !== null && game.path[0] === game.anchor;
  return Math.round(scoreWord(word, game.path, game.board, anchorUsed) * comboMultiplier(game.combo + 1));
}

/** A tile may join the path: first pick anywhere (or on the anchor), then neighbours only, never twice. */
export function canPick(game, index) {
  if (game.mode !== MODE_PLAY) return false;
  if (game.path.includes(index)) return false;
  if (game.path.length >= MAX_WORD) return false;
  if (game.path.length === 0) {
    return game.anchor === null || index === game.anchor;
  }
  return areNeighbours(game.path[game.path.length - 1], index);
}

export function pickTile(game, index) {
  if (!canPick(game, index)) return false;
  game.path.push(index);
  blip(game, 'pick');
  game.onChange?.();
  return true;
}

export function popTile(game) {
  game.path.pop();
  game.onChange?.();
}

export function clearPath(game) {
  game.path = [];
  game.onChange?.();
}

/** The next word must start on the anchor; move it to a fresh tile for a price. */
export function reanchor(game) {
  if (game.mode !== MODE_PLAY) return false;
  if (game.score < REANCHOR_COST) {
    game.message = { text: 'Not enough points to re-anchor yet.', kind: 'bad' };
    blip(game, 'bad');
    game.onChange?.();
    return false;
  }
  const free = [];
  for (let i = 0; i < game.board.letters.length; i += 1) {
    if (i !== game.anchor) free.push(i);
  }
  game.anchor = free[Math.floor(Math.random() * free.length)];
  game.score -= REANCHOR_COST;
  game.combo = 0;
  game.chain = 0;
  game.path = [];
  game.message = { text: `Anchor moved — ${REANCHOR_COST} points. The chain starts over.`, kind: 'info' };
  blip(game, 'bad');
  game.onChange?.();
  return true;
}

export function submitWord(game) {
  if (game.mode !== MODE_PLAY) return false;
  const word = currentWord(game);
  if (word.length < MIN_WORD) {
    game.message = { text: `Too short — words need at least ${MIN_WORD} letters.`, kind: 'bad' };
    game.combo = 0;
    game.chain = 0;
    blip(game, 'bad');
    game.path = [];
    game.onChange?.();
    return false;
  }
  if (game.foundSet.has(word)) {
    game.message = { text: `${word} is already woven — find a new one!`, kind: 'bad' };
    game.combo = 0;
    game.chain = 0;
    blip(game, 'bad');
    game.path = [];
    game.onChange?.();
    return false;
  }
  if (!WORD_SET.has(word.toLowerCase())) {
    game.message = { text: `${word} is not in the loom's word list. Chain broken.`, kind: 'bad' };
    game.combo = 0;
    game.chain = 0;
    blip(game, 'bad');
    game.path = [];
    game.onChange?.();
    return false;
  }
  const anchorUsed = game.anchor !== null && game.path[0] === game.anchor;
  const base = scoreWord(word, game.path, game.board, anchorUsed);
  game.combo += 1;
  game.chain += 1;
  game.bestCombo = Math.max(game.bestCombo, game.combo);
  game.longestChain = Math.max(game.longestChain, game.chain);
  const points = Math.round(base * comboMultiplier(game.combo));
  game.score += points;
  if (points > game.bestPoints) {
    game.bestPoints = points;
    game.bestWord = word;
  }
  game.found.push({ word, points });
  game.foundSet.add(word);
  game.anchor = game.path[game.path.length - 1];
  const bloomHit = game.path.some((i) => game.board.bloom.has(i));
  game.message = {
    text: `${word} woven! +${points}${game.combo > 1 ? ` · combo ×${comboMultiplier(game.combo).toFixed(2).replace(/\.?0+$/, '')}` : ''}${bloomHit ? ' · bloom!' : ''} — next word starts on the anchor.`,
    kind: 'good',
  };
  blip(game, 'good');
  game.path = [];
  game.onChange?.();
  return true;
}

/** One clock tick (dt seconds); ends the game at zero. */
export function tick(game, dt) {
  if (game.mode !== MODE_PLAY) return;
  game.timeLeft = Math.max(0, game.timeLeft - dt);
  if (game.timeLeft <= 0) endGame(game);
  else game.onChange?.();
}

export function endGame(game) {
  game.mode = MODE_END;
  game.timeLeft = 0;
  game.path = [];
  const rank = rankFor(game.score);
  game.endRank = rank;
  blip(game, 'end');
  game.onChange?.();
}

export function startGame(game) {
  game.mode = MODE_PLAY;
  game.timeLeft = GAME_SECONDS;
  game.onChange?.();
}

export function newGame(seed) {
  const fresh = createGame(seed);
  fresh.mode = MODE_PLAY;
  return fresh;
}

/** A fresh board with the same seed (used by the title screen's backdrop). */
export function titleBoard(seed) {
  return dealBoard(seed);
}
