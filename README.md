# word-game-v3

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/E29A/word-game-v3/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/E29A/word-game-v3/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Wordfall — Type or Drown.** Letters rain into a 7-slot rack; spell words
from the rack letters to bail yourself out before it overflows. Longer,
rarer words pay more, back-to-back words build a combo multiplier, special
tiles (★ wildcard, ✦ bomb, × double) ride along with your next word, and
every 5 words the rain falls faster.

Rules and controls: type a word of 3+ letters from the rack and press Enter
(clicking tiles works too), Backspace edits, Esc clears, H = hint (-15),
P = pause, M = mute. The wordplay twist is anagram-under-pressure: the rack
is always filling, the letter supply is biased toward a hidden target word
so a real word is almost always hiding in the rack, and the water level on
screen rises with every tile you fail to clear.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` directly in a desktop browser — fully offline,
no build step, no network requests. Hand-in check:
`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

---

<sub>Entered on [make.fun](https://make.fun/?ref=360dry7e&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
