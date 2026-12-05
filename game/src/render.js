// render.js — draws Wordfall state into the DOM. Pure presentation:
// every rule lives in state.js, every key press in input.js.

import { LETTER_POINTS } from "./letters.js";
import { RACK_SIZE, matchWord } from "./state.js";

const el = (id) => document.getElementById(id);

export function render(game, onTileClick) {
  el("score").textContent = game.score;
  el("combo").textContent = "×" + (1 + game.combo * 0.25).toFixed(2).replace(/0$/, "");
  el("level").textContent = game.level;
  el("best").textContent = Math.max(game.best, game.score);
  el("typed").textContent = game.typed || "";
  el("message").textContent = game.message;
  el("message").className = game.messageKind;
  el("banner").textContent =
    game.phase === "playing" && game.combo >= 3 ? `COMBO ×${(1 + game.combo * 0.25).toFixed(2)}` : "";

  // Water height mirrors rack fullness: the drowning is visible.
  const fill = game.phase === "over" ? 62 : 10 + (game.rack.length / RACK_SIZE) * 34;
  el("water").style.height = fill + "%";

  // Drop countdown bar.
  const left = game.phase === "playing"
    ? Math.max(0, 1 - game.sinceDropMs / game.dropEveryMs)
    : 1;
  el("drop-bar").style.width = (left * 100).toFixed(1) + "%";

  // The next tile visibly falls as the drop timer runs down.
  const falling = el("falling");
  falling.style.display = game.phase === "playing" ? "flex" : "none";
  falling.style.transform = `translateY(${((1 - left) * 90).toFixed(0)}px)`;
  falling.style.opacity = String(0.45 + (1 - left) * 0.55);

  renderRack(game, onTileClick);
  renderHistory(game);
  renderOverlay(game);
  el("start-btn").textContent =
    game.phase === "playing" ? "Restart" :
    game.phase === "over" ? "Play again" : "Start bailing";
}

function renderRack(game, onTileClick) {
  const rack = el("rack");
  const picked = game.typed ? new Set(matchWord(game, game.typed.toLowerCase()) || []) : new Set();
  const now = performance.now();
  rack.innerHTML = "";
  for (let slot = 0; slot < RACK_SIZE; slot++) {
    const holder = document.createElement("div");
    holder.className = "slot";
    const tile = game.rack[slot];
    if (tile) {
      const node = document.createElement("button");
      node.type = "button";
      node.className = "tile " + tile.kind +
        (picked.has(slot) ? " picked" : "") +
        (tile.bornAt > 0 && now - tile.bornAt < 500 ? " fresh" : "");
      node.dataset.slot = slot;
      const glyph = tile.kind === "wild" ? "★" : tile.letter;
      node.innerHTML = `${glyph}<span class="pts">${LETTER_POINTS[tile.letter] || ""}</span>`;
      node.title =
        tile.kind === "wild" ? "Wildcard: counts as any letter" :
        tile.kind === "bomb" ? "Bomb: clears the rack on your next word" :
        tile.kind === "double" ? "Double: next word scores ×2" :
        `Letter ${tile.letter.toUpperCase()}`;
      node.addEventListener("click", () => onTileClick(slot));
      holder.appendChild(node);
    }
    rack.appendChild(holder);
  }
}

function renderHistory(game) {
  const list = el("history");
  list.innerHTML = game.history.length
    ? game.history.map((h) => `<li><span>${h.word}</span><span class="pts">+${h.points}</span></li>`).join("")
    : `<li><span style="text-transform:none;letter-spacing:0">No words yet — the rain is coming.</span></li>`;
}

function renderOverlay(game) {
  const overlay = el("overlay");
  if (game.phase === "playing") {
    overlay.className = "";
    overlay.innerHTML = "";
    return;
  }
  overlay.className = "show";
  if (game.phase === "title") {
    overlay.innerHTML = `<div class="card">
      <h2>TYPE OR DROWN</h2>
      <p>Letters rain into your 7-slot rack. Spell words from the rack to bail
      yourself out — longer, rarer words pay more, combos multiply, and every
      5 words the rain falls faster. A tile landing on a full rack ends the game.</p>
      <p class="big-score">Press Enter or click Start</p>
    </div>`;
  } else if (game.phase === "paused") {
    overlay.innerHTML = `<div class="card"><h2>PAUSED</h2>
      <p>The rain holds its breath. Press P to keep bailing.</p></div>`;
  } else {
    overlay.innerHTML = `<div class="card">
      <h2>YOU DROWNED</h2>
      <p>The rack overflowed at level ${game.level} after ${game.wordsPlayed} words.</p>
      <p class="big-score">Score ${game.score}</p>
      <p>Best ${game.best} — press Enter to play again.</p>
    </div>`;
  }
}
