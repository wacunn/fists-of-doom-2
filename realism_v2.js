// ============================================================================
// FISTS OF DOOM 2.0: TORONTO — REALISM & PBR VISUAL ENGINE (realism_v2.js)
// ----------------------------------------------------------------------------
// Provides:
//   1. GPU-ready CC0 Photographic PBR Texture & 360° Sky/HDRI Loader
//   2. Zero-Polygon GLSL 3D Interior Mapping Shader for Toronto Skyscrapers
//   3. Realistic Multi-Leaf Alpha-Tested Deciduous Tree Canopy Geometry
//   4. Sculpted Anatomical PBR 3D Character Rigs (Citizens, Robots, Aliens)
//   5. Sculpted Tactical Leather & Carbon-Steel First-Person Gauntlets
//   6. Sleek Modern Tactical HUD Portrait & Compact Overhead Health Bars
// ============================================================================
(function () {
  'use strict';

  const PBR_BASE = 'static/pbr/';
  const _texLoader = (typeof THREE !== 'undefined' && THREE.TextureLoader) ? new THREE.TextureLoader() : null;
  const _texCache = Object.create(null);
  const _interiorUniforms = { uFodNight: { value: 1.0 } };
  const _windUniforms = { uFodWind: { value: 0.0 } };

  function isLiteHW() {
    return !!(typeof window !== 'undefined' && window.FOD_HW && window.FOD_HW.lite);
  }
  function isReducedPbr() {
    // True on Windows integrated GPUs ('balanced') and 'lite' hardware:
    // keeps all crisp Toronto PBR diffuse & night emissive textures while cutting VRAM by ~60% (no heavy norm/rough maps or per-pixel GLSL raycasts!)
    return !!(typeof window !== 'undefined' && window.FOD_HW && (window.FOD_HW.lite || window.FOD_HW.balanced || window.FOD_HW.perfMode));
  }

  function loadTex(name, opts) {
    if (!_texLoader) return null;
    opts = opts || {};
    const key = name + '|' + (opts.srgb ? 's' : 'l') + '|' + (opts.repeatX || 1) + 'x' + (opts.repeatY || 1) + '|' + (opts.clamp ? 'c' : 'r');
    if (_texCache[key]) return _texCache[key];
    const tex = _texLoader.load(PBR_BASE + name, (t) => {
      t.needsUpdate = true;
    });
    if (opts.clamp) {
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
    } else {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
    }
    if (opts.repeatX || opts.repeatY) {
      tex.repeat.set(opts.repeatX || 1, opts.repeatY || 1);
      if (opts.repeatX && opts.repeatX < 0) tex.offset.x = 1;
      if (opts.repeatY && opts.repeatY < 0) tex.offset.y = 1;
    }
    if (opts.srgb && THREE.sRGBEncoding !== undefined) {
      tex.encoding = THREE.sRGBEncoding;
    }
    tex.anisotropy = isReducedPbr() ? 2 : 8;
    _texCache[key] = tex;
    return tex;
  }

  // ---------- 1. Real 360° Photographic Sky Dome & PMREM Environment Reflections ----------
  let _dayEnvTex = null, _dayEnvRT = null, _dayEnvLoading = false;
  let _nightEnvTex = null, _nightEnvRT = null, _nightEnvLoading = false;

  function loadEquirectSkyTex(isDay) {
    const fname = isDay ? 'sky_day.webp' : 'sky_night.webp';
    const tex = loadTex(fname, { srgb: true, clamp: true });
    if (tex && THREE.EquirectangularReflectionMapping !== undefined) {
      tex.mapping = THREE.EquirectangularReflectionMapping;
    }
    return tex;
  }

  function applyPhotographicEnvMap(renderer, scene, isDay, onReady) {
    if (!renderer || !scene || !_texLoader || isLiteHW()) return;
    if (isDay && _dayEnvTex) {
      scene.environment = _dayEnvTex;
      if (onReady) onReady(_dayEnvTex);
      return;
    }
    if (!isDay && _nightEnvTex) {
      scene.environment = _nightEnvTex;
      if (onReady) onReady(_nightEnvTex);
      return;
    }
    if (isDay ? _dayEnvLoading : _nightEnvLoading) return;
    if (isDay) _dayEnvLoading = true;
    else _nightEnvLoading = true;
    const fname = isDay ? 'sky_day.webp' : 'env_night.webp';
    _texLoader.load(PBR_BASE + fname, (eqTex) => {
      try {
        if (THREE.sRGBEncoding !== undefined) eqTex.encoding = THREE.sRGBEncoding;
        if (THREE.EquirectangularReflectionMapping !== undefined) {
          eqTex.mapping = THREE.EquirectangularReflectionMapping;
        }
        const pmrem = new THREE.PMREMGenerator(renderer);
        pmrem.compileEquirectangularShader();
        const rt = pmrem.fromEquirectangular(eqTex);
        pmrem.dispose();
        eqTex.dispose();
        if (isDay) {
          if (_dayEnvRT && _dayEnvRT.dispose) _dayEnvRT.dispose();
          _dayEnvRT = rt;
          _dayEnvTex = rt.texture;
          _dayEnvLoading = false;
        } else {
          if (_nightEnvRT && _nightEnvRT.dispose) _nightEnvRT.dispose();
          _nightEnvRT = rt;
          _nightEnvTex = rt.texture;
          _nightEnvLoading = false;
        }
        const curDay = (typeof window.getCityTimeOfDay === 'function') ? (window.getCityTimeOfDay() === 'day') : isDay;
        if (curDay === isDay) {
          scene.environment = rt.texture;
        }
        if (onReady) onReady(rt.texture);
      } catch (e) {
        if (isDay) _dayEnvLoading = false;
        else _nightEnvLoading = false;
        console.warn('FOD2 envmap build fallback:', e);
      }
    }, undefined, () => {
      if (isDay) _dayEnvLoading = false;
      else _nightEnvLoading = false;
    });
  }

  // ---------- 2. GPU 3D Interior Mapping Shader (Spider-Man / Cyberpunk Skyscraper Trick) ----------
  function attachInteriorMapping(mat, opts) {
    if (!mat || isReducedPbr()) return mat;
    opts = opts || {};
    const glassStrength = (opts.glassStrength !== undefined) ? opts.glassStrength : 0.85;
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uFodNight = _interiorUniforms.uFodNight;
      shader.uniforms.uFodGlassStr = { value: glassStrength };

      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
varying vec3 vFodWorldPos;
varying vec3 vFodWorldNrm;`
        )
        .replace(
          '#include <worldpos_vertex>',
          `#include <worldpos_vertex>
vec4 fodWp = modelMatrix * vec4(transformed, 1.0);
vFodWorldPos = fodWp.xyz;
vFodWorldNrm = normalize(mat3(modelMatrix) * objectNormal);`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
uniform float uFodNight;
uniform float uFodGlassStr;
varying vec3 vFodWorldPos;
varying vec3 vFodWorldNrm;

float fodHash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

vec3 fodInteriorRoom(vec2 uv, vec3 viewDir, vec3 nrm, float nightAmt, out float fresnel) {
  vec2 grid = uv * 8.0;
  vec2 cellId = floor(grid);
  vec2 cellUv = fract(grid);

  // Tangent basis on vertical architectural wall
  vec3 upV = vec3(0.0, 1.0, 0.0);
  vec3 tanU = normalize(cross(upV, nrm));
  vec3 tanV = upV;

  // View ray transformed into room-local coordinates (+Z goes INTO the building)
  vec3 rd = vec3(dot(viewDir, tanU), dot(viewDir, tanV), max(0.08, dot(viewDir, -nrm)));
  vec3 ro = vec3(cellUv * 2.0 - 1.0, 0.0);

  // Intersect unit room cube x in [-1,1], y in [-1,1], z in [0, 1.45] with NaN-free sign-preserving invRd
  float roomDepth = 1.15 + fodHash21(cellId + 7.1) * 0.55;
  vec3 safeRd = vec3(
    abs(rd.x) < 1e-4 ? (rd.x < 0.0 ? -1e-4 : 1e-4) : rd.x,
    abs(rd.y) < 1e-4 ? (rd.y < 0.0 ? -1e-4 : 1e-4) : rd.y,
    max(0.08, rd.z)
  );
  vec3 invRd = 1.0 / safeRd;
  vec3 tPos = (vec3(1.0, 1.0, roomDepth) - ro) * invRd;
  vec3 tNeg = (vec3(-1.0, -1.0, 0.0) - ro) * invRd;
  vec3 tMax = vec3(
    safeRd.x > 0.0 ? tPos.x : tNeg.x,
    safeRd.y > 0.0 ? tPos.y : tNeg.y,
    tPos.z
  );
  float tHit = clamp(min(min(tMax.x, tMax.y), tMax.z), 0.0, 4.0);
  vec3 hit = ro + safeRd * tHit;

  float rnd = fodHash21(cellId * 1.37 + 19.4);
  float litRoom = step(0.46, rnd);
  vec3 wallTint = mix(vec3(0.55, 0.60, 0.68), vec3(0.76, 0.69, 0.58), fodHash21(cellId + 3.3));
  vec3 ceilCol = vec3(0.88, 0.90, 0.94);
  vec3 floorCol = vec3(0.22, 0.21, 0.20);

  // Determine which interior surface was hit for crisp 3D depth shading
  vec3 roomCol = wallTint * (0.68 - 0.24 * (hit.z / roomDepth));
  if (abs(tHit - tMax.y) < 0.002) {
    if (rd.y > 0.0) {
      // Ceiling with recessed fluorescent/LED office panel
      float panel = step(0.22, abs(hit.x)) * step(0.18, fract(hit.z * 1.4));
      roomCol = mix(vec3(1.15, 1.08, 0.96), ceilCol * 0.72, panel);
    } else {
      roomCol = floorCol;
    }
  } else if (abs(tHit - tMax.x) < 0.002) {
    // Side walls slightly shaded for corner occlusion
    roomCol = wallTint * (0.48 - 0.16 * (hit.z / roomDepth));
  } else {
    // Back wall with subtle doorway / shelf contrast
    float band = smoothstep(-0.35, -0.32, hit.y);
    roomCol = wallTint * mix(0.42, 0.76, band) * 0.75;
  }

  // Daytime subtle interior behind sky-reflective glazing vs warm glowing rooms at night
  vec3 dayCol = roomCol * mix(0.24, 0.42, litRoom);
  vec3 nightWarm = mix(vec3(1.0, 0.84, 0.60), vec3(0.82, 0.91, 1.0), step(0.78, fodHash21(cellId + 41.2)));
  vec3 nightCol = roomCol * nightWarm * mix(0.05, 1.15, litRoom);

  float ndv = clamp(dot(nrm, -viewDir), 0.0, 1.0);
  fresnel = pow(1.0 - ndv, 3.2);
  return mix(dayCol, nightCol, nightAmt);
}`
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
if (abs(vFodWorldNrm.y) < 0.75) {
  float glassMask = 1.0 - smoothstep(0.14, 0.30, roughnessFactor);
  if (glassMask > 0.02) {
    vec3 fodView = normalize(vFodWorldPos - cameraPosition);
    float fodFresnel = 0.0;
    vec3 fodRoom = fodInteriorRoom(vUv, fodView, normalize(vFodWorldNrm), uFodNight, fodFresnel);
    // Day: rich golden-hour sunlit sky reflection gradient modulated by each tower's architectural glass tint
    vec3 baseGlass = clamp(diffuseColor.rgb, 0.04, 1.8);
    float horizGlow = pow(1.0 - clamp(abs(fodView.y), 0.0, 1.0), 2.2);
    vec3 daySkyGrad = mix(vec3(0.38, 0.60, 0.88), vec3(0.96, 0.78, 0.56), horizGlow * 0.55);
    vec3 skyTint = mix(daySkyGrad, vec3(0.08, 0.13, 0.24), uFodNight);
    vec3 tintedSky = skyTint * mix(vec3(1.0), baseGlass * 2.25, 0.70);
    vec3 tintedRoom = fodRoom * mix(vec3(1.0), baseGlass * 1.45 + vec3(0.18), 0.42);
    diffuseColor.rgb = mix(diffuseColor.rgb, mix(tintedRoom, tintedSky, clamp(fodFresnel * 0.82 + 0.18, 0.0, 0.92)), glassMask * uFodGlassStr);
    // Night: crisp parallax-shifted emissive interiors glowing through glass
    totalEmissiveRadiance = mix(totalEmissiveRadiance, totalEmissiveRadiance * 0.40 + tintedRoom * 0.92, glassMask * uFodNight * uFodGlassStr);
  }
}`
        );
    };
    mat.customProgramCacheKey = () => 'fod2_interior_' + glassStrength.toFixed(2);
    return mat;
  }

  function setTimeOfDay(isDay) {
    _interiorUniforms.uFodNight.value = isDay ? 0.0 : 1.0;
  }

  function setWindTime(t) {
    _windUniforms.uFodWind.value = t;
  }

  // ---------- 3. Pre-Baked Photographic PBR Facade & Ground Material Factories ----------
  function makePbrFacadeMaterial(style) {
    const isGold = (style === 'rbp_gold');
    const isTd = (style === 'td_black');
    const isCibc = (style === 'cibc_diagrid');
    const isHarbourCondo = (style === 'harbour_condo');
    const isLandmarkArch = (style === 'st_lawrence_market' || style === 'st_lawrence_hall');
    const glassy = (style === 'glass' || style === 'condo' || style === 'dark' || isGold || isTd || isCibc || isHarbourCondo);
    const semiGlass = (style === 'office' || style === 'concrete' || style === 'fcp_marble' || style === 'scotia_red' || style === 'cbc_red' || isLandmarkArch);
    const diff = loadTex(`facade_${style}_diff.webp`, { srgb: true });
    const emit = loadTex(`facade_${style}_emit.webp`, { srgb: true });
    const norm = isReducedPbr() ? null : loadTex(`facade_${style}_norm.webp`, { srgb: false });
    const rough = isReducedPbr() ? null : loadTex(`facade_${style}_rough.webp`, { srgb: false });

    const metalness = isGold ? 0.78 : (isTd ? 0.56 : (isCibc ? 0.52 : (isHarbourCondo ? 0.44 : (glassy ? 0.42 : (semiGlass ? 0.16 : 0.05)))));
    const envIntensity = isGold ? 1.55 : (isCibc ? 1.38 : (isHarbourCondo ? 1.24 : (isTd ? 1.05 : (glassy ? 1.15 : (semiGlass ? 0.50 : 0.34)))));
    const nScale = isGold ? 0.92 : (isTd ? 0.85 : (glassy ? 0.58 : 0.98));

    const mat = new THREE.MeshStandardMaterial({
      map: diff,
      emissive: 0xffffff,
      emissiveMap: emit,
      emissiveIntensity: 1.0,
      normalMap: norm,
      normalScale: new THREE.Vector2(nScale, nScale),
      roughnessMap: rough,
      roughness: rough ? 1.0 : (glassy ? 0.24 : 0.82),
      metalness,
      envMapIntensity: envIntensity,
      vertexColors: true,
      side: THREE.FrontSide,
      shadowSide: THREE.FrontSide
    });
    if (glassy || semiGlass) {
      const gStr = isGold ? 0.74 : (isTd ? 0.70 : (isCibc ? 0.78 : (isHarbourCondo ? 0.76 : (isLandmarkArch ? 0.48 : (glassy ? 0.88 : 0.62)))));
      attachInteriorMapping(mat, { glassStrength: gStr });
    }
    return mat;
  }

  function makePbrStorefrontMaterial(district) {
    const key = (district === 'king_west' || district === 'st_lawrence' || district === 'queen_west') ? district : 'toronto';
    // Exterior walls in city.js advance U right-to-left along CCW footprints, so repeatX: -1 reads crisp left-to-right!
    const diff = loadTex(`storefront_${key}_diff.webp`, { srgb: true, repeatX: -1 });
    const emit = loadTex(`storefront_${key}_emit.webp`, { srgb: true, repeatX: -1 });
    const norm = isReducedPbr() ? null : loadTex(`storefront_${key}_norm.webp`, { srgb: false, repeatX: -1 });
    const rough = isReducedPbr() ? null : loadTex(`storefront_${key}_rough.webp`, { srgb: false, repeatX: -1 });
    return new THREE.MeshStandardMaterial({
      map: diff,
      emissive: 0xffffff,
      emissiveMap: emit,
      emissiveIntensity: 1.0,
      normalMap: norm,
      normalScale: new THREE.Vector2(0.58, 0.78),
      roughnessMap: rough,
      roughness: rough ? 1.0 : 0.48,
      metalness: key === 'st_lawrence' ? 0.20 : 0.14,
      envMapIntensity: 0.66,
      side: THREE.FrontSide
    });
  }

  function makePbrGroundMaterial(kind) {
    if (kind === 'asphalt') {
      const diff = loadTex('asphalt_diff.webp', { srgb: true });
      const norm = isReducedPbr() ? null : loadTex('asphalt_norm.webp', { srgb: false });
      const wetRough = isReducedPbr() ? null : loadTex('asphalt_rough.webp', { srgb: false });
      const dayRough = isReducedPbr() ? null : loadTex('asphalt_day_rough.webp', { srgb: false });
      const mat = new THREE.MeshStandardMaterial({
        map: diff,
        normalMap: norm,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughnessMap: wetRough,
        roughness: 1.0,
        metalness: 0.05,
        envMapIntensity: 0.95
      });
      mat.userData.wetRough = wetRough;
      mat.userData.dayRough = dayRough;
      return mat;
    }
    if (kind === 'sidewalk') {
      const diff = loadTex('sidewalk_diff.webp', { srgb: true });
      const norm = isReducedPbr() ? null : loadTex('sidewalk_norm.webp', { srgb: false });
      const rough = isReducedPbr() ? null : loadTex('sidewalk_rough.webp', { srgb: false });
      return new THREE.MeshStandardMaterial({
        map: diff,
        normalMap: norm,
        normalScale: new THREE.Vector2(0.75, 0.75),
        roughnessMap: rough,
        roughness: 0.92,
        metalness: 0.02,
        envMapIntensity: 0.35
      });
    }
    if (kind === 'grass') {
      const diff = loadTex('grass_diff.webp', { srgb: true });
      const norm = isReducedPbr() ? null : loadTex('grass_norm.webp', { srgb: false });
      const rough = isReducedPbr() ? null : loadTex('grass_rough.webp', { srgb: false });
      return new THREE.MeshStandardMaterial({
        map: diff,
        normalMap: norm,
        normalScale: new THREE.Vector2(0.9, 0.9),
        roughnessMap: rough,
        roughness: 0.95,
        metalness: 0.0,
        envMapIntensity: 0.22
      });
    }
    if (kind === 'bark') {
      const diff = loadTex('bark_diff.webp', { srgb: true });
      const norm = isReducedPbr() ? null : loadTex('bark_norm.webp', { srgb: false });
      return new THREE.MeshStandardMaterial({
        map: diff,
        normalMap: norm,
        normalScale: new THREE.Vector2(1.1, 1.1),
        roughness: 0.92,
        metalness: 0.0,
        envMapIntensity: 0.18
      });
    }
    if (kind === 'brick' || kind === 'stone' || kind === 'concrete') {
      const diff = loadTex(`${kind}_diff.webp`, { srgb: true });
      const norm = isReducedPbr() ? null : loadTex(`${kind}_norm.webp`, { srgb: false });
      const rough = isReducedPbr() ? null : loadTex(`${kind}_rough.webp`, { srgb: false });
      return new THREE.MeshStandardMaterial({
        map: diff,
        normalMap: norm,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughnessMap: rough,
        roughness: 0.9,
        metalness: 0.02,
        envMapIntensity: 0.25
      });
    }
    return null;
  }

  // ---------- 4. Realistic Multi-Leaf Deciduous Toronto Tree Canopy (Kills Broccoli Spheres!) ----------
  function buildRealisticTreeResources() {
    // Tapered branching trunk geometry with bark UVs (1 instanced draw call for 900 trees)
    const parts = [];
    const mainTrunk = new THREE.CylinderGeometry(0.11, 0.20, 3.6, 8, 3);
    mainTrunk.translate(0, 1.8, 0);
    parts.push(mainTrunk);
    const branchSpecs = [
      [0.36, 3.45, 0.18, 0.06, 0.10, 1.45, 0.35, 0.0, -0.58],
      [-0.34, 3.55, -0.22, 0.055, 0.095, 1.4, -0.32, 0.0, 0.56],
      [0.08, 3.6, -0.35, 0.05, 0.09, 1.35, -0.55, 0.0, -0.14],
      [-0.12, 3.4, 0.34, 0.05, 0.085, 1.3, 0.52, 0.0, 0.18]
    ];
    branchSpecs.forEach(([x, y, z, rt, rb, h, rx, ry, rz]) => {
      const b = new THREE.CylinderGeometry(rt, rb, h, 6, 1);
      b.rotateX(rx); b.rotateY(ry); b.rotateZ(rz);
      b.translate(x, y, z);
      parts.push(b);
    });
    const trunkGeo = mergeSimpleGeos(parts);

    // 16 crossed alpha-tested leaf cluster cards (6 on Lite/Chromebook hardware for low overdraw!)
    const pos = [], nrm = [], uv = [], col = [], idx = [];
    const cardCenters = isLiteHW()
      ? [
        [0.0, 4.85, 0.0, 2.75, 0.88],
        [0.95, 4.45, 0.45, 2.45, 0.96],
        [-0.92, 4.50, -0.45, 2.45, 0.94]
      ]
      : [
        [0.0, 4.9, 0.0, 2.60, 0.86],
        [1.05, 4.45, 0.55, 2.35, 0.96],
        [-1.02, 4.55, -0.52, 2.35, 0.94],
        [0.88, 4.35, -0.92, 2.25, 0.90],
        [-0.88, 4.40, 0.88, 2.25, 0.92],
        [0.0, 5.80, 0.12, 2.25, 1.08],
        [0.58, 5.35, -0.42, 2.05, 1.04],
        [-0.58, 5.30, 0.42, 2.05, 1.02]
      ];
    function addCard(cx, cy, cz, size, yaw, pitch, shade) {
      const half = size * 0.5;
      const cyw = Math.cos(yaw), syw = Math.sin(yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      const corners = [
        [-half, -half, 0, 0, 0],
        [half, -half, 0, 1, 0],
        [half, half, 0, 1, 1],
        [-half, half, 0, 0, 1]
      ];
      const base = pos.length / 3;
      for (let i = 0; i < 4; i++) {
        const lx = corners[i][0], ly = corners[i][1];
        const y1 = ly * cp, z1 = ly * sp;
        const wx = cx + lx * cyw + z1 * syw;
        const wy = cy + y1;
        const wz = cz - lx * syw + z1 * cyw;
        pos.push(wx, wy, wz);
        // Spherical outward normal so sunlight wraps softly across the whole tree crown!
        const nx = wx, ny = (wy - 4.35) * 0.85 + 0.55, nz = wz;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nrm.push(nx / nl, ny / nl, nz / nl);
        uv.push(corners[i][3], corners[i][4]);
        const vShade = shade * (0.88 + corners[i][4] * 0.22);
        col.push(vShade, vShade, vShade);
      }
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }

    cardCenters.forEach(([cx, cy, cz, sz, sh], ci) => {
      const a0 = ci * 1.17;
      addCard(cx, cy, cz, sz, a0, 0.22, sh);
      addCard(cx, cy, cz, sz * 0.96, a0 + Math.PI * 0.52, -0.25, sh * 0.95);
    });
    const canopyGeo = new THREE.BufferGeometry();
    canopyGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    canopyGeo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    canopyGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    canopyGeo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    canopyGeo.setIndex(idx);
    canopyGeo.computeBoundingSphere();

    const leafTex = loadTex('foliage_leaf.webp', { srgb: true, clamp: true });
    const canopyMat = new THREE.MeshStandardMaterial({
      map: leafTex,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.78,
      metalness: 0.0,
      vertexColors: true,
      envMapIntensity: 0.22
    });
    // GPU Lake Ontario Wind-Sway on all deciduous trees & shrubs (zero CPU cost!)
    if (!isReducedPbr()) {
      canopyMat.onBeforeCompile = (shader) => {
        shader.uniforms.uFodWind = _windUniforms.uFodWind;
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nuniform float uFodWind;')
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
float wPhase = uFodWind * 1.65 + position.y * 0.55;
#ifdef USE_INSTANCING
  wPhase += instanceMatrix[3][0] * 0.13 + instanceMatrix[3][2] * 0.11;
#endif
float wMask = clamp((position.y - 1.2) * 0.22, 0.0, 1.0);
transformed.x += sin(wPhase) * 0.14 * wMask;
transformed.z += cos(wPhase * 0.82) * 0.10 * wMask;`
          );
      };
      canopyMat.customProgramCacheKey = () => 'fod2_foliage_wind';
    }
    const trunkMat = makePbrGroundMaterial('bark');
    return { trunkGeo, trunkMat, canopyGeo, canopyMat };
  }

  // ---------- 4B. Botanical Species Builders: Weeping Willow, Eastern White Pine & Leafy Shrub ----------
  function makeLeafCardBuilder(normCenterY) {
    const pos = [], nrm = [], uv = [], col = [], idx = [];
    function addCard(cx, cy, cz, w, h, yaw, pitch, shade) {
      const hw = w * 0.5, hh = h * 0.5;
      const cyw = Math.cos(yaw), syw = Math.sin(yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      const corners = [
        [-hw, -hh, 0, 0, 0],
        [hw, -hh, 0, 1, 0],
        [hw, hh, 0, 1, 1],
        [-hw, hh, 0, 0, 1]
      ];
      const base = pos.length / 3;
      for (let i = 0; i < 4; i++) {
        const lx = corners[i][0], ly = corners[i][1];
        const y1 = ly * cp, z1 = ly * sp;
        const wx = cx + lx * cyw + z1 * syw;
        const wy = cy + y1;
        const wz = cz - lx * syw + z1 * cyw;
        pos.push(wx, wy, wz);
        const nx = wx, ny = (wy - normCenterY) * 0.8 + 0.55, nz = wz;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nrm.push(nx / nl, ny / nl, nz / nl);
        uv.push(corners[i][3], corners[i][4]);
        const vShade = shade * (0.86 + corners[i][4] * 0.24);
        col.push(vShade, vShade, vShade);
      }
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
    function build() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.setIndex(idx);
      g.computeBoundingSphere();
      return g;
    }
    return { addCard, build };
  }

  function buildRealisticWillowResources() {
    const baseRes = _sharedFoliageRes.broadleaf || (_sharedFoliageRes.broadleaf = buildRealisticTreeResources());
    const parts = [];
    const mainTrunk = new THREE.CylinderGeometry(0.18, 0.30, 3.5, 8, 2);
    mainTrunk.translate(0, 1.75, 0);
    mainTrunk.rotateZ(0.07);
    parts.push(mainTrunk);
    [
      [0.65, 3.5, 0.25, 0.08, 0.14, 2.0, 0.32, 0, -0.78],
      [-0.62, 3.6, -0.22, 0.08, 0.14, 1.9, -0.28, 0, 0.74],
      [0.12, 3.55, -0.64, 0.07, 0.13, 1.95, -0.76, 0, -0.15],
      [-0.14, 3.45, 0.62, 0.07, 0.13, 1.85, 0.74, 0, 0.18]
    ].forEach(([x, y, z, rt, rb, h, rx, ry, rz]) => {
      const b = new THREE.CylinderGeometry(rt, rb, h, 6, 1);
      b.rotateX(rx); b.rotateY(ry); b.rotateZ(rz);
      b.translate(x, y, z);
      parts.push(b);
    });
    const trunkGeo = mergeSimpleGeos(parts);

    const cb = makeLeafCardBuilder(4.2);
    // Broad overarching willow crown dome
    const domePts = isLiteHW()
      ? [[0, 5.2, 0, 3.2], [1.2, 4.7, 0.6, 2.6], [-1.2, 4.8, -0.6, 2.6]]
      : [[0, 5.4, 0, 3.1], [1.35, 4.9, 0.65, 2.55], [-1.35, 4.95, -0.65, 2.55], [0.7, 4.8, -1.25, 2.45], [-0.7, 4.85, 1.25, 2.45], [0, 6.1, 0, 2.5]];
    domePts.forEach(([cx, cy, cz, sz], i) => {
      const a = i * 1.1;
      cb.addCard(cx, cy, cz, sz, sz * 0.9, a, 0.25, 0.96);
      cb.addCard(cx, cy, cz, sz * 0.95, sz * 0.88, a + 1.57, -0.25, 0.92);
    });
    // Cascading drooping willow frond curtains hanging gracefully toward the ground/lake!
    const nFronds = isLiteHW() ? 7 : 13;
    for (let i = 0; i < nFronds; i++) {
      const ang = (i / nFronds) * Math.PI * 2 + (i % 2) * 0.14;
      const r = 1.75 + (i % 3) * 0.32;
      const fx = Math.cos(ang) * r;
      const fz = Math.sin(ang) * r;
      const fy = 2.85 + (i % 2) * 0.35;
      const fh = 3.2 + (i % 3) * 0.4;
      const fw = 1.55 + (i % 2) * 0.25;
      cb.addCard(fx, fy, fz, fw, fh, -ang + 0.38, -0.14, 0.90 + (i % 3) * 0.05);
      if (!isLiteHW() && i % 2 === 0) {
        cb.addCard(fx * 0.92, fy + 0.15, fz * 0.92, fw * 0.9, fh * 0.92, -ang + 1.42, -0.10, 0.88);
      }
    }
    return { trunkGeo, trunkMat: baseRes.trunkMat, canopyGeo: cb.build(), canopyMat: baseRes.canopyMat };
  }

  function buildRealisticPineResources() {
    const baseRes = _sharedFoliageRes.broadleaf || (_sharedFoliageRes.broadleaf = buildRealisticTreeResources());
    const parts = [];
    const mainTrunk = new THREE.CylinderGeometry(0.06, 0.22, 7.6, 7, 2);
    mainTrunk.translate(0, 3.8, 0);
    parts.push(mainTrunk);
    [
      [0.42, 3.1, 0.15, 0.04, 0.08, 1.3, 0.2, 0, -1.15],
      [-0.40, 3.4, -0.18, 0.04, 0.08, 1.25, -0.2, 0, 1.15],
      [0.10, 4.4, -0.36, 0.035, 0.07, 1.1, -1.15, 0, -0.1],
      [-0.12, 4.7, 0.34, 0.035, 0.07, 1.05, 1.12, 0, 0.12]
    ].forEach(([x, y, z, rt, rb, h, rx, ry, rz]) => {
      const b = new THREE.CylinderGeometry(rt, rb, h, 5, 1);
      b.rotateX(rx); b.rotateY(ry); b.rotateZ(rz);
      b.translate(x, y, z);
      parts.push(b);
    });
    const trunkGeo = mergeSimpleGeos(parts);

    const cb = makeLeafCardBuilder(5.2);
    // Tiered feathery Eastern White Pine / Spruce boughs tapering naturally to the leader
    const tiers = isLiteHW()
      ? [
        { y: 2.9, r: 1.70, w: 2.95, h: 2.20, n: 5, sh: 0.78 },
        { y: 5.0, r: 1.18, w: 2.45, h: 1.95, n: 4, sh: 0.92 },
        { y: 7.1, r: 0.48, w: 1.85, h: 2.00, n: 3, sh: 1.06 }
      ]
      : [
        { y: 2.5, r: 1.85, w: 2.90, h: 2.15, n: 6, sh: 0.76 },
        { y: 3.9, r: 1.55, w: 2.65, h: 2.00, n: 5, sh: 0.84 },
        { y: 5.3, r: 1.18, w: 2.35, h: 1.85, n: 5, sh: 0.94 },
        { y: 6.7, r: 0.72, w: 1.95, h: 1.75, n: 4, sh: 1.02 },
        { y: 8.0, r: 0.25, w: 1.55, h: 1.90, n: 3, sh: 1.10 }
      ];
    tiers.forEach((tr, ti) => {
      for (let i = 0; i < tr.n; i++) {
        const ang = (i / tr.n) * Math.PI * 2 + ti * 0.65;
        const bx = Math.cos(ang) * tr.r;
        const bz = Math.sin(ang) * tr.r;
        cb.addCard(bx, tr.y, bz, tr.w, tr.h, -ang + Math.PI * 0.5, 0.48, tr.sh);
        if (!isLiteHW() && i % 2 === 0) {
          cb.addCard(bx * 0.55, tr.y + 0.35, bz * 0.55, tr.w * 0.9, tr.h * 0.9, -ang, -0.35, tr.sh * 0.96);
        }
      }
    });
    return { trunkGeo, trunkMat: baseRes.trunkMat, canopyGeo: cb.build(), canopyMat: baseRes.canopyMat };
  }

  function buildRealisticShrubResources() {
    const baseRes = _sharedFoliageRes.broadleaf || (_sharedFoliageRes.broadleaf = buildRealisticTreeResources());
    const cb = makeLeafCardBuilder(0.75);
    const pts = isLiteHW()
      ? [[0, 0.72, 0, 1.8], [0.55, 0.55, 0.35, 1.35], [-0.55, 0.58, -0.35, 1.35]]
      : [[0, 0.78, 0, 1.85], [0.62, 0.58, 0.38, 1.4], [-0.60, 0.60, -0.38, 1.4], [0.42, 0.54, -0.58, 1.3], [-0.42, 0.56, 0.58, 1.3]];
    pts.forEach(([cx, cy, cz, sz], i) => {
      const a = i * 1.23;
      cb.addCard(cx, cy, cz, sz, sz * 0.82, a, 0.26, 0.94);
      cb.addCard(cx, cy, cz, sz * 0.92, sz * 0.80, a + 1.55, -0.24, 0.90);
    });
    return { trunkGeo: null, trunkMat: null, canopyGeo: cb.build(), canopyMat: baseRes.canopyMat };
  }

  const _sharedFoliageRes = {};
  function getFoliageResources(kind) {
    const k = (kind === 'willow' || kind === 'pine' || kind === 'shrub') ? kind : 'broadleaf';
    if (!_sharedFoliageRes[k]) {
      if (k === 'willow') _sharedFoliageRes[k] = buildRealisticWillowResources();
      else if (k === 'pine') _sharedFoliageRes[k] = buildRealisticPineResources();
      else if (k === 'shrub') _sharedFoliageRes[k] = buildRealisticShrubResources();
      else _sharedFoliageRes[k] = buildRealisticTreeResources();
    }
    return _sharedFoliageRes[k];
  }

  function addRealisticFoliage(parent, items, kind, opts) {
    if (!parent || !items || !items.length) return null;
    const k = (kind === 'willow' || kind === 'pine' || kind === 'shrub') ? kind : 'broadleaf';
    const res = getFoliageResources(k);
    const o = opts || {};
    const trunks = res.trunkGeo ? new THREE.InstancedMesh(res.trunkGeo, res.trunkMat, items.length) : null;
    const canopies = new THREE.InstancedMesh(res.canopyGeo, res.canopyMat, items.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pos = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), col = new THREE.Color();

    items.forEach((it, idx) => {
      const s = it.s || 1.1;
      const sy = it.sy || (s * (0.94 + (idx % 4) * 0.05));
      q.setFromAxisAngle(up, it.ry !== undefined ? it.ry : ((idx * 2.17) % 6.28));
      m4.compose(pos.set(it.x, it.y || 0, it.z), q, sc.set(s, sy, s));
      if (trunks) trunks.setMatrixAt(idx, m4);
      canopies.setMatrixAt(idx, m4);

      if (it.color !== undefined && it.color !== null) {
        // Gentle luminance lift so supplied hex tints multiply cleanly over foliage_leaf.webp!
        col.setHex(it.color);
        col.lerp(new THREE.Color(0xffffff), 0.36);
      } else if (k === 'willow') {
        const h = 0.21 + ((idx * 0.037) % 0.05);
        col.setHSL(h, 0.26, 0.88 + (idx % 3) * 0.04);
      } else if (k === 'pine') {
        const h = 0.35 + ((idx * 0.029) % 0.05);
        col.setHSL(h, 0.24, 0.64 + (idx % 3) * 0.06);
      } else if (k === 'shrub') {
        const h = 0.24 + ((idx * 0.041) % 0.08);
        col.setHSL(h, 0.22, 0.78 + (idx % 4) * 0.05);
      } else {
        // Broadleaf: lush Toronto maple/oak/cottonwood greens with ~12% golden-amber sunlit leaves
        if (o.autumnChance && ((idx * 73) % 100) < o.autumnChance * 100) {
          col.setHSL(0.09 + ((idx * 0.017) % 0.04), 0.45, 0.78);
        } else {
          const h = 0.24 + ((idx * 0.031) % 0.09);
          col.setHSL(h, 0.16 + (idx % 3) * 0.05, 0.80 + (idx % 4) * 0.05);
        }
      }
      canopies.setColorAt(idx, col);
    });

    if (trunks) {
      trunks.instanceMatrix.needsUpdate = true;
      trunks.castShadow = !isReducedPbr() && !!o.castTrunkShadow;
      if (o.frustumCulled === false) trunks.frustumCulled = false;
    }
    canopies.instanceMatrix.needsUpdate = true;
    if (canopies.instanceColor) canopies.instanceColor.needsUpdate = true;
    canopies.castShadow = false; // never shadow-cast alpha-cutout foliage (keeps 60 FPS!)
    canopies.receiveShadow = !isReducedPbr();
    if (o.frustumCulled === false) canopies.frustumCulled = false;
    if (o.name) canopies.name = o.name;

    if (trunks) parent.add(trunks, canopies);
    else parent.add(canopies);
    return { trunks, canopies };
  }

  function addRealisticParkTrees(parent, items, opts) {
    return !!addRealisticFoliage(parent, items, 'broadleaf', opts);
  }

  // ---------- Geometry Utility: Merge & Parametric Anatomical Loft Builder ----------
  function mergeSimpleGeos(geos) {
    let totalV = 0, totalI = 0;
    const prepped = geos.map((g) => {
      const ng = g.index ? g : g;
      if (!ng.attributes.normal) ng.computeVertexNormals();
      const vCount = ng.attributes.position.count;
      const iCount = ng.index ? ng.index.count : vCount;
      totalV += vCount;
      totalI += iCount;
      return ng;
    });
    const pos = new Float32Array(totalV * 3);
    const nrm = new Float32Array(totalV * 3);
    const uv = new Float32Array(totalV * 2);
    const idx = new Uint32Array(totalI);
    let vOff = 0, iOff = 0;
    for (let gi = 0; gi < prepped.length; gi++) {
      const g = prepped[gi];
      const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
      const vc = p.count;
      for (let i = 0; i < vc; i++) {
        pos[(vOff + i) * 3] = p.getX(i);
        pos[(vOff + i) * 3 + 1] = p.getY(i);
        pos[(vOff + i) * 3 + 2] = p.getZ(i);
        nrm[(vOff + i) * 3] = n.getX(i);
        nrm[(vOff + i) * 3 + 1] = n.getY(i);
        nrm[(vOff + i) * 3 + 2] = n.getZ(i);
        if (u) {
          uv[(vOff + i) * 2] = u.getX(i);
          uv[(vOff + i) * 2 + 1] = u.getY(i);
        }
      }
      if (g.index) {
        const ia = g.index.array;
        for (let i = 0; i < ia.length; i++) idx[iOff + i] = ia[i] + vOff;
        iOff += ia.length;
      } else {
        for (let i = 0; i < vc; i++) idx[iOff + i] = vOff + i;
        iOff += vc;
      }
      vOff += vc;
      if (g.dispose) g.dispose();
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    out.setIndex(new THREE.BufferAttribute(idx, 1));
    out.computeBoundingSphere();
    return out;
  }

  // Parametric anatomical loft: builds organic sculpted limbs, torsos, and human heads!
  // rings: array of { y, rx, rz, ox?, oz?, shapeFn?(theta) }
  function buildLoftGeo(rings, segs, uvScaleU, uvScaleV) {
    segs = segs || 16;
    uvScaleU = uvScaleU || 1.0;
    uvScaleV = uvScaleV || 1.0;
    const pos = [], uv = [], idx = [];
    const nR = rings.length;
    for (let ri = 0; ri < nR; ri++) {
      const r = rings[ri];
      const ox = r.ox || 0, oz = r.oz || 0;
      const vCoord = (ri / Math.max(1, nR - 1)) * uvScaleV;
      for (let si = 0; si <= segs; si++) {
        const uCoord = (si / segs) * uvScaleU;
        const th = (si / segs) * Math.PI * 2;
        const ct = Math.cos(th), st = Math.sin(th);
        let mult = 1.0;
        if (r.shapeFn) mult = r.shapeFn(th, ct, st);
        // theta=0 -> +X, theta=PI/2 -> +Z (front of character!)
        const x = ox + ct * r.rx * mult;
        const z = oz + st * r.rz * mult;
        pos.push(x, r.y, z);
        uv.push(uCoord, vCoord);
      }
    }
    const stride = segs + 1;
    for (let ri = 0; ri < nR - 1; ri++) {
      for (let si = 0; si < segs; si++) {
        const a = ri * stride + si;
        const b = a + 1;
        const c = (ri + 1) * stride + si;
        const d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }

  // ---------- 5. Sculpted Anatomical PBR Character Geometries (Replaces 1995 Box-Men!) ----------
  let _charGeos = null;
  function getCharacterGeos() {
    if (_charGeos) return _charGeos;

    // Sculpted human head (jaw, chin, cheekbones, nose ridge, cranium dome, ears)
    const humanHeadCore = buildLoftGeo([
      { y: 0.00, rx: 0.001, rz: 0.001, oz: 0.02 },
      { y: 0.025, rx: 0.048, rz: 0.056, oz: 0.025, shapeFn: (t, c, s) => s > 0 ? 1.08 : 0.85 }, // chin
      { y: 0.075, rx: 0.078, rz: 0.092, oz: 0.012, shapeFn: (t, c, s) => s > 0.3 ? 1.06 : 0.94 }, // jaw / lips
      { y: 0.135, rx: 0.092, rz: 0.106, oz: 0.006, shapeFn: (t, c, s) => s > 0.72 ? 1.12 : (Math.abs(c) > 0.75 ? 1.04 : 0.98) }, // cheekbones & nose base
      { y: 0.175, rx: 0.094, rz: 0.106, oz: 0.004, shapeFn: (t, c, s) => s > 0.88 ? 1.06 : (s > 0.55 && Math.abs(c) > 0.35 ? 0.94 : 1.0) }, // subtle eye sockets
      { y: 0.215, rx: 0.097, rz: 0.112, oz: 0.002, shapeFn: (t, c, s) => s > 0.65 ? 1.04 : 1.0 }, // brow ridge
      { y: 0.270, rx: 0.095, rz: 0.112, oz: -0.006 }, // forehead / crown
      { y: 0.312, rx: 0.068, rz: 0.080, oz: -0.008 },
      { y: 0.332, rx: 0.001, rz: 0.001, oz: -0.008 }
    ], 18, 1, 1);

    const noseGeo = new THREE.ConeGeometry(0.020, 0.062, 7);
    noseGeo.rotateX(0.32);
    noseGeo.scale(0.82, 1.0, 1.15);
    noseGeo.translate(0, 0.145, 0.112);

    const earL = new THREE.SphereGeometry(0.026, 8, 6);
    earL.scale(0.45, 1.25, 0.75);
    earL.translate(-0.094, 0.160, -0.005);
    const earR = new THREE.SphereGeometry(0.026, 8, 6);
    earR.scale(0.45, 1.25, 0.75);
    earR.translate(0.094, 0.160, -0.005);

    const humanHead = mergeSimpleGeos([humanHeadCore, noseGeo, earL, earR]);

    // Sculpted Robot Combat Helm (angled beveled faceplate + chin guard + cranial crest)
    const robotHeadCore = buildLoftGeo([
      { y: 0.00, rx: 0.001, rz: 0.001 },
      { y: 0.03, rx: 0.062, rz: 0.072, oz: 0.02, shapeFn: (t, c, s) => 1.0 + 0.08 * Math.cos(4 * t) },
      { y: 0.10, rx: 0.092, rz: 0.108, oz: 0.015, shapeFn: (t, c, s) => 1.0 + 0.06 * Math.cos(4 * t) },
      { y: 0.19, rx: 0.104, rz: 0.118, oz: 0.005, shapeFn: (t, c, s) => 1.0 + 0.05 * Math.cos(4 * t) },
      { y: 0.27, rx: 0.098, rz: 0.116, oz: -0.01 },
      { y: 0.32, rx: 0.064, rz: 0.078, oz: -0.015 },
      { y: 0.34, rx: 0.001, rz: 0.001, oz: -0.015 }
    ], 12, 1, 1);
    const helmCrest = new THREE.BoxGeometry(0.038, 0.06, 0.18);
    helmCrest.translate(0, 0.31, -0.01);
    const robotHead = mergeSimpleGeos([robotHeadCore, helmCrest]);

    // Curved glowing optical visor strip for Combat Robots
    const robotVisor = new THREE.CylinderGeometry(0.114, 0.112, 0.044, 14, 1, true, -0.78, 1.56);
    robotVisor.translate(0, 0.185, 0.018);

    // Sculpted Alien Unmasked Biomechanical Skull Crest (sweeps cleanly over crown & back of skull!)
    const alienCrest = buildLoftGeo([
      { y: 0.14, rx: 0.096, rz: 0.108, oz: -0.01 },
      { y: 0.23, rx: 0.102, rz: 0.135, oz: -0.05 },
      { y: 0.30, rx: 0.082, rz: 0.165, oz: -0.11 },
      { y: 0.34, rx: 0.048, rz: 0.130, oz: -0.18 },
      { y: 0.35, rx: 0.001, rz: 0.001, oz: -0.23 }
    ], 14, 1, 1);

    // Sculpted human hairstyles (fitted dome caps — zero floating cubes!)
    const hairShort = buildLoftGeo([
      { y: 0.18, rx: 0.096, rz: 0.112, oz: -0.012, shapeFn: (t, c, s) => s > 0.55 ? 0.72 : 1.04 },
      { y: 0.24, rx: 0.104, rz: 0.118, oz: -0.008, shapeFn: (t, c, s) => s > 0.65 ? 0.94 : 1.04 },
      { y: 0.295, rx: 0.094, rz: 0.108, oz: -0.006 },
      { y: 0.338, rx: 0.056, rz: 0.064, oz: -0.006 },
      { y: 0.352, rx: 0.001, rz: 0.001, oz: -0.006 }
    ], 16, 1, 1);

    // Toronto winter toque / knit beanie!
    const hairBeanie = buildLoftGeo([
      { y: 0.205, rx: 0.106, rz: 0.118, oz: -0.004 },
      { y: 0.245, rx: 0.110, rz: 0.122, oz: -0.004 },
      { y: 0.260, rx: 0.102, rz: 0.114, oz: -0.006 },
      { y: 0.315, rx: 0.088, rz: 0.102, oz: -0.016 },
      { y: 0.365, rx: 0.052, rz: 0.062, oz: -0.028 },
      { y: 0.382, rx: 0.001, rz: 0.001, oz: -0.032 }
    ], 16, 2, 1);

    // Layered longer hair / bob
    const hairLong = buildLoftGeo([
      { y: 0.06, rx: 0.108, rz: 0.118, oz: -0.035, shapeFn: (t, c, s) => s > 0.2 ? 0.45 : 1.06 },
      { y: 0.15, rx: 0.108, rz: 0.122, oz: -0.022, shapeFn: (t, c, s) => s > 0.4 ? 0.68 : 1.06 },
      { y: 0.24, rx: 0.108, rz: 0.122, oz: -0.010, shapeFn: (t, c, s) => s > 0.7 ? 0.92 : 1.04 },
      { y: 0.30, rx: 0.098, rz: 0.112, oz: -0.008 },
      { y: 0.348, rx: 0.001, rz: 0.001, oz: -0.008 }
    ], 16, 1, 1);

    // Sculpted natural textured Afro / Coils crown (leaves face & domino mask 100% clear!)
    const hairAfro = buildLoftGeo([
      { y: 0.13, rx: 0.118, rz: 0.122, oz: -0.036, shapeFn: (t, c, s) => (s > 0.20 ? 0.42 : 1.04 + 0.03 * Math.cos(7 * t)) },
      { y: 0.20, rx: 0.142, rz: 0.145, oz: -0.022, shapeFn: (t, c, s) => (s > 0.45 ? 0.62 : 1.05 + 0.035 * Math.cos(7 * t)) },
      { y: 0.26, rx: 0.150, rz: 0.152, oz: -0.014, shapeFn: (t, c, s) => (s > 0.78 ? 0.88 : 1.05 + 0.035 * Math.cos(7 * t)) },
      { y: 0.33, rx: 0.142, rz: 0.144, oz: -0.012, shapeFn: (t) => 1.03 + 0.03 * Math.cos(7 * t) },
      { y: 0.385, rx: 0.104, rz: 0.106, oz: -0.012 },
      { y: 0.410, rx: 0.001, rz: 0.001, oz: -0.012 }
    ], 20, 1, 1);

    // Shoulder-draping Long Flowing Hair (parted above brow, cascades cleanly behind ears & shoulders!)
    const hairFlowing = buildLoftGeo([
      { y: -0.06, rx: 0.126, rz: 0.128, oz: -0.056, shapeFn: (t, c, s) => s > 0.08 ? 0.36 : 1.08 },
      { y: 0.04, rx: 0.124, rz: 0.128, oz: -0.046, shapeFn: (t, c, s) => s > 0.14 ? 0.40 : 1.08 },
      { y: 0.14, rx: 0.116, rz: 0.124, oz: -0.028, shapeFn: (t, c, s) => s > 0.34 ? 0.60 : 1.06 },
      { y: 0.24, rx: 0.110, rz: 0.122, oz: -0.012, shapeFn: (t, c, s) => s > 0.68 ? 0.92 : 1.05 },
      { y: 0.305, rx: 0.098, rz: 0.112, oz: -0.008 },
      { y: 0.354, rx: 0.001, rz: 0.001, oz: -0.008 }
    ], 18, 1, 1);

    // Sleek Pulled-Back Crown + High Puff / Top-Bun (clearly visible from front AND profile!)
    const ponyBand = new THREE.CylinderGeometry(0.034, 0.036, 0.024, 10);
    ponyBand.rotateX(0.32);
    ponyBand.translate(0, 0.345, -0.055);
    const ponyPuff = new THREE.SphereGeometry(0.076, 12, 10);
    ponyPuff.scale(1.08, 1.05, 1.12);
    ponyPuff.translate(0, 0.392, -0.078);
    const hairPonytail = mergeSimpleGeos([hairShort.clone(), ponyBand, ponyPuff]);

    // Sculpted Crown + Symmetric Shoulder-Length Braided Locs (frames both sides & back, 100% clear of eyes/mask!)
    const locParts = [hairShort.clone()];
    const locYaws = [-1.26, -0.96, -0.64, -0.32, 0.0, 0.32, 0.64, 0.96, 1.26]; // offset around back (-Z = PI)
    locYaws.forEach((off, li) => {
      const yaw = Math.PI + off;
      const cx = Math.sin(yaw), sz = Math.cos(yaw); // symmetric -X..+X, sz <= 0.30 (temples & back!)
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(cx * 0.094, 0.255, sz * 0.104 - 0.010),
        new THREE.Vector3(cx * 0.114, 0.165, sz * 0.116 - 0.018),
        new THREE.Vector3(cx * 0.120, 0.070, sz * 0.120 - 0.025),
        new THREE.Vector3(cx * 0.112, -0.015 + (li % 2) * 0.016, sz * 0.114 - 0.030)
      ]);
      locParts.push(new THREE.TubeGeometry(curve, 7, 0.0175, 6, false));
    });
    const hairLocs = mergeSimpleGeos(locParts);

    // Dynamic Windswept Superhero Spikes / Crest
    const spikeParts = [hairShort.clone()];
    [
      [0.0, 0.345, -0.005, 0.036, 0.115, -0.45, 0.0],
      [-0.042, 0.332, -0.012, 0.030, 0.100, -0.48, 0.26],
      [0.042, 0.332, -0.012, 0.030, 0.100, -0.48, -0.26],
      [-0.072, 0.305, -0.022, 0.025, 0.085, -0.52, 0.48],
      [0.072, 0.305, -0.022, 0.025, 0.085, -0.52, -0.48]
    ].forEach(([sx, sy, sz, sr, sh, rx, rz]) => {
      const sp = new THREE.ConeGeometry(sr, sh, 7);
      sp.rotateX(rx);
      sp.rotateZ(rz);
      sp.translate(sx, sy, sz);
      spikeParts.push(sp);
    });
    const hairSpiky = mergeSimpleGeos(spikeParts);

    // Draped Hijab / Headwrap for Toronto Citizens (frames face cleanly without covering eyes/nose/chin)
    const hairHeadwrap = buildLoftGeo([
      { y: -0.03, rx: 0.118, rz: 0.122, oz: -0.016 },
      { y: 0.06, rx: 0.112, rz: 0.118, oz: -0.022, shapeFn: (t, c, s) => s > 0.35 ? 0.52 : 1.06 },
      { y: 0.16, rx: 0.110, rz: 0.122, oz: -0.016, shapeFn: (t, c, s) => s > 0.48 ? 0.65 : 1.06 },
      { y: 0.245, rx: 0.110, rz: 0.122, oz: -0.008, shapeFn: (t, c, s) => s > 0.72 ? 0.94 : 1.05 },
      { y: 0.312, rx: 0.096, rz: 0.110, oz: -0.008 },
      { y: 0.352, rx: 0.001, rz: 0.001, oz: -0.008 }
    ], 18, 1, 1);

    // Sculpted anatomical torso (waist -> ribcage -> broad chest -> collar)
    const humanTorso = buildLoftGeo([
      { y: -0.02, rx: 0.001, rz: 0.001 },
      { y: 0.00, rx: 0.185, rz: 0.125 },                           // waist / jacket hem
      { y: 0.16, rx: 0.195, rz: 0.132 },                           // mid torso
      { y: 0.34, rx: 0.238, rz: 0.148, oz: 0.012, shapeFn: (t, c, s) => s > 0.3 ? 1.05 : 0.97 }, // chest / pecs
      { y: 0.49, rx: 0.252, rz: 0.138, oz: 0.004 },                // shoulders
      { y: 0.56, rx: 0.165, rz: 0.108 },                           // trapezius / jacket collar
      { y: 0.60, rx: 0.088, rz: 0.082 },                           // collar rim
      { y: 0.605, rx: 0.001, rz: 0.001 }
    ], 18, 2, 2);

    // Sculpted tactical robot torso (armored chest + beveled pauldrons + back pack)
    const robotChestCore = buildLoftGeo([
      { y: -0.02, rx: 0.001, rz: 0.001 },
      { y: 0.02, rx: 0.175, rz: 0.125, shapeFn: (t) => 1.0 + 0.05 * Math.cos(4 * t) },
      { y: 0.18, rx: 0.205, rz: 0.145, shapeFn: (t) => 1.0 + 0.06 * Math.cos(4 * t) },
      { y: 0.38, rx: 0.268, rz: 0.168, oz: 0.018, shapeFn: (t) => 1.0 + 0.07 * Math.cos(4 * t) },
      { y: 0.53, rx: 0.262, rz: 0.145, shapeFn: (t) => 1.0 + 0.05 * Math.cos(4 * t) },
      { y: 0.59, rx: 0.125, rz: 0.102 },
      { y: 0.60, rx: 0.001, rz: 0.001 }
    ], 12, 2, 2);
    const pauldronL = new THREE.SphereGeometry(0.115, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.62);
    pauldronL.scale(1.15, 0.95, 1.05);
    pauldronL.rotateZ(0.45);
    pauldronL.translate(-0.29, 0.48, 0);
    const pauldronR = new THREE.SphereGeometry(0.115, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.62);
    pauldronR.scale(1.15, 0.95, 1.05);
    pauldronR.rotateZ(-0.45);
    pauldronR.translate(0.29, 0.48, 0);
    const backPack = new THREE.BoxGeometry(0.26, 0.30, 0.11);
    backPack.translate(0, 0.34, -0.17);
    const robotTorso = mergeSimpleGeos([robotChestCore, pauldronL, pauldronR, backPack]);

    // Glowing robot chest core emblem
    const robotCore = new THREE.CylinderGeometry(0.052, 0.044, 0.025, 10);
    robotCore.rotateX(Math.PI / 2);
    robotCore.translate(0, 0.39, 0.178);

    // Sculpted pelvis/hips
    const hips = buildLoftGeo([
      { y: -0.12, rx: 0.001, rz: 0.001 },
      { y: -0.10, rx: 0.185, rz: 0.125 },
      { y: 0.00, rx: 0.208, rz: 0.138 },
      { y: 0.10, rx: 0.194, rz: 0.130 },
      { y: 0.12, rx: 0.001, rz: 0.001 }
    ], 16, 2, 1);

    const belt = new THREE.CylinderGeometry(0.205, 0.208, 0.055, 16);
    belt.scale(1.0, 1.0, 0.68);
    const buckle = new THREE.BoxGeometry(0.075, 0.060, 0.025);
    buckle.translate(0, 0, 0.138);

    // Sculpted anatomical legs (thigh with quad taper, calf with gastrocnemius curve, contoured shoe/boot)
    const thigh = buildLoftGeo([
      { y: -0.42, rx: 0.001, rz: 0.001 },
      { y: -0.40, rx: 0.068, rz: 0.072 }, // knee
      { y: -0.22, rx: 0.088, rz: 0.094, oz: 0.008 }, // mid quad
      { y: -0.02, rx: 0.100, rz: 0.104 }, // upper thigh
      { y: 0.04, rx: 0.075, rz: 0.078 },  // hip joint ball
      { y: 0.06, rx: 0.001, rz: 0.001 }
    ], 14, 1, 1.4);

    const calf = buildLoftGeo([
      { y: -0.40, rx: 0.001, rz: 0.001 },
      { y: -0.38, rx: 0.048, rz: 0.052 }, // ankle
      { y: -0.17, rx: 0.068, rz: 0.076, oz: -0.010 }, // gastrocnemius calf
      { y: -0.02, rx: 0.066, rz: 0.070 }, // knee cap
      { y: 0.03, rx: 0.052, rz: 0.054 },
      { y: 0.04, rx: 0.001, rz: 0.001 }
    ], 14, 1, 1.4);

    // Contoured sneaker / combat boot
    const bootUpper = buildLoftGeo([
      { y: -0.06, rx: 0.001, rz: 0.001 },
      { y: -0.05, rx: 0.066, rz: 0.135, oz: 0.048 }, // sole perimeter
      { y: 0.00, rx: 0.064, rz: 0.128, oz: 0.044 },  // vamp
      { y: 0.055, rx: 0.056, rz: 0.072, oz: 0.005 }, // ankle collar
      { y: 0.095, rx: 0.054, rz: 0.060, oz: 0.0 },
      { y: 0.105, rx: 0.001, rz: 0.001 }
    ], 14, 1, 1);

    // Sculpted anatomical arms (rounded deltoid + bicep, tapered forearm, articulated fist)
    const bicep = buildLoftGeo([
      { y: -0.30, rx: 0.001, rz: 0.001 },
      { y: -0.28, rx: 0.056, rz: 0.058 }, // elbow
      { y: -0.14, rx: 0.068, rz: 0.072 }, // bicep bulge
      { y: -0.01, rx: 0.078, rz: 0.080 }, // deltoid shoulder cap
      { y: 0.05, rx: 0.060, rz: 0.062 },
      { y: 0.07, rx: 0.001, rz: 0.001 }
    ], 12, 1, 1.2);

    const forearm = buildLoftGeo([
      { y: -0.27, rx: 0.001, rz: 0.001 },
      { y: -0.26, rx: 0.044, rz: 0.040 }, // wrist
      { y: -0.10, rx: 0.060, rz: 0.062 }, // forearm muscle
      { y: 0.01, rx: 0.056, rz: 0.058 },  // elbow
      { y: 0.04, rx: 0.001, rz: 0.001 }
    ], 12, 1, 1.2);

    // Sculpted fist / hand (knuckle ridge + thumb — zero giant Minecraft cube!)
    const palm = new THREE.SphereGeometry(0.054, 10, 8);
    palm.scale(0.88, 1.15, 1.05);
    const thumbBall = new THREE.SphereGeometry(0.026, 8, 6);
    thumbBall.scale(0.85, 1.35, 0.9);
    thumbBall.translate(0.040, 0.005, 0.028);
    const fist = mergeSimpleGeos([palm, thumbBall]);

    // Neck cylinder
    const neck = new THREE.CylinderGeometry(0.056, 0.068, 0.13, 12);

    // Realistic spherical eyes + irises + contoured brows
    const eye = new THREE.SphereGeometry(0.017, 10, 8);
    eye.scale(1.1, 0.78, 0.6);
    const pupil = new THREE.SphereGeometry(0.0095, 8, 6);
    pupil.scale(1.0, 1.0, 0.6);
    const brow = new THREE.BoxGeometry(0.046, 0.011, 0.016);

    // Organic curved sharp obsidian Alien dorsal blades (tapered spikes — NO cartoon lollipop balls!)
    const spineCurveL = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.04, 0, 0),
      new THREE.Vector3(-0.11, 0.11, -0.07),
      new THREE.Vector3(-0.18, 0.24, -0.12),
      new THREE.Vector3(-0.21, 0.34, -0.08)
    ]);
    const spineCurveR = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.04, 0, 0),
      new THREE.Vector3(0.11, 0.11, -0.07),
      new THREE.Vector3(0.18, 0.24, -0.12),
      new THREE.Vector3(0.21, 0.34, -0.08)
    ]);
    const spikeL = new THREE.ConeGeometry(0.024, 0.12, 8);
    spikeL.rotateZ(0.28); spikeL.rotateX(0.32); spikeL.translate(-0.22, 0.39, -0.06);
    const spikeR = new THREE.ConeGeometry(0.024, 0.12, 8);
    spikeR.rotateZ(-0.28); spikeR.rotateX(0.32); spikeR.translate(0.22, 0.39, -0.06);
    const alienSpines = mergeSimpleGeos([
      new THREE.TubeGeometry(spineCurveL, 10, 0.022, 7, false),
      new THREE.TubeGeometry(spineCurveR, 10, 0.022, 7, false),
      spikeL,
      spikeR
    ]);
    const alienBioTip = new THREE.ConeGeometry(0.011, 0.045, 7);

    const earNode = new THREE.CylinderGeometry(0.014, 0.018, 0.09, 8);
    const earLight = new THREE.SphereGeometry(0.016, 8, 6);
    const wristBand = new THREE.CylinderGeometry(0.050, 0.050, 0.045, 10);

    // Soft radial contact shadow under feet (real AO circle, never hard flat black disc!)
    const shCanvas = document.createElement('canvas');
    shCanvas.width = 64; shCanvas.height = 64;
    const shCtx = shCanvas.getContext('2d');
    const shGrad = shCtx.createRadialGradient(32, 32, 4, 32, 32, 30);
    shGrad.addColorStop(0, 'rgba(0,0,0,0.58)');
    shGrad.addColorStop(0.55, 'rgba(0,0,0,0.26)');
    shGrad.addColorStop(1, 'rgba(0,0,0,0.0)');
    shCtx.fillStyle = shGrad;
    shCtx.fillRect(0, 0, 64, 64);
    const shadowTex = new THREE.CanvasTexture(shCanvas);

    _charGeos = {
      humanHead, robotHead, robotVisor, alienCrest,
      hairShort, hairBeanie, hairLong,
      hairAfro, hairFlowing, hairPonytail, hairLocs, hairSpiky, hairHeadwrap,
      humanTorso, robotTorso, robotCore,
      hips, belt, buckle,
      thigh, calf, boot: bootUpper,
      bicep, forearm, fist, neck,
      eye, pupil, brow,
      alienSpines, alienBioTip,
      earNode, earLight, wristBand,
      shadow: new THREE.CircleGeometry(0.54, 18),
      shadowTex
    };
    return _charGeos;
  }

  let _charPbrTex = null;
  function getCharacterPbrTextures() {
    if (_charPbrTex) return _charPbrTex;
    _charPbrTex = {
      fabricDiff: loadTex('fabric_weave_diff.webp', { srgb: true }),
      fabricNorm: isReducedPbr() ? null : loadTex('fabric_weave_norm.webp', { srgb: false }),
      fabricRough: isReducedPbr() ? null : loadTex('fabric_weave_rough.webp', { srgb: false }),
      metalDiff: loadTex('robot_titanium_diff.webp', { srgb: true }),
      metalNorm: isReducedPbr() ? null : loadTex('robot_metal_norm.webp', { srgb: false }),
      metalRough: isReducedPbr() ? null : loadTex('robot_metal_rough.webp', { srgb: false }),
      leatherDiff: loadTex('tactical_leather_diff.webp', { srgb: true }),
      leatherNorm: isReducedPbr() ? null : loadTex('tactical_leather_norm.webp', { srgb: false }),
      leatherRough: isReducedPbr() ? null : loadTex('tactical_leather_rough.webp', { srgb: false }),
      skinDiff: loadTex('human_face_detail.webp', { srgb: true }),
      skinNorm: isReducedPbr() ? null : loadTex('skin_norm.webp', { srgb: false }),
      alienDiff: loadTex('alien_chitin_diff.webp', { srgb: true }),
      alienNorm: isReducedPbr() ? null : loadTex('alien_chitin_norm.webp', { srgb: false }),
      alienRough: isReducedPbr() ? null : loadTex('alien_chitin_rough.webp', { srgb: false })
    };
    return _charPbrTex;
  }

  // ---------- 6. Sculpted First-Person Tactical Combat Gauntlets (Replaces Marshmallow Mittens!) ----------
  function buildRealisticArmMesh(isLeft, VM_MATS) {
    const tex = getCharacterPbrTextures();
    const arm = new THREE.Group();
    arm.rotation.order = 'YXZ';

    const sleeveMat = new THREE.MeshStandardMaterial({
      color: 0x242b38,
      map: tex.fabricDiff,
      normalMap: tex.fabricNorm,
      normalScale: new THREE.Vector2(0.8, 0.8),
      roughnessMap: tex.fabricRough,
      roughness: 0.88,
      metalness: 0.04,
      envMapIntensity: 0.35
    });
    const leatherMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: tex.leatherDiff,
      normalMap: tex.leatherNorm,
      normalScale: new THREE.Vector2(1.0, 1.0),
      roughnessMap: tex.leatherRough,
      roughness: 0.72,
      metalness: 0.08,
      envMapIntensity: 0.65
    });
    const steelPlateMat = new THREE.MeshStandardMaterial({
      color: 0x8a95a5,
      map: tex.metalDiff,
      normalMap: tex.metalNorm,
      normalScale: new THREE.Vector2(0.9, 0.9),
      roughnessMap: tex.metalRough,
      roughness: 0.42,
      metalness: 0.85,
      envMapIntensity: 1.15
    });
    const carbonTrimMat = new THREE.MeshStandardMaterial({
      color: 0xb91c1c,
      roughness: 0.36,
      metalness: 0.45,
      envMapIntensity: 0.8
    });

    // Tapered anatomical forearm + upper-arm sleeve extending all the way back to shoulder
    // so wide-FOV / outstretched Sky Flight poses never clip into floating disembodied hands!
    const forearmGeo = buildLoftGeo([
      { y: -0.32, rx: 0.044, rz: 0.040 }, // wrist
      { y: -0.14, rx: 0.058, rz: 0.054 }, // mid forearm
      { y: 0.06, rx: 0.068, rz: 0.064 },  // elbow
      { y: 0.38, rx: 0.076, rz: 0.072 }   // upper arm / shoulder anchor
    ], 14, 2, 2);
    forearmGeo.rotateX(Math.PI / 2);
    const forearmMesh = new THREE.Mesh(forearmGeo, sleeveMat);
    arm.add(forearmMesh);

    // Tactical molded forearm guard + crimson Canadian Defender piping
    const bracerPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.046, 0.24, 12, 1, false, -0.9, 1.8), steelPlateMat);
    bracerPlate.rotation.x = Math.PI / 2;
    bracerPlate.position.set(0, 0.012, -0.17);
    arm.add(bracerPlate);

    const accentStripe = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.010, 0.21), carbonTrimMat);
    accentStripe.position.set(0, 0.063, -0.17);
    arm.add(accentStripe);

    // Velcro leather wrist cuff & matte buckle
    const wristCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.049, 0.048, 0.065, 14), leatherMat);
    wristCuff.rotation.x = Math.PI / 2;
    wristCuff.position.set(0, 0.0, -0.31);
    arm.add(wristCuff);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.014, 0.032), steelPlateMat);
    buckle.position.set(0, 0.048, -0.31);
    arm.add(buckle);

    // Sculpted ergonomic tactical combat glove (flattened dorsal hand + 4 tight curled fingers + folded thumb!)
    const fist = new THREE.Group();
    fist.position.set(0, -0.008, -0.39);
    arm.add(fist);

    // Flattened metacarpal hand block (anatomical boxing/tactical glove silhouette, never a bowling ball!)
    const palmGeo = buildLoftGeo([
      { y: -0.052, rx: 0.001, rz: 0.001 },
      { y: -0.046, rx: 0.052, rz: 0.040 }, // wrist base
      { y: 0.00, rx: 0.060, rz: 0.044 },   // mid back-of-hand
      { y: 0.048, rx: 0.058, rz: 0.040 },  // knuckle ridge
      { y: 0.066, rx: 0.046, rz: 0.032 },  // curled finger front
      { y: 0.072, rx: 0.001, rz: 0.001 }
    ], 14, 1.5, 1.5);
    palmGeo.rotateX(-Math.PI / 2);
    fist.add(new THREE.Mesh(palmGeo, leatherMat));

    // Four tight, sculpted curled leather fingers across the front knuckle ridge + brushed titanium knuckle armor!
    const sign = isLeft ? -1 : 1;
    const fingerSpecs = [
      [-0.039 * sign, -0.008, -0.064, 0.0145, 0.048], // index
      [-0.013 * sign, -0.006, -0.068, 0.0152, 0.052], // middle
      [0.013 * sign, -0.008, -0.065, 0.0145, 0.048],  // ring
      [0.037 * sign, -0.012, -0.058, 0.0130, 0.042]   // pinky
    ];
    fingerSpecs.forEach(([fx, fy, fz, fr, fl]) => {
      const fGeo = new THREE.CylinderGeometry(fr * 0.90, fr, fl, 10);
      fGeo.rotateX(0.18);
      const fm = new THREE.Mesh(fGeo, leatherMat);
      fm.position.set(fx, fy, fz);
      fist.add(fm);

      // Molded carbon-titanium knuckle ridge dome
      const kDome = new THREE.Mesh(new THREE.SphereGeometry(fr * 1.18, 10, 8), steelPlateMat);
      kDome.scale.set(1.05, 0.72, 0.95);
      kDome.position.set(fx, 0.025, -0.044);
      fist.add(kDome);
    });

    // Sleek contoured titanium knuckle guard bar + subtle glowing superhero energy vents!
    const knBridge = new THREE.Mesh(new THREE.BoxGeometry(0.102, 0.018, 0.030), steelPlateMat);
    knBridge.position.set(0, 0.024, -0.040);
    fist.add(knBridge);

    const energyVentMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false });
    const ventBar = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.006, 0.008), energyVentMat);
    ventBar.position.set(0, 0.032, -0.032);
    fist.add(ventBar);
    const bracerVent = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.008, 0.16), energyVentMat);
    bracerVent.position.set(0, 0.066, -0.17);
    arm.add(bracerVent);
    arm.userData.energyVentMat = energyVentMat;

    // Ergonomically folded thumb pressed tightly along the lower-inner side of the fist (zero sticking-out spout!)
    const thumbGeo = buildLoftGeo([
      { y: -0.034, rx: 0.001, rz: 0.001 },
      { y: -0.030, rx: 0.021, rz: 0.018 },
      { y: 0.005, rx: 0.018, rz: 0.016 },
      { y: 0.036, rx: 0.014, rz: 0.013 },
      { y: 0.044, rx: 0.001, rz: 0.001 }
    ], 10, 1, 1);
    thumbGeo.rotateX(-Math.PI / 2);
    const thumbMesh = new THREE.Mesh(thumbGeo, leatherMat);
    thumbMesh.position.set(-sign * 0.056, -0.018, -0.030);
    thumbMesh.rotation.set(0.14, sign * 0.34, 0);
    fist.add(thumbMesh);

    // Optional Brass Knuckle Spikes (for Brass Knuckles weapon upgrade!)
    const brass = new THREE.Group();
    const spikeGeo = new THREE.ConeGeometry(0.011, 0.036, 8);
    const bMat = (VM_MATS && VM_MATS.brass) || steelPlateMat;
    [-0.042, -0.014, 0.014, 0.040].forEach((x) => {
      const sp = new THREE.Mesh(spikeGeo, bMat);
      sp.rotation.x = -Math.PI / 2;
      sp.position.set(x * sign, 0.028, -0.072);
      brass.add(sp);
    });
    brass.visible = false;
    fist.add(brass);
    arm.userData.brass = brass;
    arm.userData.skinMats = {
      sleeveMat,
      leatherMat,
      steelPlateMat,
      carbonTrimMat,
      energyVentMat
    };
    return arm;
  }

  // ---------- 7. Stylized Masked Toronto Superhero HUD Portrait (Synced with Custom Painted Skin!) ----------
  function drawTacticalPortrait(ctx, expr, isBerserk, health, lookOffset) {
    ctx.imageSmoothingEnabled = true;
    const W = 72, H = 72;
    const skin = window.FOD_CUSTOM_SKIN || null;
    const capeCol = isBerserk ? '#991b1b' : ((skin && skin.cape) || '#b91c1c');
    const suitCol = (skin && skin.suit) || '#0f172a';
    const maskCol = isBerserk ? '#7f1d1d' : ((skin && skin.mask) || '#0f172a');
    const emblemCol = (skin && skin.emblem) || '#eab308';
    const visorCol = isBerserk ? '#ff3b30' : ((skin && skin.visor) || '#38bdf8');
    const accent = isBerserk ? '#f43f5e' : (health < 35 ? '#f59e0b' : visorCol);
    const bg = ctx.createRadialGradient(36, 26, 6, 36, 36, 48);
    bg.addColorStop(0, isBerserk ? '#450a14' : '#1b1024');
    bg.addColorStop(1, '#070a12');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle heroic aura & scanline accent
    ctx.strokeStyle = isBerserk ? 'rgba(244,63,94,0.22)' : 'rgba(248,113,113,0.16)';
    ctx.lineWidth = 1;
    for (let y = 10; y < H; y += 10) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Flowing hero cape shoulders behind armor
    ctx.fillStyle = capeCol;
    ctx.beginPath();
    ctx.moveTo(2, H); ctx.quadraticCurveTo(10, 48, 22, 48);
    ctx.lineTo(50, 48); ctx.quadraticCurveTo(62, 48, 70, H);
    ctx.closePath();
    ctx.fill();

    // Armored hero chest & shoulder pauldrons
    ctx.fillStyle = suitCol;
    ctx.beginPath();
    ctx.moveTo(10, H); ctx.quadraticCurveTo(18, 52, 27, 50);
    ctx.lineTo(45, 50); ctx.quadraticCurveTo(54, 52, 62, H);
    ctx.closePath();
    ctx.fill();
    // Brushed collar clasps & diamond chest crest
    ctx.fillStyle = emblemCol;
    ctx.beginPath(); ctx.arc(23, 55, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(49, 55, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(36, 56); ctx.lineTo(42, 63); ctx.lineTo(36, 70); ctx.lineTo(30, 63);
    ctx.closePath();
    ctx.fill();

    // Neck & strong heroic jawline (dynamically shaded from custom skinTone & morphed by faceShape!)
    const baseSkinHex = (skin && skin.skinTone) || '#c78c62';
    const parseRgb = (hex) => {
      const h = String(hex || '#c78c62').replace('#', '');
      const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16) || 0xc78c62;
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    };
    const toCss = (r, g, b) => `rgb(${Math.max(0, Math.min(255, Math.round(r)))},${Math.max(0, Math.min(255, Math.round(g)))},${Math.max(0, Math.min(255, Math.round(b)))})`;
    const [sr, sg, sb] = parseRgb(baseSkinHex);
    const skinHi = toCss(sr + (255 - sr) * 0.24, sg + (245 - sg) * 0.20, sb + (235 - sb) * 0.16);
    const skinMid = toCss(sr, sg, sb);
    const skinLo = toCss(sr * 0.60, sg * 0.56, sb * 0.54);
    const hairCol = (skin && skin.hairColor) || '#18181b';
    const hairStyle = (skin && skin.hairStyle) || 'short';
    const faceShape = (skin && skin.faceShape) || 'oval';

    // Back-layer hair silhouettes drawn behind face/shoulders (long, afro, locs, bob, ponytail)
    ctx.fillStyle = hairCol;
    if (hairStyle === 'afro') {
      ctx.beginPath(); ctx.arc(36, 23, 19.5, 0, Math.PI * 2); ctx.fill();
    } else if (hairStyle === 'long') {
      ctx.beginPath();
      ctx.moveTo(16, 24); ctx.quadraticCurveTo(15, 9, 36, 9); ctx.quadraticCurveTo(57, 9, 56, 24);
      ctx.lineTo(58, 54); ctx.lineTo(14, 54); ctx.closePath(); ctx.fill();
    } else if (hairStyle === 'locs') {
      for (const lxOff of [-16, -12.5, 12.5, 16]) {
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(36 + lxOff - 2.2, 22, 4.4, 29, 2.2) : ctx.rect(36 + lxOff - 2.2, 22, 4.4, 29);
        ctx.fill();
      }
    } else if (hairStyle === 'bob') {
      ctx.beginPath();
      ctx.moveTo(17, 25); ctx.quadraticCurveTo(17, 10, 36, 10); ctx.quadraticCurveTo(55, 10, 55, 25);
      ctx.quadraticCurveTo(55, 43, 47, 45); ctx.lineTo(25, 45); ctx.quadraticCurveTo(17, 43, 17, 25);
      ctx.closePath(); ctx.fill();
    } else if (hairStyle === 'ponytail') {
      ctx.beginPath(); ctx.arc(36, 9.5, 7.5, 0, Math.PI * 2); ctx.fill();
    }

    ctx.fillStyle = skinLo;
    ctx.fillRect(30, 43, 12, 11);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(30, 43, 12, 4.5);

    const wScale = faceShape === 'broad' ? 1.10 : (faceShape === 'angular' ? 0.93 : (faceShape === 'soft' ? 0.97 : 1.0));
    const jawY = faceShape === 'angular' ? 49.2 : (faceShape === 'compact' ? 46.8 : 48.0);
    const cheekW = 14.0 * wScale;
    const jawW = (faceShape === 'broad' ? 11.5 : (faceShape === 'angular' ? 7.8 : (faceShape === 'soft' ? 10.2 : 9.0)));

    const faceG = ctx.createRadialGradient(32, 27, 4, 36, 31, 22);
    faceG.addColorStop(0, skinHi);
    faceG.addColorStop(0.68, skinMid);
    faceG.addColorStop(1, skinLo);
    ctx.fillStyle = faceG;
    ctx.beginPath();
    ctx.moveTo(36 - cheekW, 22);
    ctx.lineTo(36 + cheekW, 22);
    ctx.lineTo(36 + cheekW * 0.95, 36);
    ctx.quadraticCurveTo(36 + jawW, jawY - 1, 36, jawY);
    ctx.quadraticCurveTo(36 - jawW, jawY - 1, 36 - cheekW * 0.95, 36);
    ctx.closePath();
    ctx.fill();

    // Front-layer hair crown (skipped cleanly for 'bald' / 'shaved'!)
    if (hairStyle !== 'bald' && hairStyle !== 'shaved') {
      ctx.fillStyle = hairCol;
      ctx.beginPath();
      if (hairStyle === 'spiky') {
        ctx.moveTo(19, 25);
        ctx.lineTo(18, 14); ctx.lineTo(25, 16);
        ctx.lineTo(28, 7); ctx.lineTo(34, 14);
        ctx.lineTo(38, 5.5); ctx.lineTo(43, 14);
        ctx.lineTo(49, 8.5); ctx.lineTo(50, 17);
        ctx.lineTo(55, 15); ctx.lineTo(53, 25);
        ctx.lineTo(48, 21); ctx.quadraticCurveTo(36, 15, 24, 21);
      } else {
        ctx.moveTo(19, 26);
        ctx.quadraticCurveTo(18, 10, 36, 9.5);
        ctx.quadraticCurveTo(54, 10, 53, 26);
        ctx.lineTo(48, 21.5);
        ctx.quadraticCurveTo(36, 15.5, 24, 21.5);
      }
      ctx.closePath();
      ctx.fill();
    }
    // Hero crown rim light
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(36, 22, hairStyle === 'afro' ? 19.2 : 15.2, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();

    const showMask = !skin || (skin.showMask !== false);
    const lx = lookOffset * 0.45;
    if (showMask) {
      // Iconic Winged Superhero Domino Mask!
      ctx.fillStyle = maskCol;
      ctx.beginPath();
      ctx.moveTo(18, 24);
      ctx.lineTo(31, 26); ctx.lineTo(36, 29); ctx.lineTo(41, 26);
      ctx.lineTo(54, 24);
      ctx.lineTo(51, 33);
      ctx.lineTo(41, 34); ctx.lineTo(36, 32); ctx.lineTo(31, 34);
      ctx.lineTo(21, 33);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Glowing Determined Superhero Mask Eyes!
      ctx.save();
      ctx.fillStyle = visorCol;
      ctx.shadowColor = accent;
      ctx.shadowBlur = 7;
      // Left angled hero lens
      ctx.beginPath();
      ctx.moveTo(23.5 + lx, 28.2); ctx.lineTo(31.5 + lx, 29.8);
      ctx.lineTo(30.5 + lx, 32.0); ctx.lineTo(24.2 + lx, 31.0);
      ctx.closePath(); ctx.fill();
      // Right angled hero lens
      ctx.beginPath();
      ctx.moveTo(48.5 + lx, 28.2); ctx.lineTo(40.5 + lx, 29.8);
      ctx.lineTo(41.5 + lx, 32.0); ctx.lineTo(47.8 + lx, 31.0);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    } else {
      // Unmasked Hero Look: Expressive Brows + Natural Eyes (with glowing Berserk aura when enraged!)
      ctx.strokeStyle = hairCol;
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(23.5, 26.2); ctx.quadraticCurveTo(27.5, 24.8, 31.8, 26.6);
      ctx.moveTo(48.5, 26.2); ctx.quadraticCurveTo(44.5, 24.8, 40.2, 26.6);
      ctx.stroke();

      [27.8, 44.2].forEach((ex) => {
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.ellipse(ex, 29.8, 4.1, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(30,20,16,0.45)';
        ctx.lineWidth = 0.8;
        ctx.stroke();

        ctx.fillStyle = isBerserk ? '#ff3b30' : '#1e1b18';
        ctx.beginPath();
        ctx.arc(ex + lx * 0.7, 29.9, 1.85, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex + lx * 0.7 - 0.55, 29.2, 0.65, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Sculpted nose shadow & fierce expression
    ctx.strokeStyle = 'rgba(65,34,18,0.5)';
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(36, 33); ctx.lineTo(35, 37.5); ctx.lineTo(38, 38); ctx.stroke();

    ctx.strokeStyle = '#5c2d1a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    if (expr === 'grin' || isBerserk) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(30, 40.5, 12, 3.2);
      ctx.strokeRect(30, 40.5, 12, 3.2);
    } else if (expr === 'hurt') {
      ctx.fillStyle = '#450a0a';
      ctx.beginPath(); ctx.ellipse(36, 42, 4.2, 2.8, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.moveTo(31, 42); ctx.quadraticCurveTo(36, 41, 41, 41.5); ctx.stroke();
    }

    // Subtle battle scuff when low HP
    if (health < 50) {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(43, 36); ctx.lineTo(47, 39.5); ctx.stroke();
    }
  }

  // ---------- 8. Compact Tactical Micro-Nameplate (Kills Giant Cartoon Neon Billboards!) ----------
  function drawTacticalNameplate(npCtx, W, H, kind, hp, maxHp, isStaggered, isUnmasked) {
    npCtx.clearRect(0, 0, W, H);
    const padX = 24, padY = 18;
    const bw = W - padX * 2, bh = H - padY * 2;
    npCtx.fillStyle = 'rgba(10, 14, 22, 0.78)';
    if (npCtx.roundRect) {
      npCtx.beginPath();
      npCtx.roundRect(padX, padY, bw, bh, 12);
      npCtx.fill();
    } else {
      npCtx.fillRect(padX, padY, bw, bh);
    }

    let accent = '#ef4444';
    let label = 'ROGUE ROBOT';
    if (isStaggered) {
      accent = '#facc15';
      label = 'STUNNED!';
    } else if (kind === 'hero') {
      accent = '#38bdf8';
      label = '★ SUPERHERO';
    } else if (kind === 'boss') {
      accent = '#f59e0b';
      label = 'CITY BOSS';
    } else if (kind === 'distressed') {
      accent = '#fb923c';
      label = 'HELP!!';
    } else if (kind === 'saved') {
      accent = '#34d399';
      label = 'SAVED! THANKS!';
    } else if (kind === 'civilian') {
      accent = '#22c55e';
      label = 'CITIZEN';
    } else if (kind === 'snatcher') {
      accent = isUnmasked ? '#f43f5e' : '#a855f7';
      label = isUnmasked ? 'ALIEN HOSTILE' : 'SUSPECT';
    }

    npCtx.lineWidth = 3;
    npCtx.strokeStyle = accent;
    npCtx.stroke();

    npCtx.font = '700 22px system-ui, -apple-system, sans-serif';
    npCtx.fillStyle = '#e2e8f0';
    npCtx.textAlign = 'left';
    npCtx.fillText(label, padX + 18, padY + 32);

    // Status dot
    npCtx.fillStyle = accent;
    npCtx.beginPath();
    npCtx.arc(W - padX - 20, padY + 24, 7, 0, Math.PI * 2);
    npCtx.fill();

    // Sleek health bar
    const barX = padX + 18, barY = padY + 46, barW = bw - 36, barH = 14;
    npCtx.fillStyle = 'rgba(255,255,255,0.12)';
    npCtx.fillRect(barX, barY, barW, barH);
    const pct = maxHp > 0 ? Math.max(0, Math.min(1, hp / maxHp)) : 0;
    if (pct > 0) {
      npCtx.fillStyle = accent;
      npCtx.fillRect(barX, barY, Math.max(4, barW * pct), barH);
    }
  }

  // ---------- 9. Iconic Downtown Toronto Street Furniture (Bike Share Orange Docks + Astral Bins) ----------
  function buildTorontoStreetProps(scene, bikeSpots, binSpots) {
    if (!scene) return;
    const dummy = new THREE.Object3D();

    // 1. Toronto Grey Astral Triple-Slot Waste/Recycling/Organics Bins (2 instanced meshes)
    const maxBins = isLiteHW() ? Math.min(20, (binSpots || []).length) : Math.min(48, (binSpots || []).length);
    if (maxBins > 0) {
      const bodyGeo = new THREE.BoxGeometry(0.96, 1.18, 0.56);
      bodyGeo.translate(0, 0.59, 0);
      const hoodGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.96, 10, 1, false, 0, Math.PI);
      hoodGeo.rotateZ(Math.PI / 2);
      hoodGeo.translate(0, 1.18, 0);
      const binGeo = mergeSimpleGeos([bodyGeo, hoodGeo]);
      const binMat = new THREE.MeshStandardMaterial({ color: 0x3f4752, roughness: 0.45, metalness: 0.55, envMapIntensity: 0.7 });
      const binInst = new THREE.InstancedMesh(binGeo, binMat, maxBins);

      // Colored sorting mouth strip (blue recycling / green organics / charcoal waste)
      const trimGeo = new THREE.BoxGeometry(0.84, 0.16, 0.59);
      trimGeo.translate(0, 0.96, 0);
      const trimMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35, metalness: 0.2 });
      const trimInst = new THREE.InstancedMesh(trimGeo, trimMat, maxBins);

      for (let i = 0; i < maxBins; i++) {
        const sp = binSpots[i];
        dummy.position.set(sp.x, 0, sp.z);
        dummy.rotation.set(0, sp.ang || 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        binInst.setMatrixAt(i, dummy.matrix);
        trimInst.setMatrixAt(i, dummy.matrix);
      }
      scene.add(binInst, trimInst);
    }

    // 2. Bike Share Toronto Tangerine-Orange Docking Stations (2 instanced meshes: charcoal rack/kiosk + orange bikes)
    const maxBikes = isLiteHW() ? Math.min(10, (bikeSpots || []).length) : Math.min(22, (bikeSpots || []).length);
    if (maxBikes > 0) {
      const baseParts = [];
      const plate = new THREE.BoxGeometry(3.6, 0.08, 0.75);
      plate.translate(0, 0.04, 0);
      baseParts.push(plate);
      const kiosk = new THREE.BoxGeometry(0.46, 1.92, 0.32);
      kiosk.translate(-1.55, 0.96, 0);
      baseParts.push(kiosk);
      for (let k = 0; k < 4; k++) {
        const dock = new THREE.BoxGeometry(0.18, 0.62, 0.24);
        dock.translate(-0.75 + k * 0.72, 0.34, 0);
        baseParts.push(dock);
        // Dark rubber wheels per docked bike
        const w1 = new THREE.CylinderGeometry(0.28, 0.28, 0.06, 10);
        w1.rotateZ(Math.PI / 2);
        w1.translate(-0.75 + k * 0.72, 0.32, 0.35);
        baseParts.push(w1);
        const w2 = new THREE.CylinderGeometry(0.28, 0.28, 0.06, 10);
        w2.rotateZ(Math.PI / 2);
        w2.translate(-0.75 + k * 0.72, 0.32, 1.15);
        baseParts.push(w2);
      }
      const rackGeo = mergeSimpleGeos(baseParts);
      const rackMat = new THREE.MeshStandardMaterial({ color: 0x1e242c, roughness: 0.42, metalness: 0.62, envMapIntensity: 0.65 });
      const rackInst = new THREE.InstancedMesh(rackGeo, rackMat, maxBikes);

      // Iconic Bike Share Toronto Tangerine-Orange frames, baskets & kiosk cap!
      const orangeParts = [];
      const kioskHeader = new THREE.BoxGeometry(0.48, 0.34, 0.35);
      kioskHeader.translate(-1.55, 1.72, 0);
      orangeParts.push(kioskHeader);
      for (let k = 0; k < 4; k++) {
        const bx = -0.75 + k * 0.72;
        const frame = new THREE.BoxGeometry(0.07, 0.34, 0.88);
        frame.translate(bx, 0.62, 0.75);
        orangeParts.push(frame);
        const basket = new THREE.BoxGeometry(0.32, 0.22, 0.26);
        basket.translate(bx, 0.90, 0.34);
        orangeParts.push(basket);
        const bar = new THREE.BoxGeometry(0.46, 0.05, 0.05);
        bar.translate(bx, 0.98, 0.48);
        orangeParts.push(bar);
      }
      const orangeGeo = mergeSimpleGeos(orangeParts);
      const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.32, metalness: 0.30, envMapIntensity: 0.85 });
      const orangeInst = new THREE.InstancedMesh(orangeGeo, orangeMat, maxBikes);

      for (let i = 0; i < maxBikes; i++) {
        const sp = bikeSpots[i];
        dummy.position.set(sp.x, 0, sp.z);
        dummy.rotation.set(0, sp.ang || 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        rackInst.setMatrixAt(i, dummy.matrix);
        orangeInst.setMatrixAt(i, dummy.matrix);
      }
      scene.add(rackInst, orangeInst);
    }
  }

  window.FOD2_PBR = {
    version: '2.2.0',
    loadTex,
    loadEquirectSkyTex,
    applyPhotographicEnvMap,
    attachInteriorMapping,
    setTimeOfDay,
    setWindTime,
    makePbrFacadeMaterial,
    makePbrStorefrontMaterial,
    makePbrGroundMaterial,
    buildRealisticTreeResources,
    buildRealisticWillowResources,
    buildRealisticPineResources,
    buildRealisticShrubResources,
    getFoliageResources,
    addRealisticFoliage,
    addRealisticParkTrees,
    buildTorontoStreetProps,
    getCharacterGeos,
    getCharacterPbrTextures,
    buildRealisticArmMesh,
    drawTacticalPortrait,
    drawTacticalNameplate
  };
})();
