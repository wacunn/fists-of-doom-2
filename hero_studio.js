/**
 * FISTS OF DOOM 2.0 — STEAM MAIN MENU CONTROLLER & 3D HERO DRESSING ROOM PAINT STUDIO
 *
 * Powers:
 *   1. Gemini-style collapsible Left Rail & frosted-glass Options Drawer.
 *   2. Streamlined bottom PLAY CTA + Mouse / Trackpad look-mode pill + live status chips.
 *   3. Live 3D rotating Superhero Showcase Pedestal on the right side of the Home Screen.
 *   4. Full-screen Interactive 3D Hero Paint Studio ("Dressing Room") with direct 3D raycast
 *      brush painting, 1-tap part fill, superhero emblem stamps (Maple Leaf, Lightning, Star,
 *      Flame, Shield), 6 pro starter presets, 20-step Undo, 360° turntable controls, and
 *      live sync to in-game Doom Gauntlets & HUD Superhero Portrait!
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'fod2_custom_hero_skin_v1';
  const MODE_STORAGE_KEY = 'fod2_prefer_free_mouse_v1';
  const POWER_STORAGE_KEY = 'fod2_superpower_v1';
  const PAINT_PARTS = ['suit', 'cape', 'mask', 'emblem', 'gauntlets', 'pants', 'boots'];

  const PRESETS = {
    crimson6ix: {
      title: 'CRIMSON 6IX DEFENDER',
      suit: '#172554',
      cape: '#dc2626',
      mask: '#0f172a',
      visor: '#38bdf8',
      emblem: '#facc15',
      gauntlets: '#b91c1c',
      pants: '#0f172a',
      boots: '#991b1b',
      chestStamp: 'maple'
    },
    stealth: {
      title: 'NIGHT STEALTH PHANTOM',
      suit: '#111827',
      cape: '#1e1b4b',
      mask: '#090d16',
      visor: '#38bdf8',
      emblem: '#94a3b8',
      gauntlets: '#1e293b',
      pants: '#090d16',
      boots: '#1e293b',
      chestStamp: 'bolt'
    },
    goldmaple: {
      title: 'CAPTAIN GOLDEN MAPLE',
      suit: '#991b1b',
      cape: '#facc15',
      mask: '#7f1d1d',
      visor: '#fef08a',
      emblem: '#facc15',
      gauntlets: '#eab308',
      pants: '#7f1d1d',
      boots: '#ca8a04',
      chestStamp: 'maple'
    },
    cyberneon: {
      title: 'CYBER NEON VANGUARD',
      suit: '#1e1b4b',
      cape: '#9333ea',
      mask: '#0f172a',
      visor: '#22d3ee',
      emblem: '#ec4899',
      gauntlets: '#06b6d4',
      pants: '#17153b',
      boots: '#7e22ce',
      chestStamp: 'bolt'
    },
    solar: {
      title: 'SOLAR FLARE TITAN',
      suit: '#7c2d12',
      cape: '#f97316',
      mask: '#431407',
      visor: '#fde047',
      emblem: '#facc15',
      gauntlets: '#ea580c',
      pants: '#431407',
      boots: '#c2410c',
      chestStamp: 'flame'
    },
    arctic: {
      title: 'ARCTIC GUARDIAN',
      suit: '#e2e8f0',
      cape: '#0284c7',
      mask: '#0f172a',
      visor: '#38bdf8',
      emblem: '#38bdf8',
      gauntlets: '#0369a1',
      pants: '#cbd5e1',
      boots: '#0284c7',
      chestStamp: 'star'
    }
  };

  // Current active skin state (includes label-free face tone, face shape, hair style, hair color & optional eye band!)
  const DEFAULT_APPEARANCE = {
    skinTone: '#c68a5e',
    faceShape: 'oval',
    hairStyle: 'spiky',
    hairColor: '#141418',
    showMask: true
  };
  let skinState = Object.assign({}, DEFAULT_APPEARANCE, PRESETS.crimson6ix, { textures: {}, updatedAt: 0 });
  let preferFreeMouse = false;
  let activeSuperpower = 'strength';
  let hasLocalSavedSkin = false;

  try {
    const savedMode = localStorage.getItem(MODE_STORAGE_KEY);
    if (savedMode !== null) preferFreeMouse = (savedMode === '1');
    const savedPower = localStorage.getItem(POWER_STORAGE_KEY);
    if (savedPower === 'strength' || savedPower === 'flight' || savedPower === 'speed') {
      activeSuperpower = savedPower;
    }
  } catch (_) {}

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        hasLocalSavedSkin = true;
        skinState = Object.assign({}, DEFAULT_APPEARANCE, PRESETS.crimson6ix, parsed, {
          showMask: parsed.showMask !== false,
          updatedAt: Number(parsed.updatedAt) || 0,
          textures: (parsed.textures && typeof parsed.textures === 'object') ? parsed.textures : {}
        });
      }
    }
  } catch (_) {}

  window.FOD_CUSTOM_SKIN = skinState;

  // ==========================================================================
  // 1. GEMINI-STYLE COLLAPSIBLE LEFT RAIL & OPTIONS DRAWER + BOTTOM PLAY BAR
  // ==========================================================================
  const overlayEl = document.getElementById('menu-overlay');
  const homeShell = document.getElementById('steam-home-view');
  const studioEl = document.getElementById('dressing-room-studio');
  const drawerEl = document.getElementById('steam-left-drawer');
  const backdropEl = document.getElementById('steam-drawer-backdrop');
  const drawerTitleEl = document.getElementById('steam-drawer-title');
  const drawerToggleBtn = document.getElementById('steam-drawer-toggle');
  const drawerCloseBtn = document.getElementById('steam-drawer-close');
  const railTabBtns = Array.from(document.querySelectorAll('.rail-tab-btn[data-drawer-tab]'));
  const drawerPanels = Array.from(document.querySelectorAll('.drawer-panel[data-panel]'));
  const quickChips = Array.from(document.querySelectorAll('.steam-chip[data-open-drawer]'));

  const TAB_TITLES = {
    difficulty: '🛡️ CRISIS DIFFICULTY',
    multiplayer: '🌐 MULTIPLAYER SQUAD & CO-OP',
    graphics: '⚡ GRAPHICS & HARDWARE AUTO-TUNE',
    controls: '🕹️ HERO CONTROLS & FIELD GUIDE',
    updates: '↻ VERSION & GAME UPDATER'
  };

  let activeDrawerTab = null;

  function openDrawer(tabName) {
    const tab = TAB_TITLES[tabName] ? tabName : 'difficulty';
    activeDrawerTab = tab;
    if (drawerTitleEl) drawerTitleEl.textContent = TAB_TITLES[tab];
    railTabBtns.forEach((b) => b.classList.toggle('active', b.dataset.drawerTab === tab));
    drawerPanels.forEach((p) => p.classList.toggle('hidden', p.dataset.panel !== tab));
    if (drawerEl) {
      drawerEl.classList.add('open');
      drawerEl.setAttribute('aria-hidden', 'false');
    }
    if (backdropEl) backdropEl.classList.remove('hidden');
  }

  function closeDrawer() {
    activeDrawerTab = null;
    railTabBtns.forEach((b) => b.classList.remove('active'));
    if (drawerEl) {
      drawerEl.classList.remove('open');
      drawerEl.setAttribute('aria-hidden', 'true');
    }
    if (backdropEl) backdropEl.classList.add('hidden');
  }

  if (drawerToggleBtn) {
    drawerToggleBtn.addEventListener('click', () => {
      if (activeDrawerTab) closeDrawer();
      else openDrawer('difficulty');
    });
  }
  if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeDrawer);
  if (backdropEl) backdropEl.addEventListener('click', closeDrawer);

  railTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.drawerTab;
      if (activeDrawerTab === tab) closeDrawer();
      else openDrawer(tab);
    });
  });

  quickChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const tab = chip.dataset.openDrawer;
      if (tab) openDrawer(tab);
    });
  });

  // Look Mode Pill + Primary PLAY CTA
  const modeMouseBtn = document.getElementById('mode-pill-mouse');
  const modeFreeBtn = document.getElementById('mode-pill-free');
  const steamPlayBtn = document.getElementById('steam-play-btn');
  const startMouseBtn = document.getElementById('start-mouse-btn');
  const startFreeBtn = document.getElementById('start-free-btn');

  function syncLookModeUI() {
    if (modeMouseBtn) modeMouseBtn.classList.toggle('active', !preferFreeMouse);
    if (modeFreeBtn) modeFreeBtn.classList.toggle('active', preferFreeMouse);
  }
  syncLookModeUI();

  if (modeMouseBtn) {
    modeMouseBtn.addEventListener('click', () => {
      preferFreeMouse = false;
      try { localStorage.setItem(MODE_STORAGE_KEY, '0'); } catch (_) {}
      syncLookModeUI();
      schedulePersistProfile();
    });
  }
  if (modeFreeBtn) {
    modeFreeBtn.addEventListener('click', () => {
      preferFreeMouse = true;
      try { localStorage.setItem(MODE_STORAGE_KEY, '1'); } catch (_) {}
      syncLookModeUI();
      schedulePersistProfile();
    });
  }
  if (steamPlayBtn) {
    steamPlayBtn.addEventListener('click', () => {
      flushPersistProfileNow();
      closeDrawer();
      const targetBtn = preferFreeMouse ? startFreeBtn : startMouseBtn;
      if (targetBtn) targetBtn.click();
    });
  }

  // Superpower Selector Cards (Titan Strength vs Sky Flight vs Flash Speed!)
  const POWER_HINTS = {
    strength: 'HEAVY PUNCHES + 🍁 CANADIAN HOCKEY STICK BERSERK RAGE',
    flight: 'PRESS SHIFT OR DOUBLE-TAP SPACE TO FLY • USES FLIGHT ENERGY',
    speed: 'HOLD SHIFT FOR SUPER-SPEED BLITZ & RAPID PUNCHES • USES SPEED ENERGY'
  };
  const powerCards = Array.from(document.querySelectorAll('.steam-power-card[data-superpower]'));
  const powerHintEl = document.getElementById('steam-power-active-hint');

  function applySelectedSuperpower(pwr, skipSave) {
    const valid = (pwr === 'flight' || pwr === 'speed') ? pwr : 'strength';
    activeSuperpower = valid;
    try { localStorage.setItem(POWER_STORAGE_KEY, valid); } catch (_) {}
    powerCards.forEach((c) => c.classList.toggle('active', c.dataset.superpower === valid));
    if (powerHintEl) powerHintEl.textContent = POWER_HINTS[valid];
    if (typeof window.setPlayerSuperpower === 'function') {
      window.setPlayerSuperpower(valid);
    }
    if (!skipSave) schedulePersistProfile();
  }
  powerCards.forEach((card) => {
    card.addEventListener('click', () => applySelectedSuperpower(card.dataset.superpower, false));
  });
  setTimeout(() => applySelectedSuperpower(activeSuperpower, true), 50);

  // Keep quick-status chips synced with active Difficulty, Graphics Tier & Update badge
  function syncStatusChips() {
    const diffActive = document.querySelector('.diff-btn.active');
    const chipDiff = document.getElementById('chip-difficulty');
    if (diffActive && chipDiff) {
      const d = (diffActive.dataset.diff || 'medium').toUpperCase();
      const icon = d === 'EASY' ? '🟢' : (d === 'HARD' ? '🟡' : (d === 'IMPOSSIBLE' ? '🔴' : '🔵'));
      chipDiff.textContent = `${icon} ${d} CRISIS`;
    }
    const gfxActive = document.querySelector('.perf-tier-btn.active');
    const chipGfx = document.getElementById('chip-graphics');
    if (gfxActive && chipGfx) {
      chipGfx.textContent = `⚡ GFX: ${gfxActive.textContent.trim()}`;
    }
    const updBar = document.getElementById('local-update-bar');
    const updDot = document.getElementById('rail-update-dot');
    if (updBar && updDot) {
      updDot.classList.toggle('hidden', !updBar.classList.contains('has-update'));
    }
  }
  document.addEventListener('click', () => setTimeout(syncStatusChips, 40));
  setTimeout(syncStatusChips, 600);

  // ==========================================================================
  // 2. SHARED SINGLE-CONTEXT 3D HERO TURNTABLE & UV RAYCAST PAINT ENGINE
  // ==========================================================================
  if (typeof THREE === 'undefined') return;

  const pedestalCanvas = document.getElementById('hero-pedestal-canvas');
  const studioCanvas = document.getElementById('dressing-room-canvas');
  const skinTitleEl = document.getElementById('hero-skin-title');
  if (!pedestalCanvas || !studioCanvas) return;

  const pedCtx2d = pedestalCanvas.getContext('2d');
  const stuCtx2d = studioCanvas.getContext('2d');

  // Single offscreen WebGLRenderer shared cleanly between Home Pedestal & Dressing Room!
  const glRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  glRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  if (THREE.sRGBEncoding !== undefined) glRenderer.outputEncoding = THREE.sRGBEncoding;

  const studioScene = new THREE.Scene();
  const studioCam = new THREE.PerspectiveCamera(34, 1, 0.1, 30);

  // Dramatic 3-point Superhero Studio Rim Lighting (Warm Gold Key + Cool Cyan Fill + Crimson Back Rim!)
  const ambLight = new THREE.AmbientLight(0xffffff, 0.72);
  studioScene.add(ambLight);
  const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.35);
  keyLight.position.set(2.4, 3.6, 3.4);
  studioScene.add(keyLight);
  const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.62);
  fillLight.position.set(-2.8, 2.0, 2.2);
  studioScene.add(fillLight);
  const rimLight = new THREE.PointLight(0xff2a36, 1.45, 9.0);
  rimLight.position.set(0.0, 1.8, -2.2);
  studioScene.add(rimLight);

  // Glowing Metallic Superhero Pedestal Disc under the Hero's boots
  const pedGroup = new THREE.Group();
  const baseDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.86, 0.08, 36),
    new THREE.MeshStandardMaterial({ color: 0x18131e, roughness: 0.32, metalness: 0.82 })
  );
  baseDisc.position.y = -0.04;
  pedGroup.add(baseDisc);
  const glowRing = new THREE.Mesh(
    new THREE.RingGeometry(0.68, 0.75, 40),
    new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide })
  );
  glowRing.rotation.x = -Math.PI / 2;
  glowRing.position.y = 0.004;
  pedGroup.add(glowRing);
  studioScene.add(pedGroup);

  // Per-part 256x256 HTMLCanvasElements + THREE.CanvasTextures
  const partSurfaces = {};
  const TEX_SIZE = 256;

  function createPartSurface(partName, baseHex) {
    const cv = document.createElement('canvas');
    cv.width = TEX_SIZE;
    cv.height = TEX_SIZE;
    const c = cv.getContext('2d');
    c.fillStyle = baseHex;
    c.fillRect(0, 0, TEX_SIZE, TEX_SIZE);
    const tex = new THREE.CanvasTexture(cv);
    if (THREE.sRGBEncoding !== undefined) tex.encoding = THREE.sRGBEncoding;
    tex.needsUpdate = true;

    const isMetallic = (partName === 'emblem');
    const isCloth = (partName === 'cape' || partName === 'suit' || partName === 'pants');
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: tex,
      roughness: isMetallic ? 0.28 : (isCloth ? 0.62 : 0.42),
      metalness: isMetallic ? 0.72 : (isCloth ? 0.08 : 0.28),
      side: partName === 'cape' ? THREE.DoubleSide : THREE.FrontSide
    });
    return { partName, canvas: cv, ctx: c, tex, mat };
  }

  PAINT_PARTS.forEach((p) => {
    partSurfaces[p] = createPartSurface(p, skinState[p] || '#dc2626');
  });
  const visorMat = new THREE.MeshBasicMaterial({ color: skinState.visor || '#38bdf8' });
  const studioSkinMat = new THREE.MeshStandardMaterial({
    color: skinState.skinTone || '#c68a5e',
    roughness: 0.62,
    metalness: 0.02
  });
  const studioHairMat = new THREE.MeshStandardMaterial({
    color: skinState.hairColor || '#141418',
    roughness: 0.84,
    metalness: 0.03
  });
  const hairVariantMeshes = {};

  // Compute clean 1-to-1 paintable UVs on any procedural BufferGeometry!
  function preparePaintableGeometry(origGeo, planarMode, vMinOut, vMaxOut) {
    const geo = origGeo.clone();
    const pos = geo.attributes.position;
    if (!pos) return geo;
    geo.computeBoundingBox();
    const bb = geo.boundingBox;
    const minX = bb.min.x, maxX = bb.max.x, spanX = Math.max(1e-4, maxX - minX);
    const minY = bb.min.y, maxY = bb.max.y, spanY = Math.max(1e-4, maxY - minY);
    const cx = (minX + maxX) * 0.5;
    const cz = (bb.min.z + bb.max.z) * 0.5;
    const vLo = (vMinOut !== undefined) ? vMinOut : 0.0;
    const vHi = (vMaxOut !== undefined) ? vMaxOut : 1.0;

    const uvs = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const rawV = (y - minY) / spanY;
      const v = vLo + rawV * (vHi - vLo);
      let u;
      if (planarMode) {
        u = (x - minX) / spanX;
      } else {
        const ang = Math.atan2(x - cx, z - cz);
        u = 0.5 + ang / (Math.PI * 2);
      }
      uvs[i * 2] = Math.max(0.002, Math.min(0.998, u));
      uvs[i * 2 + 1] = Math.max(0.002, Math.min(0.998, v));
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    return geo;
  }

  let heroRig = null;
  const paintableMeshes = [];
  let heroTurnYaw = -0.32;
  let isStudioOpen = false;

  function isDescendantOf(obj, ancestor) {
    let cur = obj;
    while (cur) {
      if (cur === ancestor) return true;
      cur = cur.parent;
    }
    return false;
  }

  function classifyHeroMesh(mesh, rig) {
    if (!mesh || !mesh.isMesh) return null;
    if (mesh === rig.shadowMesh) return 'hide';
    // Never classify plasma boot/palm thruster cones as paintable suit meshes!
    if (rig.heroFlightJets && rig.heroFlightJets.some((j) => isDescendantOf(mesh, j))) return null;
    const mat = mesh.material;
    if (!mesh.visible || (mesh.parent && !mesh.parent.visible)) return null;

    // 1. Cape group
    if (rig.heroCape && isDescendantOf(mesh, rig.heroCape.upper)) {
      if (mesh.position.y < -0.40) return 'emblem'; // gold cape hem border
      return 'cape';
    }
    // 2. Head group (only mask & glowing visor eyes are paintable; keep human skin & hair natural!)
    if (isDescendantOf(mesh, rig.headPivot)) {
      if (mesh.parent && mesh.parent !== rig.headPivot && mesh.parent.position.z > 0.08) {
        if (mat && mat.isMeshBasicMaterial) return 'visor';
        return 'mask';
      }
      return null;
    }
    // 3. Forearms & Fists -> Doom Gauntlets!
    if (isDescendantOf(mesh, rig.leftForearmPivot) || isDescendantOf(mesh, rig.rightForearmPivot)) {
      return 'gauntlets';
    }
    // 4. Upper Arms (Shoulder Pauldrons vs Suit Sleeves)
    if (isDescendantOf(mesh, rig.leftArmPivot) || isDescendantOf(mesh, rig.rightArmPivot)) {
      if (mat && mat.metalness > 0.45) return 'emblem';
      return 'suit';
    }
    // 5. Legs & Pelvis (Boots vs Belt/Buckle vs Pants)
    if (isDescendantOf(mesh, rig.leftCalfPivot) || isDescendantOf(mesh, rig.rightCalfPivot)) {
      if (mesh.position.y < -0.30) return 'boots';
      return 'pants';
    }
    if (isDescendantOf(mesh, rig.leftLegPivot) || isDescendantOf(mesh, rig.rightLegPivot)) {
      return 'pants';
    }
    if (isDescendantOf(mesh, rig.pelvisGroup)) {
      if (mesh.position.y > 0.04) return 'emblem'; // belt & buckle
      return 'pants';
    }
    // 6. Torso (Chest Emblem / Collar Clasps vs Main Suit Chest)
    if (isDescendantOf(mesh, rig.torsoPivot)) {
      if (mesh.position.z > 0.12) {
        return (mat && mat.metalness > 0.45) ? 'emblem' : 'mask';
      }
      if (Math.abs(mesh.position.x) > 0.15 && mesh.position.y > 0.48) return 'emblem'; // clasps
      return 'suit';
    }
    return null;
  }

  function setLinearHex(threeColor, hex) {
    threeColor.set(hex);
    if (typeof threeColor.convertSRGBToLinear === 'function') {
      threeColor.convertSRGBToLinear();
    }
  }

  function syncAppearanceOntoRig() {
    setLinearHex(studioSkinMat.color, skinState.skinTone || '#c68a5e');
    setLinearHex(studioHairMat.color, skinState.hairColor || '#141418');
    const style = skinState.hairStyle || 'spiky';
    Object.keys(hairVariantMeshes).forEach((k) => {
      hairVariantMeshes[k].visible = (k === style);
    });
    if (heroRig) {
      if (Array.isArray(heroRig.browMeshes)) {
        heroRig.browMeshes.forEach((bm) => { if (bm) bm.material = studioHairMat; });
      }
      if (typeof heroRig.setHeroMaskVisible === 'function') {
        heroRig.setHeroMaskVisible(skinState.showMask !== false);
      } else if (heroRig.heroMaskGroup) {
        heroRig.heroMaskGroup.visible = (skinState.showMask !== false);
      }
      if (typeof heroRig.applyFaceShape === 'function') {
        heroRig.applyFaceShape(skinState.faceShape || 'oval');
        const hm = heroRig.headMesh;
        if (hm) {
          Object.keys(hairVariantMeshes).forEach((k) => {
            hairVariantMeshes[k].scale.copy(hm.scale);
          });
        }
      }
    }
    syncAppearanceUI();
  }

  function syncAppearanceUI() {
    const tone = (skinState.skinTone || '#c68a5e').toLowerCase();
    document.querySelectorAll('.dr-tone-dot[data-skin-tone]').forEach((b) => {
      b.classList.toggle('active', (b.dataset.skinTone || '').toLowerCase() === tone);
    });
    const hcol = (skinState.hairColor || '#141418').toLowerCase();
    document.querySelectorAll('.dr-tone-dot[data-hair-color]').forEach((b) => {
      b.classList.toggle('active', (b.dataset.hairColor || '').toLowerCase() === hcol);
    });
    const fshape = skinState.faceShape || 'oval';
    document.querySelectorAll('.dr-mini-chip[data-face-shape]').forEach((b) => {
      b.classList.toggle('active', b.dataset.faceShape === fshape);
    });
    const hstyle = skinState.hairStyle || 'spiky';
    document.querySelectorAll('.dr-mini-chip[data-hair-style]').forEach((b) => {
      b.classList.toggle('active', b.dataset.hairStyle === hstyle);
    });
    const showMask = (skinState.showMask !== false);
    document.querySelectorAll('.dr-mini-chip[data-show-mask]').forEach((b) => {
      b.classList.toggle('active', (b.dataset.showMask === '1') === showMask);
    });
  }

  function ensureHeroRigBuilt() {
    if (heroRig || typeof window.createHeroStudioRig !== 'function') return !!heroRig;
    heroRig = window.createHeroStudioRig();
    if (!heroRig || !heroRig.root) return false;

    heroRig.root.position.set(0, 0, 0);
    heroRig.root.scale.set(1, 1, 1);

    // Attach PBR skin detail maps onto our studioSkinMat so every skin tone has realistic micro-texture!
    if (heroRig.headMesh && heroRig.headMesh.material) {
      const origSkin = heroRig.headMesh.material;
      if (origSkin.map) studioSkinMat.map = origSkin.map;
      if (origSkin.normalMap) {
        studioSkinMat.normalMap = origSkin.normalMap;
        studioSkinMat.normalScale = origSkin.normalScale ? origSkin.normalScale.clone() : new THREE.Vector2(0.32, 0.32);
      }
      studioSkinMat.needsUpdate = true;
    }
    if (heroRig.headMesh) heroRig.headMesh.material = studioSkinMat;
    if (heroRig.neckMesh) heroRig.neckMesh.material = studioSkinMat;

    // Replace default single hair mesh with all 7 sculpted 3D hairstyle variants (plus 'bald' = all hidden)!
    if (heroRig.hairMesh && heroRig.hairMesh.parent) {
      if (heroRig.hairMesh.material && heroRig.hairMesh.material.normalMap) {
        studioHairMat.normalMap = heroRig.hairMesh.material.normalMap;
        studioHairMat.needsUpdate = true;
      }
      heroRig.hairMesh.visible = false;
    }
    const cg = heroRig.charGeos || (window.FOD2_PBR && window.FOD2_PBR.getCharacterGeos ? window.FOD2_PBR.getCharacterGeos() : null);
    if (cg && heroRig.headPivot) {
      const hairSpecs = {
        afro: cg.hairAfro,
        locs: cg.hairLocs,
        long: cg.hairFlowing,
        ponytail: cg.hairPonytail,
        bob: cg.hairLong,
        spiky: cg.hairSpiky,
        short: cg.hairShort
      };
      Object.keys(hairSpecs).forEach((key) => {
        if (!hairSpecs[key]) return;
        const m = new THREE.Mesh(hairSpecs[key], studioHairMat);
        m.visible = false;
        heroRig.headPivot.add(m);
        hairVariantMeshes[key] = m;
      });
    }

    heroRig.root.traverse((child) => {
      if (!child.isMesh) return;
      const part = classifyHeroMesh(child, heroRig);
      if (part === 'hide') {
        child.visible = false;
        return;
      }
      if (!part) return;
      if (part === 'visor') {
        child.material = visorMat;
        child.userData.paintPart = 'visor';
        paintableMeshes.push(child);
        return;
      }
      const surf = partSurfaces[part];
      if (!surf) return;
      const planar = (part === 'cape' || part === 'mask' || part === 'emblem');
      let vLo = 0.0, vHi = 1.0;
      if (part === 'cape' && heroRig.heroCape) {
        // Stitch 3 articulated cape segments into one seamless top-to-bottom canvas!
        if (child.parent === heroRig.heroCape.tail) { vLo = 0.0; vHi = 0.34; }
        else if (child.parent === heroRig.heroCape.mid) { vLo = 0.33; vHi = 0.67; }
        else { vLo = 0.66; vHi = 1.0; }
      }
      child.geometry = preparePaintableGeometry(child.geometry, planar, vLo, vHi);
      child.material = surf.mat;
      child.userData.paintPart = part;
      paintableMeshes.push(child);
    });

    studioScene.add(heroRig.root);
    loadSavedTexturesOntoRig();
    syncAppearanceOntoRig();
    syncSkinToInGamePlayer();
    return true;
  }

  // Draw crisp superhero stamps onto any 2D part canvas!
  function drawHeroStamp(ctx, stampKind, cx, cy, radius, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = color;
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = Math.max(1.5, radius * 0.08);
    ctx.beginPath();

    if (stampKind === 'bolt') {
      const r = radius * 1.25;
      ctx.moveTo(r * 0.18, -r);
      ctx.lineTo(-r * 0.55, r * 0.08);
      ctx.lineTo(-r * 0.05, r * 0.08);
      ctx.lineTo(-r * 0.25, r);
      ctx.lineTo(r * 0.58, -r * 0.12);
      ctx.lineTo(r * 0.06, -r * 0.12);
      ctx.closePath();
    } else if (stampKind === 'star') {
      const outer = radius * 1.15, inner = radius * 0.48;
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rad = (i % 2 === 0) ? outer : inner;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
    } else if (stampKind === 'shield') {
      const r = radius * 1.15;
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.85, -r * 0.35);
      ctx.lineTo(r * 0.62, r * 0.55);
      ctx.lineTo(0, r);
      ctx.lineTo(-r * 0.62, r * 0.55);
      ctx.lineTo(-r * 0.85, -r * 0.35);
      ctx.closePath();
    } else if (stampKind === 'flame') {
      const r = radius * 1.2;
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(r * 0.85, -r * 0.2, r * 0.55, r * 0.55);
      ctx.quadraticCurveTo(0, r * 1.05, -r * 0.55, r * 0.55);
      ctx.quadraticCurveTo(-r * 0.85, -r * 0.2, 0, -r);
      ctx.closePath();
    } else {
      // Iconic stylized Canadian Maple Leaf!
      const r = radius * 1.15;
      const pts = [
        [0, -1.0], [0.22, -0.58], [0.55, -0.68], [0.44, -0.25],
        [0.92, -0.22], [0.64, 0.14], [0.76, 0.34], [0.22, 0.32],
        [0.10, 0.95], [-0.10, 0.95], [-0.22, 0.32], [-0.76, 0.34],
        [-0.64, 0.14], [-0.92, -0.22], [-0.44, -0.25], [-0.55, -0.68],
        [-0.22, -0.58]
      ];
      pts.forEach(([px, py], i) => {
        // Flip Y when UV v-axis runs bottom-to-top!
        if (i === 0) ctx.moveTo(px * r, -py * r);
        else ctx.lineTo(px * r, -py * r);
      });
      ctx.closePath();
    }
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Subtle fabric/armor panel shading when filling a solid base color so painted suits look richly detailed!
  function fillPartCanvas(partName, hexColor, optionalStamp) {
    if (partName === 'visor') {
      skinState.visor = hexColor;
      visorMat.color.set(hexColor);
      return;
    }
    const surf = partSurfaces[partName];
    if (!surf) return;
    skinState[partName] = hexColor;
    const c = surf.ctx;
    c.fillStyle = hexColor;
    c.fillRect(0, 0, TEX_SIZE, TEX_SIZE);

    // Subtle athletic superhero seam lines
    c.strokeStyle = 'rgba(255,255,255,0.10)';
    c.lineWidth = 3;
    if (partName === 'suit') {
      c.beginPath();
      c.moveTo(TEX_SIZE * 0.36, 0); c.lineTo(TEX_SIZE * 0.43, TEX_SIZE);
      c.moveTo(TEX_SIZE * 0.64, 0); c.lineTo(TEX_SIZE * 0.57, TEX_SIZE);
      c.stroke();
    } else if (partName === 'cape') {
      const g = c.createLinearGradient(0, 0, 0, TEX_SIZE);
      g.addColorStop(0, 'rgba(0,0,0,0.22)');
      g.addColorStop(0.5, 'rgba(255,255,255,0.06)');
      g.addColorStop(1, 'rgba(0,0,0,0.18)');
      c.fillStyle = g;
      c.fillRect(0, 0, TEX_SIZE, TEX_SIZE);
    }
    if (optionalStamp && partName === 'cape') {
      drawHeroStamp(c, optionalStamp, TEX_SIZE * 0.5, TEX_SIZE * 0.52, 42, skinState.emblem || '#facc15');
    }
    surf.tex.needsUpdate = true;
  }

  function applyPreset(presetKey) {
    const p = PRESETS[presetKey] || PRESETS.crimson6ix;
    pushUndoSnapshot();
    skinState.title = p.title;
    skinState.visor = p.visor;
    visorMat.color.set(p.visor);
    PAINT_PARTS.forEach((part) => {
      fillPartCanvas(part, p[part], part === 'cape' ? p.chestStamp : null);
    });
    if (skinTitleEl) skinTitleEl.textContent = skinState.title;
    syncSkinToInGamePlayer();
    schedulePersistProfile();
  }

  function loadSavedTexturesOntoRig(onAllDecoded) {
    visorMat.color.set(skinState.visor || '#38bdf8');
    let pendingImgs = 0;
    const checkDone = () => {
      if (pendingImgs <= 0) {
        _surfacesHydrated = true;
        if (typeof onAllDecoded === 'function') onAllDecoded();
      }
    };
    PAINT_PARTS.forEach((part) => {
      fillPartCanvas(part, skinState[part] || PRESETS.crimson6ix[part]);
      const dataUrl = skinState.textures && skinState.textures[part];
      if (dataUrl) {
        pendingImgs++;
        const img = new Image();
        img.onload = () => {
          const surf = partSurfaces[part];
          if (surf) {
            surf.ctx.drawImage(img, 0, 0, TEX_SIZE, TEX_SIZE);
            surf.tex.needsUpdate = true;
            syncSkinToInGamePlayer();
          }
          pendingImgs--;
          checkDone();
        };
        img.onerror = () => {
          pendingImgs--;
          checkDone();
        };
        img.src = dataUrl;
      }
    });
    if (skinTitleEl) skinTitleEl.textContent = skinState.title || 'CUSTOM HERO SKIN';
    checkDone();
  }

  function syncSkinToInGamePlayer() {
    window.FOD_CUSTOM_SKIN = skinState;
    if (typeof window.applyCustomHeroSkinToPlayer === 'function') {
      const gSurf = partSurfaces.gauntlets;
      window.applyCustomHeroSkinToPlayer(skinState, gSurf ? gSurf.tex : null);
    }
  }

  let _persistTimer = null;
  let _userEditedSession = false;
  let _bootSyncDone = false;

  function buildProfilePayload() {
    const texMap = Object.assign({}, skinState.textures || {});
    // Only snapshot live 2D canvases after saved PNG textures have finished decoding onto them!
    if (_surfacesHydrated) {
      PAINT_PARTS.forEach((part) => {
        const surf = partSurfaces[part];
        if (surf) {
          try { texMap[part] = surf.canvas.toDataURL('image/png'); } catch (_) {}
        }
      });
    }
    skinState.textures = texMap;
    skinState.updatedAt = Date.now();
    return {
      updatedAt: skinState.updatedAt,
      superpower: activeSuperpower,
      preferFreeMouse: !!preferFreeMouse,
      skin: skinState
    };
  }

  function persistSkinToStorage() {
    _userEditedSession = true;
    _surfacesHydrated = true;
    const payload = buildProfilePayload();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(skinState));
      localStorage.setItem(POWER_STORAGE_KEY, activeSuperpower);
      localStorage.setItem(MODE_STORAGE_KEY, preferFreeMouse ? '1' : '0');
    } catch (_) {}
    syncSkinToInGamePlayer();
    fetch('/api/hero-profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true
    }).catch(() => {});
  }

  function schedulePersistProfile() {
    _userEditedSession = true;
    _surfacesHydrated = true;
    skinState.updatedAt = Date.now();
    if (_persistTimer) clearTimeout(_persistTimer);
    _persistTimer = setTimeout(() => {
      _persistTimer = null;
      persistSkinToStorage();
    }, 220);
  }

  function flushPersistProfileNow() {
    if (_persistTimer) {
      clearTimeout(_persistTimer);
      _persistTimer = null;
      persistSkinToStorage();
    }
  }

  let _surfacesHydrated = !Object.keys(skinState.textures || {}).length;

  // Hydrate saved Hero Profile ONCE on boot from local Python server (`~/FistsOfDoom/data/hero_profile.json`)
  // so character look & superpower persist across standalone, Gemini Tutor iframe, restarts & updates!
  async function syncProfileFromServerOnBoot() {
    if (_bootSyncDone) return;
    _bootSyncDone = true;
    try {
      const resp = await fetch('/api/hero-profile', { cache: 'no-store' });
      if (!resp.ok || _userEditedSession) return;
      const data = await resp.json();
      if (_userEditedSession) return;
      if (data && data.exists && data.profile && data.profile.skin) {
        const srv = data.profile;
        const srvTs = Number(srv.updatedAt || (srv.skin && srv.skin.updatedAt) || 0);
        const locTs = Number(skinState.updatedAt || 0);
        if (!hasLocalSavedSkin || srvTs > locTs) {
          skinState = Object.assign({}, DEFAULT_APPEARANCE, PRESETS.crimson6ix, srv.skin, {
            showMask: srv.skin.showMask !== false,
            updatedAt: srvTs || Date.now(),
            textures: (srv.skin.textures && typeof srv.skin.textures === 'object') ? srv.skin.textures : {}
          });
          if (srv.superpower === 'strength' || srv.superpower === 'flight' || srv.superpower === 'speed') {
            applySelectedSuperpower(srv.superpower, true);
          }
          if (typeof srv.preferFreeMouse === 'boolean') {
            preferFreeMouse = srv.preferFreeMouse;
            syncLookModeUI();
          }
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(skinState));
            localStorage.setItem(POWER_STORAGE_KEY, activeSuperpower);
            localStorage.setItem(MODE_STORAGE_KEY, preferFreeMouse ? '1' : '0');
          } catch (_) {}
          _surfacesHydrated = false;
          loadSavedTexturesOntoRig();
          syncAppearanceOntoRig();
          syncSkinToInGamePlayer();
          return;
        }
      }
      // If browser already had a custom saved skin in localStorage and disk didn't yet, back it up ONCE to disk!
      if (hasLocalSavedSkin && !(data && data.exists)) {
        setTimeout(() => { if (!_persistTimer) persistSkinToStorage(); }, 450);
      }
    } catch (_) {}
  }

  window.addEventListener('pagehide', flushPersistProfileNow);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushPersistProfileNow();
  });

  // ==========================================================================
  // 3. UNDO STACK & 3D RAYCAST BRUSH / FILL / STAMP INTERACTION
  // ==========================================================================
  const undoStack = [];
  const MAX_UNDO = 18;

  function pushUndoSnapshot() {
    const snap = {
      visor: skinState.visor,
      title: skinState.title,
      skinTone: skinState.skinTone,
      faceShape: skinState.faceShape,
      hairStyle: skinState.hairStyle,
      hairColor: skinState.hairColor,
      showMask: skinState.showMask !== false,
      pixels: {},
      colors: {}
    };
    PAINT_PARTS.forEach((p) => {
      const s = partSurfaces[p];
      snap.colors[p] = skinState[p];
      if (s) snap.pixels[p] = s.ctx.getImageData(0, 0, TEX_SIZE, TEX_SIZE);
    });
    undoStack.push(snap);
    if (undoStack.length > MAX_UNDO) undoStack.shift();
  }

  function popUndoSnapshot() {
    if (!undoStack.length) return;
    const snap = undoStack.pop();
    skinState.visor = snap.visor;
    skinState.title = snap.title;
    skinState.skinTone = snap.skinTone || skinState.skinTone;
    skinState.faceShape = snap.faceShape || skinState.faceShape;
    skinState.hairStyle = snap.hairStyle || skinState.hairStyle;
    skinState.hairColor = snap.hairColor || skinState.hairColor;
    skinState.showMask = snap.showMask !== false;
    visorMat.color.set(snap.visor);
    PAINT_PARTS.forEach((p) => {
      skinState[p] = snap.colors[p];
      const s = partSurfaces[p];
      if (s && snap.pixels[p]) {
        s.ctx.putImageData(snap.pixels[p], 0, 0);
        s.tex.needsUpdate = true;
      }
    });
    if (skinTitleEl) skinTitleEl.textContent = skinState.title;
    syncAppearanceOntoRig();
    syncSkinToInGamePlayer();
    schedulePersistProfile();
  }

  let activeTool = 'brush';   // 'brush' | 'fill' | 'stamp' | 'spin'
  let activeColor = '#dc2626';
  let activeStamp = 'maple';
  let brushRadius = 16;

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  let isPaintingStroke = false;
  let isSpinDragging = false;
  let lastSpinX = 0;
  let lastPaintPart = null;
  let lastUvX = null, lastUvY = null;

  function paintAtIntersection(hit, isFirstPoint) {
    if (!hit || !hit.object) return;
    const part = hit.object.userData.paintPart;
    if (!part) return;

    skinState.title = 'CUSTOM PAINTED HERO';
    if (skinTitleEl) skinTitleEl.textContent = skinState.title;

    if (activeTool === 'fill' || part === 'visor') {
      if (isFirstPoint) {
        fillPartCanvas(part, activeColor);
        syncSkinToInGamePlayer();
        schedulePersistProfile();
      }
      return;
    }

    const surf = partSurfaces[part];
    if (!surf || !hit.uv) return;

    const px = hit.uv.x * TEX_SIZE;
    const py = (1.0 - hit.uv.y) * TEX_SIZE;

    if (activeTool === 'stamp') {
      if (isFirstPoint) {
        drawHeroStamp(surf.ctx, activeStamp, px, py, Math.max(16, brushRadius * 1.45), activeColor);
        surf.tex.needsUpdate = true;
        syncSkinToInGamePlayer();
        schedulePersistProfile();
      }
      return;
    }

    // Smooth continuous brush stroke (with seam-wrap protection if cylindrical UV wraps across 0/1)
    const c = surf.ctx;
    c.save();
    c.fillStyle = activeColor;
    c.strokeStyle = activeColor;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.lineWidth = brushRadius * 2;

    if (!isFirstPoint && lastPaintPart === part && lastUvX !== null && Math.hypot(px - lastUvX, py - lastUvY) < TEX_SIZE * 0.35) {
      c.beginPath();
      c.moveTo(lastUvX, lastUvY);
      c.lineTo(px, py);
      c.stroke();
    } else {
      c.beginPath();
      c.arc(px, py, brushRadius, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();

    lastPaintPart = part;
    lastUvX = px;
    lastUvY = py;
    surf.tex.needsUpdate = true;
  }

  function raycastStudioHero(clientX, clientY) {
    const rect = studioCanvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    studioCam.aspect = rect.width / rect.height;
    studioCam.updateProjectionMatrix();
    raycaster.setFromCamera(pointerNdc, studioCam);
    const activeTargets = paintableMeshes.filter((m) => m.visible && (!m.parent || m.parent.visible));
    const hits = raycaster.intersectObjects(activeTargets, false);
    return hits.length > 0 ? hits[0] : null;
  }

  studioCanvas.addEventListener('contextmenu', (e) => e.preventDefault());

  studioCanvas.addEventListener('pointerdown', (e) => {
    if (!ensureHeroRigBuilt()) return;
    studioCanvas.setPointerCapture(e.pointerId);
    if (e.button === 2 || activeTool === 'spin') {
      isSpinDragging = true;
      lastSpinX = e.clientX;
      return;
    }
    const hit = raycastStudioHero(e.clientX, e.clientY);
    if (hit) {
      pushUndoSnapshot();
      isPaintingStroke = true;
      lastPaintPart = null;
      lastUvX = null;
      lastUvY = null;
      paintAtIntersection(hit, true);
    } else {
      // Dragging empty background space spins the 3D Hero naturally!
      isSpinDragging = true;
      lastSpinX = e.clientX;
    }
  });

  studioCanvas.addEventListener('pointermove', (e) => {
    if (isSpinDragging) {
      const dx = e.clientX - lastSpinX;
      lastSpinX = e.clientX;
      heroTurnYaw += dx * 0.012;
      return;
    }
    if (isPaintingStroke && activeTool === 'brush') {
      const hit = raycastStudioHero(e.clientX, e.clientY);
      if (hit) paintAtIntersection(hit, false);
      else { lastPaintPart = null; lastUvX = null; }
    }
  });

  const endStudioPointer = () => {
    if (isPaintingStroke) {
      syncSkinToInGamePlayer();
      schedulePersistProfile();
    }
    isPaintingStroke = false;
    isSpinDragging = false;
    lastPaintPart = null;
    lastUvX = null;
  };
  studioCanvas.addEventListener('pointerup', endStudioPointer);
  studioCanvas.addEventListener('pointercancel', endStudioPointer);

  // Also allow dragging the Home-Screen Right Pedestal to spin your Hero!
  let pedSpinDragging = false, pedLastX = 0;
  pedestalCanvas.addEventListener('pointerdown', (e) => {
    pedSpinDragging = true;
    pedLastX = e.clientX;
    pedestalCanvas.setPointerCapture(e.pointerId);
  });
  pedestalCanvas.addEventListener('pointermove', (e) => {
    if (!pedSpinDragging) return;
    heroTurnYaw += (e.clientX - pedLastX) * 0.014;
    pedLastX = e.clientX;
  });
  pedestalCanvas.addEventListener('pointerup', () => { pedSpinDragging = false; });
  pedestalCanvas.addEventListener('pointercancel', () => { pedSpinDragging = false; });

  // ==========================================================================
  // 4. DRESSING ROOM UI CONTROLS BINDINGS
  // ==========================================================================
  const openDrBtn = document.getElementById('open-dressing-room-btn');
  const backDrBtn = document.getElementById('dr-back-btn');
  const saveDrBtn = document.getElementById('dr-save-btn');
  const undoDrBtn = document.getElementById('dr-undo-btn');
  const resetDrBtn = document.getElementById('dr-reset-btn');
  const brushSizeInput = document.getElementById('dr-brush-size');
  const colorPickerInput = document.getElementById('dr-color-picker');
  const stampRow = document.getElementById('dr-stamp-row');

  function openDressingRoom() {
    closeDrawer();
    ensureHeroRigBuilt();
    isStudioOpen = true;
    heroTurnYaw = 0;
    if (homeShell) homeShell.classList.add('hidden');
    if (studioEl) studioEl.classList.remove('hidden');
  }

  function closeDressingRoom(shouldSave) {
    if (shouldSave) persistSkinToStorage();
    isStudioOpen = false;
    if (studioEl) studioEl.classList.add('hidden');
    if (homeShell) homeShell.classList.remove('hidden');
  }

  if (openDrBtn) openDrBtn.addEventListener('click', openDressingRoom);
  if (backDrBtn) backDrBtn.addEventListener('click', () => closeDressingRoom(true));
  if (saveDrBtn) saveDrBtn.addEventListener('click', () => closeDressingRoom(true));
  if (undoDrBtn) undoDrBtn.addEventListener('click', popUndoSnapshot);
  if (resetDrBtn) {
    resetDrBtn.addEventListener('click', () => {
      applyPreset('crimson6ix');
    });
  }

  Array.from(document.querySelectorAll('.dr-mode-btn[data-dr-tool]')).forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTool = btn.dataset.drTool || 'brush';
      document.querySelectorAll('.dr-mode-btn').forEach((b) => b.classList.toggle('active', b === btn));
      if (stampRow) stampRow.classList.toggle('hidden', activeTool !== 'stamp');
      const cont = document.getElementById('dr-canvas-container');
      if (cont) cont.style.cursor = activeTool === 'spin' ? 'grab' : 'crosshair';
    });
  });

  Array.from(document.querySelectorAll('.dr-stamp-btn[data-dr-stamp]')).forEach((btn) => {
    btn.addEventListener('click', () => {
      activeStamp = btn.dataset.drStamp || 'maple';
      document.querySelectorAll('.dr-stamp-btn').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  function setActivePaintColor(hex) {
    activeColor = hex;
    if (colorPickerInput) colorPickerInput.value = hex;
    document.querySelectorAll('.dr-swatch').forEach((sw) => {
      sw.classList.toggle('active', (sw.dataset.color || '').toLowerCase() === hex.toLowerCase());
    });
  }

  Array.from(document.querySelectorAll('.dr-swatch[data-color]')).forEach((sw) => {
    sw.addEventListener('click', () => setActivePaintColor(sw.dataset.color));
  });
  if (colorPickerInput) {
    colorPickerInput.addEventListener('input', () => setActivePaintColor(colorPickerInput.value));
  }
  if (brushSizeInput) {
    brushSizeInput.addEventListener('input', () => {
      brushRadius = Math.max(4, Math.min(52, Number(brushSizeInput.value) || 16));
    });
  }

  Array.from(document.querySelectorAll('.dr-part-btn[data-fill-part]')).forEach((btn) => {
    btn.addEventListener('click', () => {
      ensureHeroRigBuilt();
      pushUndoSnapshot();
      const part = btn.dataset.fillPart;
      skinState.title = 'CUSTOM PAINTED HERO';
      if (skinTitleEl) skinTitleEl.textContent = skinState.title;
      fillPartCanvas(part, activeColor);
      if (part === 'mask' || part === 'visor') {
        skinState.showMask = true;
        syncAppearanceOntoRig();
      }
      if (part === 'cape') heroTurnYaw = Math.PI; // automatically show cape when filling cape!
      syncSkinToInGamePlayer();
      schedulePersistProfile();
    });
  });

  Array.from(document.querySelectorAll('.dr-preset-btn[data-preset]')).forEach((btn) => {
    btn.addEventListener('click', () => {
      ensureHeroRigBuilt();
      applyPreset(btn.dataset.preset);
    });
  });

  // Label-Free Face Tone, Face Shape, Optional Eye Band, Hair Style & Hair Color Pickers!
  Array.from(document.querySelectorAll('.dr-tone-dot[data-skin-tone]')).forEach((btn) => {
    btn.addEventListener('click', () => {
      ensureHeroRigBuilt();
      pushUndoSnapshot();
      skinState.skinTone = btn.dataset.skinTone;
      syncAppearanceOntoRig();
      syncSkinToInGamePlayer();
      schedulePersistProfile();
    });
  });

  Array.from(document.querySelectorAll('.dr-mini-chip[data-face-shape]')).forEach((btn) => {
    btn.addEventListener('click', () => {
      ensureHeroRigBuilt();
      pushUndoSnapshot();
      skinState.faceShape = btn.dataset.faceShape;
      syncAppearanceOntoRig();
      syncSkinToInGamePlayer();
      schedulePersistProfile();
    });
  });

  Array.from(document.querySelectorAll('.dr-mini-chip[data-show-mask]')).forEach((btn) => {
    btn.addEventListener('click', () => {
      ensureHeroRigBuilt();
      pushUndoSnapshot();
      skinState.showMask = (btn.dataset.showMask === '1');
      syncAppearanceOntoRig();
      syncSkinToInGamePlayer();
      schedulePersistProfile();
    });
  });

  Array.from(document.querySelectorAll('.dr-mini-chip[data-hair-style]')).forEach((btn) => {
    btn.addEventListener('click', () => {
      ensureHeroRigBuilt();
      pushUndoSnapshot();
      skinState.hairStyle = btn.dataset.hairStyle;
      syncAppearanceOntoRig();
      syncSkinToInGamePlayer();
      schedulePersistProfile();
    });
  });

  Array.from(document.querySelectorAll('.dr-tone-dot[data-hair-color]')).forEach((btn) => {
    btn.addEventListener('click', () => {
      ensureHeroRigBuilt();
      pushUndoSnapshot();
      skinState.hairColor = btn.dataset.hairColor;
      syncAppearanceOntoRig();
      syncSkinToInGamePlayer();
      schedulePersistProfile();
    });
  });

  const turnL = document.getElementById('dr-turn-left');
  const turnR = document.getElementById('dr-turn-right');
  const viewF = document.getElementById('dr-view-front');
  const viewB = document.getElementById('dr-view-back');
  if (turnL) turnL.addEventListener('click', () => { heroTurnYaw -= Math.PI * 0.25; });
  if (turnR) turnR.addEventListener('click', () => { heroTurnYaw += Math.PI * 0.25; });
  if (viewF) viewF.addEventListener('click', () => { heroTurnYaw = 0; });
  if (viewB) viewB.addEventListener('click', () => { heroTurnYaw = Math.PI; });

  // ==========================================================================
  // 5. HEROIC IDLE ANIMATION & ZERO-OVERHEAD MENU RENDER LOOP
  //    (Completely stops rAF & shrinks secondary WebGL context to 1x1 during gameplay!)
  // ==========================================================================
  let _showcaseRafId = 0;
  let _studioShrunk = false;
  const _studioSizeVec = new THREE.Vector2();

  function ensureShowcaseLoopRunning() {
    if (!_showcaseRafId && overlayEl && !overlayEl.classList.contains('hidden')) {
      _showcaseRafId = requestAnimationFrame(renderHeroShowcase);
    }
  }

  if (overlayEl && typeof MutationObserver !== 'undefined') {
    const obs = new MutationObserver(() => {
      if (overlayEl && !overlayEl.classList.contains('hidden')) {
        ensureShowcaseLoopRunning();
      }
    });
    obs.observe(overlayEl, { attributes: true, attributeFilter: ['class'] });
  }

  function renderHeroShowcase(nowMs) {
    _showcaseRafId = 0;
    if (!overlayEl || overlayEl.classList.contains('hidden')) {
      // Shrink offscreen studio WebGL framebuffer to 1x1 ONCE and completely stop rAF while playing!
      if (!_studioShrunk) {
        glRenderer.setSize(1, 1, false);
        _studioShrunk = true;
      }
      return;
    }
    _studioShrunk = false;
    _showcaseRafId = requestAnimationFrame(renderHeroShowcase);
    if (!ensureHeroRigBuilt()) return;

    const t = nowMs * 0.001;
    // Proud superhero pose reactive to selected Superpower on the Home Pedestal!
    if (!isStudioOpen && !pedSpinDragging) {
      heroTurnYaw = -0.28 + Math.sin(t * 0.55) * 0.34;
    }
    heroRig.root.rotation.y = heroTurnYaw;

    // Color pedestal ring & rim light + animate power preview!
    const pwrMode = isStudioOpen ? 'strength' : activeSuperpower;
    if (pwrMode === 'flight') {
      glowRing.material.color.setHex(0x38bdf8);
      rimLight.color.setHex(0x38bdf8);
      heroRig.root.position.y = 0.16 + Math.sin(t * 2.8) * 0.045; // Levitating hover!
    } else if (pwrMode === 'speed') {
      glowRing.material.color.setHex(0xfacc15);
      rimLight.color.setHex(0xfacc15);
      heroRig.root.position.y = Math.abs(Math.sin(t * 9.0)) * 0.015;
    } else {
      glowRing.material.color.setHex(0xef4444);
      rimLight.color.setHex(0xff2a36);
      heroRig.root.position.y = 0;
    }

    if (heroRig.heroFlightJets) {
      const showJets = (pwrMode === 'flight');
      const pulse = 0.85 + Math.sin(t * 22.0) * 0.18;
      heroRig.heroFlightJets.forEach((j, ji) => {
        if (!j) return;
        j.visible = showJets && (ji < 2); // Ignite twin plasma boot thrusters when Sky Flight is selected!
        if (j.visible) j.scale.set(1, pulse, 1);
      });
    }

    if (heroRig.torsoPivot) {
      heroRig.torsoPivot.position.y = 0.96 + Math.sin(t * 2.1) * 0.014;
      heroRig.torsoPivot.rotation.x = (pwrMode === 'speed') ? 0.16 : 0;
    }
    if (heroRig.leftArmPivot && heroRig.rightArmPivot) {
      if (pwrMode === 'speed') {
        const sp = Math.sin(t * 11.0) * 0.35;
        heroRig.leftArmPivot.rotation.set(-0.45 + sp, -0.06, -0.18);
        heroRig.rightArmPivot.rotation.set(-0.45 - sp, 0.06, 0.18);
      } else {
        // Wide-shouldered superhero power stance (fists clear at sides so chest crest & gauntlets both shine!)
        heroRig.leftArmPivot.rotation.set(-0.14 + Math.sin(t * 1.8) * 0.025, -0.08, -0.22);
        heroRig.rightArmPivot.rotation.set(-0.14 - Math.sin(t * 1.8) * 0.025, 0.08, 0.22);
      }
    }
    if (heroRig.leftForearmPivot && heroRig.rightForearmPivot) {
      const bend = (pwrMode === 'speed') ? -0.82 : -0.36;
      heroRig.leftForearmPivot.rotation.set(bend, 0, 0);
      heroRig.rightForearmPivot.rotation.set(bend, 0, 0);
    }
    if (heroRig.leftLegPivot && heroRig.rightLegPivot) {
      if (pwrMode === 'flight') {
        heroRig.leftLegPivot.rotation.set(0.10, 0, -0.04);
        heroRig.rightLegPivot.rotation.set(-0.08, 0, 0.04);
      } else {
        heroRig.leftLegPivot.rotation.set(0.04, 0, -0.05);
        heroRig.rightLegPivot.rotation.set(-0.04, 0, 0.05);
      }
    }
    if (heroRig.heroCape) {
      const billow = (pwrMode === 'flight' || pwrMode === 'speed') ? 1.65 : 1.0;
      heroRig.heroCape.upper.rotation.x = (0.16 + Math.sin(t * 2.8) * 0.05) * billow;
      heroRig.heroCape.mid.rotation.x = (0.10 + Math.sin(t * 2.8 - 0.8) * 0.07) * billow;
      heroRig.heroCape.tail.rotation.x = (0.08 + Math.sin(t * 2.8 - 1.5) * 0.09) * billow;
    }

    const targetCanvas = isStudioOpen ? studioCanvas : pedestalCanvas;
    const targetCtx = isStudioOpen ? stuCtx2d : pedCtx2d;
    const rect = targetCanvas.getBoundingClientRect();
    const cw = Math.max(180, Math.round(rect.width || targetCanvas.width));
    const ch = Math.max(220, Math.round(rect.height || targetCanvas.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.round(cw * dpr), ph = Math.round(ch * dpr);

    if (targetCanvas.width !== pw || targetCanvas.height !== ph) {
      targetCanvas.width = pw;
      targetCanvas.height = ph;
    }
    const curSize = glRenderer.getSize(_studioSizeVec);
    if (curSize.x !== cw || curSize.y !== ch) {
      glRenderer.setSize(cw, ch, false);
    }

    studioCam.aspect = cw / ch;
    if (isStudioOpen) {
      studioCam.position.set(0, 1.14, 3.62);
      studioCam.lookAt(0, 1.04, 0);
    } else {
      studioCam.position.set(0, 1.16, 3.55);
      studioCam.lookAt(0, 1.05, 0);
    }
    studioCam.updateProjectionMatrix();

    glRenderer.render(studioScene, studioCam);
    targetCtx.clearRect(0, 0, pw, ph);
    targetCtx.drawImage(glRenderer.domElement, 0, 0, pw, ph);
  }

  syncProfileFromServerOnBoot();
  ensureShowcaseLoopRunning();

  window.HeroStudio = {
    openDressingRoom,
    closeDressingRoom,
    openDrawer,
    closeDrawer,
    applyPreset,
    getSkin: () => skinState
  };
})();
