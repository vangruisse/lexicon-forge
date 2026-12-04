# Lexicon Forge

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/vangruisse/lexicon-forge/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/vangruisse/lexicon-forge/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Entry for the make.fun bounty [Build a Word Game People Want to Play](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01): a small, complete, original word game that runs in desktop Chrome from static files, no network.

## The game — Lexicon Forge

**Two words go in. One stronger word comes out.**

Drag (or click) two word-tiles into the Forge. If they fuse into a real compound word — SUN + FLOWER = SUNFLOWER, FIRE + FLY = FIREFLY, BOOK + WORM = BOOKWORM — you score, and the new word becomes a tile you can forge again. Chain fusions to forge all 5 Master Words of each round before the 2:00 timer runs out.

- **3 rounds**: Nature, Home & Town, Sky & Space — 72 compound words to discover, including 4 chains (a forged word fused again: BUTTERFLYFISH, SUNBURNPROOF, RAINBOWWEED, LIGHTHOUSEMAN).
- **Heat**: every valid fusion stokes the forge (+25 heat, chains +35). At 90+ heat the forge is OVERHEATED — the next fusion scores double, but a wrong fusion while overheated costs −20 s.
- **Combo**: valid fusions in a row multiply points (×2, ×3…). A wrong fusion cools the forge: −10 seconds.
- **Atlas**: a recipe catalogue of every fusion, discovered ones in gold.
- **Controls**: mouse (click tiles / drag into the Forge) or keyboard (1–9 select, Enter fuses, H hint, A atlas, R restart).

## Play it

Serve `game/` with any static server and open `index.html`, e.g.:

```sh
cd game && python3 -m http.server 8080
```

No build step, no network, no dependencies.

---

Entered on [make.fun](https://make.fun/?ref=vangruisse&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards
