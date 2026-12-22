# FOOTBALL27 — Stadium, Rigged Player + Ball + Controls (Milestone 04)

A browser-based Three.js stadium environment built from original procedural geometry.

## What is included
- Full-size pitch with boundary lines, halfway line, centre circle, penalty areas and six-yard boxes
- Two 3D goals with posts, crossbars and simple net geometry
- Four-sided, multi-tier stands
- Instanced low-poly crowd figures for performance
- Advertising boards, dugouts and floodlight towers
- Three camera presets plus pointer drag and wheel zoom
- Responsive layout for mobile and Chromebook browsers

## Run locally
Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. For a production build:

```bash
npm run build
npm run preview
```

## Deploy free
Push the project to GitHub, then create a Cloudflare Pages project connected to that repository.
- Build command: `npm run build`
- Build output directory: `dist`

## Current limitations
This is the first stadium milestone, not a complete football game. The crowd is procedural low-poly geometry, not individually animated spectators. The stands and goals are original procedural meshes. Rapier is not included yet because this milestone has no gameplay physics. No external 3D assets are required.

## Controls
- Drag: orbit camera
- Mouse wheel / trackpad: zoom
- BROADCAST / WIDE / CORNER: camera presets

## Milestone 02 — First rigged footballer
- Added a fictional articulated 3D player with head, torso, arms, hips, legs, socks and boots.
- Added a reusable Three.js rig module and eight selectable animation states: idle, walking, running, sprinting, turning, kicking, passing and shooting.
- Kept the original stadium and camera controls.
- The player is procedural geometry and requires no paid external model assets.

## Milestone 03 — Player and ball interaction
- Added a separate reusable match-ball module with a textured-looking panel layout.
- Walking, running and sprinting modes now move the ball with the player.
- Passing, kicking and shooting modes preview a travelling ball arc.
- Added simple hand and finger geometry to the player rig.
- Timed the kicking pose to the ball's launch cycle.
- Added a GitHub Actions build check for TypeScript and Vite.

## Milestone 04 — Playable control prototype
- Added keyboard movement using WASD or the arrow keys.
- Hold Shift while moving to sprint.
- Press Space to shoot the ball in the player's facing direction.
- The player is kept within the pitch boundaries and the ball follows near the player's feet while moving.
- The original animation preview buttons remain available until keyboard control begins.

## Known limitations
This is an early control prototype, not a complete match. The ball shot uses a scripted arc and is not yet physics-based. There is no opponent, goalkeeper, tackling, passing target selection, possession logic, match clock or score system. The character remains procedural low-poly geometry rather than a photorealistic or motion-captured model.
