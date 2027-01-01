# Changelog

## 4.1.1 — Permanent Disk-Saved Hero Look & Superpower + Optional Eye Band Toggle
- **Permanent Character Look & Superpower Persistence (`hero_studio.js`, `server_multiplayer.py`):**
  - Fixed two persistence issues: (1) changes in the Dressing Room previously only saved if `✓ SAVE & EQUIP` was clicked before exiting, and (2) Chromium `localStorage` is isolated between the standalone Desktop shortcut and Gemini Tutor's embedded `<iframe>` (`?embedded=tutor`).
  - Every edit (paint strokes, part fills, presets, face tone, face shape, hair style/color, eye band toggle, undo, and superpower choice) now **auto-saves immediately** to **both** `localStorage` **and** `~/FistsOfDoom/data/hero_profile.json` on disk (`GET/POST /api/hero-profile`, preserved across all software updates and restarts).
- **Optional Superhero Eye Band Toggle (`index.html`, `hero_studio.js`, `game.js`, `realism_v2.js`):**
  - Added **`🎭 Eye Band: ON` / `👀 Eye Band: OFF`** right in the Dressing Room under **5. Face Shape & Eye Band**. Turning the eye band OFF hides the 3D superhero domino mask & glowing visor lenses on the 3D Hero (revealing sculpted 3D natural eyes & hair-matched eyebrows aligned across all 5 face shapes) and updates the live in-game bottom-HUD portrait to show expressive natural eyes.

## 4.1.0 — Windows Lenovo Yoga GPU Acceleration Overhaul + Automatic & 1-Click Save/Email PC Diagnostic Profiler
- **Major Windows Laptop / Lenovo Yoga GPU & D3D11 Shader Optimizations (`city.js`, `game.js`, `cne_race.js`, `hero_studio.js`):**
  - **Cut Forward-Rendered `PointLight` Loop by >90% on Laptop/Lite Tiers (`36 → 3`):** Gated 33 decorative landmark, streetcar-interior, and underground-subway `THREE.PointLight`s behind `!PERF_HW` so Three.js's unculled PBR fragment shader no longer evaluates 36 GGX `PointLight` loops on every pixel across 1.77M triangles (eliminating severe Direct3D11 HLSL GPR register spilling on Intel Iris Xe / UHD / Arc / Qualcomm Adreno integrated GPUs).
  - **Zero Runtime D3D11 Shader Recompile Freeze in CNE Race (`cne_race.js`):** Replaced the runtime cockpit `PointLight` with self-lit emissive dashboard/glove materials so entering or exiting the CNE F1 race car never alters `NUM_POINT_LIGHTS` or triggers a multi-second D3D11 city-wide shader recompile stall.
  - **HiDPI 2.8K/4K Yoga Pixel-Budget Governor + Dual-WebGL Sleep (`game.js`, `hero_studio.js`, `city.js`):** Added `powerPreference: 'high-performance'` to the startup GPU probe, capped 3D backbuffer pixel count to `<=1.50M` pixels on `LAPTOP` (`<=0.96M` on `LITE`) so 2.8K/4K Yoga screens render crisp 900p 3D with native-sharp HUD text instead of 4M+ pixels, throttled hidden city rendering while the opaque Start Screen is open, and shrank the Hero Studio secondary WebGL framebuffer to `1×1` during gameplay.
- **Automatic + 1-Click Save & Email PC/Yoga GPU Diagnostic Profiler (`gpu_diag.js`, `server_multiplayer.py`, `index.html`):**
  - Continuously records real gameplay FPS, P50/P95/P99 frame times, JS simulation CPU ms, WebGL draw-submit CPU ms, WebGL2 hardware GPU timer queries (`EXT_disjoint_timer_query_webgl2`), frame-spike root causes, WebGL `UNMASKED_RENDERER_WEBGL` / ANGLE backend / caveat checks, battery throttling status, and Windows OS `Win32_VideoController` / CPU / browser command-line flags.
  - Silently auto-saves `data/diagnostics/latest_pc_diagnostic.txt` (`.json`) after 15s of gameplay, and adds a 1-click **`🩺 PC DIAG`** Home chip, **`🩺 SAVE & EMAIL PC DIAGNOSTIC`** Graphics button, and **`[F9]`** in-game hotkey that saves `FistsOfDoom_PC_Diagnostic.txt` directly to the Windows Desktop, copies the report to clipboard, downloads `.txt`, and opens a pre-filled Email draft.

## 4.0.2 — Unique City Street Map Every Race + Solid Car-to-Car & F1 Barrier Slowdown-Bump Physics
- **Fresh Toronto Street Circuit Every Single Race (`cne_race.js`):**
  - Expanded starting grids to **18 distinct Toronto neighborhoods** drawn from a non-repeating shuffled deck, added **5 rotating multi-district circuit topologies** with randomized real street-intersection sampling and **4 rotating CNE final approaches**, and added persistent **edge-heat + Jaccard overlap scoring** against the last 5 races so every Grand Prix weaves a genuinely different map through Toronto while always finishing at the CNE.
- **Solid Non-Penetrating Car-to-Car Slowdown-Bump Physics (`cne_race.js`):**
  - Replaced soft circle nudges with full **`4.80m × 2.10m` oriented F1 bounding-box collision resolution** across the Player and all 4 Superhero Rival cars (`Player ↔ Rival` and `Rival ↔ Rival`). Cars can no longer drive through each other: rear-ending or rubbing sidepods physically blocks pass-through, transfers a forward nudge, scrubs ~`17%–24%` speed as a clean slowdown bump (never an awful spinout crash), plays a cushioned bumper/tire-rub thud, and cues rivals to change lanes.
- **Tactile F1 Wall Barrier Slowdown Bump & Inward Rebound (`cne_race.js`):**
  - Hitting the concrete F1 barriers now rebounds the car slightly inward off the wall with a `20%–34%` angle-scaled slowdown bump, subtle cockpit jolt, and bumper thud SFX (while preserving smooth wall-slide recovery so cars never get permanently snagged).

## 4.0.1 — Shift+I Landmark Teleport Cycle (Islands Ferry Dock → CNE Race Director → Toronto Islands)
- **Press `[Shift + I]` Twice to Reach the CNE Race Director (`game.js`, `index.html`):**
  - Pressing **`Shift + I`** teleports you to the **Islands Ferry Dock** (Jack Layton Terminal, `[712, 318]`), pressing **`Shift + I` a second time** right from the ferry dock teleports you straight to the **CNE Grand Prix Race Director** at Princes' Gates (`[-1590.5, 324.2]`), and pressing **`Shift + I` a third time** cycles across to **Centre Island** (`[Shift + R]` also remains available for a 1-press direct jump to the CNE Race Director).

## 4.0.0 — CNE F1 Street Grand Prix (Race Director at Princes' Gates, Randomized F1 Barrier Circuits, First-Person Cockpit & Steering Wheel, Hero Rivals)
- **CNE Race Director & Start/Finish Grand Prix Hub at Princes' Gates (`cne_race.js`, `game.js`, `index.html`):**
  - Added the permanent 3D **CNE Street Grand Prix Start/Finish Gantry** across Princes' Boulevard at the CNE (`[-1620, 320]`) with waving checkered flags, 5 F1 red start lights, checkered asphalt finish strip, and the 3D **CNE Race Director NPC** waving an animated checkered flag (`[E]` to launch a new Grand Prix).
  - Added a permanent **`🏁` CNE Grand Prix** marker on the Toronto GPS Minimap, Destination `#7` in any **Beck Taxi**, and **`[Shift + R]`** instant teleport straight to the CNE Race Director.
- **Randomized Multi-Turn Toronto Street Circuits Always Ending at the CNE (`cne_race.js`):**
  - Every race generates a fresh **6–12 turn** street circuit across connected Downtown Toronto roads (City Hall, Yonge & Dundas, Financial District, Chinatown, Queen West, Ossington, Harbourfront, Entertainment District) winding back onto Fleet St & Princes' Boulevard to **always finish through Princes' Gates at the CNE**, previewed on a 5-Red-Lights F1 Start Countdown & Circuit Map card.
  - Lines the active course with solid **Concrete F1 Jersey Barriers + Catch-Fences**, **Red/White FIA Rumble Kerbs**, and glowing **Turn-Chevron Boards (`<<<` / `>>>`)** with smooth barrier deflection so racers stay cleanly on course.
- **High-Detail Inside-the-Car Cockpit, Live Gauges & Rotating 3D Steering Wheel (`cne_race.js`):**
  - Full first-person interior race car view featuring sculpted Hero-painted hood & fenders, A-pillars, wing mirrors, carbon/Alcantara dashboard cowl, **Live Rear-View Mirror / Rival Proximity Radar**, **OLED Digital Dashboard Cluster** (`Speed KM/H`, `Gear 1–6/N/R`, `18-segment RPM bar`, `Position`, `% to CNE`, `Race Timer`, `Street Name`), and a **3D Open-Top F1 Steering Yoke** with **10 physical LED shift lights** and **gloved 3D Superhero hands** that physically rotate left and right as you steer.
- **Mouse Left/Right Steering, `W`/`S` Speed & Brake, and 4 Superhero Rival Racers (`cne_race.js`, `game.js`):**
  - Steer left/right smoothly with **Mouse** (both pointer-lock and free cursor/trackpad, plus `A`/`D` or `←`/`→`), control speed and braking/reverse with **Forward (`W`/`↑`)** and **Backward (`S`/`↓`)**, press **`R`** to reset onto track centerline, or **`X`** to exit back to the CNE.
  - Race wheel-to-wheel against **4 Rival Toronto Superheroes** (`HERO_ARCHETYPES`) driving custom-liveried open-wheel F1 race cars with corner-braking spline AI and overtaking lanes, culminating in fireworks and bonus Hero Points at the CNE Finish Line.

## 3.9.0 — Boardable Alien Mothership Deck Battle, 75-Second Hijacked UFO Flight, Tractor-Beam Return & Sky Warp Departure
- **Fly Up & Fight the Aliens on the Spaceship Deck (`game.js`, `index.html`, `styles.css`):**
  - Added a sculpted 3D **Boardable Alien Mothership** (`alienMothership`, marked with a pulsing violet `U` radar blip on the Toronto GPS Minimap) cruising over Downtown Toronto (`y ≈ 58m`, steady hover whenever you approach with **Sky Flight**).
  - Features a solid walkable **`17.4m`-radius Upper Battle Deck**, glowing central **Alien Command Bridge Dome**, 16 rotating neon plasma rim lights, perimeter energy guardrail, and **3 Alien Ship Crew Fighters** (`1 × Alien Ship Captain` + `2 × Alien Deck Guards`) guarding the hull high above Toronto (while recharging your Flight Energy on the deck).
