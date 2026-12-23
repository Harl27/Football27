# FOOTBALL 27 — playable 3D match

An original browser-based 3D football game build for Chromebook and desktop browsers. It uses procedural Three.js models and stadium geometry; it does not use DLS source code or assets.

## Play

The game is built and browser-tested automatically on every update. To publish a playable browser URL, enable **GitHub Pages** for this repository once:

1. Open **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. The next successful workflow deploys the game at **https://harl27.github.io/Football27/game.html**.

The game runs in a modern browser. The hosted build loads Three.js from jsDelivr, so an internet connection is required.

For a direct Chromebook download, use the [standalone game HTML](https://github.com/Harl27/Football27/raw/refs/heads/dls27-playable-build/public/game-local.html). It uses a classic script build so it can be opened as a local file; an internet connection is still needed to load the 3D engine from cdnjs.

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Move | WASD / arrow keys | Left joystick |
| Sprint | Shift | SPRINT toggle (uses stamina) |
| Pass | J | PASS / THROW |
| Charged shot | Hold K | Hold SHOOT |
| Through ball | L | THRU |
| Cross | C | CROSS |
| Standing tackle | I | TACKLE |
| Slide tackle | V | SLIDE |
| Switch player | Q | SWITCH |
| Pause | Escape | Pause button |

## Match systems currently included

- 11 players per side, distinct kits and shirt numbers, referee and assistant officials
- 3D pitch, marked penalty areas, goals, stands, crowd, advertising and floodlights
- Elevated broadcast-style camera and desktop tactical radar
- Player movement, sprint stamina, articulated running/kicking animations, passing, through balls, crosses, shooting and tackling
- Teammate-directed passing, opponent pressing, forward runs, passing decisions and wide attacking crosses
- Ball rolling, bounce, player interceptions, shot blocks and goalkeeper saves/claims
- Goals, kick-offs, half-time ends switching, throw-ins, corners, goal kicks, free kicks, penalties and a basic offside check
- Match clock, scoreboard, short goal celebrations, pause and full-time screens
- Stadium ambience, kick/whistle effects and goal celebration tones
- Keyboard and touch controls

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open the local Vite address. The root page redirects to `/game.html`.

## Scope and limitations

This is a playable original 3D football game, not a DLS asset or code clone. It includes 11v11 match play, keyboard and touch controls, opponent AI, goalkeepers, set pieces, offside checks, match timing and goal celebrations. Player models and animations are procedural, and the AI, ball physics, fouls, penalties and some restart edge cases are simplified. It does not implement every Law of the Game (including cards, substitutions, advantage and VAR). Browser QA covers desktop and phone play; extended human playtesting is still needed.
