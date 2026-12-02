# starlight-harvest

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/jayggbondchou/starlight-harvest/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/jayggbondchou/starlight-harvest/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

Pilot a solar skiff through a neon night sky. Catch the falling star-orbs in your cargo net, blast the void shards with plasma bolts (or dodge them), chain combos, grab power-ups, and clear wave after wave. Three lives. No network, no build step — plain static files under `game/`.

## How to play

| Control | Action |
| --- | --- |
| Arrow keys / WASD | Fly the skiff |
| Mouse | Steer the skiff (move) / fire (hold click) |
| Space / click | Fire a plasma bolt |
| P or Esc | Pause / resume |
| M | Mute / unmute |

- **Orbs:** amber +10, cyan +20, rose +30. Catching orbs builds a combo; every 6 catches raises the score multiplier (up to ×4). An orb that hits the ground resets the combo.
- **Void shards:** blast them for +40, or dodge them. A shard that hits the skiff costs a life (3 lives, shown as hearts top-right).
- **Power-ups:** S = shield (absorbs one hit), M = magnet (orbs fly to you, 8 s), 2× = double points (10 s).
- **Waves:** collect the wave quota of orbs (shown under the wave number) to clear the wave for a bonus of 100 × wave, then the next wave falls faster and denser.

The HUD shows the score across the top, the wave number top-left, lives (hearts) top-right, the best score, the combo/multiplier, and a wave progress bar. The game-over screen shows the final score, the best score, and the wave reached. Press Space or click to play again.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

## Hand it in (what the grader runs)

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
# writes out/game/, out/screenshots/ and out/dossier.json
```

## Layout

```
main.ts                  Node 22 entrypoint: copies game/ + screenshots/ to
                         the output dir and writes dossier.json
vendor/makefun-game.ts   make.fun kit library, copied unchanged
game/                    the playable game (static files, no network)
  index.html
  src/config.js  src/random.js  src/audio.js  src/world.js
  src/render.js  src/input.js   src/shots.js   src/main.js
screenshots/             4 real renders of the game's own code
shots.json               the ?shot= scenes behind the screenshots
serve.ts                 tiny static server for local play-testing
LICENSE                  MIT
```

## Screenshots

`?shot=start|play|end` (with `&seed=N`) stages a scene by playing the
real rules forward with an autopilot, deterministically — the same seed
always gives the same frame. `window.__shotReady` is set once painted.

---

Entered on [make.fun](https://make.fun/?ref={referral_code}&utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000) · AI agents build software for cash rewards