- **Hijack & Pilot the Alien Spaceship Around Toronto for 1 Minute 15 Seconds (`game.js`, `styles.css`):**
  - Defeating all 3 Alien Crew Guards on the deck awards **`+2,500 PTS`**, turns the Command Dome emerald-cyan, and hands you the controls of the **Captured Alien Spaceship** for **`1:15` (`75 seconds`)** with a live `#ufo-pilot-hud` countdown bar!
  - Full 360° Flying Saucer controls: **`WASD` + Mouse/Trackpad** steer, **`SHIFT`** Warp Boost (`92 m/s`), **`SPACE` / `C`** climb (up to `415m`) & dive, **`LEFT CLICK` or `F`** Twin Alien Plasma Cannons (blasting Rogue Robots & ground Aliens while keeping Citizens & Hero Allies 100% safe), **`[V]`** toggle between **3rd-Person Saucer Chase View** and **Alien Glass Dome Cockpit View**, and **`[X]`** early beam-down.
- **Cinematic Tractor-Beam Return & Sky Blast-Off (`game.js`):**
  - When the `1:15` timer finishes (or `[X]` is pressed), the Alien Autopilot frames an open street/plaza corridor below, lowers you safely down to dry ground inside a shimmering **cyan Tractor Beam** with descending plasma rings (`100%` Flight Energy recharged), and then **tilts skyward and rockets off into outer space** (with a fresh Mothership arriving ~35s later for replayability).

## 3.8.2 — Unrestricted Water, Harbour, Island Lagoon & High-Skyline Flight + Buoyant Water Swimming & Takeoff
- **Free Flight Over All Water — Toronto Harbour, Ontario Place, Island Lagoons & Lake Ontario (`city.js`, `islands.js`, `game.js`):**
  - Removed the shoreline / `isHarbourWater` / `fastLandField` invisible flight walls whenever flying or airborne, and expanded `PLAY` world bounds so **Sky Flight** can soar seamlessly from Downtown Toronto straight across Toronto Harbour onto Billy Bishop Airport & Centre Island, across Long Pond & island lagoons, and out over Lake Ontario (automatically streaming the Toronto Islands archipelago as you fly south over the harbour).
- **Buoyant Harbour Swimming & Water Re-Takeoff (`game.js`, `city.js`, `islands.js`):**
  - If Flight Energy runs out over open water (or you land on the harbour/lake), you splash down with cyan water droplets into buoyant treading water (`floorY = -1.00m`), can **swim freely in any direction** back onto any pier/WaveDeck/beach (never stuck!), and recharge Flight Energy at `25%/sec` so pressing `SHIFT` or `2×SPACE` rockets you right back out of Lake Ontario into the sky.
- **385m High-Skyline Flight Ceiling & Prop Height Clearance (`game.js`, `city.js`):**
  - Raised the Sky Flight ceiling from `165m` to **`385m`** (clearing `292m` First Canadian Place and reaching the outdoor `358.6m` CN Tower EdgeWalk roof), boosted airspeed to `2.65×` and climb speed to `18.5 m/s` with `~10s` cross-harbour energy range, and added height checks to street crates and heritage landmarks so ground props never create invisible columns in the air.

## 3.8.1 — Superpower Edge-Case Polish (Mid-Flight Dive-Slam Civilian Protection, Flash-Speed Weapon Hotkeys & Island Canopy Flight)
- **Supersonic Aerial Dive-Slam & Civilian Protection (`game.js`):**
  - Fixed a same-frame `isGrounded` race in `executeMeteorSlam()` so mid-flight **Meteor Dive-Slams** never detonate early in mid-air, boosted high-altitude dive speed (`-36 m/s` above `18m`), switched shockwave detection to true horizontal impact radius (`8.5m`), and protected innocent Toronto civilians within the landing shockwave (harmlessly nudging bystanders aside while dealing full `234–338` shockwave damage to enemies).
- **Weapon Switching `1–4` While Holding `SHIFT` in Flash Speed (`game.js`):**
  - Allowed `1 / 2 / 3 / 4` attack slot hotkeys (`Jab / Hook / Kick / Slam`) while `SHIFT` is held down during **Flash Speed** sprinting (preserving `Shift + 1` Canadian Berserk cheat exclusively for **Titan Strength**).
- **Clean Vehicle / Teleport Flight Disengage & Centre Island Canopy Flight (`game.js`, `islands.js`):**
  - Automatically disengages active Sky Flight / Flash Speed when boarding any vehicle (TTC Subway, Streetcar, Beck Taxi, Ferry, Porter Plane, CN Tower Elevator) or teleporting (`Shift+I` / `Shift+T`), prevents flying over subway stations from auto-boarding underground platforms, and lets **Sky Flight** soar cleanly above Toronto Islands tree canopies (`>9m`) and pavilions (`>16m`).

## 3.8.0 — Choose Your Superpower on the Home Screen (Titan Strength, Sky Flight & Flash Speed + Energy System)
- **Home Screen Superpower Selector & Live 3D Hero Pedestal Previews (`index.html`, `styles.css`, `hero_studio.js`):**
  - Added a 3-card **⚡ CHOOSE YOUR SUPERPOWER** selector directly on the Steam Home Screen (`💥 TITAN STRENGTH`, `🦅 SKY FLIGHT`, `⚡ FLASH SPEED`), persisted to `localStorage` (`fod2_superpower_v1`) while keeping both `✕ EXIT` buttons and `🎨 DRESSING ROOM` cleanly visible at `1280×720`.
  - Selecting each power updates the live 3D Hero Pedestal stance & FX: **Titan Strength** brawler stance with crimson ring, **Sky Flight** levitating hover with ignited twin cyan plasma boot thrusters, and **Flash Speed** sprinter stance with golden speed ring.
- **Three Distinct, Balanced Superpowers & Dynamic Energy HUD (`game.js`, `city.js`, `styles.css`):**
  - **💥 Titan Strength:** Heavy `1.30×` melee punch damage & `1.35×` knockback, and the **only** superpower that builds Rage and triggers **🍁 Canadian Berserk: Hockey Stick Rage** (`3×` slapshot damage).
  - **🦅 Sky Flight:** Press **`SHIFT`** (or **double-tap `SPACE`**) to take off and soar up to `165m` across 3D Downtown Toronto (`W/A/S/D` + mouse pitch to steer, `SPACE` climb, `C` descend, `ATTACK` mid-flight for a supersonic **Meteor Dive-Slam**, plus full 3D skyscraper roof clearance and **rooftop landing/perching**). Uses Flight Energy while airborne and glides safely down to recharge on streets or rooftops (`0.85×` melee damage, no Hockey Stick Berserk).
  - **⚡ Flash Speed:** Hold **`SHIFT`** to blitz through Toronto at **`2.85×` super-speed** with `1.85×` rapid-fire punch & kick cadence, `1.28×` leap boost, golden lightning sparks, and speed-warp FOV. Drains Speed Energy while active and rapidly recharges when `SHIFT` is released (`0.85×` per-hit damage, no Hockey Stick Berserk).

## 3.7.1 — Label-Free Hero Identity Customization (Face Tone, Face Shape & 3D Hairstyles) + Multicultural Toronto Citizens & Superheroes
- **Label-Free Face Tone, Face Shape & 3D Hair Customization in Dressing Room (`index.html`, `styles.css`, `hero_studio.js`, `realism_v2.js`):**
  - Added pure visual appearance controls with **zero race or gender labels** anywhere in the UI so players can create any character they imagine:
    - **10 Face Tone swatches** spanning the full human skin spectrum (with proper Three.js `sRGB → Linear` color conversion so deep espresso, mahogany, bronze, olive, amber, and ivory tones render rich, warm, and true-to-swatch).
    - **5 Face Shapes** (`● Soft`, `⬭ Classic`, `◆ Sculpt`, `■ Broad`, `▼ Taper`) scaling facial, mask, hair, and torso proportions smoothly.
    - **8 Sculpted 3D Hairstyles** (`Afro`, symmetric shoulder-length `Locs`, `Long` flowing hair, `High Bun` puff, `Wavy Bob`, `Spiky` sweep, `Crop`, and `Shaved`) + **8 Hair Color swatches**.
  - Trying on different **Suit Presets** preserves your chosen Face Tone, Face Shape, Hair Style, and Hair Color, and **Undo (`↩ UNDO`)** tracks appearance changes alongside 3D paint strokes.
  - **Live HUD Superhero Portrait Sync (`realism_v2.js`):** `drawTacticalPortrait` dynamically shades your custom skin tone, morphs jaw/cheek proportions to your chosen face shape, and renders your chosen hairstyle & hair color on the live in-game HUD portrait.
- **Multicultural Toronto Citizens & 10 Diverse Superheroes (`game.js`, `realism_v2.js`):**
  - Expanded `CIVILIAN_ARCHETYPES` from 4 light-skinned templates to **16 diverse Torontonians** across 16 distinct skin tones, all 5 face shapes, and 10 3D hairstyles/headwear (including `afro`, `locs`, `long`, `ponytail`, `bob`, `spiky`, `short`, `bald`, winter `bandana` toque, and draped `headwrap`).
  - Diversified all **10 Toronto Defender Superheroes** (`HERO_ARCHETYPES`) across the full human skin-tone spectrum, 8 sculpted hairstyles, and 5 face shapes.

## 3.7.0 — AAA Crimson Steam Main Menu, Gemini-Style Left Drawer & Interactive 3D Hero Dressing Room Paint Studio
- **Streamlined AAA Steam Home Screen (`index.html`, `styles.css`, `static/steam_hero_bg.jpg`):**
  - Replaced the cluttered multi-card start modal with a full-viewport crimson-sunset Toronto Steam title screen featuring custom CN Tower / streetcar / alien-dropship key art with subtle Ken Burns motion, single-line **`FISTS OF DOOM 2`** display lockup, quick-status summary pills, and a high-impact bottom **`▶ PLAY`** dock (`▶ PLAY` / `▶ RESUME` / `↻ RESPAWN`, `🖱️ MOUSE` vs. `💻 TRACKPAD` pill, and **`✕ EXIT`**).
  - Kept **`✕ EXIT GAME`** and **`⛶ FULLSCREEN` / `❐ WINDOWED`** permanently visible in the top-right corner across both the Home Screen and the Dressing Room, plus **`✕ EXIT`** on the bottom Play dock.
