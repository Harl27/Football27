# FOOTBALL27 — 11-a-side browser football prototype

FOOTBALL27 is an original browser-based 3D football game prototype inspired by the feel of mobile football games. It uses fictional teams and players, original procedural stadium geometry and no licensed club/player assets.

## Development status

**Playable prototype — still in development.**

The current development branch is `stage-2-player`. Work is being kept in draft pull request [#2](https://github.com/Harl27/Football27/pull/2). The project has intentionally **not** been merged into `main` or deployed. Publishing is deferred until the game is complete and has been tested.

## Current gameplay

- Full 11-player-per-side scene: ten outfield players and one goalkeeper for each team.
- Fictional Green United and Red Athletic teams.
- Pre-match kickoff screen with selectable 4-3-3, 4-4-2 and 4-2-3-1 formations.
- Manual player switching, a visible selected-player ring and automatic switching to pass receivers or the nearest defender.
- Teammate support movement and opposition pressure, passing, possession and attacking shots.
- Receiver-aware passes, pass interceptions, shooting, tackling and a short tackle animation.
- Ballistic pass and shot movement under gravity, with basic post and crossbar collision responses.
- Goalkeeper tracking and simplified saves at both ends.
- Scoreboard, goal detection, post-goal kickoffs, out-of-play placement, match clock, pause/resume, full-time result and replay.
- Ball-carrier-following camera with broadcast, wide and corner presets.
- Touchscreen controls and keyboard support.
- Mobile rendering adjustments and automatic pause when the browser tab is hidden.

## Controls

| Action | Keyboard | Touchscreen |
|---|---|---|
| Move | W / A / S / D or arrow keys | Direction pad |
| Sprint | Hold Shift | Hold SPRINT |
| Pass | E | PASS |
| Shoot | Hold Space to charge, release to shoot | Hold SHOOT to charge, release to shoot |
| Tackle | F | Hold TACKLE |
| Switch player | Q | SWITCH |
| Pause / resume | Escape | PAUSE button |
| Camera | Drag and mouse wheel | Drag |
| Fullscreen | FULLSCREEN button | FULLSCREEN button (if supported) |

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

For a production build:

```bash
npm run build
npm run preview
```

## Technology

- React
- TypeScript
- Three.js
- Vite
- GitHub Actions build checks

The players, ball and stadium are built from original procedural geometry. Lightweight player rigs are used for squad members to reduce rendering cost on mobile and Chromebook hardware.

## Known limitations

This is not yet a finished DLS-style game. It is an early playable prototype and still needs substantial development:

- Team AI uses simplified formation-following and ball-pressure behaviour; it does not yet have advanced tactical roles or realistic decision-making.
- Ball physics, goal-frame collisions, goalkeeper saves and out-of-play restarts are simplified.
- There is no full collision physics, referee, substitution, set-piece or penalty system. Foul detection only covers sprinting tackles from behind; offside checks are basic and not a complete rule implementation.
- Player models and animations are procedural low-poly assets, not photorealistic or motion-captured.
- Match presentation, audio, menus and squad management still need development.
- The project has passed automated TypeScript/Vite build checks at earlier milestones; every newest change must pass CI before being treated as verified.

## Deployment

Deployment is intentionally deferred until the game is complete and tested. Do not publish the current prototype.


## Milestone 26 — Possession-aware loose-ball control
- Automatic green-team player switching now triggers when a teammate collects a loose ball as well as when a pass reaches its receiver.
- Scene resources are disposed on unmount to avoid retaining player, ball or stadium geometry/materials after leaving the match.


## Milestone 27 — Basic offside decisions
- Added a basic offside-position check for forward green-team passes and opposition passes.
- An offside call awards possession to the other side and displays a short OFFSIDE notice.
- The rule uses the current outfield defensive line and is intentionally simplified; it does not yet handle every restart or judgement case.


## Milestone 28 — Rule feedback
- Added a visible on-pitch OFFSIDE notice for both green and red attacking passes.
- Offside decisions award the ball to the defending side and switch the green player selection toward the restart.


## Milestone 29 — Foul decisions
- Added a basic foul call when the controlled player attempts a sprinting tackle from behind.
- Foul calls retain opposition possession, show a FOUL notice and switch control to the nearest green defender.
- Non-sprinting or side/front tackles can still win the ball when close enough.


## Milestone 30 — Player kit detail
- Added visible shirt numbers to detailed and lightweight player rigs.
- Assigned distinct fictional squad numbers to the green and red teams, including number 1 goalkeepers.
- Added texture cleanup for the generated shirt-number materials when the match scene is unmounted.


## Milestone 31 — More intelligent pass selection
- Green passes now favour teammates who are facing forward and have more space from opposition defenders.
- Red-team passes weigh forward progress and nearby pressure when choosing a receiver.

## Milestone 32 — Match event feedback
- Added short goal announcements for both teams.
- Post-goal kickoffs are awarded to the team that conceded, with the ball's previous shot velocity cleared.


## Milestone 33 — Half-time break
- Added a five-second half-time pause at the 45-second midpoint of the 90-second match.
- Match play and the match clock pause during the half-time overlay, then resume automatically for the second half.


## Milestone 34 — Fullscreen play
- Added a fullscreen toggle for desktop and Chromebook browsers.
- The control reflects browser fullscreen changes, including exiting with the Escape key.
- Browsers that do not support the Fullscreen API safely fall back to the normal page view.


## Milestone 35 — CPU difficulty
- Added Easy, Normal and Hard difficulty options to the pre-match setup.
- Difficulty scales opposition movement speed and the frequency of passing/attacking decisions.
- Formation and difficulty choices are applied when the match starts.


## Milestone 36 — Attacking support runs
- Supporting green players adjust their positions when the controlled player enters the attacking third.
- Wide support players push forward into more advanced passing lanes, while deeper players retain their formation spacing.


## Milestone 37 — Player stamina
- Added a stamina meter for the currently controlled player.
- Sprinting while moving drains stamina; stopping sprinting allows it to recover.
- Sprint speed is automatically disabled when stamina is exhausted and becomes available again as stamina recovers.
- The meter is displayed in the match HUD and adapts to narrow mobile screens.


## Milestone 38 — Player shot ballistics
- Player shots now receive an actual velocity vector and gravity instead of relying only on a target position.
- Shot flight uses a longer, visible trajectory so the ball travels toward the goal rather than appearing to teleport or remain stationary.
- Existing goal-frame deflections and goalkeeper checks operate on the moving shot.


## Milestone 39 — Charged shooting
- Hold Space or hold the touchscreen SHOOT control to build shot power.
- Releasing the control launches the shot with power-dependent speed and lift.
- Added a live shot-power meter so the player can judge the charge before releasing.
- The control supports keyboard and pointer/touch input, including cancellation when focus is lost.


## Milestone 37 — Restart possession
- Throw-in-like, goal-kick-like and corner-like restarts now award possession to the side that did not touch the ball last.
- The nearest player on the receiving team is moved into the restart position and becomes the ball carrier.


## Milestone 38 — Restart announcements
- Displays the awarded restart type after the ball leaves play: throw-in, goal kick or corner.
- Restart announcements use the last-touch team and the end of the pitch where the ball went out.


## Milestone 40 — Goalkeeper diving saves
- Added a dedicated goalkeeper save pose with arms extended, body lean and a lateral dive toward the ball.
- Goalkeepers move slightly across the goalmouth during the save and recover toward their tracking position afterward.
- Applied the save animation to both goalkeepers and reset dive rotations during post-goal kickoffs.


## Milestone 41 — Opposition defensive shape
- Reworked the red team's reserve-player movement into a shifting defensive block when Green United have possession.
- The defensive line advances and retreats with the ball while the wider players adjust their lanes toward the ball side.
- When Red Athletic have possession, reserve players move into support positions around their carrier instead of all collapsing toward the ball.
- Movement remains difficulty-scaled and respects pitch boundaries.


## Milestone 42 — Outfield shot blocks
- Defenders can now block shots while the ball is travelling through the outfield.
- The defending team is selected from the side that did not take the shot, and blocks are limited to reachable, low shots near a player.
- A short SHOT BLOCKED notice gives feedback when an outfield player gets in the way.


## Milestone 39 — Stamina and shot charging
- Added a stamina meter; sprinting drains stamina and resting restores it.
- Added charged shots for keyboard and touchscreen controls, with a visible shot-power meter.
- Shot power adjusts the ball's launch speed and flight profile.


## Milestone 43 — Ground bounce and friction
- Added a low-restitution bounce when a travelling ball contacts the pitch.
- Horizontal ball speed now loses energy through ground friction rather than remaining unchanged after a bounce.

## Milestone 44 — Rolling loose balls
- Loose shots continue rolling after their airborne phase ends.
- Ground friction gradually slows the ball and brings it to rest.
- Rolling balls can still be collected by nearby players, and normal out-of-play and goal checks continue to apply.


## Milestone 45 — Landscape-first mobile play
- Added a portrait-mode overlay that asks phone players to rotate into landscape before playing.
- Keeps the match controls and camera unobstructed in landscape orientation.


## Milestone 46 — Fictional club selection
- Added six original fictional clubs to the pre-match setup.
- Players can choose separate home and opposition clubs before kickoff.
- Outfield kits update to each selected club's original colour, and the selected club names appear on the pre-match screen and scoreboard.
- The same club cannot be selected for both sides.


## Milestone 47 — Original club crests
- Added simple original shield-style crests to the pre-match club selection panel.
- Crest colours and initials are generated from each selected fictional club, with no real-world logos.


## Milestone 47 — Match statistics
- Tracks shots, completed pass attempts, successful user tackles and goalkeeper saves for both teams where applicable.
- Displays the current score and match statistics at half-time and full-time.
- The full-time winner label now uses the selected fictional club names rather than fixed team labels.
