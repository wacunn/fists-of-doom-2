# Changelog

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