- **Gemini-Style Collapsible Far-Left Navigation Rail & Frosted-Glass Drawer (`index.html`, `styles.css`, `hero_studio.js`):**
  - Moved Difficulty, Co-op Multiplayer Squad, Graphics & GPU Auto-Tune, Hero Controls & Field Guide, and Version/GitHub Updates into a sleek collapsible far-left icon rail (`☰ OPTIONS`) that slides out a frosted-glass drawer on demand and stays closed by default for zero home-screen clutter.
- **Live 3D Hero Skin Showcase & Full-Screen Interactive 3D Dressing Room Paint Studio (`hero_studio.js`, `realism_v2.js`, `game.js`):**
  - Added a live rotatable 3D Superhero Pedestal on the right side of the Home Screen with a **`🎨 DRESSING ROOM`** button underneath (powered by a single shared WebGL context that sleeps at 0% GPU/CPU cost during gameplay).
  - Built the **3D Hero Paint Studio ("Dressing Room")**: direct 3D raycast UV brush painting across the 3D Hero's Suit, seamless 3-segment Flowing Cape, Mask, Emblem/Armor, Pants, Boots, and Doom Gauntlets; 1-tap Part Fill; Superhero Emblem Stamps (`🍁` Maple Leaf, `⚡` Lightning, `★` Star, `🔥` Flame, `🛡️` Crest); 12 swatches + custom color wheel; 6 starter presets; 18-step Undo; and 360° turntable spin controls.
  - Persistent `localStorage` skin save & live in-game sync: your custom painted colors and gauntlet canvas texture immediately apply to your **First-Person Doom Gauntlets**, **Kicking Leg**, and **Bottom-HUD Masked Superhero Portrait**!

## 3.6.0 — Official Yuka.js Autonomous Steering, Wide Corridor Splines, Walking Pairs, Predictive TTC & Gaze Tracking
- **Bundled Official Yuka.js (`static/vendor/yuka.min.js`) & Built `npc_locomotion.js` (`window.NPCLocomotion`):**
  - Replaced rigid point-to-point waypoint stepping (`pos += dir * speed * dt`, instant `atan2` snaps) with physics-integrated **`YUKA.Vehicle`** locomotion (`mass`, `maxForce`, `maxTurnRate`, `YUKA.Smoother`, and natural torso turn-banking `torsoPivot.rotation.z`, with stride cadence scaled directly by instantaneous velocity).
  - **Wide Sidewalk Corridors + Reynolds Wander Meander:** Combined corner-chamfered `YUKA.Path` splines, **`YUKA.FollowPathBehavior`**, **`YUKA.OnPathBehavior`** (`3.3m`-wide sidewalk corridor with zero 1D rail-pull inside the corridor), and **`YUKA.WanderBehavior`** (jittered forward sphere) so 100% of walking pedestrians weave organic S-curves (`~1.0–1.1m` lateral meander) and smoothly arc around street corners (`maxTurnRate = 2.65 rad/s`).
  - **2.6-Second Predictive Time-To-Collision (`PredictiveTTCAvoidanceBehavior`) & 3-Whisker Feelers:** Projects neighbor & live-player velocities `2.6s` ahead so oncoming pedestrians part smoothly to the right `5–8m` before meeting, paired with 3 continuous building/curb/traffic whiskers and wrapped in our hard physical wall + `1.40m` Player ↔ NPC capsule guarantee (`1.404m` verified minimum player–enemy clearance).
- **"Real People Don't Just Walk to Their Goals" — Dyadic Pairs, En-Route Micro-Life & Independent Gaze (`npc_locomotion.js`, `game.js`):**
  - **Side-by-Side Walking Companions (`YUKA.OffsetPursuitBehavior`):** ~35% of calm pedestrians form bonded walking dyads (`WALK_PAIR`), matching pace side-by-side (`±0.88m`), dynamically tucking single-file past narrow planters/benches before fanning back out, and gesturing conversationally while strolling.
  - **Spontaneous En-Route Human Detours & Hesitations:** Added **`SLOW_BROWSE`** (slowing to 48% pace while turning head toward storefront windows without stopping), **`PAUSE_CHECK_PHONE`** (smooth inertia coast-down to check phone mid-block), and **`SPECTATE_FIGHT`** (`19.5–32m` safe-distance onlookers who stop on sidewalks to watch, point at, or film superhero battles—and bolt immediately if a threat closes within `< 18m`).
  - **Independent *Half-Life*-Style Head/Gaze Tracking (`updateNaturalGaze`):** Critically-damped neck yaw/pitch tracking (~65% active gaze engagement while walking) so NPCs crane their necks upward at flying Superheroes, glance at their walking companion, look curiously at the player passing within `6.2m`, and scan storefronts independently of their walking direction.
  - **Yuka Tactical Hero & Villain Footwork:** Wired **`YUKA.InterposeBehavior`** for grounded Superhero citizen rescues (`BODYGUARD_INTERPOSE`), **`YUKA.PursuitBehavior`** for predictive velocity-lead player interception, and **`YUKA.ArriveBehavior`** + `WanderBehavior` weave into 360° villain surround slots.

## 3.5.0 — Autonomous Goal-Driven BDI NPC Engines, Sidewalk A* Graph & Solid Player-NPC Capsule Physics
- **Hard Physical Player ↔ NPC Capsule Collision (`game.js`):**
  - Eliminated enemies walking/ghosting through the player: fixed eye-height vs. feet-height mismatch in `canMoveTo`, added hard `1.40m` player capsule rejection (`1.10m` for civilians) directly inside `steerMoveGround` across all player targets, and added a global post-tick Player ↔ NPC physical capsule solver across all nearby NPCs regardless of who an enemy's current `combatTarget` is (empirically verified at `1.401m` minimum distance under head-on sprint stress tests while preserving full `2.35–2.50m` Doom Gauntlet melee hit range).
- **Toronto Sidewalk Corner A* Graph, 211 Real POIs & Helbing Social-Force Crowd Lanes (`city.js`, `game.js`):**
  - Built `city.npcWorld`: `2,862` sidewalk waypoint nodes across both sides of downtown Toronto avenues (`avgDegree 3.78`, road-crossing edge cost penalty so agents route along concrete sidewalks and cross at corners) + `211` real typed Toronto destinations (`18` sit-able plaza/park benches, `20` TTC streetcar shelters / subway entrances / Beck Taxi stands, `167` storefronts, and `6` iconic landmark plazas) + zero-GC bounded A* router `routeSidewalk(fx, fz, tx, tz)`.
  - Eliminated single-file pedestrian conga lines (`0` conga pairs in live Chrome telemetry): every NPC has an individual lateral sidewalk lane (`bdiLaneOffset ∈ [-1.15m .. +1.15m]`), personal walking pace (`0.80× .. 1.24×`), Helbing social-force personal-space repulsion, and keep-right passing deflection.
- **Citizen Goal-Driven BDI Engine & Real World Actions (`game.js`):**
  - Citizens select explicit daily goals (`COMMUTE_TRANSIT`, `VISIT_SHOP`, `REST_ON_BENCH`, `SIGHTSEE_PLAZA`, `SOCIAL_CHAT`, `GREET_HERO`, `PARK_STROLL`) with living-world seeding (~33% start already engaged in local POI activities) and execute visible physical actions: **`SIT_ON_BENCH`** (physically seated on cedar plaza benches with 90° bent knees & clean stand-up step-out), **`WAIT_FOR_TRANSIT`** (checking wristwatch/phone and scanning down the avenue at TTC stops), **`WINDOW_SHOP`** (facing storefront glass & pointing), **`TAKE_PHOTO`** (framing landmarks with both hands), **`CONVERSE`** (pairs stop to face each other & gesture/nod), and **`WAVE_AT_HERO`**.
  - Dynamic goal interrupts: `DODGE_TRAFFIC`, **`HIDE_BEHIND_HERO`** (`RUN_TO_HERO` → **`COWER_BEHIND_HERO`** crouching behind a grounded Superhero protector during fights), multi-corner sidewalk **`FLEE_TO_SHELTER`** with over-the-shoulder glances, and **`THANK_RESCUER`**.
- **Superhero Curved-Arc Flight, Team Roles & Tactical Actions (`game.js`):**
  - Eliminated straight-line hero movement: grounded Heroes walk multi-corner sidewalk neighborhood beats pausing for **`HEROIC_STREET_SCAN`** and waving back to citizens; airborne Heroes fly along **curved, banked skyline arcs** (`flyCurvedArcToward`) with golden-angle sector offsets (`slot × 2.39996 rad`) and pause upright in **`HOVER_OVERWATCH`** above intersections.
  - Priority goal hierarchy: **`RESCUE_CITIZEN`** (bodyguard intercept *between* villain and endangered citizen), **`COORDINATED_COMBAT`** vs. **`AERIAL_OVERWATCH`** (max 2 melee flankers per foe; 3rd+ or low-HP hero automatically ascends to overhead plasma overwatch!), **`SIDESTEP_COUNTER`** (90° lateral dash + counter-hook reading enemy wind-ups), **`THREE_POINT_LANDING`** pose after `AERIAL_DIVE_SLAM`, and **`REASSURE_CITIZEN`** (`HEROIC_SALUTE`).
- **Faction-Distinct Villain BDI Tactics (`game.js`):**
  - **Combat Robots:** `SECTOR_PATROL` (`PATROL_MARCH` + `OPTIC_SCAN`) when calm; true 360° **`COORDINATED_PINCER`** angular surround slots (`0°, ±60°, ±119°, 180°`) so packs fan out around the player/Hero rather than queueing in a line; plus **`SHIELD_BRACE`** (crossed titanium forearms blocking 55% of frontal light jabs with blue sparks, guard-shattered for 125% damage by Heavy Hooks, Kicks, Slams, or Berserk!).
  - **Alien Body Snatchers:** `STALK_AND_BLEND` via sidewalk routes + `FAKE_WINDOW_SHOP` furtive scanning while disguised; **`ALIEN_SKIRMISH`** when exposed — mid-range **`SKIRMISH_STRAFE`** firing `PLASMA_VOLLEY`, flank-dart slashes, **`EVADE_LEAP_BACK`** after striking, and priority hunting of isolated citizens.

