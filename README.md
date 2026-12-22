# FOOTBALL27 — Tackling & Goalkeeper Saves (Milestone 07)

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

## Deployment status
Deployment is intentionally deferred until the game is complete and tested. Keep development on the draft pull request; do not publish the current prototype.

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

## Milestone 05 — Team play prototype
- Added a supporting teammate who moves into a nearby passing lane.
- Press E or tap PASS to send the ball toward the teammate.
- Added an opposition player who moves toward the ball to apply basic pressure.
- Added a separate red opposition kit.
- Added touch movement, sprint, pass and shoot controls for phone/tablet play.
- Keyboard controls remain available: WASD/arrows to move, Shift to sprint, E to pass and Space to shoot.

## Known limitations
This remains an early gameplay prototype, not a complete match. Passing and shooting use simple scripted ball arcs, not full physics. The opponent only presses the ball; it does not yet tackle, intercept intelligently or make tactical decisions. There is one supporting teammate and one opponent, not full teams. There is no goalkeeper, match clock, score system, referee or restart logic. The character is procedural low-poly geometry rather than a photorealistic or motion-captured model.

## Milestone 06 — Goalkeeper prototype
- Added an opposition goalkeeper positioned in front of the goal.
- The goalkeeper tracks the ball laterally across the goal mouth when it approaches the penalty area.
- Forward movement and shooting now align with the pitch's goal direction.
- The keeper recentres when the ball is further away.
- Added a distinct blue goalkeeper kit.
- Restored the match controller module after a malformed file caused automated build failures.

## Current limitations
The goalkeeper currently tracks the ball but does not yet dive, catch, parry or animate a save. Passing and shooting still use scripted arcs. The opposition player applies basic pressure only. There is no full 11-a-side team, tactical formation, match clock, score, referee or restart system. The footballer models remain procedural low-poly geometry.

## Milestone 07 — Tackling and goalkeeper saves
- Added opponent possession: the pressing opponent can collect a loose ball and carry it at their feet.
- Added a close-range tackle action, available with **F** on keyboard and a **TACKLE** touchscreen control.
- The user can recover the ball by tackling an opponent in close range.
- Shots now travel further towards the goal rather than stopping in midfield.
- Added a goalkeeper save check: when a shot reaches the goal area within the keeper's reach, the ball is blocked and deflected back into play.
- The goalkeeper performs a brief sideways dive reaction and then recovers to the ready position.

### Remaining limitations
The save is a simple proximity-based block with a procedural body tilt, not a fully animated dive, catch or realistic physics-based parry. Tackling is proximity-based and does not yet include a dedicated tackle animation, foul system or timing window. Only one teammate and one opponent are active; full 11-a-side teams and proper tactical AI remain future work.


## Milestone 08 — Five-a-side team shape
- Expanded the playable scene from one supporting teammate and one opponent to three outfield players per side, plus the controlled player and opposition goalkeeper.
- Added two extra green-kit teammates that move into support positions relative to the controlled player.
- Added two extra red-kit opponents that move to pressure the ball or close down the controlled player when the opposition has possession.
- Kept the keyboard and touchscreen controls focused on the main player.

### Current limitations
This is a small-sided team-play prototype, not a complete 5-a-side match: the goalkeeper is additional to the three outfield players, and players do not yet follow a complete formation or pass autonomously. The extra defenders use simple ball-chasing behaviour, and player-to-player collisions are not implemented. Goalkeeper saves and tackling remain simplified proximity-based mechanics.


## Milestone 09 — Score and match clock
- Added a live Green-versus-Red scoreboard and a 90-second prototype match clock.
- Added goal-line detection for shots entering either goal mouth below the crossbar.
- Scoring updates the correct side and resets the players and ball to a kickoff-like starting arrangement.
- The clock starts when the player first takes control.

### Current limitations
The match clock is a short prototype timer, not a full 90-minute simulation. Goal detection is geometric and does not yet model posts, crossbar rebounds, offside, fouls or referee decisions. The restart is an immediate positional reset rather than a full kickoff animation. The opponent team still uses simple movement rather than a complete tactical AI system.


## Milestone 10 — Opposition attacking and support behaviour
- Opposition ball-carrier now advances toward the user's goal rather than simply retreating from the controlled player.
- When pressured closely, the carrier attempts a lateral escape route.
- The two additional opposition players now occupy staggered support/defensive lanes instead of converging on the exact same ball position.
- Opposition possession can trigger a timed pass to one of its supporting players; ball flight records which side should receive the pass.

### Current limitations
The opposition passing logic is intentionally lightweight: it uses a fixed delay and alternates between two receivers rather than evaluating pressure, passing lanes or player attributes. There is no interception trajectory, tactical formation engine, collision system or realistic ball physics yet. These behaviours are groundwork for a more complete team AI system.


## Milestone 11 — Pass interceptions and full time
- Nearby defenders can intercept a pass while it is travelling, changing possession rather than allowing every pass to reach its target.
- Opposition passes can be intercepted by the controlled player or the supporting teammate.
- Player animation no longer overwrites the gameplay facing direction, so players retain the direction set by movement, AI and goalkeeper positioning.
- Reduced shadow rendering on supporting and opposition players to improve performance on mobile and Chromebook hardware.
- The prototype match now stops at full time and exposes a restart control.


