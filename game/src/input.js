// input.js — keyboard and mouse controls for Wordfall.
//
// Type letters to build a word, Enter submits, Backspace edits, Esc clears.
// Clicking a rack tile appends its letter. H hint, P pause, M mute.

import { startGame, submitWord, useHint } from "./state.js";
import { sfx, toggleMute } from "./sound.js";

export function attachInput(game, redraw) {
  document.addEventListener("keydown", (event) => {
    const key = event.key;
    if (game.phase === "title" || game.phase === "over") {
      if (key === "Enter" || key === " ") {
        event.preventDefault();
        startGame(game);
        redraw();
      }
      return;
    }
    if (key === "p" || key === "P") {
      game.phase = game.phase === "paused" ? "playing" : "paused";
      redraw();
      return;
    }
    if (game.phase !== "playing") return;

    if (key === "Enter") {
      const before = game.level;
      const result = submitWord(game);
      if (result.ok) {
        sfx.good(game.combo);
        if (game.level > before) sfx.level();
      } else {
        sfx.bad();
        shakeRack();
      }
    } else if (key === "Backspace") {
      game.typed = game.typed.slice(0, -1);
    } else if (key === "Escape") {
      game.typed = "";
    } else if (key === "h" || key === "H") {
      if (useHint(game)) game.typed = game.hintWord;
    } else if (key === "m" || key === "M") {
      game.message = toggleMute() ? "Sound off." : "Sound on.";
      game.messageKind = "info";
    } else if (/^[a-zA-Z]$/.test(key) && game.typed.length < 9) {
      game.typed += key.toLowerCase();
      sfx.type();
    } else {
      return;
    }
    event.preventDefault();
    redraw();
  });

  document.getElementById("start-btn").addEventListener("click", () => {
    startGame(game);
    redraw();
  });
}

// Clicking a tile appends its letter (wildcard appends nothing: type the
// letter you want it to be). Bomb/double tiles explain themselves.
export function tileClicked(game, slot, redraw) {
  if (game.phase !== "playing") return;
  const tile = game.rack[slot];
  if (!tile) return;
  if (tile.kind === "plain") {
    if (game.typed.length < 9) game.typed += tile.letter;
    sfx.type();
  } else if (tile.kind === "wild") {
    game.message = "★ wildcard: type the letter you want it to stand for.";
    game.messageKind = "info";
  } else if (tile.kind === "bomb") {
    game.message = "✦ bomb armed: your next word clears the whole rack.";
    game.messageKind = "info";
  } else {
    game.message = "× double armed: your next word scores double.";
    game.messageKind = "info";
  }
  redraw();
}

function shakeRack() {
  document.querySelectorAll(".tile").forEach((node) => {
    node.classList.remove("shake");
    void node.offsetWidth; // restart the animation
    node.classList.add("shake");
  });
}
