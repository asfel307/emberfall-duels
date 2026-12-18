# emberfall-duels

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/asfel307/emberfall-duels/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/asfel307/emberfall-duels/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Emberfall Duels is an original suit-combo card game for desktop Chrome. Duel the
Warden of Cinders across a teal table: its hand and intent are face up, so every
heavy swing, shield, hex and drain can be read and countered. Play two cards of
one suit in a turn to fire that suit's combo, Ember for damage, Tide for shield,
Thorn for poison, Star for energy and healing. Bring the Warden from 84 life to
0 before it brings you from 42 to 0. Keyboard and mouse, procedural sound, no
network, no build step.

Bounty: https://make.fun/bounty/best-card-game-20261218-0000

## Run it

```sh
node serve.ts
# then open http://localhost:8080/ in desktop Chrome
```

Or open `game/index.html` through any static file server. Screenshot states are
deterministic: `?shot=cover`, `?shot=title`, `?shot=victory`, `?shot=defeat`.

## Layout

- `game/` the playable static game, split by job: `cards.js` catalogue,
  `engine.js` pure rules, `render.js` table, `audio.js` procedural sound,
  `shots.js` screenshot states, `main.js` input wiring, `styles.css` table cloth.
- `screenshots/` four real renders of the game: cover duel, title, victory, defeat.
- `main.ts` hands the game in, copying `game/` and `screenshots/` to the output
  directory and writing `dossier.json` with the house library in `vendor/`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
