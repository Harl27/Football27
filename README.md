# FOOTBALL27 — Browser Football Game

An original, browser-based 3D football game inspired by the feel of mobile football games. It uses fictional clubs and players, original procedural stadium/player assets and a free, browser-first technology stack.

**Development status:** playable prototype under active development. The draft pull request is not merged and the game is not deployed. Do not publish until the required features and device testing are complete.

## Technology

- React and TypeScript
- Three.js for the 3D match, stadium, camera and player rigs
- Rapier 3D for ball and player rigid-body collision
- Vite for development and production builds
- Vitest for automated logic tests
- Browser local storage for career saves

## Current features

### Match gameplay
- Full 11-versus-11 scene: ten outfield players and a goalkeeper per side.
- Six fictional clubs with selectable teams, original initials-based crests, dynamically recoloured kits and club-specific generated player names/ratings.
- Player switching, dribbling, sprinting, passing, charged shooting and tackling.
- Supporting teammate runs and a shifting opposition defensive block.
- CPU passing, shooting, pressing, tackling and simplified fouls.
- Basic offside decisions and possession changes.
- Goal detection, score, match clock, half-time, full-time and match statistics.
- Free-kick restarts, throw-ins, goal kicks, corners, penalty kicks for penalty-area fouls and possession restarts.
- Goalkeeper tracking and lateral save animations, plus short team goal celebrations.
- Stamina and shot-power HUD indicators.

### 3D visuals and physics
- Original procedural footballer rigs with varied skin, hair and boot materials, face details, shirt numbers, crests, kit trim and boot studs.
- Lightweight player rigs for the wider teams to reduce rendering cost.
- Procedural stadium with pitch markings, goals, multi-tier stands, instanced crowd, advertising boards, dugouts and floodlights.
- Three camera presets, camera orbit/zoom and ball-carrier follow.
- Rapier rigid bodies for the ball and players, including player-player separation, ball-player contact and goal-frame collisions.
- Adaptive lower-power rendering profile for phone-sized screens.
- Rapier is lazy-loaded only when a match starts; React, Three.js and physics are split into separate build chunks.

### Career mode
- Kick Off and Career Mode entry points.
- Six fictional league clubs.
- Locally saved career with an 18-player squad, transfer budget, player sales, signings, player training and a new-career flow that clearly warns before replacing the current save.
- Formation selection: 4-3-3, 4-4-2 and 4-2-3-1.
- Starting eleven selected from the saved squad by position, formation and rating.
- Career player names, shirt numbers and ratings appear in the 3D match; ratings influence the controlled player's pace and shot power.
- Simulated league fixtures, table, results, budget rewards and season rollover.

### Sound and controls
- Original synthesised kick, pass, tackle, goal and referee-whistle effects with a sound toggle.
- Keyboard: WASD or arrow keys to move, Shift to sprint, E to pass, Space to shoot, F to tackle, Q to switch player, Escape to pause.
- Touch controls for movement, sprint, passing, shooting and tackling.
- Landscape-first mobile layout and fullscreen support.

## Run locally

Requires Node.js 20.19+ (Node 22 recommended).

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Build and automated checks

```bash
npm run build
npm run test
npm run test:e2e
npm audit --audit-level=high
```

- `npm run test` runs Vitest coverage for match movement, passing, shooting, tackling, fouls, offside, penalty decisions, goalkeeper saves, career squad selection, transfers, player training, league results and season rollover.
- `npm run test:e2e` runs Playwright against the production build, checking match startup, Rapier WASM loading, career-save persistence, new-career replacement and landscape touch controls.

GitHub Actions runs the production build, Rapier asset verification, Vitest tests, Playwright browser smoke tests and a dependency vulnerability check.

## Current limitations and remaining work

- Tactical AI is functional but still simplified; player decision-making, team shape and opponent variety need further refinement.
- Refereeing is incomplete: fouls, basic offside, free kicks and penalties are present, but cards and full restart/rule coverage are not.
- Player movement and goalkeeper reactions are procedural, not motion-captured; animation quality still needs substantial work.
- Player-to-player collision response is active but requires gameplay tuning and broader edge-case testing.
- Audio is synthesised rather than recorded stadium/football sound.
- The game has not yet been physically tested across real iPhone and Chromebook devices.
- Career saves are local to the browser and do not sync between devices.

## Development policy

- Keep development on the `stage-2-player` branch and the draft pull request.
- Keep all teams, player names, kits, crests and visual assets original and fictional.
- Keep the project free to run; do not add paid assets or services.
- Do not merge to `main`, publish a public game URL or deploy until the game is complete and tested.