## Milestone 12 — Full 11-a-side teams
- Expanded both sides to 11 players: ten outfield players and one goalkeeper per team.
- Added lightweight low-poly player rigs for reserve squad members to keep the increased player count more practical on mobile and Chromebook hardware.
- Added a complete set of supporting positions for the green side and staggered defensive/attacking lanes for the red side.
- Added a goalkeeper at each end and made the save check work in both directions.
- Adjusted shot distance and goal-line detection so shots can travel through the goal mouth before a goal is awarded.
- Opposition players now attempt a shot when the ball-carrier reaches the attacking area, as well as passing to support players.

### Current limitations
This is now an 11-player-per-side scene, but it is not yet a complete professional 11-a-side simulation. The extra players use simplified formation-following and ball-pressure logic; they do not yet have detailed positional roles, realistic passing decisions, offside awareness or collision avoidance. The player models are lightweight procedural low-poly rigs. Goalkeeper handling remains a simple reach check and deflection.


## Milestone 13 — Ball flight physics and goal-frame collisions
- Replaced the straight interpolation pass/shot arcs with velocity-based ballistic movement under gravity.
- Added different launch velocities for passes and shots so both have distinct flight profiles.
- Added simple post and crossbar collision responses for shots that strike the goal frame.
- Kept pass interception, two-way goalkeeper reach checks and goal-line scoring connected to the new ball movement.


## Milestone 14 — Pre-match setup and formations
- Added an interactive kickoff screen with fictional Green United versus Red Athletic teams.
- Added selectable 4-3-3, 4-4-2 and 4-2-3-1 formations before kickoff.
- The selected formation changes the supporting squad's positional shape during play.
- Match time begins when the user starts the match, not while the pre-match screen is open.


## Milestone 15 — Individual opposition possession
- Ball possession now tracks which opposition player is carrying the ball, not just a generic opposition state.
- Passes can transfer possession to the actual receiving red player; the ball remains attached to that player after the pass completes.
- Any opposition outfielder can collect a loose ball or intercept a green-team pass.
- Opposition support players now position themselves around the current carrier, and the carrier can progress or shoot toward the green goal.


## Milestone 16 — Player switching
- Added player switching across the green outfield squad using Q or the on-screen SWITCH button.
- The selected player becomes the controlled footballer; the remaining players continue to hold supporting positions.
- The ball-carrier camera follows the currently controlled player or the active possession holder.


## Milestone 17 — Possession-aware player selection
- Green-team possession now tracks the actual receiver independently from the currently selected player.
- The on-screen selection ring moves with the selected footballer.
- Completing a pass automatically switches control to the receiving teammate, while manual Q/SWITCH selection remains available.
- Switching away from a teammate who has the ball no longer changes which player carries the ball.


## Milestone 18 — Match pause and receiver-aware passing
- Added a pause/resume overlay and Escape-key pause control; the match clock, ball, players and goalkeepers freeze while paused.
- Manual passes choose a teammate using distance and forward-facing alignment rather than always targeting the same player.
- Possession tracks the actual green-team pass receiver, and automatic switching selects that receiver after a completed pass.
- The selected player is marked by a visible ring and the camera follows the current carrier.


## Milestone 19 — Match result presentation
- Added a full-time result overlay that identifies a Green United win, Red Athletic win or draw.
- Added a clear replay action after the final whistle.


## Milestone 20 — Mobile performance and safe pause handling
- Reduced mobile pixel ratio and disabled expensive dynamic shadows on narrow screens while retaining shadows on larger displays.
- Added automatic pause when the browser tab becomes hidden, and clear all held controls when focus is lost to prevent stuck movement.
- Added a mobile layout adjustment to keep pause and camera controls from overlapping.


## Milestone 21 — Out-of-play restarts
- Tracks which side last touched the ball.
- Adds simple out-of-play handling for touchlines and end lines, repositioning the ball for throw-in-like, goal-kick-like or corner-like restarts.
- Clears residual flight velocity during restarts so the ball does not continue moving after being placed.


## Milestone 22 — Tackle animation and finishing improvements
- Added a dedicated procedural tackle pose that plays briefly when the controlled player wins possession.
- Improved shot targeting so a shot aimed toward either goal can reach the goal plane from different areas of the pitch.
- Corrected last-touch tracking for passes, interceptions, goalkeeper saves and loose-ball collection so restarts use the right side.
- Added interception checks for all green outfield players on opposition passes.


## Milestone 23 — Defensive auto-switching
- When the opposition wins possession, control automatically switches to the nearest green-team defender.
- When a green teammate receives a completed pass, control switches to that receiver.
- Manual player switching remains available at all times.


## Milestone 24 — Match-flow polish
- Added a short tackle animation after a successful ball win.
- Added a full-time winner/draw panel and replay action.
- Added simple end-line and touchline restarts based on last touch.
- Improved pass selection and possession transfer so both teams can pass to and control individual receivers.
- Improved defensive auto-switching and kept support players moving when the selected player changes.


## Milestone 25 — Correct post-goal kickoffs
- The team that conceded now receives the kickoff after a goal instead of always giving possession back to Green United.
- Ball velocity is cleared on the restart so the previous shot cannot carry into the next phase.
