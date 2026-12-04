# WORDFALL

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/yiyirosilah0/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/yiyirosilah0/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

WORDFALL is a small, original word game that runs offline in a desktop browser. Letters rain down onto a 6×7 board; you spell words from adjacent tiles before the 90-second clock runs out. Every word you spell pops its tiles, the letters above fall down, and fresh letters rain in — so each word reshapes the board and deals you a new puzzle.

## How to play

1. Click adjacent tiles (or move with the arrow keys and press Space) to build a word of 3 letters or more.
2. Press Enter or SPELL: a real word scores — its letters' values × its length × your combo multiplier — and its tiles pop.
3. Chain words without a miss to raise the combo multiplier, up to 4×.
4. A word that is not in the dictionary costs one of 3 lives. Out of lives, or out of time, and the round ends.
5. HINT flashes a word the board holds, when you are stuck.

## The twist

The board is gravity: spelling a word is also a move that rearranges the letters. A long word clears a column and drops a fresh rain of letters — the best plays are the ones that open the next word.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. No install, no network, no build step: `game/` is plain static files and `main.ts` hands them in for the make.fun judge.

---

<sub>Entered on [make.fun](https://make.fun/?ref=ss8k9qwc&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
