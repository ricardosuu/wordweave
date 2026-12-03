// Wordweave — drawing the loom: tiles, HUD, tray, found words, overlays.
import { LETTER_VALUES } from './config.js';
import { BOARD_COLS, BOARD_ROWS } from './config.js';
import { areNeighbours } from './board.js';
import { MODE_END, MODE_PLAY, MODE_TITLE, currentValue, currentWord } from './game.js';

const $ = (id) => document.getElementById(id);

function formatTime(seconds) {
  const total = Math.ceil(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

export function buildBoard(game) {
  const boardEl = $('board');
  boardEl.innerHTML = '';
  for (let i = 0; i < BOARD_ROWS * BOARD_COLS; i += 1) {
    const tile = document.createElement('button');
    tile.className = 'tile';
    tile.dataset.index = String(i);
    tile.type = 'button';
    tile.setAttribute('aria-label', `Tile ${i + 1}`);
    boardEl.appendChild(tile);
  }
}

export function render(game) {
  const board = game.board;
  const tiles = document.querySelectorAll('#board .tile');
  tiles.forEach((tile, i) => {
    const letter = board.letters[i];
    tile.textContent = letter;
    const value = document.createElement('small');
    value.textContent = String(LETTER_VALUES[letter] ?? 1);
    tile.appendChild(value);
    tile.classList.toggle('bloom', board.bloom.has(i));
    tile.classList.toggle('picked', game.path.includes(i));
    tile.classList.toggle('anchor', game.anchor === i);
    const last = game.path[game.path.length - 1];
    const isNext = game.mode === MODE_PLAY && game.path.length > 0
      && !game.path.includes(i) && areNeighbours(last, i);
    const isStart = game.mode === MODE_PLAY && game.path.length === 0
      && (game.anchor === null || game.anchor === i);
    tile.classList.toggle('next', isNext || isStart);
    tile.classList.toggle('dim', game.mode === MODE_PLAY && game.path.length === 0 && game.anchor !== null && game.anchor !== i);
  });

  $('score').textContent = String(game.score);
  $('best').textContent = game.bestWord === null ? '—' : `${game.bestWord} +${game.bestPoints}`;
  $('combo').textContent = game.combo > 1 ? `×${(1 + 0.25 * (game.combo - 1)).toFixed(2).replace(/\.?0+$/, '')}` : '×1';
  $('time').textContent = formatTime(game.timeLeft);
  const fill = $('timefill');
  fill.style.width = `${(game.timeLeft / 120) * 100}%`;
  fill.classList.toggle('low', game.timeLeft <= 20);

  const word = currentWord(game);
  const trayWord = $('trayWord');
  if (word.length === 0) {
    trayWord.textContent = 'trace letters on the board…';
    trayWord.className = 'empty';
  } else {
    trayWord.textContent = word;
    trayWord.className = '';
  }
  $('trayValue').textContent = String(currentValue(game));
  $('submitBtn').disabled = word.length < 3 || game.mode !== MODE_PLAY;

  const message = $('message');
  message.textContent = game.message.text;
  message.className = game.message.kind;

  $('foundCount').textContent = String(game.found.length);
  const foundEl = $('found');
  foundEl.innerHTML = '';
  if (game.found.length === 0) {
    const note = document.createElement('li');
    note.className = 'empty-note';
    note.textContent = 'No words woven yet — the loom is waiting.';
    foundEl.appendChild(note);
  } else {
    for (const entry of [...game.found].reverse()) {
      const li = document.createElement('li');
      const wordEl = document.createElement('b');
      wordEl.textContent = entry.word;
      const pointsEl = document.createElement('span');
      pointsEl.textContent = `+${entry.points}`;
      li.appendChild(wordEl);
      li.appendChild(pointsEl);
      foundEl.appendChild(li);
    }
  }

  $('titleOverlay').classList.toggle('hidden', game.mode !== MODE_TITLE);
  const endOverlay = $('endOverlay');
  endOverlay.classList.toggle('hidden', game.mode !== MODE_END);
  if (game.mode === MODE_END) {
    $('endTitle').textContent = game.score > 0 ? "TIME'S UP!" : 'TIME\'S UP!';
    $('endRank').textContent = game.endRank.title;
    $('endLine').textContent = game.endRank.line;
    const stats = $('endStats');
    stats.innerHTML = '';
    const entries = [
      ['SCORE', String(game.score)],
      ['WORDS', String(game.found.length)],
      ['BEST WORD', game.bestWord ?? '—'],
      ['BEST COMBO', `×${game.bestCombo}`],
      ['LONGEST CHAIN', String(game.longestChain)],
    ];
    for (const [label, value] of entries) {
      const box = document.createElement('div');
      box.className = 'end-stat';
      const lab = document.createElement('label');
      lab.textContent = label;
      const val = document.createElement('b');
      val.textContent = value;
      box.appendChild(lab);
      box.appendChild(val);
      stats.appendChild(box);
    }
  }

  const status = $('status');
  status.textContent = `Score ${game.score}. ${game.message.text}`;
}
