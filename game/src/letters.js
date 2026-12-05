// letters.js — seeded randomness and the falling-letter supply.
//
// The supply is the heart of Wordfall's fairness: letters are drawn from a
// frequency-weighted bag, but the game keeps a hidden "target word" from the
// dictionary and biases drops toward its missing letters, so the rack almost
// always contains a real word. Rare letters pay more points.

import { BASE_WORDS } from "./dictionary.js";

// Deterministic PRNG (mulberry32) so a seed always deals the same game.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Scrabble-ish letter values: rarity pays.
export const LETTER_POINTS = {
  a: 1, b: 3, c: 3, d: 2, e: 1, f: 4, g: 2, h: 4, i: 1, j: 8, k: 5, l: 1,
  m: 3, n: 1, o: 1, p: 3, q: 10, r: 1, s: 1, t: 1, u: 1, v: 4, w: 4,
  x: 8, y: 4, z: 10,
};

const BAG =
  "aaaaaaaaa" + "bb" + "cc" + "dddd" + "eeeeeeeeeeee" + "ff" + "ggg" +
  "hh" + "iiiiiiiii" + "j" + "k" + "llll" + "mm" + "nnnnnn" + "oooooooo" +
  "pp" + "q" + "rrrrrr" + "ssss" + "tttttt" + "uuuu" + "vv" + "ww" +
  "x" + "yy" + "z";

export function pickTargetWord(rng) {
  // 4–7 letter bases make fair targets for a 7-slot rack.
  for (let tries = 0; tries < 40; tries++) {
    const word = BASE_WORDS[Math.floor(rng() * BASE_WORDS.length)];
    if (word.length >= 4 && word.length <= 7) return word;
  }
  return "water";
}

// Decide the next falling tile. Kinds: plain letter, wildcard (*),
// bomb (clear the rack when played), double (word score x2).
export function nextTile(rng, rackLetters, targetWord, level) {
  const roll = rng();
  if (roll < 0.035) return { letter: "*", kind: "wild" };
  if (roll < 0.055) return { letter: "✦", kind: "bomb" };
  if (roll < 0.09) return { letter: "×", kind: "double" };

  // Bias toward letters the target word still needs.
  const rackCounts = {};
  for (const ch of rackLetters) rackCounts[ch] = (rackCounts[ch] || 0) + 1;
  const missing = [];
  const seen = {};
  for (const ch of targetWord) {
    seen[ch] = (seen[ch] || 0) + 1;
    if (seen[ch] > (rackCounts[ch] || 0)) missing.push(ch);
  }
  const bias = Math.min(0.45 + level * 0.02, 0.65);
  if (missing.length && rng() < bias) {
    return { letter: missing[Math.floor(rng() * missing.length)], kind: "plain" };
  }
  // Vowel rescue: a rack with no vowel is a dead rack.
  const vowels = rackLetters.filter((ch) => "aeiou*".includes(ch)).length;
  if (rackLetters.length >= 3 && vowels === 0) {
    return { letter: "aeiou"[Math.floor(rng() * 5)], kind: "plain" };
  }
  return { letter: BAG[Math.floor(rng() * BAG.length)], kind: "plain" };
}
