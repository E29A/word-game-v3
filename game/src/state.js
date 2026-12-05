// state.js — Wordfall game state and rules (no DOM in here).
//
// Tiles fall into a 7-slot rack. Type any dictionary word built from the
// rack letters to clear those tiles. If a new tile arrives while the rack
// is full, the water takes you: game over. Longer and rarer words pay more,
// back-to-back words build a combo, and every 5 words the rain speeds up.

import { isWord, findWord } from "./dictionary.js";
import { makeRng, nextTile, pickTargetWord, LETTER_POINTS } from "./letters.js";

export const RACK_SIZE = 7;
export const MIN_WORD = 3;

export function createGame(seed) {
  const rng = makeRng(seed);
  return {
    rng,
    phase: "title", // title | playing | paused | over
    rack: [], // tiles: {letter, kind, id, bornAt}
    falling: null, // tile currently falling {letter, kind, slot, y}
    typed: "",
    score: 0,
    best: 0,
    combo: 0,
    wordsPlayed: 0,
    level: 1,
    target: pickTargetWord(rng),
    message: "",
    messageKind: "info",
    history: [], // {word, points}
    hintWord: null,
    nextId: 1,
    dropEveryMs: 2600,
    sinceDropMs: 0,
  };
}

export function rackLetters(game) {
  return game.rack.map((tile) => tile.letter);
}

export function startGame(game) {
  game.phase = "playing";
  game.rack = [];
  game.falling = null;
  game.typed = "";
  game.score = 0;
  game.combo = 0;
  game.wordsPlayed = 0;
  game.level = 1;
  game.history = [];
  game.hintWord = null;
  game.dropEveryMs = 2600;
  game.sinceDropMs = 0;
  game.target = pickTargetWord(game.rng);
  while (game.target.length > 5) game.target = pickTargetWord(game.rng);
  // Deal an opening rack that already holds a word: the target's own
  // letters, shuffled, so the first move is always there to find.
  const deal = [...game.target];
  for (let i = deal.length - 1; i > 0; i--) {
    const j = Math.floor(game.rng() * (i + 1));
    [deal[i], deal[j]] = [deal[j], deal[i]];
  }
  for (const letter of deal.slice(0, 5)) {
    game.rack.push({ letter, kind: "plain", id: game.nextId++, bornAt: -1 });
  }
  while (game.rack.length < 5) dropTile(game, true);
  game.message = "Type a word from the rack letters, then Enter.";
  game.messageKind = "info";
}

// Add one tile to the rack. Returns false when the rack was already full.
export function dropTile(game, instant = false) {
  if (game.rack.length >= RACK_SIZE) return false;
  const tile = nextTile(game.rng, rackLetters(game), game.target, game.level);
  game.rack.push({ ...tile, id: game.nextId++, bornAt: instant ? -1 : performance.now() });
  return true;
}

// Advance timers. Returns an event string for sound/feedback, or null.
export function tick(game, dtMs) {
  if (game.phase !== "playing") return null;
  game.sinceDropMs += dtMs;
  if (game.sinceDropMs < game.dropEveryMs) return null;
  game.sinceDropMs = 0;
  if (!dropTile(game)) {
    game.phase = "over";
    game.best = Math.max(game.best, game.score);
    game.message = "The rack overflowed — you drowned in letters.";
    game.messageKind = "bad";
    return "over";
  }
  return "drop";
}

// Can `word` be built from the rack? Returns the rack indexes it would use
// (preferring plain tiles over wildcards), or null.
export function matchWord(game, word) {
  const used = new Array(game.rack.length).fill(false);
  const picks = [];
  for (const ch of word) {
    let at = game.rack.findIndex((tile, i) => !used[i] && tile.letter === ch);
    if (at === -1) at = game.rack.findIndex((tile, i) => !used[i] && tile.kind === "wild");
    if (at === -1) return null;
    used[at] = true;
    picks.push(at);
  }
  return picks;
}

export function scoreWord(game, word, picks) {
  let points = 0;
  // Bomb and double tiles ride along with the next word you play:
  // you cannot type ✦ or ×, so holding one arms it.
  const doubled = game.rack.some((tile) => tile.kind === "double");
  const bombed = game.rack.some((tile) => tile.kind === "bomb");
  for (let i = 0; i < word.length; i++) {
    points += LETTER_POINTS[word[i]] || 1;
  }
  points += (word.length - MIN_WORD) * 4; // length bonus
  points = Math.round(points * (1 + game.combo * 0.25)); // combo multiplier
  if (doubled) points *= 2;
  return { points, doubled, bombed };
}

// Submit the typed word. Returns {ok, reason?, points?}.
export function submitWord(game) {
  const word = game.typed.trim().toLowerCase();
  game.typed = "";
  if (word.length < MIN_WORD) return reject(game, "Words need at least 3 letters.");
  const picks = matchWord(game, word);
  if (!picks) return reject(game, `"${word.toUpperCase()}" uses letters you don't hold.`);
  if (!isWord(word)) return reject(game, `"${word.toUpperCase()}" is not in the word list.`);

  const { points, doubled, bombed } = scoreWord(game, word, picks);
  const usedIds = new Set(picks.map((i) => game.rack[i].id));
  game.rack = bombed
    ? []
    : game.rack.filter((tile) => !usedIds.has(tile.id) && tile.kind !== "double");
  game.score += points;
  game.combo += 1;
  game.wordsPlayed += 1;
  game.history.unshift({ word, points });
  game.history = game.history.slice(0, 6);
  game.hintWord = null;
  game.target = pickTargetWord(game.rng);

  const levelBefore = game.level;
  game.level = 1 + Math.floor(game.wordsPlayed / 5);
  game.dropEveryMs = Math.max(950, 2600 - (game.level - 1) * 220);

  game.message =
    `${word.toUpperCase()} +${points}` +
    (doubled ? " — double tile!" : "") +
    (bombed ? " — bomb cleared the rack!" : "") +
    (game.level > levelBefore ? ` Level ${game.level}: faster rain!` : "");
  game.messageKind = "good";
  return { ok: true, points, word };
}

function reject(game, reason) {
  game.combo = 0;
  game.message = reason;
  game.messageKind = "bad";
  return { ok: false, reason };
}

// A hint costs 15 points and reveals the best word currently in the rack.
export function useHint(game) {
  const word = findWord(rackLetters(game));
  if (!word) {
    game.message = "No word in this rack yet — wait for more letters.";
    game.messageKind = "info";
    return null;
  }
  game.score = Math.max(0, game.score - 15);
  game.hintWord = word;
  game.message = `Hint: try ${word.toUpperCase()} (-15)`;
  game.messageKind = "info";
  return word;
}