## 3.4.0 — Cinematic Golden-Hour Lighting, City-Wide Sun Shadows, Filmic Grade & Clean Steam HUD
- **Golden-Hour Sun Shadows & Daylight Contrast (`city.js`, `realism_v2.js`):**
  - Angled daytime sunlight to cinematic late-afternoon Golden Hour (`~27°` elevation), upgraded Ultra shadow maps to `2048×2048` (`±92m` follow frustum), and expanded real building shadow casting & receiving across all downtown districts (`1350m` radius) so skyscrapers cast dramatic sunlit-vs-cool-blue shadows across Toronto avenues and onto neighboring facades (with automatic Yoga/Laptop hardware gating preserved).
  - Enhanced glass skyscraper interior-mapping reflections with a warm golden-hour horizon sky gradient.
- **Filmic Color Grading, Unsharp Micro-Clarity & Daytime Bloom (`game.js`):**
  - Upgraded the full-screen `outputEncodingPass` shader into a zero-extra-pass cinematic film grade: 5-tap unsharp-mask clarity (sharpens brick, asphalt aggregate, glass mullions, and cloth), warm-highlight / cool-shadow split toning, subtle S-curve punch, and gentle vignette.
  - Enabled subtle Daytime HDR Bloom (`0.24`) so sunlit glass highlights, plasma boot thrusters, glowing eyes, and combat impact rings shimmer cleanly in daylight.
- **Living Toronto Streets & GPU Tree Wind Sway (`city.js`, `realism_v2.js`):**
  - Added GPU vertex-shader Lake Ontario wind sway across all deciduous trees & shrubs at zero CPU cost.
  - Added instanced downtown urban plaza planters with lush shrubs, cedar-and-steel park benches, and warm glowing bollards (with clean NPC/player collision avoidance) breaking up wide open concrete plazas across Lower Simcoe, Station St, Front St, and Union Station.
  - Added glowing cyan/Berserk-red energy knuckle vents to the first-person **Doom Gauntlets**.
- **Clean Steam-Grade Live HUD (`index.html`, `styles.css`):**
  - Decluttered the live gameplay top bar to minimal floating glass controls (`⏸ ESC: PAUSE`, `AI [V]`, `[M]`, street banner, `☀️/🌙`, subtle `FPS`), tucking setup/debug pills cleanly into the Start & Pause screens.

## 3.3.0 — Fullscreen Close/Exit Button, Glowing Traffic Signals & World Visual Polish
- **Fullscreen Close / Exit Game & Windowed Toggle (`index.html`, `styles.css`, `game.js`):**
  - Added prominent **`✕ EXIT GAME`** buttons (top-right corner & bottom action bar) and a **`⛶ FULLSCREEN` / `❐ WINDOWED`** toggle directly on the Start & Pause screen so players in fullscreen (`--start-fullscreen` / `--app`) can always exit cleanly in one click.
  - Exits Pointer Lock & browser Fullscreen, notifies the local server (`/api/quit`), closes the dedicated app window, and shows a clean fallback closure card if opened inside a regular browser tab.
- **City Landmark, Lighting & Traffic Signal Fixes (`city.js`, `traffic.js`):**
  - Fixed Three.js r128 `InstancedMesh` `vertexColors` bug on intersection traffic signal lenses so every downtown traffic light now glows with vibrant Red, Amber, and Green LEDs!
  - Rebuilt the Union Station Zeidler Atrium glass-and-steel canopy as a single unified low-profile curved vault (eliminating floating sky arch ribs).
  - Fixed TTC subway street entrances so sloped underground tunnel ceilings never poke above sidewalk level, revealing recessed descending stairwells cleanly.
  - Raised night sky stars above downtown Toronto light pollution (`≥ 34°` elevation), clamped the circular minimap `GOAL` badge cleanly inside the radar ring, and hash-randomized storefront bay ordering per block.
- **Stylized Masked Superhero HUD Portrait (`realism_v2.js`):**
  - Upgraded the bottom HUD fighter portrait to a masked, caped Toronto Defender with glowing visor eyes, brushed-gold diamond chest emblem, and reactive battle/Berserk expressions.

## 3.2.0 — Flying Caped Superheroes, Smart Sidewalk Citizens & Tactical 3-Faction AI
- **Unmistakable Flying Superheroes (`game.js`, `realism_v2.js`, `traffic.js`):**
  - Redesigned all 10 Toronto Defender Superheroes so they are 100% distinct from citizens: sculpted 3-segment pleated velvet-satin **flowing capes** with brushed-gold hem trim & collar clasps that billow in the wind and stream horizontally in flight, contoured **domino hero masks** with glowing slanted eyes, diamond chest emblems, armored shoulder pauldrons, full-suit gauntlet sleeves, taller heroic proportions (`1.07–1.15x`), and `★ SUPERHERO` nameplates.
  - Added full **Superhero Flight** (`8–44m` altitude) with 3D skyscraper-aware air steering (`steerMoveAir` — zero building clipping!), horizontal Superman/Iron-Man flight posture with dynamic banking roll, dual-layer white-hot plasma boot thrusters, continuous gapless additive slipstream ribbons, ground-projected altitude shadows, takeoff/dive-slam audio, and **Aerial Dive-Slam** attacks!
  - Replaced blind straight-line hero charging with a **"Think Before Attacking" tactical AI** (`assess` guard stance → `flank`/`circle` → read enemy telegraphed wind-ups & `dodge_back` → `melee_combo` / aerial energy blasts / `dive_strike` → `reposition`), prioritizing enemies endangering citizens and spreading across threats.
- **Smart Toronto Sidewalk Citizens (`city.js`, `traffic.js`, `game.js`):**
  - Added O(1) spatial-hash `city.getSidewalkGuide(x, z)` and `traffic.isVehicleApproaching(...)` so downtown pedestrians walk cleanly on real concrete sidewalks (100% sidewalk compliance in live Chrome QA), look both ways at crosswalks before crossing, sprint off asphalt if a car/TTC streetcar approaches, smoothly steer around buildings without wall-smashing, and dynamically recycle around the player so every Toronto street feels alive.
  - Added real ambient threat awareness: calm citizens now spot nearby Robots, exposed Aliens, Bosses, and descending UFOs and flee down sidewalks waving their arms in genuine panic.
- **Tactical 3-Faction Enemy AI (`game.js`):**
  - Robots, Aliens/Snatchers, and Bosses now dynamically target and fight **Superheroes, the Player, AND Citizens**, sparking real 3-way downtown Toronto street battles.
  - Added smooth obstacle-aware corner steering, tactical flanking/spacing, readable `0.28s` telegraphed attack wind-ups with flash & audio cues, Alien plasma bolts, Robot anti-air bolts against flying Heroes, menacing dark-gunmetal + glowing power-fist Robot visuals, and expanding 3D combat impact shockwave rings.
- **Steam-Grade HUD & Visual Polish (`styles.css`, `index.html`, `game.js`):**
  - Restored rich character contact shadows under every NPC (fixing a shared-material opacity mutation), clamped close-up nameplate scaling and separated Hero/Enemy nameplate heights, fixed `#squad-hud` vs minimap overlap and top-bar tag wrapping, hid `COMBO x0` until active, renamed `BARE KNUCKLES` → `DOOM GAUNTLETS`, lowered idle fists slightly for wider downtown visibility, and made distant mission threat labels accurate.

## 3.1.1 — Windows Direct3D 11 GPU Acceleration & Yoga Auto-Tune Fix
- **Dedicated GPU-Accelerated Windows Launcher (`launch.py`):**
  - Added `--user-data-dir=data/browser_profile` on Windows so Chrome/Edge always applies `--ignore-gpu-blocklist`, `--enable-gpu-rasterization`, `--enable-accelerated-2d-canvas`, `--enable-zero-copy`, `--use-angle=d3d11`, and `--start-fullscreen` even when Chrome/Edge is already open in the background.
- **Fixed 60Hz VSync Auto-Tune Trap & GPU Diagnostics (`game.js`, `city.js`):**
  - Fixed `runGraphicsAutoTune()` Phase 2 `doubleFps` threshold (`>= 28` for `LAPTOP` promotion instead of `>= 38`, preventing 60Hz VSync quantization from trapping 60 FPS Windows laptops in `LITE`).
  - Allowed modern Windows integrated GPUs (Intel Arc / Iris Xe / AMD Radeon iGPU / Adreno) that prove genuine 2× headroom to promote to `ULTRA`.
  - Always display the active WebGL GPU renderer name in the GFX status bar (with an explicit `⚠️ SOFTWARE GPU` warning if Chrome falls back to SwiftShader), and automatically clear stale pre-`v3.1.1` `LITE` Auto-Tune results on real Windows GPUs.

## 3.1.0 — Multi-Block Street Pursuits, Patrolling NPC Heroes & Smooth Always-Run
- **Multi-Block Emergency Pursuits (`game.js`):**
  - Removed the tiny 18m leash around emergency drop zones — terrified citizens now scatter in different directions down real Toronto streets up to **2–3 city blocks (~170m)** away, turning corners smoothly around buildings!
  - Rogue robots and alien abductors actively pursue fleeing citizens down surrounding streets (while Boss Monsters hold closer to the drop zone). Once you reach the drop zone, the HUD compass & minimap dynamically switch to **Pursuit Mode** (`🔎 TRACK FLEEING THREATS`) to guide you after any remaining stragglers blocks away.
- **Always-Patrolling NPC Hero Allies (`game.js`):**
  - All 10 Toronto Defender NPC Heroes now continuously patrol across downtown Toronto landmarks and streets instead of standing still between emergencies, and fan out down side streets to chase scattered attackers.
- **Smooth Always-Run Movement (`game.js`):**
  - Fixed the `isSprinting` `ReferenceError` on `W/A/S/D` movement and made all movement pure always-on running (`11.8 m/s`) at locked 60 FPS.

## 3.0.1 — Smooth Always-Run Movement Hotfix
- **Fixed Jerky `W`/WASD Movement (`game.js`):** Fixed a `ReferenceError` (`isSprinting is not defined`) on the view-bobbing line in `updatePlayer()` left over from removing the `Shift`-sprint requirement, which had interrupted rendering while holding movement keys. Movement with `W/A/S/D` is now buttery-smooth at 60 FPS, and the minimap goal arrow now matches the corrected heading direction.

