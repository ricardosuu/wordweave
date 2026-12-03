# Wordweave

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ricardosuu/wordweave/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ricardosuu/wordweave/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original word game for make.fun's "Build a Word Game People Want to Play"
bounty. Weave words on a loom of letters — but every word you spell begins
where the last one ended: your word's final tile becomes the glowing anchor,
and the next word must start there. The chain never breaks, the combo keeps
growing, and the clock keeps ticking.

## How to play

- **Trace** — drag or click neighbour letters (including diagonals) to spell
  a word of 3 or more letters. Or type letters on the keyboard and the loom
  picks the nearest matching tile.
- **Chain** — your word ends on one tile; that tile glows pink and becomes
  the **anchor**. Your next word **must start there**.
- **Grow** — every word in a row without a miss raises your combo
  (up to ×1.5 and beyond). Gold **bloom tiles** are worth double. Long words
  and rare letters score more.
- **Stuck?** — Re-anchor for −5 points and the chain starts over.
- **Beat the loom** — two minutes on the clock. Weave as many words as you
  can and earn your weaver's title, from Threadling to Grand Tapestry Weaver.

Controls: mouse drag/click · keyboard: type letters, Enter to weave,
Backspace to undo, Esc to clear, R to play again, ? for how to play.

## Run it

The game is plain static files under `game/` — no build step, no network.
Serve `game/` with any static server and open `index.html` in desktop
Chrome, or open the file directly:

```sh
npx serve game
# then open http://localhost:3000
```

## Files

- `game/index.html` — the page and layout
- `game/style.css` — the loom theme
- `game/src/config.js` — board size, clock, scoring values
- `game/src/words.js` — the word list (about 3,000 common words)
- `game/src/board.js` — dealing the board and tracing paths
- `game/src/game.js` — state, scoring, the anchor chain, the clock
- `game/src/render.js` — drawing tiles, HUD, overlays
- `game/src/input.js` — mouse and keyboard input
- `game/src/shots.js` — staged screenshot scenes (real play, fixed seeds)
- `game/src/random.js` — seeded random helpers
- `game/src/main.js` — bootstrap
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with `vendor/makefun-game.ts`
- `screenshots/` — 1-howto, 2-play, 3-combo, 4-end, real renders of the game

## License

MIT — see `LICENSE`.
