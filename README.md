# FOOTBALL27 — Stadium Prototype (Milestone 01)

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

## Next milestone
Create the first rigged footballer model and integrate it into this stadium.


## Stage 2 — first articulated footballer

The `stage-2/rigged-footballer` branch now includes:
- A procedurally generated fictional player with a custom kit texture, head, hair, eyes, torso, arms, shorts, socks and boots.
- A named bone hierarchy for the torso, head, arms, thighs, shins and feet.
- Eight selectable animation states: idle, walking, running, sprinting, turning, kicking, passing and shooting.
- A close-up PLAYER camera preset alongside the existing stadium camera presets.
- A GitHub Actions build workflow that runs TypeScript and Vite checks.

This is an early procedural rig milestone. It is not yet a final photorealistic player or a complete match-ready animation system; the next step is improving the character mesh and adding proper motion clips and ball interaction.