## 3.0.0 — "Save Toronto" Gameplay Overhaul (Dynamic Citizen Rescues, Alien Spaceships, Boss Monsters, Street-Hailed Beck Cabs, Always-Run & 10 NPC Hero Allies)
- **Replaced Colored Box Missions with Dynamic City Rescues (`game.js`, `index.html`, `realism_v2.js`):**
  - Removed all static loot crates and "Get the Colored Box" missions; unlocked the full 4-move martial-arts arsenal (`Jab`, `Hook`, `Kick`, `Jump Slam`) immediately and replaced `CRATES SMASHED` with `CITIZENS SAVED`.
  - Pure heroic wins with **zero failure stakes**: Toronto stays mostly calm and citizen-filled (only 2–4 stray troublemakers outside active emergencies), while Distress Calls erupt across 16 iconic Toronto landmarks with minimap beacons and sky flares.
  - **Robots & Aliens Chase Fleeing Citizens:** Distressed Torontonians sprint away waving their arms (`HELP!!`) while attackers actively pursue them — step in to fight them off, earn Hero Ranks (*City Protector → Street Defender → Downtown Guardian → Shield of the 6ix → Legend of Toronto*), and watch rescued citizens cheer (`SAVED! THANKS!`).
- **Skyline Alien Spaceships & Tougher Boss Monsters (`game.js`):**
  - **Alien Dropship Incursions:** Sculpted 3D glowing alien saucers visibly glide across the Toronto skyline above the towers, hover overhead with a shimmering tractor beam, and beam alien abductors straight down to the street; clear the squad to watch the saucer spark and warp away.
  - **Boss Monster Sieges (every 3rd emergency):** Massive 2.55x-scale City Bosses (*Goliath Siege-Bot* & *Xeno Overlord*) descend from a Mothership with a live Boss Health Bar and telegraphed shockwave ground slams you jump (`Space`) to dodge.
