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


## Recent gameplay and presentation additions

- Loose-ball possession automatically switches control to the player who collects the ball.
- Added basic offside decisions and visible offside feedback for both teams.
- Added a simplified foul call for sprinting tackles from behind.
- Added shirt numbers to detailed and lightweight player models.
- Improved pass selection to favour forward-facing teammates with more space.
- Added goal announcements, correct conceding-team kickoffs and a five-second half-time break.
- Goal announcements use the selected club names, and scoring resets both complete outfield squads into a clean kickoff shape.
- Added fullscreen support, selectable CPU difficulty and attacking support runs.
- Added a stamina meter: sprinting drains energy and resting restores it.
- Added charged shooting with a visible power meter and power-dependent ball launch.
- Added goalkeeper lateral diving-save poses for both ends of the pitch.
- Added outfield shot blocks with on-screen feedback.
- Improved ball movement with ballistic flight, post/crossbar deflections, ground bounce, friction and rolling loose shots.
- Added restart decisions and announcements for throw-ins, goal kicks and corners, awarding possession to the correct side based on last touch.
- Added a shifting opposition defensive block and support positions when Red Athletic have possession.
- Added landscape-first mobile presentation and a portrait rotation prompt.
- Added six fictional clubs, selectable home/away sides, dynamic kit colours and original initials-based club crests.
- Added half-time and full-time statistics for shots, passes, successful user tackles and goalkeeper saves.
- Added selected-club names to the scoreboard and full-time result.


- Added a clean title screen with a PLAY NOW entry into the pre-match setup.

- Opposition outfield players can now tackle and take possession from a green-team ball carrier, with a short cooldown to prevent frame-by-frame repeated steals. AI tackles are shown in match feedback and the match statistics.


## Career mode
- Added a game-mode menu with Kick Off and Career Mode.
- Career saves are stored locally in the browser and can be continued after reloading the game.
- New careers start with an original fictional club, an 18-player squad, a transfer budget and a six-club league table.
- Career hub includes squad management, formation selection, player sales, a transfer market, league standings and recent results.
- Playing the next fixture uses the career club and its next scheduled opponent; full-time results update the league table, week, season and budget.

- Career starting elevens are selected from the saved squad by position and rating; selected players' names, shirt numbers and ratings are applied to the 3D team, with ratings affecting the controlled player's pace and shot power.

- Career leagues now simulate the other clubs' fixtures each week, and the squad screen includes paid training that increases player ratings and market value.

- Integrated Rapier 3D physics for the match ball, including a dynamic rigid body, pitch contact, ground friction, restitution and goal-post/crossbar colliders. The previous lightweight trajectory remains as a fallback if the physics module cannot initialize.

- Enhanced the original procedural footballers with varied skin tones and hair colours, face details, shirt crests and trim, sock bands, and boot soles/studs.

- The match HUD now identifies the selected player and displays their overall rating; career players keep their names, squad numbers and ratings when control switches.

- Added Rapier kinematic colliders for all outfield players and goalkeepers so fast shots can collide with and be blocked by footballers as well as goal frames.

- Added original synthesised kick, pass, tackle, goal and referee-whistle effects, with a user-controlled sound toggle.

- Added a low-power rendering profile for phone-sized viewports: lower pixel ratio, disabled antialiasing and reduced/disabled shadow rendering, while retaining higher-quality settings on larger screens.

## Automated checks
- `npm run build` runs the strict TypeScript check and production Vite build.
- `npm run test` runs Vitest coverage for career squad selection, transfers, player training, league results and season rollover.
- GitHub Actions runs both checks for this development branch and its pull request.

- Upgraded the Rapier player colliders to dynamic rigid bodies with mass and locked rotation, so players physically separate and the ball reacts to player contact during live play.

- Opposition players can also commit a simplified foul when attempting a tackle from behind; the whistle feedback awards possession back to the green team.

- Match statistics include fouls committed by each side, with half-time and full-time summaries.
