// Wordweave — bootstrap: read the scene from the URL, build the loom,
// wire input and the clock, and expose the game for play-testing.
import { createGame, newGame, startGame, tick } from './game.js';
import { attachInput } from './input.js';
import { buildBoard, render } from './render.js';
import { stageShot, solveWord } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? '7') || 7;
const shot = params.get('shot') ?? '';

let game = createGame(seed);
game.onChange = () => render(game);
buildBoard(game);

attachInput(game, {
  onStart: () => {
    if (game.mode === 'title') startGame(game);
    render(game);
  },
  onAgain: () => {
    // Reset in place: the input handlers hold this same object.
    const fresh = newGame((seed + 1) % 100000);
    for (const key of Object.keys(game)) delete game[key];
    Object.assign(game, fresh);
    game.onChange = () => render(game);
    buildBoard(game);
    render(game);
  },
  onHelp: () => {
    if (game.mode === 'play') {
      game.mode = 'title';
      render(game);
    }
  },
});

// The clock: four ticks a second while a game runs.
window.setInterval(() => tick(game, 0.25), 250);

if (shot !== '') {
  stageShot(shot, game);
}
render(game);

// For play-testing and screenshots: the live game, nothing else.
window.__wordweave = { game: () => game, stageShot, solveWord };
