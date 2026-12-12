# best-roguelike-deckbuilder-game

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Mishter-J/best-roguelike-deckbuilder-game/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Mishter-J/best-roguelike-deckbuilder-game/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Emberfall Atlas** — a roguelike deckbuilder. You are Wren, an ember cartographer crossing a
burning road that redraws itself every run. Read each enemy's telegraphed intent, spend your
3 Energy on a hand of cards, draft new cards and relics after every victory, choose your road
across a branching atlas of battles, elites, campfires and shrines — and slay the Ashen
Cartographer at the top of the map, or burn trying.

- 20+ cards across attacks, skills and powers: Burn, Vulnerable, Weak, Thorns, Strength,
  Dexterity, multi-hit and area attacks that combine into plans.
- 9 enemy kinds plus a two-phase boss, every one showing its next move before it lands.
- 10 relics, 3 potions, card upgrades at campfires, shrine bargains, elite fights.
- Seeded runs (`?seed=EMBER`), keyboard + mouse, sound, zero network requests:
  plain static files under `game/`, all art drawn as inline SVG.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or serve `game/` with any static HTTP server and open `game/index.html`.
`node main.ts` hands the entry in: it copies `game/` and `screenshots/` to
`$MAKEFUN_OUTPUT_DIR` (or `/output`) and writes `dossier.json`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
