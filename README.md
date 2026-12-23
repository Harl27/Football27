# FOOTBALL 27 — playable 3D match

An original browser-based 3D football game build for Chromebook and desktop browsers. It uses procedural Three.js models and stadium geometry; it does not use DLS source code or assets.

## Play

Open **[FOOTBALL 27](./game.html)**. The game runs in a modern browser and requires an internet connection to load Three.js from jsDelivr.

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Move | WASD / arrow keys | Left joystick |
| Sprint | Shift | SPRINT toggle (uses stamina) |
| Pass | J | PASS / THROW |
| Shoot | K | SHOOT |
| Through ball | L | THRU |
| Cross | C | CROSS |
| Standing tackle | I | TACKLE |
| Slide tackle | V | SLIDE |
| Switch player | Q | SWITCH |
| Pause | Escape | Pause button |

## Match systems currently included

- 11 players per side, distinct kits and shirt numbers
- 3D pitch, marked penalty areas, goals, stands, crowd, advertising and floodlights
- Elevated broadcast-style camera
- Player movement, sprint stamina, running animations, passing, through balls, crosses, shooting and tackling
- Teammate-directed passing, basic opponent positioning and attacking decisions
- Ball rolling, bounce, player interceptions, shot blocks and goalkeeper saves/claims
- Goals, kick-offs, half-time ends switching, throw-ins, corners, goal kicks, free kicks and a basic offside check
- Match clock, scoreboard, pause and full-time screens
- Keyboard and touch controls

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open the local Vite address. The root page redirects to `/game.html`.

## Current limitations

This is still a development build, not a finished commercial-quality football game. Player models and animations are procedural; ball physics, AI, goalkeeper behaviour, fouls and offside are simplified. It has not yet had full browser/device gameplay testing, and it does not yet implement the complete Laws of the Game (including cards, penalties, substitutions, advantage, VAR, and all restart edge cases).
