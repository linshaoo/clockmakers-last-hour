# The Clockmaker's Last Hour — an escape room

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/linshaoo/clockmakers-last-hour/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/linshaoo/clockmakers-last-hour/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/linshaoo/clockmakers-last-hour/blob/main/LICENSE)

A complete, original escape-room game that runs in a desktop browser from
static files — no build step, no network requests, no external assets.

You wake locked in a clockmaker's workshop at night. The door has **three
locks**: a brass keyhole, a keypad, and a chained bolt that wants cranking.
Everything you need is in this one room, in plain sight — if you read it
right. Escape before the dawn bell, twelve minutes from now. Miso the cat
knows everything and says nothing.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` through any static file server.

## Controls

| Input | Action |
| --- | --- |
| Mouse click | Examine / use anything in the room |
| Click an item | Hold it, then click where it belongs |
| `Esc` | Step back from a close-up |
| `H` | Hint (ripens after 35 s without progress) |
| `M` / `R` | Mute / restart |
| Digits | Type on the keypad |

## The room

- **One frame, whole puzzle**: moon window and telescope, a star-chart
  painting (*Nine Moths, One Moon*), a clock stopped at 4:17 with a swinging
  pendulum, a bookcase, a desk with a locked drawer, a vent, a fuse box, an
  iron dial safe, and the three-lock door — plus a sleeping cat.
- **A clue chain that answers itself**: something glints in the plant pot →
  a copper key → the desk drawer → a screwdriver and the clockmaker's note
  ("the hour, the minute, then count the moths") → the vent → a glass fuse →
  the fuse box wakes the keypad. Meanwhile four moth-marked books
  (crimson, amber, teal, violet) teach the dial safe its gem order, and the
  safe holds the brass key and the crank.
- **A final lock that rewards understanding**: the keypad code is the
  stopped clock's hour and minute, then the moths in the painting — and the
  door still wants the key turned and the bolt cranked, all three threads
  at once.
- **Feel**: hover labels name everything, pickups answer at once, wrong
  moves buzz and shake the door, the objective line always knows the next
  thread, and a hint only ripens once the room has stalled.
- **Look and sound**: a hand-drawn vector room — damask wallpaper, moonlight
  pool, dust motes, lamp glow, fluttering moths, twitching cat tail — with
  procedural WebAudio clicks, key turns, gem chimes and a soft room tick.
  No image or audio files.

## Structure

- `game/index.html` — the page; everything it loads lives under `game/`.
- `game/src/main.js` — game loop, input, close-ups (safe dial, keypad,
  painting, books, note), inventory, hints, timer and screens.
- `game/src/room.js` — the room itself, drawn fresh every frame.
- `game/src/puzzles.js` — the clue chain: state, items, hotspots,
  objectives and hints.
- `game/src/audio.js` — synthesized sound; `game/src/shots.js` — honest
  mid-game states for screenshots.
- `main.ts` — hands the entry in (copies `game/` + `screenshots/`, writes
  the dossier with the vendored make.fun library).
- `screenshots/` — four real renders (room, dial safe, keypad, dawn).

MIT licensed. Built for the make.fun "best escape room game" bounty.
