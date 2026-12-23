# FOOTBALL27 — playable match build

An original browser-based 3D football match prototype, built with Three.js and designed for Chromebook and mobile browsers.

## Play

Open **[public/game.html](./public/game.html)** from the repository, or deploy the repository as a static site and visit `/game.html`.

The game imports Three.js from jsDelivr, so an internet connection is required.

## Included

- 3D pitch, markings, goals, multi-tier stadium stands, crowd geometry and floodlights
- Two teams of 11 articulated low-poly players with distinct kits
- Broadcast-style elevated follow camera
- Player movement, sprinting, passing, through balls, shooting and tackling
- Basic team positioning and opponent AI
- Ball movement, bounce, goals, score display, kick-off resets and match clock
- Keyboard controls and touch joystick/action buttons
- Pause and full-time screens

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Move | WASD / arrow keys | Left joystick |
| Sprint | Shift | — |
| Pass | J | PASS |
| Shoot | K | SHOOT |
| Through ball | L | THRU |
| Tackle | I | TACKLE |
| Switch player | Q | SWITCH |
| Pause | Escape | Pause button |

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Vite serves the game at `/game.html`.

## Important status

This is a playable early match build, not a finished commercial-quality DLS clone. Player models and animations are procedural, AI and ball physics are simplified, and several official football rules are not implemented yet (including offside, fouls, cards, penalties, throw-in/corner/goal-kick procedures, substitutions and detailed goalkeeper behaviour). Browser/device testing is still required before treating it as release-ready.
