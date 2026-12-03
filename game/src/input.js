// Wordweave — hands on the loom: mouse drag and click, keyboard spelling.
// Keyboard: type a letter and the loom picks the nearest matching neighbour
// tile; Enter weaves the word, Backspace undoes a letter, Esc clears.
import { colOf, rowOf } from './board.js';
import {
  MODE_END, MODE_PLAY, MODE_TITLE, canPick, clearPath, pickTile, popTile,
  reanchor, startGame, submitWord,
} from './game.js';

/** The tile under a pointer event, or null. */
function tileFromEvent(event) {
  const el = event.target.closest?.('.tile');
  if (!el) return null;
  return Number(el.dataset.index);
}

/** Nearest tile holding `letter` that can join the path right now. */
function nearestLetterTile(game, letter) {
  const letters = game.board.letters;
  const last = game.path.length === 0 ? null : game.path[game.path.length - 1];
  let best = null;
  let bestDist = Infinity;
  for (let i = 0; i < letters.length; i += 1) {
    if (letters[i] !== letter) continue;
    if (!canPick(game, i)) continue;
    let dist = 0;
    if (last !== null) {
      dist = Math.abs(rowOf(i) - rowOf(last)) + Math.abs(colOf(i) - colOf(last));
    } else if (game.anchor !== null) {
      dist = i === game.anchor ? 0 : 10;
    }
    if (dist < bestDist) {
      bestDist = dist;
      best = i;
    }
  }
  return best;
}

export function attachInput(game, hooks) {
  const boardEl = document.getElementById('board');
  let dragging = false;

  boardEl.addEventListener('pointerdown', (event) => {
    if (game.mode !== MODE_PLAY) return;
    const index = tileFromEvent(event);
    if (index === null) return;
    event.preventDefault();
    dragging = true;
    if (game.path.length > 0 && game.path[game.path.length - 1] === index) {
      popTile(game);
      return;
    }
    pickTile(game, index);
  });

  boardEl.addEventListener('pointerover', (event) => {
    if (!dragging || game.mode !== MODE_PLAY) return;
    const index = tileFromEvent(event);
    if (index === null) return;
    if (game.path.length > 0 && game.path[game.path.length - 1] === index) return;
    pickTile(game, index);
  });

  window.addEventListener('pointerup', () => {
    dragging = false;
  });

  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (game.mode === MODE_TITLE && (key === 'Enter' || key === ' ')) {
      event.preventDefault();
      hooks.onStart();
      return;
    }
    if (game.mode === MODE_END && (key === 'Enter' || key === 'r' || key === 'R')) {
      event.preventDefault();
      hooks.onAgain();
      return;
    }
    if (game.mode !== MODE_PLAY) return;
    if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      submitWord(game);
    } else if (key === 'Backspace') {
      event.preventDefault();
      popTile(game);
    } else if (key === 'Escape') {
      clearPath(game);
    } else if (/^[a-zA-Z]$/.test(key)) {
      const letter = key.toUpperCase();
      const tile = nearestLetterTile(game, letter);
      if (tile !== null) pickTile(game, tile);
    }
  });

  document.getElementById('submitBtn').addEventListener('click', () => submitWord(game));
  document.getElementById('clearBtn').addEventListener('click', () => clearPath(game));
  document.getElementById('reanchorBtn').addEventListener('click', () => reanchor(game));
  document.getElementById('startBtn').addEventListener('click', hooks.onStart);
  document.getElementById('againBtn').addEventListener('click', hooks.onAgain);
  document.getElementById('helpBtn').addEventListener('click', hooks.onHelp);
  document.getElementById('soundBtn').addEventListener('click', (event) => {
    game.soundOn = !game.soundOn;
    event.currentTarget.classList.toggle('off', !game.soundOn);
    game.onChange?.();
  });
}
