// main.js — Wordfall entry point: game loop, seeded start, screenshot poses.
//
// Open game/index.html in a desktop browser. Optional query params:
//   ?seed=42        deal the same letter rain every time
//   ?shot=play      pose a mid-game rack (for screenshots)
//   ?shot=howto     pose the title / how-to-play card
//   ?shot=combo     pose a combo moment with special tiles armed
//   ?shot=over      pose the drowned game-over card

import { createGame, startGame, tick, submitWord } from "./state.js";
import { render } from "./render.js";
import { attachInput, tileClicked } from "./input.js";
import { sfx } from "./sound.js";

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 20261204) >>> 0;
const game = createGame(seed);
game.best = Number(localStorage.getItem("wordfall-best") || 0);

function redraw() {
  render(game, (slot) => tileClicked(game, slot, redraw));
}

attachInput(game, redraw);

// Screenshot poses: staged through the real rules where possible, so the
// pictures show the game exactly as a player meets it.
function pose(name) {
  if (name === "howto") {
    game.phase = "title";
    game.rack = tiles("water★✦");
    game.message = "Letters rain in. Spell words to bail out.";
    return;
  }
  startGame(game);
  game.sinceDropMs = game.dropEveryMs * 0.55;
  if (name === "play") {
    game.rack = tiles("stream×");
    game.typed = "stream";
    game.score = 184;
    game.combo = 2;
    game.level = 2;
    game.history = [
      { word: "water", points: 42 },
      { word: "storm", points: 55 },
      { word: "rain", points: 28 },
    ];
    game.message = "STORM +55 — combo rising, rain speeding up.";
    game.messageKind = "good";
  } else if (name === "combo") {
    game.rack = tiles("planet★");
    game.typed = "planet";
    game.score = 412;
    game.combo = 5;
    game.level = 3;
    game.history = [
      { word: "planet", points: 96 },
      { word: "lantern", points: 88 },
      { word: "treasure", points: 121 },
    ];
    game.message = "TREASURE +121 — combo ×2.25 and climbing.";
    game.messageKind = "good";
  } else if (name === "over") {
    game.rack = tiles("qzxjkvb");
    game.score = 356;
    game.best = Math.max(game.best, 356);
    game.wordsPlayed = 14;
    game.level = 3;
    game.phase = "over";
    game.message = "The rack overflowed — you drowned in letters.";
    game.messageKind = "bad";
  }
}

function tiles(letters) {
  return [...letters].map((letter, i) => ({
    letter,
    kind: letter === "★" ? "wild" : letter === "✦" ? "bomb" : letter === "×" ? "double" : "plain",
    id: 1000 + i,
    bornAt: -1,
  }));
}

const shot = params.get("shot");
if (shot) pose(shot);
redraw();

// Main loop: timers advance in state.js; rendering follows.
let last = performance.now();
function frame(now) {
  const dt = Math.min(now - last, 250);
  last = now;
  if (!shot) {
    const event = tick(game, dt);
    if (event === "drop") sfx.drop();
    if (event === "over") {
      sfx.over();
      localStorage.setItem("wordfall-best", String(game.best));
    }
    if (game.phase === "playing" || event) redraw();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for headless playtests; harmless in normal play.
window.__wordfall = { game, startGame, submitWord };
