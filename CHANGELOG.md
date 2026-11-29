# Changelog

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