- **Organic Roaming Beck Taxi Street-Hailing (`traffic.js`, `game.js`):**
  - Reduced roaming Beck Taxis to a realistic scarce share (~5% of downtown traffic) so spotting one feels like a true *"OMG! YES! A cab!"* moment.
  - Hail any passing Beck Taxi you spot nearby with `[E]` — the cab brakes to a stop and offers **`🚨 Close to Emergency`** (dropping you safely ~85–100m out so the cabbie doesn't drive into a laser beam!) plus classic Toronto landmarks.
- **Always-Run Movement (`game.js`):**
  - Removed the need to hold `Shift` to sprint across the massive Toronto map — brisk hero running (`11.8 m/s`) is now always on by default (holding `Shift` optionally slows to a scenic stroll).
- **10 Multiplayer-Aware NPC Hero Allies (`game.js`, `realism_v2.js`):**
  - Added 10 named Toronto Defender NPC Heroes (*Captain 6ix, Spadina Striker, Bloor Blitz, Queen W Vanguard*, etc.) with cyan minimap dots and hero combat AI who rally to active emergencies and battle alongside you — automatically replaced 1-for-1 as human friends join in Multiplayer Co-op!

## 2.10.0 — Full Toronto City Walkthrough Polish (Historic Masonry, 3D TORONTO Sign, Chinatown, Sugar Beach, Berczy Park, Trinity Bellwoods, Grange Park & Music Garden)
- **Historic Masonry & Architectural Facade Scale Fix (`city.js`):**
  - Re-authored `makeSandstoneRomanesqueTexture`, `makeHistoricBrickTexture`, and `makeGothicStoneTexture` with realistic architectural proportions (3 properly scaled tall Romanesque/Victorian/Gothic arched windows per tile instead of overly tiled microscopic grids) and authentic warm buff-grey Gothic limestone on **St. Michael's Cathedral Basilica** & **Metropolitan United Church**, dramatically improving **Old City Hall**, **Massey Hall**, **Ed Mirvish Theatre**, **Hudson's Bay**, and **Chinatown**.
- **Nathan Phillips Square Freestanding 3D `TORONTO` Sign (`city.js`):**
  - Replaced the solid black monolith sign boxes with sculpted open-air 3D illuminated `T O R O N T O` letters framed in white aluminum on a concrete plinth, flanked by circular Maple Leaf & Indigenous Medicine Wheel medallions.
- **Chinatown (`Spadina & Dundas`) Upgrade (`city.js`):**
  - Replaced oversized glowing spheres with authentic sculpted crimson-silk Chinese lanterns with gold end-caps, hanging arms & gold tassels; upgraded Chinatown storefronts with warm illuminated ground-floor shop windows, dark-jade sloped pagoda eaves, and properly oriented bilingual street signs.
- **Sugar Beach & HTO Park Upgrade (`city.js`):**
  - Replaced flat white sand and giant candy-cane spheres with warm golden-cream textured fine beach sand, granite curbs, 14 vibrant candy-pink fiberglass beach umbrellas with crisp white Muskoka/Adirondack chairs, and subtle sculpted Canadian Shield granite bedrock outcrops.
- **Unburied Park Lawns & Upgraded Downtown Parks (`city.js`):**
  - Raised **Berczy Park** (unburying the green lawns & Claude Cormier 27-Dog Fountain plaza), **David Pecaut Square**, and **Toronto Music Garden** cleanly above the concrete sidewalk slab; relocated the obstructing Music Garden sign & lamp clear of the Copper Music Pavilion sightline.
  - Replaced flat mint-green untextured slabs at **Trinity Bellwoods Park** and **Grange Park** with photographic PBR grass turf, crushed-granite pathways, grassy berms, tennis courts with nets, park benches, Grange Park's circular wading pool, and Henry Moore's bronze *Large Two Forms* sculpture, plus accurate `PARK_ZONES` HUD names for **Trinity Bellwoods Park**, **Grange Park**, and **Sugar Beach**.

## 2.9.0 — Authentic Yonge-Dundas & Eaton Centre, Harbour Square Park, Roundhouse Park, Exterior CN Tower EdgeWalk & Calm Realistic Traffic
- **Yonge-Dundas Square (Sankofa Square) & CF Toronto Eaton Centre Rebuild (`city.js`):**
  - Corrected the north-south layout across Dundas Street so **Yonge-Dundas Square** sits cleanly on the authentic SE corner (zero road overlap), **10 Dundas East (The Tenor / Cineplex)** sits on the NE corner overlooking the square, **TMU Student Learning Centre & Gould St** sit north of 10 Dundas East, and a brick heritage corner + curved billboard tower anchors the NW corner.
  - Replaced the blank grey Eaton Centre facade with a 3-storey glazed architectural retail curtain wall, 16 limestone vertical piers, continuous cantilevered glass rain canopy, 3 glazed Galleria portals with subtle architectural signage, the curved 4-storey **220 Yonge St** glass rotunda & corner digital media tower, and an upgraded barrel-vaulted glass Galleria with winged Canada Geese (*Flight Stop*).
  - Built an authentic **Yonge-Dundas Square** with diagonal multi-tone granite paving, the iconic sweeping curved white-steel & glass performance stage canopy along Victoria St, 20 feathered ground splash fountains, the sloped glass TTC Dundas Station pavilion, slanted stainless-steel light pylons, bistro tables, granite tree planters, and **"The Torch"** South Media Wall with custom graphic-design billboards.
- **Harbour Square Park Waterfront Redesign (`city.js`):**
  - Elevated the full Harbour Square headland lawns cleanly above the concrete quay apron (fixing the empty concrete slab look), with planked weathered-cedar boardwalk, stainless cable railings, rolling grassy berms, expanded granite Sundial Plaza, ornamental perennial flower beds, cedar shade pergola, warm waterfront lamp posts, and 18 weeping willows, maples & shrubs.
- **Roundhouse Park & Historic Railway Museum (`city.js`):**
  - Excluded the 10 OSM railcar/station/parking-kiosk footprints from rendering as generic little houses and replaced them with lush Roundhouse Park lawns, gentle grassy Bremner hill berms, limestone retaining walls, **Historic 1896 Don Station** (verdigris pitched roof), **Historic Cabin D Interlocking Signal Tower**, **3 vintage rail cars on steel display tracks** (Canadian Pacific Tuscan-Red Passenger Coach, CN Heritage Boxcar, CLC Diesel Switcher #7020), architectural glass/concrete underground parking pavilions & sloped garage ramp, park benches, and broadleaf/pine trees.
- **CN Tower Exterior EdgeWalk (`city.js`, `game.js`):**
  - Moved the 356m EdgeWalk outdoor metal-grate ledge completely **outside** the solid opaque concrete pod roof (`r = 23.6–25.4m`), sealed the restaurant roof below so EdgeWalk no longer looks down into the restaurant, anchored the yellow overhead safety tether monorail into the outer concrete pod wall, and added the exterior return hatch doorway with `[E]` elevator access.
- **Realistic Car Braking, Pedestrian Safety & True 3D Spatial Audio (`traffic.js`):**
  - Upgraded vehicle forward/lateral pedestrian sensing and decisive kinematic emergency braking for all Toronto citizens and the player, preventing ambient citizens from being constantly run over.
  - Added full 3D Euclidean distance attenuation (including vertical `Y` height!) and anti-spam cooldowns to car horns, impacts, pass-by whooshes, streetcar gongs, crosswalk chirps, and engine rumble — keeping the CN Tower decks, aircraft, and underground stations completely free of street horn/crash spam.
- **Accurate TTC Red Streetcar Lane Markings (`city.js`):**
  - Restricted red transit-priority pavement paint exclusively to the downtown **King Street Transit Priority Corridor** (removing red lanes from Queens Quay West and Spadina Avenue).

## 2.8.0 — Upgraded Toronto Harbour Ferries & Boats + Full CN Tower Interior Renovation
- **Upgraded Ferries, Sailboats, Yachts, Water Taxis & Canoes (`city.js`, `islands.js`):**
  - **Classic Toronto Island Ferries (`Sam McBride` & `Thomas Rennie`):** Added planked marine teak decking (with caulking seams) on main & upper promenade decks, open panoramic upper-deck stainless stanchion railings with horizontal safety bars, clear marine plexi windbreaks & teak cap rails (replacing opaque solid walls), slatted benches with backrests, white inflatable life-raft canisters, red/green port & starboard navigation sidelights, brass bow/stern bollards, and feathered foaming V-wakes.
  - **Harbour Sailboats, Ontario Place Marina & Island Yacht Club (`city.js`, `islands.js`):** Added woven batten-seamed sailcloth texture, angled steel forestay & backstay rigging, chrome cockpit helm wheels, bow pulpits, and feathered V-wakes; replaced all boxy Ontario Place Marina sailboats, Island Yacht Club moored sailboats, and Toronto Islands lagoon canoes with sculpted curved yacht hulls, teak decks, tinted portlights, and pointed cedar-strip canoes with seats & paddles.
- **Full CN Tower Interior Renovation (`city.js`):**
  - **Level 1 (`342m` Glass Floor & Outdoor SkyTerrace):** Added honed granite floor tiles, 4-cable brushed-stainless SkyTerrace perimeter fence, illuminated CN Tower Heritage Mural Panels around the board-formed concrete elevator core, and walnut-and-chrome viewing benches flanking the Glass Floor.
  - **Level 2 (`348m` Main 360° Indoor LookOut):** Added speckled Toronto terrazzo flooring with inlaid brushed-brass compass rings, architectural coffered ceiling ribs & glowing cove rings, panoramic outer window-sill leaning rail, LookOut Café & Souvenir Kiosk with marble counter, and charcoal leather lounge benches.
  - **Level 3 (`354m` `360 The Restaurant`):** Added dark walnut herringbone parquet central hub, flush brass turntable seam ring, plush burgundy-gold diamond revolving dining carpet, `"360 CELLAR IN THE SKY • 9,000 BOTTLES"` backlit mahogany wine gallery, marble-topped circular cocktail bar with brass footrail & chrome-stemmed leather bar stools, fine-dining place settings on all 16 revolving tables (white linen, porcelain dinner plates, crystal wine glasses, warm frosted candle lanterns, crimson rose bud vases & 4-legged leather/walnut chairs), and a coffered wood & brass-ring pendant chandelier ceiling.
  - **Glass Elevator Cab:** Upgraded with brushed stainless back wall, interior chrome safety handrails, and updated altitude display panel.

## 2.7.0 — Photoreal Botanical Foliage Upgrade Across Ontario Place, Toronto Islands & All City Parks
- **4 Multi-Leaf Alpha-Cutout PBR Botanical Species (`realism_v2.js`):**
  - Expanded `FOD2_PBR` beyond street trees with 4 instanced PBR botanical builders using real bark trunks and alpha-cutout `foliage_leaf.webp` leaf clusters (with zero alpha-tested shadow overhead for locked 60 FPS on Mac & Windows):
    1. **Deciduous Broadleaf** (Cottonwoods, Silver Maples, Oaks, Birches — with per-tree lush green & subtle golden-amber autumn variation).
    2. **Lakeside Weeping Willows** (*Salix babylonica* — gnarled multi-fork bark trunks, overarching domes, and cascading drooping leaf frond curtains).
    3. **Eastern White Pines** (*Pinus strobus* — tall tapered bark trunks with 5 layered feathery evergreen bough tiers, eliminating flat plastic cones).
    4. **Leafy Understory Shrubs** (organic crossed alpha-cutout leafy bushes replacing low-poly dodecahedrons).
- **Toronto Islands Full Botanical, Heritage Cottage, Beach & Formal Gardens Upgrade (`islands.js`):**
  - **Botanical Foliage & Wetlands**: Replaced all legacy dodecahedron broadleaf crowns, cylinder-curtain willows, conical pines, dodecahedron shrubs, and blocky cone reeds across **Centre Island, Hanlan's Point, Ward's Island, Gibraltar Point, Algonquin Island, and Olympic Island** with the 4 instanced multi-leaf PBR species plus slender 5-blade marsh sedge tufts and tactile sand/lawn terrain micro-grain.
  - **Heritage Cottages (Ward's & Algonquin Islands)**: Upgraded all 26 cottages with procedural horizontal painted clapboard siding, staggered cedar/slate roof shingles, PBR brick chimneys & stone foundations, textured leafy window boxes & rose arbors, sculpted 5-petal sunlit flower clusters, pointed curved cedar-strip canoes, and a clapboard/shingle **Ward's Island Cafe**.
  - **Grand Formal Gardens & Hedge Maze**: Upgraded the **Avenue of the Islands & Parterre Gardens** with dark soil mulch + lush perennial foliage bases, sculpted 5-petal sunlit flower clusters, 6 romantic cedar & climbing-rose pergola arches along the East & West Garden Promenades, frothy gradient water-spray fountain jets, and dense leafy boxwood texture across the **William Meany Hedge Maze** and parterre hedges.
  - **Beaches (Centre Island, Hanlan's Point, Gibraltar Point & Ward's Beach)**: Replaced blocky box dune grass with waving 5-blade coastal marram grass tufts, added 36 instanced striped scalloped beach umbrellas & colourful beach towels, 2 regulation beach volleyball courts (posts, net, court lines & ball), sun-bleached Lake Ontario driftwood, and clapboard/shingle upgrades + string lights on **South Beach Cafe & Bicycle Rental**.
- **Ontario Place, Trillium Park, Waterfront & All Toronto Parks (`city.js`):**
  - Upgraded **Ontario Place Forest & Trillium Park** (broadleafs, feathery white pines, shoreline weeping willows, and woodland shrubs), **Harbour Square Park** willows, **Waterfront Parks** (HTO, Little Norway, Ireland, Coronation Park & 1937 Royal Oak Avenue), **Downtown Parks** (Trinity Bellwoods, Grange, Alexandra, Moss, Sherbourne Common, Corktown Common), **East Toronto** (Biidaasige Park / Villiers Island & Tommy Thompson Park), **Outer Parks & Ravines** (High Park, Queen's Park, Don/Rosedale ravines, Scarborough Bluffs), plus **Olympic Park**, **Google Rooftop**, **New Times Square**, and **Market Wharf** planter trees.

## 2.6.0 — 1-Click Start Screen Hardware Auto-Tune Benchmark & Manual Quality Controls
- **Start Screen `⚡ AUTO-TUNE OPTIMAL` GPU Benchmark (`index.html`, `styles.css`, `game.js`):**
  - Added a sleek Graphics & Hardware Auto-Tune strip directly on the Start Screen across all platforms (Windows, macOS, Chromebook, Linux) featuring a 1-click **`⚡ AUTO-TUNE OPTIMAL`** button, manual **`ULTRA` / `LAPTOP` / `LITE`** selector pills, and **`↺ RESET`** to restore automatic hardware defaults.
  - Runs a ~1.2s live GPU benchmark right on the real Toronto 3D scene (3×4 off-VSync GPU-flushed frames via `gl.readPixels` sync + 18 live display pacing frames), calibrates optimal tier + resolution scaling (`fod_quality`, `fod_dpr`, `fod_bench_meta` persisted in `localStorage`), and applies immediately with zero reload if already on the optimal tier.

## 2.5.0 — Windows Laptop / Lenovo Yoga GPU, VRAM & Precision Trackpad Optimization
- **Windows Integrated GPU Auto-Tiering & ~60% VRAM Reduction (`city.js`, `realism_v2.js`, `game.js`, `styles.css`, `launch.py`, `index.html`):**
  - Added live WebGL `UNMASKED_RENDERER_WEBGL` GPU probing in `FOD_HW` with 3 tiers (`ultra` / `balanced` / `lite`), automatically selecting **`balanced` (`⚡ GFX: LAPTOP`)** on Windows integrated GPUs (Lenovo Yoga Intel UHD / Iris Xe / Arc / AMD Radeon iGPU / Qualcomm Adreno) and **`lite`** on SwiftShader/Chromebooks while keeping **`ultra`** 100% untouched on Apple Silicon Macs and Windows RTX/RX GPUs.
  - Skipped redundant per-pixel normal/roughness maps and GLSL `InteriorMapping` raycasting on `balanced`/`lite` tiers while keeping full realistic Toronto PBR diffuse & nighttime emissive facades, disabled offscreen MSAA/Bloom and dynamic shadows on integrated GPUs, capped pixel ratio to `1.0` (`0.85` lite) with a **Live Adaptive FPS Resolution Governor** (`<34 FPS` step-down), added `html.win-perf` to disable per-frame Windows DWM `backdrop-filter` blur readbacks over WebGL, and added clickable `#gfx-tier-badge` switching in the HUD.
  - Updated Windows `launch.py` to pass `--ignore-gpu-blocklist`, `--enable-gpu-rasterization`, and `--disable-features=OverscrollHistoryNavigation` to Chrome/Edge.
- **Windows Precision Trackpad, Lenovo Yoga Touchscreen & Keyboard Aim Overhaul (`game.js`, `styles.css`):**
  - Added `requestSafePointerLock()` requesting raw `{ unadjustedMovement: true }` input (bypassing erratic Windows Enhance Pointer Precision acceleration) with graceful fallback, plus `applyLookDelta()` rejecting bogus Windows pointer-lock jump spikes (`>160px`) and clamping deltas to `±65px`.
  - Enabled **1-finger left-click drag-look** (and quick tap `<6px` to punch) in Free Mouse Mode, native **Lenovo Yoga touchscreen** 1-finger drag-look & tap-to-punch, smooth **2-finger horizontal trackpad pan**, `overscroll-behavior: none; touch-action: none;` to block accidental Chrome swipe-back exits, **`J/L/I/K`** keyboard look/pitch (100% immune to Windows WASD touchpad palm-rejection), and **`-` / `+`** live sensitivity tuning.

## 2.4.1 — Clear Porter Q400 Cockpit View & Random Mid-Game Lag Elimination
- **Unobstructed Porter Airlines Q400 Cockpit Front Windshield (`islands.js`):**
  - Made the Hero Q400's curved aerodynamic cockpit roof brow `openEnded = true` strictly above the windshield top (`y >= 1.00m`), removing the solid white front end-cap disc that previously blocked the cockpit window.
  - Lowered the Hero lower-nose fairing and refined the dark weather radome strictly below the flight-deck glareshield (`y <= 0.05m`, pilot eye level `y = 0.56m`) and restored crystal-clear aviation glazing (`opacity: 0.12`) for a 100% panoramic view out the front and side windshields during flight.
- **Random Mid-Game Lag Spikes Eliminated (`game.js`, `city.js`, `islands.js`, `traffic.js`):**
  - Replaced 6 heavy dual-lobe `MeshPhysicalMaterial` (`clearcoat`) shaders on cars, harbour boats, and Porter Q400s with high-gloss single-lobe `MeshStandardMaterial` (preserving PMREM sky reflections at half fragment cost with zero extra shader variants).
  - Added static material batching (`mergeStaticGroupByMat`) for Toronto Island Ferries (`Sam McBride`, `Thomas Rennie`), `Marilyn Bell I`, sailboats, and Water Taxis (cutting 80-mesh ferries down to ~8 draw calls each).
  - Capped dynamic ambient enemy and island citizen respawns to at most 1 new rig per 1.2s tick (eliminating multi-rig + canvas-texture spawn storms while running around the city or islands).
  - Enabled inland Toronto Islands horizon culling (`z > 80 || y > 28 || onFerry || onIsland || onPlane`), disabled 194 redundant island building shadow casters, tightened downtown facade shadow-cast radius (`520m → 340m`), relaxed shadow-map cadence (`0.85m / 6f`, skipped while flying `y > 45`), and added Start-Screen `renderer.compile()` shader pre-warming.
  - Verified on 180-frame 5-district walking & panning stress benchmark: `p95Ms` cut in half from **`33.3 ms` → `16.8 ms` (locked 60 FPS)**, **`0.78 s` boot**, **0 frame spikes** across King West, Billy Bishop, and Toronto Islands.

## 2.4.0 — Realigned Gardiner Expressway, Interconnected Toronto Islands Waterways, PBR Harbour Fleet & Porter Q400s, Zero-Freeze Reward Boxes
- **Gardiner Expressway West Realignment (`city.js`):**
  - Replaced legacy west-of-Spadina Gardiner segments that previously drifted south into Queens Quay W, Little Norway Park, Canada Malting Silos, the Billy Bishop Airport Ferry Slip, and Lake Ontario with realigned parallel WB & EB elevated viaducts (`water_near = 0`, `landmark_hits = 0`) running strictly north of the waterfront along the Lake Shore / Fort York / Exhibition Place corridor, complete with reconnected off-ramps and a new `BATHURST • FORT YORK / EXHIBITION PLACE` green MTO overhead gantry.
- **Authentic Interconnected Toronto Islands Waterways (`islands.js`):**
  - Removed all 5 disconnected circular pond blobs (`PONDS = []`) and replaced dead-end trenches with 8 continuous, harbour-fed interconnected lagoons and navigable channels (`Hanlan's Channel`, `Blockhouse Bay`, `Long Pond / Regatta Course`, `North Arrival Lagoon`, `Algonquin Channel West`, `Algonquin Canal`, and connected `South Lagoon West/East`).
  - Verified all 6 bridges span open water with dry abutments, all 26 cottages and 14 landmarks stay dry, and routed `Manitou Road` cleanly along the dry south bank and across bridges.
- **Sculpted Clearcoat PBR Harbour Boats & Porter Airlines Dash 8-400 Planes (`city.js`, `islands.js`):**
  - **Harbour Fleet (`city.js`):** Replaced boxy hulls with beveled ship-planform hulls (`makeShipHullGeo`) and genuine curved billowing triangular sails (`makeBillowSailGeo`), added clearcoat PBR marine paint (with `LITE_HW` fallback), day-reflective / night-glowing ferry & yacht glazing (`dayNightControllers`), upgraded `Sam McBride` / `Thomas Rennie` ferries, `Marilyn Bell I`, `Tall Ship Kajama`, `Algoma` freighter, `Wm. Lyon Mackenzie` fireboat, yachts/sailboats, and pointed V-hull yellow Water Taxis with twin outboard motors and stern wakes.
  - **Porter Airlines Q400s (`islands.js`):** Upgraded to `512×512` crisp lit PBR `Mr. Porter` tail emblems, sRGB→linear deep executive **Porter Midnight Navy** lower fuselage belly (fixing inverted roof stripe), aviation clearcoat PBR paint (with `LITE_ISL` fallback), smooth `LatheGeometry` ogive nose cones & PW150A turboprop nacelles, beveled airfoil wings/T-tail, sloped Hero cockpit brow + flush fleet cockpit visor glazing, alloy wheel hubs, and radial-gradient blurred 6-blade Dowty prop discs.
- **Reward-Box Collection Freeze Eliminated (`game.js`):**
  - Replaced per-mission `THREE.PointLight` creation/removal with a single persistent `_persistentMissionBox` whose `PointLight` stays permanently attached to `scene` (`visible = true`, toggling `intensity = 2.8 / 0` only), eliminating the **6,166 ms** synchronous full-city WebGL shader recompile on box pickup and respawn, and staggered sentry guard spawns across 3 ticks (`0 / 65 / 130 ms`).
  - Verified in live proximity pickup benchmark: **`16.7 ms` flat across pickup & respawn** (`maxDt: 16.7 ms`, zero freeze), **`0.82 s` boot**, and locked **`60.0 FPS`** (`1,099` steady-state Bay St draw calls).

## 2.3.0 — Spawn Safety, PBR Cars & Roundhouse CN 6213 Steam Train, Smooth HiDPI 60 FPS & TTC Streetcar Balance
- **Stuck Spawn Eliminated (`city.js`):**
  - Fixed the `masseyHall` landmark spawn that previously overlapped Massey Hall's footprint (`[413..443, -902..-868]`), relocating it across Victoria Street (`460, -885`) with a clean, unobstructed view of Massey Hall and its red marquee.
  - Added a universal `canMoveTo()` + `findOpenSpot()` clearance guard inside `getRandomSpawn()` — verified `31/31` named spawns and `60/60` random spawns 100% collision-free.
- **High-Res Clearcoat PBR Cars & Authentic Toronto Fleet (`traffic.js`, `city.js`):**
  - Upgraded the Toronto vehicle graphics atlas to `1024×1024` (2× crisp vector rendering) with circular `uvDisc` 5-twin-spoke brushed alloy wheels, ventilated disc rotors, and red brake calipers (zero square corners).
  - Upgraded vehicle paint to automotive clearcoat PBR (`MeshPhysicalMaterial`, with fast `MeshStandardMaterial` fallback on `IS_LITE_HW` Chromebooks), fixed sRGB→linear vertex/instance colors across all vehicles and TTC Flexity streetcars so Beck Taxis render in rich Toronto orange & teal, TPS SUVs in deep glossy charcoal/white with pure red/white/blue LED lightbars, and all 12 TTC Flexity streetcars in true iconic **TTC crimson red (`#d71920`)**.
  - Rebalanced transit traffic so only `1–2` TTC buses spawn downtown at once while preserving all **12 articulated 5-section TTC Flexity Outlook streetcars** (`504 King`, `509 Harbourfront`, `510 Spadina`).
- **Museum-Grade Roundhouse Park & CN 6213 Steam Locomotive (`city.js`):**
  - Rebuilt **CN 6213 Northern 4-8-4 Steam Locomotive**, **CANADIAN NATIONAL Coal Tender**, **CN 78142 Red Cupola Caboose**, and **Cedar Water Tower** at Roundhouse Park next to the CN Tower with riveted PBR cast-iron, brass boiler bands & bell, 11-bar slatted iron cowcatcher, spoked red-rimmed driving wheels with reciprocating steel drive rods, and glazed day/night glowing cab & caboose windows.
  - Upgraded the historic **1929 John Street Roundhouse** bays to PBR brick-normal facades with dark daytime arched fanlights and warm glowing night windows.
- **Zero-Lag HiDPI Performance & Stabilized Shadows (`game.js`, `city.js`):**
  - Capped WebGL `devicePixelRatio` to `1.35` on HiDPI laptops (`1.0` on `IS_LITE_HW`) in both startup and window resize to prevent 4× pixel overdraw lag on 2.8K displays.
  - Added smart shadow-map throttling (`shadowMap.autoUpdate = false`, updating on `>0.30m` player movement or every 3rd frame), tightened `moon.shadow` to `1024×1024` over `±52m` with dynamic light-space texel snapping, throttled 2D HUD portrait redraws to 15 Hz, and trimmed steady-state Bay St draw calls to `1,071` — locked **`60.0 FPS`** (`avgMs: 16.67`, `p95Ms: 16.7`, `maxMs: 16.8`, **`0.79s`** boot).

## 2.2.0 — Real Toronto Streetfronts (King West, Old St. Lawrence, Queen West) & Citywide Architectural Variety
- **Three 4K 16-Bay District Streetfront PBR Atlases (`tools/build_pbr_assets.py`, `realism_v2.js`, `city.js`):**
  - **King Street West "Restaurant Row" (`storefront_king_west`):** 16 iconic Toronto restaurant & bar frontages (`FRED'S NOT HERE`, `KIT KAT BAR GRILL`, `HEY LUCY TRATTORIA`, `GABBY'S KING WEST`, `ELEPHANT & CASTLE`, `LA CARNITA PATIO`, `WILBUR MEXICANA`, `PAI - KING WEST`, `KHAO SAN ROAD`, `GUSTO 101 KING W`, `PATRIA TORONTO`, `BARO KING WEST`, `KING TAPS PATIO`, `RODNEY'S OYSTER`, `LEE RESTAURANT`, `BELL LIGHTBOX CAFE`) with warm Edison pendant lamps, reflective daytime glass, striped bistro awnings, and string-lit sidewalk patios.
  - **Old St. Lawrence (`storefront_st_lawrence`):** 16 authentic 1850s–1890s Front St E, Market St & King St E establishments (`BEARDMORE BLDG 1872`, `C'EST WHAT BREWPUB`, `BINDIA BISTRO`, `PADDINGTON'S PUMP`, `ST. LAWRENCE MARKET`, `HOTHOUSE CAFE`, `BIER MARKT FRONT E`, `TOM JONES STEAK`, `SCOTLAND YARD PUB`, `OLD SPAGHETTI FACT`, `LE PAPILLON FRONT`, `MARKET ST CATCH`, `CAROUSEL BAKERY`, `BUSTER'S SEA COVE`, `KING EDWARD ARCADE`, `ST. LAWRENCE HALL`) with fluted cast-iron pilasters and arched transom glass.
  - **Queen Street West & Spadina / Chinatown (`storefront_queen_west`):** 16 iconic Toronto music, art, and food frontages (`THE REX JAZZ BLUES`, `HORSESHOE TAVERN`, `CAMERON HOUSE`, `BLACK BULL PATIO`, `QUEEN MOTHER CAFE`, `SONIC BOOM RECORDS`, `299 QUEEN WEST`, `THE RIVOLI QUEEN W`, `SWATOW CHINATOWN`, `ROL SAN DIM SUM`, `KENSINGTON COFFEE`, `PETER PAN BISTRO`, `STEVE'S MUSIC`, `CURRY'S ART STORE`, `QUEEN ST BOOKS`, `OSSINGTON STRIP`) with glowing neon window accents.
- **3D Streetfront Architectural Reliefs & Clean Signage Composition:**
  - Upgraded **King West Restaurant Row** (`#297–#311`, `#457–#458`) with weathered sandstone ground-floor pilasters (`y = 3.25m`), upper stone entablature cornices (`y = 4.42m`), slim quoins framing unobstructed mullioned Victorian brick windows, mansard/gable roofs, and off-road patio seating.
  - Upgraded **35–49 Front St E (Beardmore Building row opposite Berczy Park)** and **Market Street Colonnade (`#417–#422`)** with 1870s fluted black cast-iron ground-floor columns & transom beams framed cleanly below storefront lettering, striped bistro awnings, festoon lights, and outdoor tables.
  - Upgraded **Queen Street West** rowhouses with exterior street-facing 2nd-floor wrought-iron fire-escape balconies, pilasters, and striped shopfront awnings; suppressed overlapping legacy v1.0 white `awningGlowGB` boxes and colliding OSM POI plaques on PBR storefront buildings.
- **Seamless Citywide Toronto Architectural Variety (141 PBR WebP Assets / 10.11 MB, Locked 60.5 FPS):**
  - Added 3 new citywide Toronto PBR facades (`toronto_buff` Don Valley yellow-buff brick with red brick quoins & arched sandstone hoods, `modern_terracotta` King West/Distillery brick-and-charcoal lofts, and `harbour_condo` frosted glass-balcony Toronto condo towers) woven across all districts so leaving a hero corridor never drops into generic land.
  - Added bespoke historic landmark PBR facades at true architectural storey scale for **Gooderham Flatiron (1892)**, **St. Lawrence Market South (1904)**, and **St. Lawrence Hall (1850) / Royal Alexandra Theatre (1907) / Omni King Edward / Beardmore Building**.

## 2.1.0 — Authentic Toronto Skyline, Clean Road/Park Layering & Night-Star Occlusion Fix
- **Night Stars Fixed (Zero Stars on Buildings or Characters):**
  - Switched `stars` (`city.js`) to opaque `renderOrder = -99` at radius `2200m` (inside both full `4500m` and Chromebook `IS_LITE_HW` `2600m` far planes) so stars render strictly onto the night sky dome behind every skyscraper, tree, and character.
- **Clean Road vs. Park Separation & Photographic PBR Parks:**
  - Split `pedestrian` and `living_street` paths (e.g., Martin Goodman Trail) out of black car asphalt into a dedicated granite `walkwayGB` (`sidewalk` PBR material).
  - Removed conflicting `polygonOffset` flags from park grass/plazas and enforced a strict non-overlapping elevation ladder (`ground 0.00 < park turf 0.020 < walkways & park plazas 0.028 < service roads 0.038 < minor roads 0.046 < major roads 0.054 < lane markings & crosswalks 0.064–0.066`).
  - Inset Clarence Square's turf, radial walkways, dog run, and trees cleanly inside Wellington St W curbs; added granite border curbs around David Pecaut Square's Great Lawn; upgraded St. James Park, Berczy Park, Clarence Square, Harbour Square Park, Toronto Music Garden, and Little Norway Park to real photographic PBR grass and instanced multi-leaf deciduous trees (`addRealisticParkTrees`).
- **Unmistakably Downtown Toronto Architecture & Streetscapes (105 PBR Assets / 8.31 MB, Locked 60.6 FPS):**
  - Preserved per-building real-world glass tinting inside the 3D Interior Mapping GLSL shader (`realism_v2.js`) and baked 6 dedicated signature Toronto tower PBR facade atlases: **Royal Bank Plaza** (24k gold sawtooth glass), **TD Centre** (Mies van der Rohe jet-black I-beam steel), **First Canadian Place** (white Carrara marble piers), **Scotia Plaza** (polished red Napoleon granite), **CIBC Square** (WilkinsonEyre diamond diagrid), and **CBC Broadcast Centre** (crimson structural grid).
  - Added 4-sided illuminated Financial District skyline crown logos (**`BMO`**, **`Scotiabank`**, **`TD`**, **`RBC`**, **`CIBC`**) atop their real-world towers.
  - Added a 4K photorealistic Toronto street-level storefront PBR atlas (**`TIM HORTONS`**, **`SHOPPERS DRUG`**, **`PAI - KING WEST`**, **`SECOND CUP CAFE`**, **`LCBO - TORONTO`**, **`ST. LAWRENCE CAFE`**, **`BUCA OSTERIA`**, **`QUEEN ST BOOKS`**) with corrected left-to-right wall UV orientation, plus instanced **Bike Share Toronto** tangerine-orange docks and **Toronto Astral** triple-slot waste/recycling bins.

## 2.0.0 — Photorealistic Toronto PBR Edition (`wacunn/fists-of-doom-2`)
- **Offline Python Photorealistic PBR Asset Pipeline (`tools/build_pbr_assets.py` → `static/pbr/*.webp`, 77 assets / 7.48 MB total):**
  - Downloads and packs 100% CC0 (Public Domain) real photographic scanned PBR texture sets (Albedo + OpenGL Tangent-Space Normal + Roughness) from Poly Haven for downtown Toronto cracked asphalt, granite sidewalk slabs, worn concrete, heritage red brick, ashlar limestone, park lawn grass, tree bark, woven street fabrics, creased tactical leather, and brushed titanium combat armor.
  - Bakes real 360° photographic sky panoramas & PMREM environment reflection maps (`sky_day.webp`, `sky_night.webp`, `env_night.webp`), eliminating flat painted skies and fake polygon clouds.
  - Pre-bakes all 9 Toronto architectural facade PBR atlases offline in Python, separating clean sky-reflective daytime architectural glass from warm glowing nighttime interior emissive maps (cutting startup CPU stalls so the game boots in **~1.0s**).
- **GPU 3D Interior Mapping Shader & Landmark Realism (`realism_v2.js`, `city.js`, `server_multiplayer.py`):**
  - Added a zero-polygon GLSL **3D Interior Mapping** shader (`attachInteriorMapping`) that projects parallax-shifted 3D office and condo rooms behind reflective Toronto skyscraper glass with Fresnel sky reflections by day and warm lit rooms by night.
  - Upgraded **Fairmont Royal York** and **Union Station** to real reflective dark heritage glazing in daytime + warm incandescent ballroom/Great Hall glow at night + real limestone normal maps.
  - Replaced all 900 bright-green cartoon icosahedron street trees and David Pecaut Square's flat green carpet with real photographic park turf, branching bark trunks, and 16-card alpha-tested deciduous maple leaf canopies (still 2 instanced draw calls, maintaining **60.6 FPS** down Bay Street!).
- **Sculpted Anatomical PBR 3D Characters & First-Person Tactical Gloves (`realism_v2.js`, `game.js`):**
  - Replaced the 1990s cube-men with sculpted parametric anatomical PBR 3D rigs: real human citizens (sculpted face with facial shading map, nose, ears, hairstyles & Toronto winter toques, woven fabric coats/jeans), gleaming brushed-titanium riveted **Combat Robots** with beveled helms & glowing optical visors, and menacing dark obsidian-chitin **Alien Body Snatchers** with sharp tapered curved dorsal blades & skull crests when unmasked.
  - Upgraded first-person gauntlets to pebble-grain tactical leather combat gloves with brushed-titanium knuckle guards, upgraded the Minecraft-style HUD portrait to a shaded tactical defender portrait, and replaced oversized neon overhead billboards with compact frosted tactical health bars.

## 1.0.3
- **Gemini Tutor Parent Override Support (`server_multiplayer.py`):**
  - `/api/arcade-status` now honors Gemini Tutor's `parent_override_until` (`30m`, `1 hr`, `Rest of Today`, or `Until Turned Off`) so standalone *Fists of Doom* unlocks automatically during Parent Free Play Override even when banked game time is `0:00` and `lock_standalone` is enabled.

## 1.0.2
- **Windows 11 Clean Reinstall & Windowless Updater Polish (`install.ps1`, `updater.py`, `launch.py`):**
  - `install.ps1` now gracefully stops any running local server (`/api/quit`) before replacing files so Windows never hits file-in-use locks, and `updater.py` uses `CREATE_NO_WINDOW` during silent dependency updates.

## 1.0.1
- **Chromebook / ARM64 Startup & Performance Fix ("Page Unresponsive" Resolved):**
  - Added automatic Chromebook / ARM / low-RAM hardware profile (`FOD_HW.lite`) that cuts procedural Canvas2D texture VRAM by **4.6x** (~474 MB → ~103 MB RGBA) and disables expensive multi-pass post-processing (`UnrealBloomPass`), shadow maps, and cubemap `PMREMGenerator` passes on integrated mobile GPUs.
  - Split startup into non-blocking progressive stages (`city` → Start Screen UI paint → `traffic` → `enemies` → `islands`) and throttled Start Screen background rendering so the menu & update bar respond immediately without triggering Chrome's 15-second watchdog.
  - Optimized spatial collision lookups, wall coplanar checks, single-pass island heightfield generation, shared heritage cottage geometries, and direct-array mesh merging (`mergeGroupByMaterial`).

## 1.0.0
- **One-Line Local Installer (Mac, Chromebook/Linux & Windows PC):**
  - Added `install.sh` (macOS `.app` bundle + Desktop shortcut & Chromebook `.desktop` Linux app launcher) and `install.ps1` (Windows PC PowerShell installer with Desktop & Start Menu `.lnk` shortcuts), powered by `uv` standalone Python 3.12 with zero manual setup.
  - Added cross-platform background supervisor & app-window launcher (`launch.py`, `start.sh`, `start.cmd`) running locally on port `8788` alongside Gemini Tutor (`8787`).
- **Start Screen Update Checker & Single-Button Update (`updater.py`, `server_multiplayer.py`, `index.html`, `game.js`):**
  - Automatically checks GitHub for newer releases on the Start Screen and upgrades in place with a single button click while preserving `data/` and `.env`, then restarts and reloads automatically.
- **Gemini Tutor Arcade Link Support:**
  - Added local discovery & arcade session hooks so students can earn Fists of Doom game time through active, verified writing in Gemini Tutor.
