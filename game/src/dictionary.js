// dictionary.js — Wordfall's compact, hand-curated word list.
//
// The list is deliberately small and common: every word here is one a player
// might actually try to type. Morphological expansion (plurals, -ed, -ing,
// -er, -ly) multiplies coverage without bloating the file, so "jump" also
// accepts jumps/jumped/jumping/jumper. Words are grouped by theme so the
// list stays easy to audit and extend.

const THEMES = [
  // water, weather, sky — the game's own world
  "water wave tide ocean sea river lake rain storm cloud wind snow ice frost " +
  "sun moon star sky dawn dusk night light dark shade thunder lightning flood " +
  "drop splash swim dive float sink shore beach island coast harbor sail boat " +
  "ship anchor pearl shell coral reef foam mist fog dew rainbow breeze gale",
  // land and nature
  "earth land hill mountain valley forest tree leaf flower grass garden stone " +
  "rock sand dust mud clay gold silver iron copper wood fire flame smoke ash " +
  "spark ember coal field meadow cliff cave canyon desert jungle grove root " +
  "branch seed fruit apple grape lemon melon peach berry nut herb mint sage",
  // animals
  "cat dog bird fish horse cow pig sheep goat duck frog bear wolf fox deer " +
  "lion tiger monkey snake mouse rabbit turtle shark whale crab snail bee ant " +
  "butterfly spider eagle owl crow sparrow robin penguin otter beaver moose",
  // home and daily things
  "home house room door window wall roof floor stair chair table bed lamp clock " +
  "key lock box bag basket bottle cup plate spoon fork knife bread cake cheese " +
  "milk honey sugar salt pepper soup salad pizza pasta rice bean corn carrot " +
  "potato tomato onion garlic ginger coffee tea juice beer wine book page pen " +
  "pencil paper letter card map photo picture music song dance game ball toy",
  // people and body
  "man woman child baby friend family mother father sister brother king queen " +
  "hero artist singer dancer teacher doctor farmer baker sailor pirate wizard " +
  "hand foot head eye ear nose mouth tooth hair heart mind dream smile laugh " +
  "voice breath blood bone skin finger thumb knee elbow shoulder neck cheek",
  // actions — verbs players reach for first
  "run jump swim climb dance sing play read write draw paint build break catch " +
  "throw kick push pull lift carry open close start stop wait watch listen " +
  "speak talk shout whisper laugh cry smile sleep wake dream eat drink cook " +
  "bake wash clean sweep dig plant grow pick hunt fish ride drive fly fall " +
  "rise shine glow burn melt freeze boil pour spill shake spin roll bounce " +
  "slide swing twist bend stretch reach grab hold drop toss chase hide seek " +
  "find lose win fight help save rescue guard trade buy sell pay count spell",
  // qualities and feelings
  "happy sad angry calm brave kind wild free bright dark soft hard warm cool " +
  "cold hot sweet sour bitter salty fresh clean dirty fast slow high low big " +
  "small long short wide narrow deep shallow thick thin heavy light strong " +
  "weak young old new ancient magic secret silent loud quiet merry proud shy",
  // travel and places
  "road path bridge town city village market shop store school castle tower " +
  "temple museum library theater station airport harbor lighthouse cottage " +
  "cabin tent camp trail tunnel gate fence barn mill mine quarry palace prison",
  // time, numbers, measure
  "time day week month year hour minute second morning evening today tomorrow " +
  "one two three four five six seven eight nine ten dozen hundred thousand " +
  "first second third last next early late soon always never often sometimes",
  // craft, play, story
  "story tale legend myth riddle puzzle quest treasure dragon knight sword shield " +
  "crown jewel gem crystal potion spell charm wand arrow bow spear armor helmet " +
  "banner trumpet drum guitar piano violin flute horn bell whistle kite balloon",
  // everyday words players try in the first minute
  "stream planet lantern rocket comet orbit galaxy universe gravity magnet " +
  "engine wheel bridge tunnel ladder mirror candle lantern basket bucket " +
  "garden market winter summer spring autumn season harvest festival parade " +
  "picnic blanket pillow curtain carpet kitchen bathroom bedroom hallway " +
  "friend family people person human child adult neighbor stranger captain " +
  "morning evening sunset sunrise midnight daylight shadow rainbow thunder",
  // everyday verbs and feelings (v2 expansion)
  "run walk jump climb dance sing laugh smile dream hope wish love play " +
  "read write draw build catch throw kick push pull open close start stop " +
  "win lose grow shine glow sparkle whisper shout listen watch wait hurry " +
  "happy brave calm kind proud merry lucky magic wonder secret treasure",
  // home, food, town (v2 expansion)
  "home house room door window table chair kitchen market street bridge " +
  "school park shop bread cake rice soup salad pizza pasta cheese butter " +
  "honey sugar salt pepper coffee tea milk juice breakfast dinner supper",
];

export const BASE_WORDS = [...new Set(THEMES.join(" ").split(/\s+/).filter(Boolean))];

// Expand each base word with regular English endings. The rules are simple
// and conservative: they accept a few forms a strict dictionary would not,
// which is the right trade for a fast arcade word game.
function expand(word) {
  const forms = new Set([word]);
  const last = word[word.length - 1];
  const endsE = last === "e";
  const stem = endsE ? word.slice(0, -1) : word;
  const consonantY = last === "y" && !"aeiou".includes(word[word.length - 2] || "");
  // plurals and third person
  if (consonantY) forms.add(word.slice(0, -1) + "ies");
  else if (/(s|x|z|ch|sh)$/.test(word)) forms.add(word + "es");
  else forms.add(word + "s");
  // past tense
  if (consonantY) forms.add(word.slice(0, -1) + "ied");
  else if (endsE) forms.add(word + "d");
  else forms.add(word + "ed");
  // -ing
  forms.add(stem + "ing");
  // agent / comparative
  forms.add(stem + "er");
  forms.add(stem + "ers");
  forms.add(stem + "est");
  // adverb
  if (consonantY) forms.add(word.slice(0, -1) + "ily");
  else forms.add(word + "ly");
  // noun-ish endings for longer bases
  if (word.length >= 4) {
    forms.add(word + "ness");
    forms.add(word + "ful");
    forms.add(word + "less");
  }
  return forms;
}

export const WORD_SET = new Set();
for (const base of BASE_WORDS) {
  for (const form of expand(base)) {
    if (form.length >= 3 && form.length <= 9) WORD_SET.add(form);
  }
}

export function isWord(text) {
  return WORD_SET.has(text.toLowerCase());
}

// Longest dictionary word buildable from the rack letters ('*' = wildcard).
// Used for hints and to guarantee the falling letters stay solvable.
export function findWord(rackLetters) {
  const counts = {};
  let wild = 0;
  for (const ch of rackLetters) {
    if (ch === "*") wild++;
    else counts[ch] = (counts[ch] || 0) + 1;
  }
  let best = null;
  for (const word of WORD_SET) {
    if (word.length > rackLetters.length) continue;
    if (best && word.length <= best.length) continue;
    const need = {};
    let ok = true;
    let usedWild = 0;
    for (const ch of word) {
      need[ch] = (need[ch] || 0) + 1;
      if (need[ch] > (counts[ch] || 0)) {
        usedWild++;
        if (usedWild > wild) { ok = false; break; }
      }
    }
    if (ok) best = word;
  }
  return best;
}
