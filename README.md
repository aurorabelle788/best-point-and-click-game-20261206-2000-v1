[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/aurorabelle788/best-point-and-click-game-20261206-2000-v1/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/aurorabelle788/best-point-and-click-game-20261206-2000-v1/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

<sub>Entered on [make.fun](https://make.fun/?ref=azvv97zj&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>

# Emberwick — The Lantern Keeper's Last Night

A complete, original point-and-click adventure game that plays offline in a
desktop browser from its own files. No network requests, no libraries, no
build step: hand-painted canvas art, WebAudio synth sounds, and a story told
in clicks.

**Bounty:** [Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

## The story

You are Pip, apprentice to the Lantern Keeper of Emberwick. Tonight is the
Festival of Lights — and the Great Lantern has gone dark. The lighthouse door
is locked, the key is gone, and Biscuit the cat knows exactly where it is.

Solve the chain, one sensible step at a time:

1. Talk to **Old Mara** — she remembers everything you do, and her advice
   changes after every step.
2. Take the **empty jar** from her porch and catch **fireflies** in the
   garden — a living lamp.
3. Shine the fireflies into the **old oak hollow** to find the **brass key**
   Biscuit stole.
4. Unlock the **lighthouse door**, take the **oil can** and the **matches**,
   oil the lantern, and strike the light.

A full playthrough takes about 3–5 minutes and ends with the lantern burning
again over the festival village.

## How to play

Serve the game and open it in desktop Chrome:

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` from any static server — every file the game loads
is under `game/`.

### Controls

- **Mouse:** click to walk, talk, take and use. Hover a hotspot and the
  cursor tells you what it will do; click an inventory item to hold it up,
  then click the world to use it.
- **Tab:** cycle the hotspots. **Enter:** use the highlighted one.
- **1–5:** hold up an inventory item. **Arrow keys:** walk left / right.
- **Esc:** close dialogue or put an item away.

## Structure

The game's own source is split into files with one clear job each, under
`game/src/`:

| File | Job |
| --- | --- |
| `main.js` | Bootstrap, game loop, screen machine, click actions |
| `state.js` | Game state, story flags, inventory model |
| `scene.js` | Places and hotspots: where things are, what they are called |
| `paint.js` | The painted backgrounds (square, lighthouse, ending) |
| `render.js` | Characters, hotspot glints, inventory strip, dialogue, title, ending |
| `dialogue.js` | Every spoken line, and Old Mara's memory |
| `inventory.js` | The inventory strip and its painted item icons |
| `puzzles.js` | The puzzle chain: use-item-on-hotspot and its story reasons |
| `audio.js` | WebAudio synth sounds (no audio files) |
| `input.js` | Mouse and keyboard, hover labels, cursor |
| `shots.js` | Deterministic staged screenshots + full-game self-test |

`main.ts` (Node 22, stdlib only) hands the game in: it copies `game/` and
`screenshots/` to `/output` and writes `/output/dossier.json` with
`buildDossier` from `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Screenshots

Real renders of the game's own code, staged with `?shot=`:

- `1-cover.jpg` — the village square: Pip, Mara talking, hotspots glinting,
  two items in the inventory strip.
- `2-play.jpg` — the oak hollow, lit by fireflies, the brass key revealed.
- `3-puzzle.jpg` — the lighthouse interior: the lantern oiled, matches in hand.
- `4-ending.jpg` — the ending: the lantern lit over the festival village.

## License

MIT — see [LICENSE](LICENSE).
