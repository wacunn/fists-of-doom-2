// ============================================================================
// CNE F1 STREET GRAND PRIX RACING MODE — FISTS OF DOOM 2: TORONTO
// ----------------------------------------------------------------------------
// - Permanent 3D CNE Race Director NPC & Checkered Start/Finish Gantry at
//   Princes' Gates (Exhibition Place, [-1607.5, 320] -> [-1620, 320]).
// - Procedural Multi-Turn Toronto Street Circuit Generator (6–12 real street
//   turns across Downtown Toronto, verified 100% obstacle-free via canMoveTo,
//   always finishing westbound through Princes' Gates at the CNE!).
// - Full Instanced F1 Concrete Jersey Barriers, Catch-Fences, Red/White FIA
//   Rumble Kerbs, and Glowing Neon Turn-Chevron Boards along both sides.
// - High-Detail First-Person Interior F1/GT Car Cockpit with physically
//   rotating 3D Steering Wheel, 10 LED RPM Shift Lights, Custom-Skin Gloved
//   Driver Hands, Live Digital Dashboard Cluster, & Wide Rear-View Radar Mirror.
// - 4 Rival Toronto Superhero Race Cars (HERO_ARCHETYPES) with visible 3D
//   Hero drivers, overhead nameplates, spline cornering AI, & kid-friendly
//   rubber-banding.
// ============================================================================
(function () {
  'use strict';

  const CNE_ARCH_X = -1620.0;
  const CNE_ARCH_Z = 320.0;
  const CNE_GANTRY_X = -1607.5;
  const CNE_GANTRY_Z = 320.0;
  const CNE_DIRECTOR_X = -1602.2;
  const CNE_DIRECTOR_Z = 327.6;
  const EYE_HEIGHT = 1.7;

  // ---------- rounded box helper (Three.js r128 safe, no CapsuleGeometry) ----------
  function roundedBoxGeo(w, h, d, r, seg) {
    seg = seg || 2;
    r = Math.min(r, w * 0.48, h * 0.48, d * 0.48);
    const g = new THREE.BoxGeometry(w, h, d, seg * 2, seg * 2, seg * 2);
    const p = g.attributes.position;
    const n = g.attributes.normal;
    const ix = w / 2 - r, iy = h / 2 - r, iz = d / 2 - r;
    const v = new THREE.Vector3(), c = new THREE.Vector3(), off = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      c.set(
        THREE.MathUtils.clamp(v.x, -ix, ix),
        THREE.MathUtils.clamp(v.y, -iy, iy),
        THREE.MathUtils.clamp(v.z, -iz, iz)
      );
      off.subVectors(v, c);
      if (off.lengthSq() < 1e-10) off.fromBufferAttribute(n, i);
      off.normalize();
      p.setXYZ(i, c.x + off.x * r, c.y + off.y * r, c.z + off.z * r);
      n.setXYZ(i, off.x, off.y, off.z);
    }
    return g;
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function normAngle(a) {
    return Math.atan2(Math.sin(a), Math.cos(a));
  }

  function ordinal(n) {
    if (n === 1) return '1ST';
    if (n === 2) return '2ND';
    if (n === 3) return '3RD';
    return n + 'TH';
  }

  function formatRaceTime(sec) {
    const s = Math.max(0, sec);
    const mins = Math.floor(s / 60);
    const rem = s - mins * 60;
    const whole = Math.floor(rem);
    const tenths = Math.floor((rem - whole) * 10);
    return (mins < 10 ? '0' + mins : '' + mins) + ':' +
      (whole < 10 ? '0' + whole : '' + whole) + '.' + tenths;
  }

  // ---------- Canvas Texture Builders ----------
  function makeCheckeredTexture(squaresX, squaresY, c1, c2) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const g = c.getContext('2d');
    const sw = c.width / squaresX;
    const sh = c.height / squaresY;
    for (let y = 0; y < squaresY; y++) {
      for (let x = 0; x < squaresX; x++) {
        g.fillStyle = ((x + y) & 1) ? (c2 || '#0f172a') : (c1 || '#f8fafc');
        g.fillRect(x * sw, y * sh, Math.ceil(sw), Math.ceil(sh));
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    return tex;
  }

  function makeBannerTexture(line1, line2, opts) {
    opts = opts || {};
    const c = document.createElement('canvas');
    c.width = opts.w || 1024;
    c.height = opts.h || 224;
    const g = c.getContext('2d');
    const W = c.width, H = c.height;

    // Rich dark motorsport carbon background
    const grad = g.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, opts.bg1 || '#090d16');
    grad.addColorStop(0.5, opts.bg2 || '#171f32');
    grad.addColorStop(1, opts.bg1 || '#090d16');
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);

    // Top & bottom checkered F1 racing trim strips
    const sq = 22;
    for (let x = 0; x < W; x += sq) {
      const odd = ((x / sq) | 0) & 1;
      g.fillStyle = odd ? '#f8fafc' : '#dc2626';
      g.fillRect(x, 0, sq, 16);
      g.fillStyle = odd ? '#dc2626' : '#f8fafc';
      g.fillRect(x, H - 16, sq, 16);
    }

    // Gold inner border
    g.strokeStyle = opts.border || '#facc15';
    g.lineWidth = 5;
    g.strokeRect(8, 20, W - 16, H - 40);

    // Main headline
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = opts.fg1 || '#ffffff';
    g.font = '900 ' + (opts.size1 || 58) + 'px "Chakra Petch", "Arial Black", Arial, sans-serif';
    g.shadowColor = 'rgba(220, 38, 38, 0.85)';
    g.shadowBlur = 14;
    g.fillText(line1, W / 2, line2 ? H * 0.41 : H * 0.5);

    if (line2) {
      g.shadowColor = 'rgba(0, 0, 0, 0.9)';
      g.shadowBlur = 8;
      g.fillStyle = opts.fg2 || '#fde047';
      g.font = '800 ' + (opts.size2 || 34) + 'px "Chakra Petch", Arial, sans-serif';
      g.fillText(line2, W / 2, H * 0.72);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  function makeChevronTexture(dir) {
    // dir: 'left' ('<<<') or 'right' ('>>>')
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#090d16';
    g.fillRect(0, 0, 256, 128);
    g.strokeStyle = '#facc15';
    g.lineWidth = 6;
    g.strokeRect(4, 4, 248, 120);

    // Draw 3 bold glowing neon chevrons
    for (let i = 0; i < 3; i++) {
      const cx = dir === 'right' ? (52 + i * 72) : (204 - i * 72);
      const s = dir === 'right' ? 1 : -1;
      g.fillStyle = i === 1 ? '#38bdf8' : '#facc15';
      g.beginPath();
      g.moveTo(cx - 24 * s, 18);
      g.lineTo(cx + 4 * s, 18);
      g.lineTo(cx + 30 * s, 64);
      g.lineTo(cx + 4 * s, 110);
      g.lineTo(cx - 24 * s, 110);
      g.lineTo(cx + 2 * s, 64);
      g.closePath();
      g.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  function makeNameplateSprite(text, accentHex) {
    const c = document.createElement('canvas');
    c.width = 768;
    c.height = 128;
    const g = c.getContext('2d');
    const col = '#' + new THREE.Color(accentHex || 0x38bdf8).getHexString();

    g.fillStyle = 'rgba(7, 11, 20, 0.90)';
    g.beginPath();
    if (g.roundRect) g.roundRect(16, 16, 736, 96, 22);
    else g.rect(16, 16, 736, 96);
    g.fill();

    g.strokeStyle = col;
    g.lineWidth = 6;
    g.stroke();

    let fontSize = 38;
    g.font = '900 ' + fontSize + 'px "Chakra Petch", Arial, sans-serif';
    while (g.measureText(text).width > 690 && fontSize > 20) {
      fontSize -= 2;
      g.font = '900 ' + fontSize + 'px "Chakra Petch", Arial, sans-serif';
    }
    g.fillStyle = '#ffffff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.shadowColor = col;
    g.shadowBlur = 10;
    g.fillText(text, 384, 64);

    const tex = new THREE.CanvasTexture(c);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true, depthWrite: false });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(4.1, 0.72, 1);
    return sp;
  }

  // ---------- Inject F1 HUD Overlay DOM & CSS ----------
  function ensureRaceHudDom() {
    if (document.getElementById('cne-f1-style')) return;
    const st = document.createElement('style');
    st.id = 'cne-f1-style';
    st.textContent = `
      #cne-f1-overlay {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 24;
        font-family: 'Chakra Petch', 'Segoe UI', Arial, sans-serif;
      }
      #cne-f1-overlay.hidden { display: none !important; }

      /* Top-Center F1 5-Light Start Gantry & Status Bar */
      .cne-f1-top-pod {
        position: absolute;
        top: 72px;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 5px;
      }
      .cne-f1-telemetry-strip {
        display: flex;
        align-items: center;
        gap: 12px;
        background: linear-gradient(180deg, rgba(9, 13, 24, 0.92), rgba(15, 23, 42, 0.88));
        border: 2px solid rgba(250, 204, 21, 0.75);
        border-radius: 11px;
        padding: 4px 14px;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.6);
        color: #f8fafc;
        font-weight: 800;
        font-size: 12.5px;
        letter-spacing: 0.8px;
        white-space: nowrap;
      }
      .cne-f1-pos-pill {
        background: linear-gradient(135deg, #dc2626, #991b1b);
        color: #fef08a;
        padding: 2px 9px;
        border-radius: 6px;
        font-size: 14px;
        font-weight: 900;
        border: 1px solid rgba(254, 240, 138, 0.6);
      }
      .cne-f1-prog-wrap {
        display: flex;
        align-items: center;
        gap: 7px;
      }
      .cne-f1-prog-bar {
        width: 100px;
        height: 7px;
        background: rgba(255, 255, 255, 0.16);
        border-radius: 5px;
        overflow: hidden;
      }
      .cne-f1-prog-fill {
        height: 100%;
        width: 0%;
        background: linear-gradient(90deg, #38bdf8, #facc15, #22c55e);
      }
      .cne-f1-controls-bar {
        background: rgba(9, 13, 22, 0.82);
        border: 1px solid rgba(148, 163, 184, 0.35);
        border-radius: 7px;
        padding: 2px 10px;
        font-size: 10px;
        font-weight: 700;
        color: #cbd5e1;
        letter-spacing: 0.4px;
        white-space: nowrap;
      }
      .cne-f1-controls-bar b { color: #fde08a; }

      /* 5 Red F1 Start Lights + Random Circuit Map Card during 3..2..1..GO! */
      .cne-f1-start-card {
        margin-top: 4px;
        background: linear-gradient(180deg, rgba(8, 11, 20, 0.95), rgba(15, 21, 36, 0.94));
        border: 2px solid #ef4444;
        border-radius: 16px;
        padding: 12px 20px 14px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        box-shadow: 0 18px 50px rgba(0, 0, 0, 0.82), 0 0 28px rgba(239, 68, 68, 0.35);
        transition: opacity 0.35s ease, transform 0.35s ease;
      }
      .cne-f1-start-card.fade-out {
        opacity: 0;
        transform: translateY(-16px) scale(0.96);
      }
      .cne-f1-lights-row {
        display: flex;
        gap: 12px;
        padding: 6px 14px;
        background: #05070c;
        border-radius: 10px;
        border: 1px solid rgba(148, 163, 184, 0.3);
      }
      .cne-f1-lamp {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background: #1e2430;
        border: 2px solid #334155;
        transition: background 0.08s, box-shadow 0.08s;
      }
      .cne-f1-lamp.red {
        background: #ff2a2a;
        border-color: #fecaca;
        box-shadow: 0 0 18px #ff2a2a, 0 0 6px #ffffff inset;
      }
      .cne-f1-lamp.green {
        background: #22c55e;
        border-color: #bbf7d0;
        box-shadow: 0 0 20px #22c55e, 0 0 6px #ffffff inset;
      }
      .cne-f1-count-text {
        font-size: 22px;
        font-weight: 900;
        letter-spacing: 1.6px;
        color: #fef08a;
        text-shadow: 0 0 14px rgba(250, 204, 21, 0.7);
      }
      .cne-f1-map-wrap {
        display: flex;
        align-items: center;
        gap: 14px;
      }
      #cne-f1-route-canvas {
        width: 210px;
        height: 126px;
        border-radius: 10px;
        background: #070b14;
        border: 1px solid rgba(56, 189, 248, 0.45);
      }
      .cne-f1-route-meta {
        display: flex;
        flex-direction: column;
        gap: 4px;
        max-width: 230px;
        text-align: left;
      }
      .cne-f1-route-title {
        font-size: 13px;
        font-weight: 900;
        color: #38bdf8;
        letter-spacing: 1px;
      }
      .cne-f1-route-streets {
        font-size: 11.5px;
        font-weight: 700;
        color: #e2e8f0;
        line-height: 1.35;
      }
      .cne-f1-route-stats {
        font-size: 11px;
        font-weight: 800;
        color: #facc15;
      }

      /* Upcoming Turn Callout Indicator */
      .cne-f1-turn-alert {
        font-size: 15px;
        font-weight: 900;
        letter-spacing: 1.2px;
        padding: 4px 14px;
        border-radius: 9px;
        background: rgba(9, 13, 22, 0.88);
        border: 2px solid #facc15;
        color: #fef08a;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.55);
      }
      .cne-f1-turn-alert.hidden { display: none !important; }

      /* Checkered Finish Podium Celebration Banner */
      .cne-f1-finish-banner {
        position: absolute;
        top: 134px;
        left: 50%;
        transform: translateX(-50%);
        background: linear-gradient(180deg, rgba(9, 13, 24, 0.90), rgba(20, 14, 28, 0.90));
        border: 3px solid #facc15;
        border-radius: 16px;
        padding: 12px 26px;
        text-align: center;
        white-space: nowrap;
        box-shadow: 0 18px 48px rgba(0, 0, 0, 0.80), 0 0 34px rgba(250, 204, 21, 0.45);
      }
      .cne-f1-finish-banner.hidden { display: none !important; }
      .cne-f1-finish-title {
        font-size: 24px;
        font-weight: 900;
        color: #fef08a;
        letter-spacing: 1.4px;
        text-shadow: 0 0 16px rgba(250, 204, 21, 0.75);
      }
      .cne-f1-finish-sub {
        margin-top: 4px;
        font-size: 14px;
        font-weight: 800;
        color: #38bdf8;
        letter-spacing: 0.8px;
      }
      .cne-f1-finish-hint {
        margin-top: 5px;
        font-size: 11px;
        font-weight: 700;
        color: #cbd5e1;
      }
    `;
    document.head.appendChild(st);

    const wrap = document.createElement('div');
    wrap.id = 'cne-f1-overlay';
    wrap.className = 'hidden';
    wrap.innerHTML = `
      <div class="cne-f1-top-pod">
        <div class="cne-f1-telemetry-strip">
          <span class="cne-f1-pos-pill" id="cne-hud-pos">P3 / 5</span>
          <span id="cne-hud-street">TORONTO STREET CIRCUIT</span>
          <div class="cne-f1-prog-wrap">
            <span id="cne-hud-prog-lbl" style="color:#38bdf8;">0% → CNE</span>
            <div class="cne-f1-prog-bar"><div class="cne-f1-prog-fill" id="cne-hud-prog-fill"></div></div>
          </div>
          <span id="cne-hud-time" style="color:#fde047;">00:00.0</span>
        </div>
        <div class="cne-f1-controls-bar">
          <b>[W / ↑]</b> ACCELERATE &bull; <b>[S / ↓]</b> BRAKE / REV &bull; <b>[MOUSE or A/D / ←/→]</b> STEER &bull; <b>[R]</b> TRACK RESET &bull; <b>[X]</b> EXIT TO CNE
        </div>
        <div class="cne-f1-turn-alert hidden" id="cne-hud-turn">◀◀ SHARP LEFT AHEAD</div>
        <div class="cne-f1-start-card" id="cne-start-card">
          <div class="cne-f1-lights-row">
            <div class="cne-f1-lamp" id="cne-lamp-0"></div>
            <div class="cne-f1-lamp" id="cne-lamp-1"></div>
            <div class="cne-f1-lamp" id="cne-lamp-2"></div>
            <div class="cne-f1-lamp" id="cne-lamp-3"></div>
            <div class="cne-f1-lamp" id="cne-lamp-4"></div>
          </div>
          <div class="cne-f1-count-text" id="cne-count-text">GET READY — ENGINES REVVING!</div>
          <div class="cne-f1-map-wrap">
            <canvas id="cne-f1-route-canvas" width="420" height="252"></canvas>
            <div class="cne-f1-route-meta">
              <div class="cne-f1-route-title" id="cne-route-title">RANDOM TORONTO STREET GP</div>
              <div class="cne-f1-route-streets" id="cne-route-streets">Downtown → Fleet St → CNE Princes' Gates</div>
              <div class="cne-f1-route-stats" id="cne-route-stats">8 TURNS • 2.1 KM TO CNE</div>
            </div>
          </div>
        </div>
      </div>
      <div class="cne-f1-finish-banner hidden" id="cne-finish-banner">
        <div class="cne-f1-finish-title" id="cne-finish-title">🏆 1ST PLACE AT THE CNE GRAND PRIX!</div>
        <div class="cne-f1-finish-sub" id="cne-finish-sub">TIME: 00:48.2 • +2500 HERO BONUS PTS</div>
        <div class="cne-f1-finish-hint">RETURNING TO CNE RACE DIRECTOR • PRESS [E] ANYTIME FOR A NEW RANDOM ROUTE!</div>
      </div>
    `;
    const container = document.getElementById('game-container') || document.body;
    container.appendChild(wrap);
  }

  // ==========================================================================
  // VERIFIED TORONTO STREET GRAPH & RANDOMIZED MULTI-TURN CIRCUIT GENERATOR
  // ==========================================================================
  let _raceGraph = null;

  function isRoadPointClear(city, x, z, radius) {
    const r = radius !== undefined ? radius : 2.1;
    if (!city) return true;
    if (city.isHarbourWater && city.isHarbourWater(x, z, r + 0.5)) return false;
    if (city.isInsideTrench && city.isInsideTrench(x, z) && !(city.isOnBridge && city.isOnBridge(x, z))) return false;
    if (city.canMoveTo && !city.canMoveTo(x, z, r, 0.5)) return false;
    return true;
  }

  function isSegmentClear(city, ax, az, bx, bz, radius) {
    const dist = Math.hypot(bx - ax, bz - az);
    const steps = Math.max(2, Math.ceil(dist / 1.75));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      if (!isRoadPointClear(city, ax + (bx - ax) * t, az + (bz - az) * t, radius)) {
        return false;
      }
    }
    return true;
  }

  function buildVerifiedRaceGraph(city) {
    if (_raceGraph) return _raceGraph;
    const roads = (city && Array.isArray(city.trafficRoads)) ? city.trafficRoads : [];
    const nodes = [];
    const edges = [];
    const grid = new Map();

    function addNode(x, z) {
      const gx = Math.round(x / 3.5), gz = Math.round(z / 3.5);
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          const list = grid.get((gx + dx) + ',' + (gz + dz));
          if (!list) continue;
          for (let k = 0; k < list.length; k++) {
            const idx = list[k];
            if (Math.hypot(nodes[idx].x - x, nodes[idx].z - z) < 3.6) return idx;
          }
        }
      }
      const id = nodes.length;
      nodes.push({ id, x, z, adj: [] });
      const key = gx + ',' + gz;
      if (!grid.has(key)) grid.set(key, []);
      grid.get(key).push(id);
      return id;
    }

    function connectNodes(a, b, roadName, width) {
      if (a === b) return;
      const na = nodes[a], nb = nodes[b];
      const d = Math.hypot(nb.x - na.x, nb.z - na.z);
      if (d < 0.5) return;
      for (let i = 0; i < na.adj.length; i++) {
        if (na.adj[i].to === b) return;
      }
      if (!isSegmentClear(city, na.x, na.z, nb.x, nb.z, 2.05)) return;
      const name = roadName || 'Toronto Street';
      const w = width || 12;
      na.adj.push({ to: b, len: d, name, w });
      nb.adj.push({ to: a, len: d, name, w });
      edges.push({ a, b, len: d, name, w });
    }

    for (let ri = 0; ri < roads.length; ri++) {
      const r = roads[ri];
      if (!r || (r.y && r.y > 1.2) || r.t === 'pedestrian' || !r.pts || r.pts.length < 2) continue;
      for (let i = 0; i < r.pts.length - 1; i++) {
        const p0 = r.pts[i], p1 = r.pts[i + 1];
        // Subdivide long road segments every ~36m so T-junctions & waypoints snap cleanly on centerline
        const segLen = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
        const divs = Math.max(1, Math.ceil(segLen / 36));
        let prev = addNode(p0[0], p0[1]);
        for (let k = 1; k <= divs; k++) {
          const t = k / divs;
          const cur = addNode(p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t);
          connectNodes(prev, cur, r.n || 'Toronto Street', r.w || 12);
          prev = cur;
        }
      }
    }

    // Link close T-junctions cleanly via verified projected midpoint on road segment
    const buckets = new Map();
    for (let ei = 0; ei < edges.length; ei++) {
      const e = edges[ei];
      const x0 = Math.floor(Math.min(nodes[e.a].x, nodes[e.b].x) / 24);
      const x1 = Math.floor(Math.max(nodes[e.a].x, nodes[e.b].x) / 24);
      const z0 = Math.floor(Math.min(nodes[e.a].z, nodes[e.b].z) / 24);
      const z1 = Math.floor(Math.max(nodes[e.a].z, nodes[e.b].z) / 24);
      for (let bx = x0; bx <= x1; bx++) {
        for (let bz = z0; bz <= z1; bz++) {
          const bk = bx + ',' + bz;
          if (!buckets.has(bk)) buckets.set(bk, []);
          buckets.get(bk).push(ei);
        }
      }
    }

    const baseNodeCount = nodes.length;
    for (let ni = 0; ni < baseNodeCount; ni++) {
      const p = nodes[ni];
      const bx = Math.floor(p.x / 24), bz = Math.floor(p.z / 24);
      const seen = new Set();
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          const list = buckets.get((bx + dx) + ',' + (bz + dz));
          if (!list) continue;
          for (let li = 0; li < list.length; li++) {
            const ei = list[li];
            if (seen.has(ei)) continue;
            seen.add(ei);
            const e = edges[ei];
            if (e.a === ni || e.b === ni) continue;
            const ax = nodes[e.a].x, az = nodes[e.a].z;
            const vx = nodes[e.b].x - ax, vz = nodes[e.b].z - az;
            const l2 = vx * vx + vz * vz;
            if (l2 < 4) continue;
            const t = ((p.x - ax) * vx + (p.z - az) * vz) / l2;
            if (t <= 0.04 || t >= 0.96) continue;
            const qx = ax + vx * t, qz = az + vz * t;
            const dist = Math.hypot(p.x - qx, p.z - qz);
            if (dist < 6.8 && isSegmentClear(city, p.x, p.z, qx, qz, 2.05)) {
              const qNode = addNode(qx, qz);
              connectNodes(ni, qNode, e.name, e.w);
              connectNodes(qNode, e.a, e.name, e.w);
              connectNodes(qNode, e.b, e.name, e.w);
            }
          }
        }
      }
    }

    _raceGraph = { nodes, edges };
    return _raceGraph;
  }

  function nearestGraphNode(graph, x, z) {
    let best = -1, bestD = Infinity;
    for (let i = 0; i < graph.nodes.length; i++) {
      const n = graph.nodes[i];
      if (!n.adj || n.adj.length === 0) continue;
      const d = Math.hypot(n.x - x, n.z - z);
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  // Shortest simple non-U-turning path from startIdx -> goalIdx avoiding bannedNodes,
  // with randomized street jitter + slight turn bonus to create rich multi-turn street circuits!
  function findStreetLeg(graph, startIdx, goalIdx, bannedSet, prevDir, jitterSeed) {
    const nodes = graph.nodes;
    const N = nodes.length;
    const gScore = new Float64Array(N).fill(Infinity);
    const parent = new Int32Array(N).fill(-1);
    const closed = new Uint8Array(N);

    gScore[startIdx] = 0;
    const open = [startIdx];
    const gx = nodes[goalIdx].x, gz = nodes[goalIdx].z;

    while (open.length > 0) {
      let bestI = 0;
      let bestF = Infinity;
      for (let i = 0; i < open.length; i++) {
        const u = open[i];
        const h = Math.hypot(nodes[u].x - gx, nodes[u].z - gz) * 0.92;
        if (gScore[u] + h < bestF) {
          bestF = gScore[u] + h;
          bestI = i;
        }
      }
      const u = open.splice(bestI, 1)[0];
      if (u === goalIdx) break;
      if (closed[u]) continue;
      closed[u] = 1;

      // Incoming direction to u
      let inDx = prevDir ? prevDir.x : 0;
      let inDz = prevDir ? prevDir.z : 0;
      if (parent[u] >= 0) {
        const pu = nodes[parent[u]];
        const dl = Math.hypot(nodes[u].x - pu.x, nodes[u].z - pu.z) || 1;
        inDx = (nodes[u].x - pu.x) / dl;
        inDz = (nodes[u].z - pu.z) / dl;
      }

      const adj = nodes[u].adj;
      for (let i = 0; i < adj.length; i++) {
        const edge = adj[i];
        const v = edge.to;
        if (closed[v]) continue;
        if (v !== goalIdx && bannedSet && bannedSet.has(v)) continue;

        const dl = Math.hypot(nodes[v].x - nodes[u].x, nodes[v].z - nodes[u].z) || 1;
        const outDx = (nodes[v].x - nodes[u].x) / dl;
        const outDz = (nodes[v].z - nodes[u].z) / dl;

        // Forbid sharp U-turns (< -0.55 dot product = > 123 deg reversal)
        if (inDx !== 0 || inDz !== 0) {
          const dot = inDx * outDx + inDz * outDz;
          if (dot < -0.50) continue;
        }

        // Randomized corridor weight + novelty penalty against edges used in recent races
        // so every race weaves a genuinely fresh Downtown street circuit!
        const hash = Math.sin((u * 37.7 + v * 91.3 + jitterSeed * 173.3)) * 0.5 + 0.5;
        const hash2 = Math.cos((u * 53.1 - v * 67.9 + jitterSeed * 241.7)) * 0.5 + 0.5;
        const eKey = u < v ? (u + ':' + v) : (v + ':' + u);
        const recentHeat = _raceHistory.edgeHeat.get(eKey) || 0;
        let cost = edge.len * (0.56 + hash * 0.92 + hash2 * 0.36) * (1.0 + recentHeat * 1.25);
        // Slight bonus for crisp 90-degree street turns so circuits feel twisty & F1-like
        if (inDx !== 0 || inDz !== 0) {
          const absDot = Math.abs(inDx * outDx + inDz * outDz);
          if (absDot < 0.45) cost *= 0.91;
        }
        const cand = gScore[u] + cost;
        if (cand < gScore[v]) {
          gScore[v] = cand;
          parent[v] = u;
          open.push(v);
        }
      }
    }

    if (startIdx !== goalIdx && parent[goalIdx] < 0) return null;
    const path = [];
    for (let cur = goalIdx; cur >= 0; cur = parent[cur]) {
      path.push(cur);
      if (cur === startIdx) break;
    }
    path.reverse();
    return path;
  }

  // Persistent Anti-Repeat Circuit History so EVERY race gets a brand-new Toronto street map!
  const _raceHistory = {
    startDeck: [],
    lastGatewayIdx: -1,
    lastTopologyIdx: -1,
    edgeHeat: new Map(),   // edgeKey ("u:v") -> decaying heat from recent races
    recentNodeSets: []     // last 5 races' Set<nodeId> (excluding final Princes' Blvd straight)
  };

  // 18 Distinct Toronto Neighborhood Starting Grids (shuffled without replacement!)
  const START_POOLS = [
    { label: 'Yonge & Dundas Square', x: 350, z: -980 },
    { label: 'Nathan Phillips / City Hall', x: 75, z: -760 },
    { label: 'Financial District (King & Yonge)', x: 455, z: -585 },
    { label: 'St. Lawrence Market (Front & Jarvis)', x: 880, z: -520 },
    { label: 'Union Station Plaza', x: 235, z: -130 },
    { label: 'Chinatown (Spadina & Dundas)', x: -1120, z: -890 },
    { label: 'Queen West & University', x: -225, z: -685 },
    { label: 'Entertainment District (King & John)', x: -355, z: -310 },
    { label: 'Harbourfront (Queens Quay & Bay)', x: 250, z: 365 },
    { label: 'Ossington & Queen West', x: -1745, z: -315 },
    { label: 'Kensington & College West', x: -1080, z: -1240 },
    { label: "Queen's Park & University Ave", x: -190, z: -1280 },
    { label: 'Church-Wellesley & Carlton', x: 640, z: -1180 },
    { label: 'Corktown (King & Parliament)', x: 1180, z: -620 },
    { label: 'Sugar Beach & Queens Quay East', x: 820, z: 220 },
    { label: 'Trinity Bellwoods (Queen & Bathurst)', x: -1440, z: -620 },
    { label: 'Fort York & Bathurst Commons', x: -1280, z: 120 },
    { label: 'Discovery District (Elm & Bay)', x: 145, z: -1040 }
  ];

  function drawNextUniqueStart() {
    if (_raceHistory.startDeck.length === 0) {
      const indices = [];
      for (let i = 0; i < START_POOLS.length; i++) indices.push(i);
      for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const t = indices[i]; indices[i] = indices[j]; indices[j] = t;
      }
      _raceHistory.startDeck = indices;
    }
    return START_POOLS[_raceHistory.startDeck.pop()];
  }

  // Dynamic Graph Intersection Picker: samples a random real intersection (deg >= 2) inside a city box!
  function pickRandomIntersectionInBox(graph, xMin, xMax, zMin, zMax, avoidIds) {
    const cands = [];
    for (let i = 0; i < graph.nodes.length; i++) {
      const n = graph.nodes[i];
      if (!n.adj || n.adj.length < 2) continue;
      if (n.x < xMin || n.x > xMax || n.z < zMin || n.z > zMax) continue;
      if (n.x < -1515 && Math.abs(n.z - 320) < 40) continue; // keep out of CNE finish chute
      if (avoidIds && avoidIds.has(i)) continue;
      // Prefer true street intersections (degree >= 3) for exciting cornering!
      cands.push(i);
      if (n.adj.length >= 3) { cands.push(i); cands.push(i); }
    }
    if (!cands.length) return null;
    const id = cands[Math.floor(Math.random() * cands.length)];
    return { x: graph.nodes[id].x, z: graph.nodes[id].z, id };
  }

  const FINAL_GATEWAYS = [
    // Approach A: Waterfront Queens Quay / Bathurst & Fleet -> Fleet St -> Princes' Blvd -> CNE!
    [{ x: -920, z: 445 }, { x: -1185, z: 405 }, { x: -1385, z: 396 }, { x: -1530, z: 320 }],
    // Approach B: Bathurst South -> Fleet St -> Princes' Blvd -> CNE!
    [{ x: -1248, z: 195 }, { x: -1185, z: 405 }, { x: -1385, z: 396 }, { x: -1530, z: 320 }],
    // Approach C: Fort York / Fleet & Strachan -> Princes' Blvd -> CNE!
    [{ x: -1385, z: 396 }, { x: -1530, z: 320 }],
    // Approach D: Strachan Ave Southbound -> Princes' Blvd -> CNE!
    [{ x: -1615, z: 85 }, { x: -1565, z: 232 }, { x: -1530, z: 320 }]
  ];

  function countSignificantTurns(pts) {
    // Collapse collinear runs first so subtle road bends don't overcount, while real street turns count accurately
    const key = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const a = key[key.length - 1], b = pts[i], c = pts[i + 1];
      const d1 = Math.hypot(b.x - a.x, b.z - a.z);
      const d2 = Math.hypot(c.x - b.x, c.z - b.z);
      if (d1 < 12 || d2 < 12) continue;
      const ux1 = (b.x - a.x) / d1, uz1 = (b.z - a.z) / d1;
      const ux2 = (c.x - b.x) / d2, uz2 = (c.z - b.z) / d2;
      const ang = Math.acos(clamp(ux1 * ux2 + uz1 * uz2, -1, 1));
      if (ang > 0.44) { // > ~25 degrees real street turn
        key.push(b);
      }
    }
    key.push(pts[pts.length - 1]);
    return Math.max(0, key.length - 2);
  }

  function computeRecentNodeOverlap(nodeIds) {
    if (!_raceHistory.recentNodeSets.length || !nodeIds.length) return 0;
    let maxOverlap = 0;
    for (let r = 0; r < _raceHistory.recentNodeSets.length; r++) {
      const prevSet = _raceHistory.recentNodeSets[r];
      const weight = r === _raceHistory.recentNodeSets.length - 1 ? 1.0 : 0.72;
      let shared = 0;
      for (let i = 0; i < nodeIds.length; i++) {
        if (prevSet.has(nodeIds[i])) shared++;
      }
      const ratio = (shared / Math.max(1, nodeIds.length)) * weight;
      if (ratio > maxOverlap) maxOverlap = ratio;
    }
    return maxOverlap;
  }

  function recordCircuitInHistory(nodeIds) {
    // Decay older edge heat so streets become eligible again several races later
    _raceHistory.edgeHeat.forEach((val, key) => {
      const next = val * 0.55;
      if (next < 0.08) _raceHistory.edgeHeat.delete(key);
      else _raceHistory.edgeHeat.set(key, next);
    });
    // Add heat to every street edge traversed in this circuit (except the mandatory final Princes' Blvd chute)
    const cutoff = Math.max(1, nodeIds.length - 4);
    const usedSet = new Set();
    for (let i = 0; i < cutoff; i++) {
      const u = nodeIds[i];
      if (u >= 0) usedSet.add(u);
      if (i + 1 < cutoff) {
        const v = nodeIds[i + 1];
        if (u >= 0 && v >= 0) {
          const eKey = u < v ? (u + ':' + v) : (v + ':' + u);
          _raceHistory.edgeHeat.set(eKey, (_raceHistory.edgeHeat.get(eKey) || 0) + 1.85);
        }
      }
    }
    _raceHistory.recentNodeSets.push(usedSet);
    if (_raceHistory.recentNodeSets.length > 5) {
      _raceHistory.recentNodeSets.shift();
    }
  }

  function generateRandomCneCircuit(city) {
    const graph = buildVerifiedRaceGraph(city);
    const nodes = graph.nodes;
    const cneGantryNode = nearestGraphNode(graph, -1530, 320);

    // Pick a guaranteed non-repeating starting neighborhood for this race!
    const primaryStart = drawNextUniqueStart();

    let bestCandidate = null;
    let bestScore = -Infinity;

    for (let attempt = 0; attempt < 26; attempt++) {
      const seed = Math.random() * 10000 + Date.now() * 0.0013 + attempt * 71.9;
      // Keep unique non-repeating start neighborhood from shuffled deck; only draw a fresh unique deck card if a far-north start couldn't connect in 20 tries
      const startChoice = (attempt === 20) ? drawNextUniqueStart() : primaryStart;

      const wpChain = [startChoice];
      const avoidWp = new Set();

      // Choose 1 of 5 distinct multi-district circuit topologies (rotating away from last race's topology!)
      let topo = (attempt + Math.floor(Math.random() * 5)) % 5;
      if (attempt < 8 && topo === _raceHistory.lastTopologyIdx) {
        topo = (topo + 1 + Math.floor(Math.random() * 4)) % 5;
      }

      if (topo === 0) {
        // Topology 0: Northern Uptown -> Southern Waterfront Sweep -> West End -> CNE
        const p1 = pickRandomIntersectionInBox(graph, -650, 450, -1150, -520, avoidWp);
        const p2 = pickRandomIntersectionInBox(graph, -1050, 150, 40, 520, avoidWp);
        const p3 = pickRandomIntersectionInBox(graph, -1620, -1050, -260, 220, avoidWp);
        if (p1) wpChain.push(p1);
        if (p2) wpChain.push(p2);
        if (p3) wpChain.push(p3);
      } else if (topo === 1) {
        // Topology 1: Southern/Central Cut -> Uptown Queen/Dundas Hook -> Strachan/Bathurst Dive -> CNE
        const p1 = pickRandomIntersectionInBox(graph, -450, 520, -320, 360, avoidWp);
        const p2 = pickRandomIntersectionInBox(graph, -1250, -380, -980, -450, avoidWp);
        const p3 = pickRandomIntersectionInBox(graph, -1680, -1180, -380, 140, avoidWp);
        if (p1) wpChain.push(p1);
        if (p2) wpChain.push(p2);
        if (p3) wpChain.push(p3);
      } else if (topo === 2) {
        // Topology 2: Tight 4-Corner Downtown Chicane Slalom -> Fleet Approach -> CNE
        const p1 = pickRandomIntersectionInBox(graph, -320, 480, -780, -180, avoidWp);
        const p2 = pickRandomIntersectionInBox(graph, -980, -420, -680, -80, avoidWp);
        const p3 = pickRandomIntersectionInBox(graph, -1460, -920, -120, 310, avoidWp);
        if (p1) wpChain.push(p1);
        if (p2) wpChain.push(p2);
        if (p3) wpChain.push(p3);
      } else if (topo === 3) {
        // Topology 3: West-Central Switchback (Chinatown / Spadina / Queen West / Liberty) -> CNE
        const p1 = pickRandomIntersectionInBox(graph, -1180, -220, -960, -340, avoidWp);
        const p2 = pickRandomIntersectionInBox(graph, -1680, -1080, -680, -180, avoidWp);
        const p3 = pickRandomIntersectionInBox(graph, -1580, -1120, 40, 340, avoidWp);
        if (p1) wpChain.push(p1);
        if (p2) wpChain.push(p2);
        if (p3) wpChain.push(p3);
      } else {
        // Topology 4: Harbourfront & Entertainment District Zig-Zag -> Fort York -> CNE
        const p1 = pickRandomIntersectionInBox(graph, -520, 580, -180, 450, avoidWp);
        const p2 = pickRandomIntersectionInBox(graph, -1160, -540, -540, 60, avoidWp);
        const p3 = pickRandomIntersectionInBox(graph, -1520, -1080, 60, 380, avoidWp);
        if (p1) wpChain.push(p1);
        if (p2) wpChain.push(p2);
        if (p3) wpChain.push(p3);
      }

      // Rotate final CNE gateway approach so even the final turn complex into Princes' Blvd varies!
      let gwIdx = Math.floor(Math.random() * FINAL_GATEWAYS.length);
      if (attempt < 10 && gwIdx === _raceHistory.lastGatewayIdx) {
        gwIdx = (gwIdx + 1 + Math.floor(Math.random() * (FINAL_GATEWAYS.length - 1))) % FINAL_GATEWAYS.length;
      }
      const gateway = FINAL_GATEWAYS[gwIdx];
      for (let g = 0; g < gateway.length; g++) wpChain.push(gateway[g]);

      const wpNodeIds = [];
      for (let i = 0; i < wpChain.length; i++) {
        const nid = nearestGraphNode(graph, wpChain[i].x, wpChain[i].z);
        if (nid >= 0 && (wpNodeIds.length === 0 || wpNodeIds[wpNodeIds.length - 1] !== nid)) {
          wpNodeIds.push(nid);
        }
      }
      if (wpNodeIds[wpNodeIds.length - 1] !== cneGantryNode && cneGantryNode >= 0) {
        wpNodeIds.push(cneGantryNode);
      }

      const banned = new Set();
      // Reserve Princes' Blvd west of -1535 so mid-race legs never enter the finish straight early!
      for (let ni = 0; ni < nodes.length; ni++) {
        if (nodes[ni].x < -1535 && Math.abs(nodes[ni].z - 320) < 25) banned.add(ni);
      }

      let fullIds = [wpNodeIds[0]];
      banned.add(wpNodeIds[0]);
      let prevDir = null;
      let ok = true;

      for (let li = 0; li < wpNodeIds.length - 1; li++) {
        const a = wpNodeIds[li], b = wpNodeIds[li + 1];
        banned.delete(b);
        const leg = findStreetLeg(graph, a, b, banned, prevDir, seed + li * 37.3);
        if (!leg || leg.length < 2) { ok = false; break; }
        for (let k = 1; k < leg.length; k++) {
          fullIds.push(leg[k]);
          banned.add(leg[k]);
        }
        const nPrev = nodes[fullIds[fullIds.length - 2]];
        const nLast = nodes[fullIds[fullIds.length - 1]];
        const dl = Math.hypot(nLast.x - nPrev.x, nLast.z - nPrev.z) || 1;
        prevDir = { x: (nLast.x - nPrev.x) / dl, z: (nLast.z - nPrev.z) / dl };
      }
      if (!ok || fullIds.length < 6) continue;

      const rawPts = fullIds.map(id => ({ x: nodes[id].x, z: nodes[id].z, id }));
      const tail = rawPts[rawPts.length - 1];
      if (Math.hypot(tail.x - (-1530), tail.z - 320) > 3.0) {
        rawPts.push({ x: -1530, z: 320, id: -1 });
      }
      rawPts.push({ x: CNE_GANTRY_X, z: CNE_GANTRY_Z, id: -1 });
      rawPts.push({ x: CNE_ARCH_X, z: CNE_ARCH_Z, id: -1 });
      rawPts.push({ x: -1715.0, z: 320.0, id: -1 });

      let totalLen = 0;
      for (let i = 1; i < rawPts.length; i++) {
        totalLen += Math.hypot(rawPts[i].x - rawPts[i - 1].x, rawPts[i].z - rawPts[i - 1].z);
      }
      const turns = countSignificantTurns(rawPts);
      const overlap = computeRecentNodeOverlap(fullIds);

      // Score candidate heavily in favor of LOW overlap with recent maps + sweet-spot 6..15 turns & 1.35..3.70 km!
      const inRange = (turns >= 6 && turns <= 16 && totalLen >= 1300 && totalLen <= 3750);
      const score = (inRange ? 100 : 25)
        - overlap * 140
        - Math.abs(turns - 9.5) * 2.2
        - Math.abs(totalLen - 2350) * 0.008
        + Math.random() * 4.0;

      if (score > bestScore) {
        bestScore = score;
        bestCandidate = {
          rawPts,
          fullIds,
          startLabel: startChoice.label,
          turns: Math.max(5, turns),
          gwIdx,
          topo
        };
      }
      // Once we evaluated at least 10 diverse candidates and found a super-fresh low-overlap (<18%) circuit, lock it in!
      if (attempt >= 10 && inRange && overlap < 0.18 && bestCandidate) {
        break;
      }
    }

    // Fallback guaranteed multi-turn Downtown -> CNE route if graph were ever sparse
    if (!bestCandidate) {
      bestCandidate = {
        startLabel: 'City Hall & Downtown',
        turns: 7,
        fullIds: [],
        gwIdx: 0,
        topo: 0,
        rawPts: [
          { x: 75, z: -760 }, { x: -230, z: -685 }, { x: -230, z: -440 },
          { x: -918, z: -165 }, { x: -860, z: 146 }, { x: -1248, z: 195 },
          { x: -1185, z: 405 }, { x: -1385, z: 396 }, { x: -1530, z: 320 },
          { x: CNE_GANTRY_X, z: 320 }, { x: CNE_ARCH_X, z: 320 }, { x: -1715, z: 320 }
        ]
      };
    }

    _raceHistory.lastGatewayIdx = bestCandidate.gwIdx;
    _raceHistory.lastTopologyIdx = bestCandidate.topo;
    if (bestCandidate.fullIds.length) {
      recordCircuitInHistory(bestCandidate.fullIds);
    }

    return buildSplineFromControlPolyline(city, graph, bestCandidate.rawPts, bestCandidate.startLabel, bestCandidate.turns);
  }

  function lookupStreetName(graph, ax, az, bx, bz) {
    if (az === 320 && bx <= -1530 && ax <= -1525) return "Princes' Boulevard (CNE)";
    const mx = (ax + bx) * 0.5, mz = (az + bz) * 0.5;
    let bestName = 'Toronto Street Circuit';
    let bestD = 28;
    for (let i = 0; i < graph.edges.length; i++) {
      const e = graph.edges[i];
      const n1 = graph.nodes[e.a], n2 = graph.nodes[e.b];
      const emx = (n1.x + n2.x) * 0.5, emz = (n1.z + n2.z) * 0.5;
      const d = Math.hypot(mx - emx, mz - emz);
      if (d < bestD && e.name) {
        bestD = d;
        bestName = e.name;
      }
    }
    return bestName;
  }

  function buildSplineFromControlPolyline(city, graph, rawPts, startLabel, turnCount) {
    // 1. Deduplicate near-coincident vertices
    const clean = [rawPts[0]];
    for (let i = 1; i < rawPts.length; i++) {
      const prev = clean[clean.length - 1];
      if (Math.hypot(rawPts[i].x - prev.x, rawPts[i].z - prev.z) > 3.0) {
        clean.push(rawPts[i]);
      }
    }

    // 2. Smooth corner fillets verified against city.canMoveTo so NO corner ever clips a building!
    const filleted = [{ x: clean[0].x, z: clean[0].z }];
    const turnMarkers = [];

    for (let i = 1; i < clean.length - 1; i++) {
      const p0 = clean[i - 1], p1 = clean[i], p2 = clean[i + 1];
      const dIn = Math.hypot(p1.x - p0.x, p1.z - p0.z);
      const dOut = Math.hypot(p2.x - p1.x, p2.z - p1.z);
      if (dIn < 5 || dOut < 5) {
        filleted.push({ x: p1.x, z: p1.z });
        continue;
      }
      const ux1 = (p1.x - p0.x) / dIn, uz1 = (p1.z - p0.z) / dIn;
      const ux2 = (p2.x - p1.x) / dOut, uz2 = (p2.z - p1.z) / dOut;
      const dot = clamp(ux1 * ux2 + uz1 * uz2, -1, 1);
      const turnAng = Math.acos(dot);
      // Cross in (X,Z) where right = (-uz1, ux1): rightDot > 0 means RIGHT turn, < 0 means LEFT turn
      const rightDot = (-uz1) * ux2 + ux1 * uz2;
      if (turnAng > 0.42 && p1.x > -1595) {
        turnMarkers.push({
          x: p1.x,
          z: p1.z,
          angle: turnAng,
          dir: rightDot >= 0 ? 'right' : 'left',
          ux1, uz1, ux2, uz2
        });
      }

      // Adaptive safe corner fillet radius (shrinks automatically if tight building corner is nearby)
      let cut = Math.min(13.5, dIn * 0.36, dOut * 0.36);
      let safePts = null;
      while (cut >= 2.5) {
        const ax = p1.x - ux1 * cut, az = p1.z - uz1 * cut;
        const bx = p1.x + ux2 * cut, bz = p1.z + uz2 * cut;
        const sub = [];
        let allOk = true;
        const STEPS = 6;
        for (let s = 0; s <= STEPS; s++) {
          const t = s / STEPS;
          const omt = 1 - t;
          const qx = omt * omt * ax + 2 * omt * t * p1.x + t * t * bx;
          const qz = omt * omt * az + 2 * omt * t * p1.z + t * t * bz;
          if (!isRoadPointClear(city, qx, qz, 2.2)) { allOk = false; break; }
          sub.push({ x: qx, z: qz });
        }
        if (allOk) { safePts = sub; break; }
        cut *= 0.65;
      }
      if (safePts) {
        for (let k = 0; k < safePts.length; k++) filleted.push(safePts[k]);
      } else {
        filleted.push({ x: p1.x, z: p1.z });
      }
    }
    filleted.push({ x: clean[clean.length - 1].x, z: clean[clean.length - 1].z });

    // 3. Uniform arc-length resampling every 2.0m
    const cum = [0];
    let rawTotal = 0;
    for (let i = 1; i < filleted.length; i++) {
      rawTotal += Math.hypot(filleted[i].x - filleted[i - 1].x, filleted[i].z - filleted[i - 1].z);
      cum.push(rawTotal);
    }

    const STEP = 2.0;
    const samples = [];
    let segIdx = 0;
    for (let d = 0; d <= rawTotal; d += STEP) {
      while (segIdx < filleted.length - 2 && cum[segIdx + 1] < d) segIdx++;
      const a = filleted[segIdx], b = filleted[segIdx + 1];
      const sl = Math.max(0.001, cum[segIdx + 1] - cum[segIdx]);
      const f = clamp((d - cum[segIdx]) / sl, 0, 1);
      const x = a.x + (b.x - a.x) * f;
      const z = a.z + (b.z - a.z) * f;
      const y = (city && city.floorAt) ? Math.max(0, city.floorAt(x, z, 0.2)) : 0;
      samples.push({ x, z, y, s: d, tx: 0, tz: -1, nx: 1, nz: 0, yaw: 0, curvature: 0, halfWidth: 5.4, street: '' });
    }

    // Compute smooth tangents, right-normals, headings, curvature, street names, and verified safe barrier half-widths
    const streetHighlights = [];
    const seenStreet = new Set();

    for (let i = 0; i < samples.length; i++) {
      const pPrev = samples[Math.max(0, i - 1)];
      const pNext = samples[Math.min(samples.length - 1, i + 1)];
      let dx = pNext.x - pPrev.x;
      let dz = pNext.z - pPrev.z;
      const dl = Math.hypot(dx, dz) || 1;
      dx /= dl; dz /= dl;
      const sp = samples[i];
      sp.tx = dx;
      sp.tz = dz;
      // Right-hand normal: Forward × Up = (tx, 0, tz) × (0, 1, 0) = (-tz, 0, tx)
      sp.nx = -dz;
      sp.nz = dx;
      // Camera yaw so (-sin(yaw), -cos(yaw)) == (tx, tz)
      sp.yaw = Math.atan2(-dx, -dz);

      if (i % 12 === 0) {
        const sName = lookupStreetName(graph, pPrev.x, pPrev.z, pNext.x, pNext.z);
        sp.street = sName;
        if (sName && sName !== 'Toronto Street' && sName !== 'Toronto Street Circuit' && !seenStreet.has(sName)) {
          seenStreet.add(sName);
          streetHighlights.push(sName);
        }
      } else {
        sp.street = samples[i - 1].street;
      }

      // Measure safe clearance left & right so F1 barriers never intersect building walls!
      let maxL = 5.6, maxR = 5.6;
      // Widen slightly approaching CNE Princes' Gates triumphal arch!
      if (sp.x < -1540 && Math.abs(sp.z - 320) < 12) {
        maxL = 6.6; maxR = 6.6;
      }
      for (let distCheck = 2.6; distCheck <= maxL; distCheck += 0.6) {
        if (!isRoadPointClear(city, sp.x - sp.nx * distCheck, sp.z - sp.nz * distCheck, 0.55)) {
          maxL = Math.max(3.1, distCheck - 0.55);
          break;
        }
      }
      for (let distCheck = 2.6; distCheck <= maxR; distCheck += 0.6) {
        if (!isRoadPointClear(city, sp.x + sp.nx * distCheck, sp.z + sp.nz * distCheck, 0.55)) {
          maxR = Math.max(3.1, distCheck - 0.55);
          break;
        }
      }
      sp.halfWidthL = maxL;
      sp.halfWidthR = maxR;
      sp.halfWidth = Math.min(maxL, maxR);
    }

    // Smooth barrier half-widths across neighboring samples so walls never step jaggedly
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 1; i < samples.length - 1; i++) {
        samples[i].halfWidthL = (samples[i - 1].halfWidthL + samples[i].halfWidthL * 2 + samples[i + 1].halfWidthL) * 0.25;
        samples[i].halfWidthR = (samples[i - 1].halfWidthR + samples[i].halfWidthR * 2 + samples[i + 1].halfWidthR) * 0.25;
        samples[i].halfWidth = Math.min(samples[i].halfWidthL, samples[i].halfWidthR);
      }
    }

    // Signed curvature over a 10m window (+ = right turn, - = left turn)
    for (let i = 0; i < samples.length; i++) {
      const a = samples[Math.max(0, i - 3)];
      const b = samples[Math.min(samples.length - 1, i + 3)];
      const ds = Math.max(1.0, b.s - a.s);
      // Remember yaw DECREASES on a right turn
      const dYaw = normAngle(a.yaw - b.yaw);
      samples[i].curvature = dYaw / ds;
    }

    // Find exact finishS right on approach to CNE Start/Finish Gantry (-1593.5, 320) so you celebrate while blasting under the Checkered Gantry & Princes' Gates!
    let finishS = samples[samples.length - 1].s - 105;
    let bestFinishD = Infinity;
    for (let i = Math.floor(samples.length * 0.6); i < samples.length; i++) {
      const d = Math.hypot(samples[i].x - (CNE_GANTRY_X + 13.5), samples[i].z - CNE_GANTRY_Z);
      if (d < bestFinishD) {
        bestFinishD = d;
        finishS = samples[i].s;
      }
    }

    // Project turnMarkers onto spline s
    for (let ti = 0; ti < turnMarkers.length; ti++) {
      const tm = turnMarkers[ti];
      let bestS = 0, bd = Infinity;
      for (let i = 0; i < samples.length; i++) {
        const d = Math.hypot(samples[i].x - tm.x, samples[i].z - tm.z);
        if (d < bd) { bd = d; bestS = samples[i].s; }
      }
      tm.s = bestS;
    }

    return {
      samples,
      step: STEP,
      totalLen: samples[samples.length - 1].s,
      finishS,
      startLabel,
      turnCount: Math.max(6, turnMarkers.length || turnCount),
      turnMarkers,
      streetHighlights: streetHighlights.slice(0, 4)
    };
  }

  function sampleTrackAtS(track, s) {
    const samples = track.samples;
    const clamped = clamp(s, 0, track.totalLen);
    const fIdx = clamped / track.step;
    const i0 = Math.min(samples.length - 1, Math.floor(fIdx));
    const i1 = Math.min(samples.length - 1, i0 + 1);
    const t = fIdx - i0;
    const a = samples[i0], b = samples[i1];
    const dyaw = normAngle(b.yaw - a.yaw);
    return {
      x: a.x + (b.x - a.x) * t,
      z: a.z + (b.z - a.z) * t,
      y: a.y + (b.y - a.y) * t,
      s: clamped,
      tx: a.tx + (b.tx - a.tx) * t,
      tz: a.tz + (b.tz - a.tz) * t,
      nx: a.nx + (b.nx - a.nx) * t,
      nz: a.nz + (b.nz - a.nz) * t,
      yaw: a.yaw + dyaw * t,
      curvature: a.curvature + (b.curvature - a.curvature) * t,
      halfWidthL: a.halfWidthL + (b.halfWidthL - a.halfWidthL) * t,
      halfWidthR: a.halfWidthR + (b.halfWidthR - a.halfWidthR) * t,
      halfWidth: a.halfWidth + (b.halfWidth - a.halfWidth) * t,
      street: a.street || 'Toronto Street Circuit'
    };
  }

  function projectOntoTrack(track, x, z, hintS) {
    const samples = track.samples;
    let iStart = 0, iEnd = samples.length - 1;
    if (hintS !== undefined && hintS >= 0) {
      const center = Math.floor(hintS / track.step);
      iStart = Math.max(0, center - 45);
      iEnd = Math.min(samples.length - 1, center + 55);
    }
    let bestI = iStart, bestD2 = Infinity;
    for (let i = iStart; i <= iEnd; i++) {
      const dx = x - samples[i].x, dz = z - samples[i].z;
      const d2 = dx * dx + dz * dz;
      if (d2 < bestD2) { bestD2 = d2; bestI = i; }
    }
    // Global fallback if car somehow jumped outside local search window
    if (bestD2 > 32 * 32 && (iStart > 0 || iEnd < samples.length - 1)) {
      for (let i = 0; i < samples.length; i += 2) {
        const dx = x - samples[i].x, dz = z - samples[i].z;
        const d2 = dx * dx + dz * dz;
        if (d2 < bestD2) { bestD2 = d2; bestI = i; }
      }
    }
    const sp = samples[bestI];
    const dx = x - sp.x, dz = z - sp.z;
    const along = dx * sp.tx + dz * sp.tz;
    const s = clamp(sp.s + along, 0, track.totalLen);
    const exact = sampleTrackAtS(track, s);
    const lat = (x - exact.x) * exact.nx + (z - exact.z) * exact.nz;
    return { s, lat, sample: exact };
  }

  // ==========================================================================
  // PERMANENT CNE START / FINISH GRAND PRIX GANTRY & RACE DIRECTOR NPC
  // ==========================================================================
  function buildPermanentCneHub(bridge) {
    const scene = bridge.scene;
    const city = bridge.getCity();
    const hubGroup = new THREE.Group();
    const groundY = (city && city.floorAt) ? Math.max(0, city.floorAt(CNE_GANTRY_X, CNE_GANTRY_Z, 0.2)) : 0;

    // 1. GRAND PRIX START/FINISH GANTRY ARCH ACROSS PRINCES' BOULEVARD (x = -1607.5, z = 320)
    const gantry = new THREE.Group();
    gantry.position.set(CNE_GANTRY_X, groundY, CNE_GANTRY_Z);
    // Road runs East-West along X; rotate gantry so span runs North-South along Z!
    gantry.rotation.y = Math.PI / 2;

    const spanHalf = 8.4; // Towers at z = 311.6 and z = 328.4 (16.8m wide span!)
    const towerH = 6.9;

    const redTrussMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.6 });
    const darkCarbonMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.45, metalness: 0.7 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xb45309, emissiveIntensity: 0.2, roughness: 0.3, metalness: 0.8 });
    const checkerTex = makeCheckeredTexture(8, 4, '#f8fafc', '#0f172a');
    const checkerMat = new THREE.MeshStandardMaterial({ map: checkerTex, roughness: 0.5, side: THREE.DoubleSide });

    [-spanHalf, spanHalf].forEach((sx) => {
      // Base concrete & gold plinth
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.6, 1.3), darkCarbonMat);
      plinth.position.set(sx, 0.3, 0);
      gantry.add(plinth);

      // Vertical twin truss columns
      const tower = new THREE.Mesh(new THREE.BoxGeometry(0.75, towerH, 0.85), redTrussMat);
      tower.position.set(sx, towerH * 0.5 + 0.3, 0);
      gantry.add(tower);

      // Vertical checkered sponsor pillar wrap
      const vWrap = new THREE.Mesh(new THREE.BoxGeometry(0.82, 3.6, 0.92), checkerMat);
      vWrap.position.set(sx, 2.8, 0);
      gantry.add(vWrap);

      // Waving rooftop checkered flags on top of each gantry tower
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.1, 8), goldMat);
      pole.position.set(sx, towerH + 1.3, 0);
      gantry.add(pole);

      const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.95, 6, 2), checkerMat);
      flag.position.set(sx + 0.78, towerH + 1.82, 0);
      flag.userData.isCneFlag = true;
      flag.userData.baseX = sx + 0.78;
      gantry.add(flag);
    });

    // Overhead horizontal truss bridge
    const bridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(spanHalf * 2 + 1.4, 1.55, 1.05), darkCarbonMat);
    bridgeBeam.position.set(0, towerH - 0.1, 0);
    gantry.add(bridgeBeam);

    const goldTopTrim = new THREE.Mesh(new THREE.BoxGeometry(spanHalf * 2 + 1.6, 0.16, 1.15), goldMat);
    goldTopTrim.position.set(0, towerH + 0.72, 0);
    gantry.add(goldTopTrim);

    // Double-sided high-visibility CNE Grand Prix Banner Sign (facing East & West!)
    const signTex = makeBannerTexture(
      '🏁 CNE STREET GRAND PRIX 🏁',
      'PRESS [E] AT RACE DIRECTOR TO RACE!',
      { bg1: '#070b14', bg2: '#1e1b4b', border: '#facc15', fg1: '#ffffff', fg2: '#fde047' }
    );
    const signMat = new THREE.MeshBasicMaterial({ map: signTex, toneMapped: false });
    const signEast = new THREE.Mesh(new THREE.PlaneGeometry(14.6, 2.15), signMat);
    signEast.position.set(0, towerH - 0.05, 0.56);
    gantry.add(signEast);

    const signWest = new THREE.Mesh(new THREE.PlaneGeometry(14.6, 2.15), signMat);
    signWest.position.set(0, towerH - 0.05, -0.56);
    signWest.rotation.y = Math.PI;
    gantry.add(signWest);

    // 5 F1 Gantry Red/Green Start Light Pods mounted beneath the overhead sign
    const gantryLights = [];
    for (let li = 0; li < 5; li++) {
      const lx = (li - 2) * 1.15;
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.72, 1.16), darkCarbonMat);
      pod.position.set(lx, towerH - 1.48, 0);
      gantry.add(pod);
      const lensMat = new THREE.MeshBasicMaterial({ color: 0xff2a2a, toneMapped: false });
      const lensF = new THREE.Mesh(new THREE.CircleGeometry(0.23, 14), lensMat);
      lensF.position.set(lx, towerH - 1.48, 0.59);
      gantry.add(lensF);
      const lensB = new THREE.Mesh(new THREE.CircleGeometry(0.23, 14), lensMat);
      lensB.position.set(lx, towerH - 1.48, -0.59);
      lensB.rotation.y = Math.PI;
      gantry.add(lensB);
      gantryLights.push(lensMat);
    }

    // Asphalt Checkered Start/Finish Line Strip across Princes' Boulevard
    const roadLineTex = makeCheckeredTexture(16, 2, '#ffffff', '#0f172a');
    const roadLineMat = new THREE.MeshBasicMaterial({
      map: roadLineTex,
      polygonOffset: true,
      polygonOffsetFactor: -2
    });
    const roadLine = new THREE.Mesh(new THREE.PlaneGeometry(14.2, 2.1), roadLineMat);
    roadLine.rotation.x = -Math.PI / 2;
    roadLine.position.set(0, 0.045, 0);
    gantry.add(roadLine);

    hubGroup.add(gantry);

    // 2. 3D CNE GRAND PRIX RACE DIRECTOR NPC & CHECKERED KIOSK PODIUM
    const dirY = (city && city.floorAt) ? Math.max(0, city.floorAt(CNE_DIRECTOR_X, CNE_DIRECTOR_Z, 0.2)) : groundY;
    const directorGroup = new THREE.Group();
    directorGroup.position.set(CNE_DIRECTOR_X, dirY, CNE_DIRECTOR_Z);

    // Glowing Race Registration Ring & Checkered Podium Desk beside Director
    const ringGeo = new THREE.RingGeometry(1.15, 1.42, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.85, toneMapped: false });
    const groundRing = new THREE.Mesh(ringGeo, ringMat);
    groundRing.position.y = 0.04;
    directorGroup.add(groundRing);

    const podium = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.54, 1.05, 14), checkerMat);
    podium.position.set(0.95, 0.525, -0.35);
    directorGroup.add(podium);
    const podiumTop = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.50, 0.12, 14), redTrussMat);
    podiumTop.position.set(0.95, 1.08, -0.35);
    directorGroup.add(podiumTop);

    // Build 3D Human Race Director using game's sculpted character builder
    let directorRig = null;
    if (typeof bridge.create3DHumanFighter === 'function') {
      directorRig = bridge.create3DHumanFighter(0, 0, 'hero', 1, { skipNameplate: true });
      // Face East-Northeast toward approaching downtown players! (remember create3DHumanFighter faces +Z)
      directorRig.root.position.set(0, 0, 0);
      directorRig.root.rotation.y = Math.atan2(0.88, -0.46);

      // Give him a distinct FIA/CNE Race Marshal Checkered Cap + Waving Checkered Flag in right hand!
      if (directorRig.headPivot) {
        const capCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.17, 0.11, 12), redTrussMat);
        capCrown.position.set(0, 0.30, 0);
        directorRig.headPivot.add(capCrown);
        const capVisor = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.025, 0.16), checkerMat);
        capVisor.position.set(0, 0.25, 0.14);
        directorRig.headPivot.add(capVisor);
      }

      const handFlagPivot = new THREE.Group();
      const flagStaff = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.15, 8), goldMat);
      flagStaff.position.set(0, -0.35, 0.32);
      flagStaff.rotation.x = Math.PI / 3;
      handFlagPivot.add(flagStaff);

      const handFlagCloth = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.48, 5, 2), checkerMat);
      handFlagCloth.position.set(0.34, -0.05, 0.68);
      handFlagCloth.rotation.y = 0.25;
      handFlagPivot.add(handFlagCloth);

      if (directorRig.rightArmPivot) {
        directorRig.rightArmPivot.rotation.set(-1.85, 0.15, -0.35);
        directorRig.rightArmPivot.add(handFlagPivot);
      }
      if (directorRig.leftArmPivot) {
        directorRig.leftArmPivot.rotation.set(-0.45, 0.2, 0.22);
      }
      directorGroup.add(directorRig.root);
    }

    // Crisp floating overhead 3D Nameplate above the CNE Race Director
    const dirBadge = makeNameplateSprite('🏁 CNE RACE DIRECTOR • [E] RACE', 0xfacc15);
    dirBadge.scale.set(4.6, 1.02, 1);
    dirBadge.position.set(0, 2.72, 0);
    directorGroup.add(dirBadge);

    hubGroup.add(directorGroup);
    scene.add(hubGroup);

    return {
      group: hubGroup,
      gantry,
      gantryLights,
      directorGroup,
      directorRig,
      groundRing,
      dirBadge
    };
  }

  // ==========================================================================
  // F1 TRACK BARRIERS, CATCH-FENCES, FIA RUMBLE KERBS & NEON TURN CHEVRONS
  // ==========================================================================
  function buildTrackBarriers(scene, track) {
    const group = new THREE.Group();
    const samples = track.samples;

    // Count barrier slots every 4.0m (every 2 samples since step = 2.0m)
    const wallTransforms = [];
    const kerbRedTransforms = [];
    const kerbWhiteTransforms = [];
    const chevLeftTransforms = [];
    const chevRightTransforms = [];

    const dummy = new THREE.Object3D();

    for (let i = 0; i < samples.length - 1; i += 2) {
      const sp = samples[i];
      // Leave clean exit mouth at very end of CNE runoff
      if (sp.s > track.totalLen - 8) continue;

      const yaw = Math.atan2(-sp.tx, -sp.tz);

      // Left & Right Concrete Jersey Barriers + Catch-Fences
      // Left wall sits at -sp.halfWidthL along right-normal; Right wall sits at +sp.halfWidthR
      [-1, 1].forEach((side) => {
        const hw = side < 0 ? sp.halfWidthL : sp.halfWidthR;
        const wx = sp.x + sp.nx * (side * hw);
        const wz = sp.z + sp.nz * (side * hw);
        dummy.position.set(wx, sp.y, wz);
        dummy.rotation.set(0, yaw, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        wallTransforms.push(dummy.matrix.clone());
      });

      // Red & White Alternating FIA Rumble Kerbs at every corner
      if (Math.abs(sp.curvature) > 0.014) {
        [-1, 1].forEach((side, sIdx) => {
          const hw = (side < 0 ? sp.halfWidthL : sp.halfWidthR) - 0.52;
          const kx = sp.x + sp.nx * (side * hw);
          const kz = sp.z + sp.nz * (side * hw);
          dummy.position.set(kx, sp.y + 0.035, kz);
          dummy.rotation.set(0, yaw, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          if (((i >> 1) + sIdx) & 1) kerbRedTransforms.push(dummy.matrix.clone());
          else kerbWhiteTransforms.push(dummy.matrix.clone());
        });
      }
    }

    // Place Glowing Neon Turn-Chevron Boards along the OUTSIDE wall of every significant corner!
    for (let ti = 0; ti < track.turnMarkers.length; ti++) {
      const tm = track.turnMarkers[ti];
      // 5 staggered chevron boards wrapping along the outside corner wall, facing oncoming racers square-on!
      for (let b = -2; b <= 2; b++) {
        const sp = sampleTrackAtS(track, clamp(tm.s - 6 + b * 6.5, 10, track.finishS - 10));
        // If turning RIGHT (dir === 'right'), outside wall is LEFT (-1); if turning LEFT, outside wall is RIGHT (+1)
        const outSide = tm.dir === 'right' ? -1 : 1;
        const hw = (outSide < 0 ? sp.halfWidthL : sp.halfWidthR) - 0.16;
        const cx = sp.x + sp.nx * (outSide * hw);
        const cz = sp.z + sp.nz * (outSide * hw);
        // BoxGeometry front face (+Z) faces oncoming drivers (-tx, -tz) when rotation.y = Math.atan2(-tx, -tz)!
        const incomingYaw = Math.atan2(-tm.ux1, -tm.uz1) + (outSide < 0 ? -0.28 : 0.28);
        dummy.position.set(cx, sp.y + 1.38, cz);
        dummy.rotation.set(0, incomingYaw, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        if (tm.dir === 'right') chevRightTransforms.push(dummy.matrix.clone());
        else chevLeftTransforms.push(dummy.matrix.clone());
      }
    }

    // 1. Concrete Jersey Barrier InstancedMesh
    const jerseyGeo = new THREE.BoxGeometry(0.56, 0.96, 4.15);
    jerseyGeo.translate(0, 0.48, 0);
    // Taper top slightly for real FIA Jersey barrier profile
    const jp = jerseyGeo.attributes.position;
    for (let k = 0; k < jp.count; k++) {
      if (jp.getY(k) > 0.5) {
        jp.setX(k, jp.getX(k) * 0.52);
      }
    }
    jerseyGeo.computeVertexNormals();

    const jerseyTex = (function () {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 128;
      const g = c.getContext('2d');
      g.fillStyle = '#cbd5e1';
      g.fillRect(0, 0, 256, 128);
      // Bold FIA F1 red/blue/gold racing sponsor stripe along upper wall
      g.fillStyle = '#dc2626';
      g.fillRect(0, 12, 128, 28);
      g.fillStyle = '#1d4ed8';
      g.fillRect(128, 12, 128, 28);
      g.fillStyle = '#facc15';
      g.fillRect(0, 40, 256, 7);
      // Subtle concrete panel seam
      g.fillStyle = '#64748b';
      g.fillRect(0, 0, 6, 128);
      return new THREE.CanvasTexture(c);
    })();

    const jerseyMat = new THREE.MeshStandardMaterial({ map: jerseyTex, roughness: 0.72, metalness: 0.1 });
    const jerseyIM = new THREE.InstancedMesh(jerseyGeo, jerseyMat, Math.max(1, wallTransforms.length));

    // 2. FIA Catch-Fence Top Mesh + Steel Posts above Jersey Barrier
    const fenceGeo = new THREE.BoxGeometry(0.08, 1.32, 4.12);
    fenceGeo.translate(0, 1.62, 0);
    const fenceTex = (function () {
      const c = document.createElement('canvas');
      c.width = 128; c.height = 64;
      const g = c.getContext('2d');
      g.clearRect(0, 0, 128, 64);
      g.fillStyle = 'rgba(15, 23, 42, 0.36)';
      g.fillRect(0, 0, 128, 64);
      g.strokeStyle = 'rgba(203, 213, 225, 0.65)';
      g.lineWidth = 2;
      for (let x = 0; x <= 128; x += 16) {
        g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 64); g.stroke();
      }
      for (let y = 0; y <= 64; y += 16) {
        g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke();
      }
      // Steel post at segment edge & top cable bar
      g.fillStyle = '#334155';
      g.fillRect(0, 0, 8, 64);
      g.fillRect(0, 0, 128, 6);
      return new THREE.CanvasTexture(c);
    })();
    const fenceMat = new THREE.MeshBasicMaterial({ map: fenceTex, transparent: true, side: THREE.DoubleSide, depthWrite: false });
    const fenceIM = new THREE.InstancedMesh(fenceGeo, fenceMat, Math.max(1, wallTransforms.length));

    for (let i = 0; i < wallTransforms.length; i++) {
      jerseyIM.setMatrixAt(i, wallTransforms[i]);
      fenceIM.setMatrixAt(i, wallTransforms[i]);
    }
    jerseyIM.instanceMatrix.needsUpdate = true;
    fenceIM.instanceMatrix.needsUpdate = true;
    jerseyIM.frustumCulled = false;
    fenceIM.frustumCulled = false;
    group.add(jerseyIM);
    group.add(fenceIM);

    // 3. FIA Red & White Rumble Kerbs
    const kerbGeo = new THREE.BoxGeometry(0.92, 0.08, 2.08);
    if (kerbRedTransforms.length > 0) {
      const redIM = new THREE.InstancedMesh(kerbGeo, new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 }), kerbRedTransforms.length);
      for (let i = 0; i < kerbRedTransforms.length; i++) redIM.setMatrixAt(i, kerbRedTransforms[i]);
      redIM.instanceMatrix.needsUpdate = true;
      redIM.frustumCulled = false;
      group.add(redIM);
    }
    if (kerbWhiteTransforms.length > 0) {
      const whiteIM = new THREE.InstancedMesh(kerbGeo, new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 }), kerbWhiteTransforms.length);
      for (let i = 0; i < kerbWhiteTransforms.length; i++) whiteIM.setMatrixAt(i, kerbWhiteTransforms[i]);
      whiteIM.instanceMatrix.needsUpdate = true;
      whiteIM.frustumCulled = false;
      group.add(whiteIM);
    }

    // 4. Glowing Neon Turn-Chevron Boards
    const chevGeo = new THREE.BoxGeometry(2.55, 1.12, 0.14);
    if (chevRightTransforms.length > 0) {
      const matR = new THREE.MeshBasicMaterial({ map: makeChevronTexture('right'), toneMapped: false });
      const imR = new THREE.InstancedMesh(chevGeo, matR, chevRightTransforms.length);
      for (let i = 0; i < chevRightTransforms.length; i++) imR.setMatrixAt(i, chevRightTransforms[i]);
      imR.instanceMatrix.needsUpdate = true;
      imR.frustumCulled = false;
      group.add(imR);
    }
    if (chevLeftTransforms.length > 0) {
      const matL = new THREE.MeshBasicMaterial({ map: makeChevronTexture('left'), toneMapped: false });
      const imL = new THREE.InstancedMesh(chevGeo, matL, chevLeftTransforms.length);
      for (let i = 0; i < chevLeftTransforms.length; i++) imL.setMatrixAt(i, chevLeftTransforms[i]);
      imL.instanceMatrix.needsUpdate = true;
      imL.frustumCulled = false;
      group.add(imL);
    }

    // 5. Temporary F1 Starting Grid Boxes & Start Banner at s = 26m!
    const startSample = sampleTrackAtS(track, 26);
    const startLineMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(startSample.halfWidth * 1.85, 1.5),
      new THREE.MeshBasicMaterial({ map: makeCheckeredTexture(12, 2, '#ffffff', '#0f172a'), polygonOffset: true, polygonOffsetFactor: -2 })
    );
    startLineMesh.rotation.order = 'YXZ';
    startLineMesh.rotation.y = startSample.yaw;
    startLineMesh.rotation.x = -Math.PI / 2;
    startLineMesh.position.set(startSample.x, startSample.y + 0.045, startSample.z);
    group.add(startLineMesh);

    scene.add(group);
    return group;
  }

  // ==========================================================================
  // 3D RIVAL SUPERHERO F1 / GT OPEN-COCKPIT RACE CARS
  // ==========================================================================
  function buildHeroRaceCar(bridge, heroArch, carNum) {
    const car = new THREE.Group();
    const primaryHex = heroArch.vestColor || 0x0284c7;
    const accentHex = heroArch.capeColor || 0xdc2626;
    const trimHex = heroArch.emblemColor || 0xfacc15;
    const glowHex = heroArch.jetColor || 0x38bdf8;

    const bodyMat = new THREE.MeshStandardMaterial({ color: primaryHex, roughness: 0.24, metalness: 0.62 });
    const accentMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.28, metalness: 0.48 });
    const trimMat = new THREE.MeshStandardMaterial({ color: trimHex, emissive: trimHex, emissiveIntensity: 0.16, roughness: 0.25, metalness: 0.85 });
    const carbonMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.48, metalness: 0.35 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x141619, roughness: 0.86, metalness: 0.05 });
    const glowMat = new THREE.MeshBasicMaterial({ color: glowHex, toneMapped: false });
    const brakeLightMat = new THREE.MeshBasicMaterial({ color: 0xff2424, toneMapped: false });

    // Car local space: Forward = -Z, Rear = +Z, Right = +X, Up = +Y
    // 1. Carbon Undertray Floor & Rear Diffuser
    const floor = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.08, 4.35), carbonMat);
    floor.position.set(0, 0.17, -0.05);
    car.add(floor);

    // 2. Sculpted Central Monocoque Tub & Tapered F1 Nosecone
    const tub = new THREE.Mesh(roundedBoxGeo(0.92, 0.46, 2.25, 0.12), bodyMat);
    tub.position.set(0, 0.42, 0.15);
    car.add(tub);

    const nose = new THREE.Mesh(roundedBoxGeo(0.52, 0.28, 1.55, 0.09), bodyMat);
    nose.position.set(0, 0.32, -1.55);
    nose.rotation.x = 0.09;
    car.add(nose);

    // Hero Center Racing Stripe along Nose & Airbox
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 2.65), trimMat);
    stripe.position.set(0, 0.54, -0.75);
    stripe.rotation.x = 0.04;
    car.add(stripe);

    // 3. Left & Right Aerodynamic Sidepods + Hero Accent Flashes
    [-0.64, 0.64].forEach((sx) => {
      const pod = new THREE.Mesh(roundedBoxGeo(0.46, 0.38, 1.75, 0.10), bodyMat);
      pod.position.set(sx, 0.39, 0.22);
      car.add(pod);

      const podFlash = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.10, 1.48), accentMat);
      podFlash.position.set(sx, 0.44, 0.22);
      car.add(podFlash);

      // Intake scoop lip
      const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.08), carbonMat);
      scoop.position.set(sx, 0.40, -0.66);
      car.add(scoop);
    });

    // 4. Engine Cover Airbox & Shark Fin
    const airbox = new THREE.Mesh(roundedBoxGeo(0.54, 0.44, 1.35, 0.10), accentMat);
    airbox.position.set(0, 0.72, 0.85);
    car.add(airbox);

    const sharkFin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.38, 1.05), trimMat);
    sharkFin.position.set(0, 0.96, 1.15);
    car.add(sharkFin);

    // 5. Multi-Element Front Wing (-Z)
    const fwMain = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.06, 0.44), carbonMat);
    fwMain.position.set(0, 0.17, -2.22);
    car.add(fwMain);
    const fwFlap = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.05, 0.26), accentMat);
    fwFlap.position.set(0, 0.23, -2.10);
    fwFlap.rotation.x = 0.18;
    car.add(fwFlap);
    [-0.96, 0.96].forEach((ex) => {
      const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.28, 0.52), trimMat);
      endplate.position.set(ex, 0.26, -2.18);
      car.add(endplate);
    });

    // 6. High-Downforce Rear Wing (+Z) + FIA Rain/Brake Light + Twin Plasma Thrusters
    [-0.54, 0.54].forEach((px) => {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, 0.32), carbonMat);
      pylon.position.set(px, 0.74, 1.88);
      car.add(pylon);
    });
    const rwPlane = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.07, 0.42), accentMat);
    rwPlane.position.set(0, 1.02, 1.92);
    rwPlane.rotation.x = -0.15;
    car.add(rwPlane);
    const rwDrs = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.06, 0.24), trimMat);
    rwDrs.position.set(0, 1.13, 1.98);
    rwDrs.rotation.x = -0.25;
    car.add(rwDrs);
    [-0.89, 0.89].forEach((ex) => {
      const rwEnd = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.52, 0.54), bodyMat);
      rwEnd.position.set(ex, 0.98, 1.92);
      car.add(rwEnd);
    });

    const rearRainLight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.06), brakeLightMat);
    rearRainLight.position.set(0, 0.40, 2.14);
    car.add(rearRainLight);

    [-0.26, 0.26].forEach((tx) => {
      const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 0.22, 10), glowMat);
      exhaust.rotation.x = Math.PI / 2;
      exhaust.position.set(tx, 0.32, 2.14);
      car.add(exhaust);
    });

    // 7. Titanium Cockpit Halo Bar
    const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.036, 8, 18, Math.PI), carbonMat);
    haloRing.rotation.x = Math.PI / 2 - 0.16;
    haloRing.rotation.z = Math.PI;
    haloRing.position.set(0, 0.78, -0.10);
    car.add(haloRing);
    const haloPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.28, 8), carbonMat);
    haloPillar.position.set(0, 0.68, -0.50);
    haloPillar.rotation.x = -0.35;
    car.add(haloPillar);

    // 8. 4 Wide Open-Wheel F1 Slick Tires + Glowing Hero Alloy Rims + Wishbones
    const wheels = [];
    const wheelSpecs = [
      { x: -0.92, y: 0.34, z: -1.42, r: 0.34, w: 0.34 },
      { x:  0.92, y: 0.34, z: -1.42, r: 0.34, w: 0.34 },
      { x: -0.95, y: 0.36, z:  1.36, r: 0.36, w: 0.42 },
      { x:  0.95, y: 0.36, z:  1.36, r: 0.36, w: 0.42 }
    ];
    wheelSpecs.forEach((ws) => {
      const wPivot = new THREE.Group();
      wPivot.position.set(ws.x, ws.y, ws.z);

      const tire = new THREE.Mesh(new THREE.CylinderGeometry(ws.r, ws.r, ws.w, 18), tireMat);
      tire.rotation.z = Math.PI / 2;
      wPivot.add(tire);

      const rim = new THREE.Mesh(new THREE.CylinderGeometry(ws.r * 0.58, ws.r * 0.58, ws.w + 0.015, 12), trimMat);
      rim.rotation.z = Math.PI / 2;
      wPivot.add(rim);

      const hubGlow = new THREE.Mesh(new THREE.CylinderGeometry(ws.r * 0.24, ws.r * 0.24, ws.w + 0.025, 10), glowMat);
      hubGlow.rotation.z = Math.PI / 2;
      wPivot.add(hubGlow);

      // Carbon suspension wishbone strut connecting wheel to chassis
      const strut = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(ws.x) - 0.32, 0.04, 0.14), carbonMat);
      strut.position.set(ws.x * 0.52, ws.y, ws.z);
      car.add(strut);

      car.add(wPivot);
      wheels.push(wPivot);
    });

    // 9. Visible 3D Superhero Driver Seated in the Open Cockpit!
    if (typeof bridge.create3DHumanFighter === 'function') {
      const archIdx = Math.max(0, bridge.HERO_ARCHETYPES.indexOf(heroArch));
      const driverRig = bridge.create3DHumanFighter(0, 0, 'hero', archIdx, { skipNameplate: true });
      // Remember create3DHumanFighter faces +Z; rotate Math.PI so Hero faces -Z (forward)!
      driverRig.root.rotation.y = Math.PI;
      driverRig.root.scale.set(0.84, 0.84, 0.84);
      // Lower into cockpit bucket seat & tuck legs forward so boots never poke under car floor
      driverRig.root.position.set(0, -0.18, -0.05);
      if (driverRig.leftLegPivot) driverRig.leftLegPivot.visible = false;
      if (driverRig.rightLegPivot) driverRig.rightLegPivot.visible = false;
      if (driverRig.pelvisGroup) driverRig.pelvisGroup.visible = false;
      if (driverRig.leftArmPivot) driverRig.leftArmPivot.rotation.set(-1.32, 0.22, 0.18);
      if (driverRig.rightArmPivot) driverRig.rightArmPivot.rotation.set(-1.32, -0.22, -0.18);
      car.add(driverRig.root);
    }

    // Mini cockpit steering wheel in rival car
    const miniWheel = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 8, 14), trimMat);
    miniWheel.position.set(0, 0.60, -0.34);
    miniWheel.rotation.x = 0.25;
    car.add(miniWheel);

    // 10. Overhead Floating Hero Nameplate
    const badge = makeNameplateSprite('#' + (carNum + 2) + ' ' + heroArch.name, trimHex);
    badge.position.set(0, 1.82, 0);
    car.add(badge);

    return { root: car, wheels, brakeLightMat };
  }

  // ==========================================================================
  // HIGH-DETAIL FIRST-PERSON INTERIOR F1/GT CAR COCKPIT (ATTACHED TO CAMERA)
  // ==========================================================================
  function buildFirstPersonCockpit() {
    const root = new THREE.Group();
    // Slight neutral camera-relative anchor: driver's eyes are at (0, 0, 0) looking down -Z!
    const customSkin = (typeof window !== 'undefined' && window.FOD_CUSTOM_SKIN) ? window.FOD_CUSTOM_SKIN : null;
    const suitCol = (customSkin && customSkin.suit) ? customSkin.suit : '#dc2626';
    const gloveCol = (customSkin && customSkin.gauntlets) ? customSkin.gauntlets : '#dc2626';
    const trimCol = (customSkin && customSkin.emblem) ? customSkin.emblem : '#facc15';
    const visorCol = (customSkin && customSkin.visor) ? customSkin.visor : '#38bdf8';

    const alcantaraMat = new THREE.MeshStandardMaterial({ color: 0x181f2e, emissive: 0x0b101b, emissiveIntensity: 0.55, roughness: 0.84, metalness: 0.08 });
    const carbonMat = new THREE.MeshStandardMaterial({ color: 0x111724, emissive: 0x090d16, emissiveIntensity: 0.50, roughness: 0.36, metalness: 0.48 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x1e293b, emissiveIntensity: 0.32, roughness: 0.26, metalness: 0.88 });
    const heroPaintMat = new THREE.MeshStandardMaterial({ color: suitCol, emissive: suitCol, emissiveIntensity: 0.14, roughness: 0.22, metalness: 0.62 });
    const heroTrimMat = new THREE.MeshStandardMaterial({ color: trimCol, emissive: trimCol, emissiveIntensity: 0.22, roughness: 0.28, metalness: 0.82 });
    const gloveMat = new THREE.MeshStandardMaterial({ color: gloveCol, emissive: gloveCol, emissiveIntensity: 0.18, roughness: 0.42, metalness: 0.18 });
    const sleeveMat = new THREE.MeshStandardMaterial({ color: suitCol, emissive: suitCol, emissiveIntensity: 0.15, roughness: 0.55, metalness: 0.15 });
    const pipingMat = new THREE.MeshBasicMaterial({ color: visorCol, toneMapped: false });
    const stitchRedMat = new THREE.MeshBasicMaterial({ color: 0xef4444, toneMapped: false });

    // (Zero runtime PointLight in cockpit -> prevents synchronous D3D11 HLSL shader recompile stalls on Windows PCs!)

    // 1. EXTERIOR HOOD / NOSECONE & FRONT FENDERS VISIBLE THROUGH WINDSHIELD
    const hood = new THREE.Mesh(roundedBoxGeo(0.92, 0.14, 1.25, 0.05), heroPaintMat);
    hood.position.set(0, -0.37, -1.42);
    hood.rotation.x = 0.08;
    root.add(hood);

    const hoodStripe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 1.18), heroTrimMat);
    hoodStripe.position.set(0, -0.295, -1.42);
    hoodStripe.rotation.x = 0.08;
    root.add(hoodStripe);

    [-0.64, 0.64].forEach((fx) => {
      const fender = new THREE.Mesh(roundedBoxGeo(0.32, 0.19, 1.05, 0.07), heroPaintMat);
      fender.position.set(fx, -0.33, -1.36);
      fender.rotation.x = 0.05;
      root.add(fender);

      const louvre = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 0.42), carbonMat);
      louvre.position.set(fx, -0.23, -1.32);
      root.add(louvre);
    });

    // 2. SCULPTED DASHBOARD COWL, TURBINE AIR VENTS & CARBON CENTER CONSOLE
    const dashBase = new THREE.Mesh(roundedBoxGeo(1.56, 0.30, 0.56, 0.06), alcantaraMat);
    dashBase.position.set(0, -0.39, -0.74);
    root.add(dashBase);

    // Stitched accent trim across dashboard horizon
    const dashStitch = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.012, 0.02), stitchRedMat);
    dashStitch.position.set(0, -0.242, -0.52);
    root.add(dashStitch);

    // Sculpted instrument binnacle hood over the digital dashboard (front face at z = -0.535)
    const binnacle = new THREE.Mesh(roundedBoxGeo(0.42, 0.165, 0.19, 0.032), carbonMat);
    binnacle.position.set(0, -0.155, -0.63);
    root.add(binnacle);

    // Left & Right Brushed Metal Turbine Air Vents
    [-0.48, 0.48].forEach((vx) => {
      const ventRing = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.009, 8, 18), metalMat);
      ventRing.position.set(vx, -0.29, -0.51);
      root.add(ventRing);
      const ventCore = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.03, 14), carbonMat);
      ventCore.rotation.x = Math.PI / 2;
      ventCore.position.set(vx, -0.29, -0.52);
      root.add(ventCore);
    });

    // Angled Carbon-Fiber Center Console (right side, +X) with Glowing F1 Rotary Dials & Toggle Buttons
    const centerConsole = new THREE.Mesh(roundedBoxGeo(0.28, 0.26, 0.42, 0.035), carbonMat);
    centerConsole.position.set(0.31, -0.40, -0.54);
    centerConsole.rotation.x = 0.45;
    centerConsole.rotation.y = -0.18;
    root.add(centerConsole);

    const buttonColors = [0xef4444, 0xfacc15, 0x38bdf8, 0x22c55e, 0xa855f7, 0xf97316];
    for (let bi = 0; bi < 6; bi++) {
      const bx = 0.245 + (bi % 3) * 0.055;
      const by = -0.315 - Math.floor(bi / 3) * 0.052;
      const btn = new THREE.Mesh(
        new THREE.CylinderGeometry(0.014, 0.016, 0.018, 10),
        new THREE.MeshBasicMaterial({ color: buttonColors[bi], toneMapped: false })
      );
      btn.rotation.x = Math.PI / 2 - 0.35;
      btn.position.set(bx, by, -0.42 + Math.floor(bi / 3) * 0.04);
      root.add(btn);
    }

    // 3. WINDSHIELD A-PILLARS, TITANIUM ROLLBAR / HALO ARCH, ROOF HEADER & SIDE MIRRORS
    [-1, 1].forEach((side) => {
      // Angled carbon A-Pillar framing panoramic windshield without blocking central road sightlines
      const aPillar = new THREE.Mesh(roundedBoxGeo(0.075, 0.76, 0.09, 0.02), carbonMat);
      aPillar.position.set(side * 0.68, 0.06, -0.62);
      aPillar.rotation.z = side * 0.26;
      aPillar.rotation.x = 0.42;
      root.add(aPillar);

      // Door sill & side window trim
      const doorSill = new THREE.Mesh(roundedBoxGeo(0.11, 0.22, 0.85, 0.03), alcantaraMat);
      doorSill.position.set(side * 0.74, -0.32, -0.36);
      root.add(doorSill);

      // Exterior aerodynamic wing mirror visible outside A-pillar
      const mirrorStalk = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.028, 0.04), carbonMat);
      mirrorStalk.position.set(side * 0.74, -0.14, -0.74);
      root.add(mirrorStalk);
      const mirrorPod = new THREE.Mesh(roundedBoxGeo(0.15, 0.085, 0.07, 0.02), heroPaintMat);
      mirrorPod.position.set(side * 0.82, -0.12, -0.76);
      root.add(mirrorPod);
    });

    // Top Canopy Header / Sun-Strip Visor
    const roofHeader = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.085, 0.34), carbonMat);
    roofHeader.position.set(0, 0.41, -0.54);
    roofHeader.rotation.x = 0.18;
    root.add(roofHeader);

    // Subtle subtle tinted windshield glass sheen (ultra-clear opacity 0.05 so city colors pop!)
    const glassMat = new THREE.MeshBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.045,
      depthWrite: false
    });
    const windshield = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.68), glassMat);
    windshield.position.set(0, 0.08, -0.70);
    windshield.rotation.x = -0.32;
    root.add(windshield);

    // 4. WIDE REAR-VIEW MIRROR / LIVE RIVAL PROXIMITY RADAR PANEL (cleanly below top HUD bar!)
    const mirrorCanvas = document.createElement('canvas');
    mirrorCanvas.width = 512;
    mirrorCanvas.height = 112;
    const mirrorTex = new THREE.CanvasTexture(mirrorCanvas);
    mirrorTex.anisotropy = 4;

    const mirrorStalkTop = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.16, 8), carbonMat);
    mirrorStalkTop.position.set(0, 0.27, -0.55);
    root.add(mirrorStalkTop);

    const mirrorFrame = new THREE.Mesh(roundedBoxGeo(0.36, 0.082, 0.030, 0.010), carbonMat);
    mirrorFrame.position.set(0, 0.192, -0.55);
    mirrorFrame.rotation.x = 0.08;
    root.add(mirrorFrame);

    const mirrorScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.338, 0.066),
      new THREE.MeshBasicMaterial({ map: mirrorTex, toneMapped: false })
    );
    mirrorScreen.position.set(0, 0.192, -0.533);
    mirrorScreen.rotation.x = 0.08;
    root.add(mirrorScreen);

    // 5. LIVE DIGITAL DASHBOARD CLUSTER (Speed KM/H, Gear 1-6/N/R, RPM Bar, Pos 1ST/5, % to CNE, Timer)
    const dashCanvas = document.createElement('canvas');
    dashCanvas.width = 512;
    dashCanvas.height = 256;
    const dashTex = new THREE.CanvasTexture(dashCanvas);
    dashTex.anisotropy = 4;

    const dashScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.355, 0.142),
      new THREE.MeshBasicMaterial({ map: dashTex, toneMapped: false })
    );
    // Mounted flush on the FRONT face of the binnacle (z = -0.528) so 100% of the OLED cluster is crystal clear!
    dashScreen.position.set(0, -0.155, -0.528);
    dashScreen.rotation.x = -0.06;
    root.add(dashScreen);

    // 6. DETAILED 3D OPEN-TOP F1 STEERING YOKE + 10 LED SHIFT LIGHTS + CUSTOM-SKIN GLOVED HANDS
    const steerColumn = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.042, 0.22, 12), carbonMat);
    steerColumn.rotation.x = Math.PI / 2 + 0.14;
    steerColumn.position.set(0, -0.255, -0.49);
    root.add(steerColumn);

    const wheelPivot = new THREE.Group();
    // Open-top F1 yoke at y = -0.225 so both gloved hands sit cleanly above HUD and digital dash sits clearly above yoke!
    wheelPivot.position.set(0, -0.225, -0.395);
    wheelPivot.rotation.x = -0.14;
    root.add(wheelPivot);

    const wheelR = 0.128;
    // Left & Right sculpted F1 vertical grip handles (open top so OLED dashboard is never blocked!)
    [-1, 1].forEach((side) => {
      const sideArc = new THREE.Mesh(
        new THREE.TorusGeometry(wheelR, 0.018, 10, 16, Math.PI * 0.44),
        alcantaraMat
      );
      sideArc.rotation.z = side > 0 ? -Math.PI * 0.22 : (Math.PI - Math.PI * 0.22);
      wheelPivot.add(sideArc);

      // Top grip horn caps
      const hornCap = new THREE.Mesh(new THREE.SphereGeometry(0.019, 10, 10), heroTrimMat);
      hornCap.position.set(side * wheelR * Math.cos(Math.PI * 0.22), wheelR * Math.sin(Math.PI * 0.22), 0);
      wheelPivot.add(hornCap);

      // Brushed metal horizontal spoke
      const spoke = new THREE.Mesh(roundedBoxGeo(0.115, 0.030, 0.018, 0.006), metalMat);
      spoke.position.set(side * 0.064, -0.004, 0);
      wheelPivot.add(spoke);

      // Paddle shifter (- left, + right) behind spoke
      const paddle = new THREE.Mesh(roundedBoxGeo(0.026, 0.072, 0.008, 0.003), heroTrimMat);
      paddle.position.set(side * 0.092, 0.018, -0.024);
      wheelPivot.add(paddle);
    });

    // Recessed F1 carbon LED shift-light top bridge & flat bottom bridge
    const topBridge = new THREE.Mesh(roundedBoxGeo(0.21, 0.024, 0.024, 0.007), carbonMat);
    topBridge.position.set(0, 0.052, 0.006);
    wheelPivot.add(topBridge);

    const botBridge = new THREE.Mesh(roundedBoxGeo(0.19, 0.022, 0.022, 0.007), carbonMat);
    botBridge.position.set(0, -0.088, 0);
    wheelPivot.add(botBridge);

    const botSpoke = new THREE.Mesh(roundedBoxGeo(0.032, 0.072, 0.018, 0.006), carbonMat);
    botSpoke.position.set(0, -0.048, 0);
    wheelPivot.add(botSpoke);

    // Sculpted Center Carbon Plate + Hero Gold/Maple Crest + 4 F1 Thumb Buttons & Rotary Dials
    const hubPlate = new THREE.Mesh(roundedBoxGeo(0.108, 0.078, 0.026, 0.012), carbonMat);
    hubPlate.position.set(0, -0.006, 0.006);
    wheelPivot.add(hubPlate);

    const hubRing = new THREE.Mesh(new THREE.TorusGeometry(0.020, 0.0038, 8, 18), heroTrimMat);
    hubRing.position.set(0, -0.004, 0.021);
    wheelPivot.add(hubRing);

    const wheelBtns = [
      { x: -0.038, y:  0.016, c: 0xef4444 },
      { x:  0.038, y:  0.016, c: 0x22c55e },
      { x: -0.036, y: -0.022, c: 0xfacc15 },
      { x:  0.036, y: -0.022, c: 0x38bdf8 }
    ];
    wheelBtns.forEach((wb) => {
      const bMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.009, 0.012, 10),
        new THREE.MeshBasicMaterial({ color: wb.c, toneMapped: false })
      );
      bMesh.rotation.x = Math.PI / 2;
      bMesh.position.set(wb.x, wb.y, 0.021);
      wheelPivot.add(bMesh);
    });

    // 10 Glowing LED RPM Shift Lights across the top bridge of the F1 yoke!
    const shiftLeds = [];
    for (let li = 0; li < 10; li++) {
      const lx = -0.0765 + li * 0.017;
      const ledMat = new THREE.MeshBasicMaterial({ color: 0x1e293b, toneMapped: false });
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.0056, 8, 8), ledMat);
      led.position.set(lx, 0.052, 0.020);
      wheelPivot.add(led);
      shiftLeds.push(ledMat);
    }

    // 7. 3D DRIVER HANDS, THUMBS, KNUCKLE ARMOR & FOREARMS GRIPPING THE WHEEL (9 & 3 O'CLOCK)
    const handMeshes = { gloves: [gloveMat], sleeves: [sleeveMat], trims: [heroTrimMat], pipings: [pipingMat] };
    [-1, 1].forEach((side) => {
      const handGroup = new THREE.Group();
      handGroup.position.set(side * (wheelR + 0.004), -0.002, 0.014);

      // Sculpted racing glove palm/back gripping the rim
      const palm = new THREE.Mesh(roundedBoxGeo(0.062, 0.082, 0.066, 0.018), gloveMat);
      handGroup.add(palm);

      // Hero knuckle armor plate
      const knucklePlate = new THREE.Mesh(roundedBoxGeo(0.048, 0.056, 0.018, 0.006), heroTrimMat);
      knucklePlate.position.set(side * 0.014, 0, 0.032);
      handGroup.add(knucklePlate);

      // Glowing energy wrist piping
      const cuffPipe = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.0045, 8, 14), pipingMat);
      cuffPipe.rotation.y = Math.PI / 2;
      cuffPipe.position.set(side * 0.01, -0.02, 0.048);
      handGroup.add(cuffPipe);

      // Wrapped fingers around the front/inside of the wheel grip
      for (let fi = 0; fi < 4; fi++) {
        const fy = 0.026 - fi * 0.017;
        const finger = new THREE.Mesh(roundedBoxGeo(0.038, 0.014, 0.036, 0.005), gloveMat);
        finger.position.set(-side * 0.018, fy, -0.018);
        handGroup.add(finger);
      }

      // Thumb resting naturally over the wheel spoke notch
      const thumb = new THREE.Mesh(roundedBoxGeo(0.042, 0.020, 0.024, 0.008), gloveMat);
      thumb.position.set(-side * 0.026, 0.032, 0.018);
      thumb.rotation.z = -side * 0.38;
      handGroup.add(thumb);

      // Angled Hero forearm extending back toward driver's shoulders
      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.046, 0.28, 12), sleeveMat);
      forearm.rotation.x = Math.PI / 2 - 0.36;
      forearm.rotation.z = -side * 0.24;
      forearm.position.set(side * 0.042, -0.055, 0.155);
      handGroup.add(forearm);

      wheelPivot.add(handGroup);
    });

    return {
      root,
      wheelPivot,
      shiftLeds,
      dashCanvas,
      dashCtx: dashCanvas.getContext('2d'),
      dashTex,
      mirrorCanvas,
      mirrorCtx: mirrorCanvas.getContext('2d'),
      mirrorTex,
      handMeshes,
      heroPaintMat,
      heroTrimMat
    };
  }

  function refreshCockpitHeroSkin(cockpit) {
    if (!cockpit) return;
    const sk = (typeof window !== 'undefined' && window.FOD_CUSTOM_SKIN) ? window.FOD_CUSTOM_SKIN : null;
    if (!sk) return;
    if (sk.suit) {
      cockpit.heroPaintMat.color.set(sk.suit);
      cockpit.handMeshes.sleeves.forEach(m => m.color.set(sk.suit));
    }
    if (sk.gauntlets) {
      cockpit.handMeshes.gloves.forEach(m => m.color.set(sk.gauntlets));
    }
    if (sk.emblem) {
      cockpit.heroTrimMat.color.set(sk.emblem);
      if (cockpit.heroTrimMat.emissive) cockpit.heroTrimMat.emissive.set(sk.emblem);
    }
    if (sk.visor) {
      cockpit.handMeshes.pipings.forEach(m => m.color.set(sk.visor));
    }
  }

  function renderDigitalDashboard(cockpit, telemetry) {
    const g = cockpit.dashCtx;
    if (!g) return;
    const W = 512, H = 256;

    // Crisp dark OLED instrument screen background
    g.fillStyle = '#050811';
    g.fillRect(0, 0, W, H);

    // Outer telemetry bezel frame
    g.strokeStyle = '#38bdf8';
    g.lineWidth = 4;
    g.strokeRect(4, 4, W - 8, H - 8);

    // 1. Top Segmented Color-Coded RPM Bar (16 blocks: green -> yellow -> red -> cyan flash)
    const rpmFrac = clamp(telemetry.rpmFrac, 0, 1);
    const SEG_N = 18;
    const segW = (W - 36) / SEG_N;
    const flashShift = rpmFrac > 0.93 && ((Math.floor(telemetry.time * 16) & 1) === 0);
    for (let i = 0; i < SEG_N; i++) {
      const thresh = (i + 0.5) / SEG_N;
      const lit = rpmFrac >= thresh;
      let col = '#162033';
      if (lit) {
        if (flashShift) col = '#38bdf8';
        else if (i < 8) col = '#22c55e';
        else if (i < 13) col = '#facc15';
        else col = '#ef4444';
      }
      g.fillStyle = col;
      g.fillRect(18 + i * segW, 14, segW - 4, 24);
    }

    // 2. Center Giant F1 Gear Indicator Box
    g.fillStyle = '#0f172a';
    g.strokeStyle = flashShift ? '#38bdf8' : '#facc15';
    g.lineWidth = 4;
    g.fillRect(208, 52, 96, 112);
    g.strokeRect(208, 52, 96, 112);

    g.fillStyle = '#94a3b8';
    g.font = 'bold 16px "Chakra Petch", Arial, sans-serif';
    g.textAlign = 'center';
    g.fillText('GEAR', 256, 72);

    g.fillStyle = flashShift ? '#38bdf8' : '#fde047';
    g.font = '900 72px "Chakra Petch", Arial, sans-serif';
    g.fillText(String(telemetry.gear), 256, 138);

    // 3. Left Giant Speedometer (KM/H)
    g.textAlign = 'center';
    g.fillStyle = '#ffffff';
    g.font = '900 64px "Chakra Petch", Arial, sans-serif';
    g.fillText(String(telemetry.kmh), 106, 116);
    g.fillStyle = '#38bdf8';
    g.font = '800 20px "Chakra Petch", Arial, sans-serif';
    g.fillText('KM / H', 106, 148);

    // 4. Right Position & Progress to CNE
    g.textAlign = 'center';
    g.fillStyle = telemetry.place === 1 ? '#fde047' : '#f8fafc';
    g.font = '900 42px "Chakra Petch", Arial, sans-serif';
    g.fillText(ordinal(telemetry.place) + '/5', 406, 102);

    g.fillStyle = '#22c55e';
    g.font = '800 24px "Chakra Petch", Arial, sans-serif';
    g.fillText(telemetry.progressPct + '% CNE', 406, 144);

    // 5. Bottom Strip: Race Timer & Current Street Name
    g.fillStyle = '#0f172a';
    g.fillRect(14, 182, W - 28, 58);
    g.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    g.lineWidth = 2;
    g.strokeRect(14, 182, W - 28, 58);

    g.textAlign = 'left';
    g.fillStyle = '#fde047';
    g.font = '800 26px "Chakra Petch", monospace';
    g.fillText('⏱ ' + formatRaceTime(telemetry.raceTime), 28, 219);

    g.textAlign = 'right';
    g.fillStyle = '#cbd5e1';
    g.font = '700 20px "Chakra Petch", Arial, sans-serif';
    const stShort = (telemetry.street || 'TORONTO GP').slice(0, 20).toUpperCase();
    g.fillText(stShort, W - 26, 218);

    cockpit.dashTex.needsUpdate = true;
  }

  function renderRearViewMirror(cockpit, playerCar, rivals) {
    const g = cockpit.mirrorCtx;
    if (!g) return;
    const W = 512, H = 112;

    // Sky + asphalt rear-view horizon reflection + live Rival Proximity Radar!
    const skyG = g.createLinearGradient(0, 0, 0, H * 0.52);
    skyG.addColorStop(0, '#0f172a');
    skyG.addColorStop(1, '#1e3a5f');
    g.fillStyle = skyG;
    g.fillRect(0, 0, W, H * 0.52);

    const roadG = g.createLinearGradient(0, H * 0.52, 0, H);
    roadG.addColorStop(0, '#1e293b');
    roadG.addColorStop(1, '#0b0f19');
    g.fillStyle = roadG;
    g.fillRect(0, H * 0.52, W, H * 0.48);

    // Perspective road kerbs receding behind car
    g.strokeStyle = 'rgba(239, 68, 68, 0.7)';
    g.lineWidth = 4;
    g.beginPath(); g.moveTo(48, H); g.lineTo(205, H * 0.52); g.stroke();
    g.beginPath(); g.moveTo(W - 48, H); g.lineTo(W - 205, H * 0.52); g.stroke();

    // Dashed centerline
    g.strokeStyle = 'rgba(250, 204, 21, 0.55)';
    g.lineWidth = 3;
    g.beginPath(); g.moveTo(W / 2, H); g.lineTo(W / 2, H * 0.54); g.stroke();

    // Draw Rival Hero Cars visible behind you (ds < 4m && ds > -90m)
    const behind = [];
    for (let i = 0; i < rivals.length; i++) {
      const r = rivals[i];
      const ds = playerCar.s - r.s; // positive means rival is behind player!
      if (ds > -4 && ds < 95) {
        behind.push({ r, ds });
      }
    }
    behind.sort((a, b) => b.ds - a.ds); // draw farthest first

    for (let i = 0; i < behind.length; i++) {
      const { r, ds } = behind[i];
      const depthFrac = clamp(1 - Math.max(0, ds) / 90, 0.15, 1.0);
      // Mirror flips left/right naturally relative to driver looking forward: rival on driver's right (+lat) appears on right side of mirror!
      const relLat = clamp((r.lat - playerCar.lat) / 5.2, -1, 1);
      const cx = W * 0.5 + relLat * (W * 0.36) * depthFrac;
      const cy = H * 0.54 + depthFrac * (H * 0.34);
      const cw = 18 + depthFrac * 46;
      const ch = 10 + depthFrac * 22;
      const col = '#' + new THREE.Color(r.hero.vestColor || 0x38bdf8).getHexString();
      const trim = '#' + new THREE.Color(r.hero.emblemColor || 0xfacc15).getHexString();

      // Car silhouette + headlights in mirror
      g.fillStyle = col;
      g.fillRect(cx - cw * 0.5, cy - ch * 0.5, cw, ch);
      g.strokeStyle = trim;
      g.lineWidth = 2;
      g.strokeRect(cx - cw * 0.5, cy - ch * 0.5, cw, ch);
      g.fillStyle = '#fef08a';
      g.fillRect(cx - cw * 0.42, cy - 2, 6, 5);
      g.fillRect(cx + cw * 0.42 - 6, cy - 2, 6, 5);

      if (ds < 42) {
        g.fillStyle = '#ffffff';
        g.font = 'bold 13px "Chakra Petch", Arial, sans-serif';
        g.textAlign = 'center';
        g.fillText(r.hero.name.split(' ')[0] + ' ' + Math.max(1, Math.round(ds)) + 'm', cx, Math.max(18, cy - ch * 0.65));
      }
    }

    // Header label
    g.fillStyle = 'rgba(56, 189, 248, 0.85)';
    g.font = 'bold 12px "Chakra Petch", Arial, sans-serif';
    g.textAlign = 'left';
    g.fillText('◀ REAR MIRROR / RIVAL RADAR', 10, 15);
    g.strokeStyle = '#334155';
    g.lineWidth = 3;
    g.strokeRect(1.5, 1.5, W - 3, H - 3);

    cockpit.mirrorTex.needsUpdate = true;
  }

  // ---------- Render Random Circuit Map Preview during 3..2..1..GO! ----------
  function drawStartCircuitMap(track) {
    const can = document.getElementById('cne-f1-route-canvas');
    if (!can || !track) return;
    const g = can.getContext('2d');
    const W = can.width, H = can.height;
    g.fillStyle = '#060a14';
    g.fillRect(0, 0, W, H);

    // Subtle telemetry grid
    g.strokeStyle = 'rgba(56, 189, 248, 0.12)';
    g.lineWidth = 1;
    for (let x = 0; x < W; x += 36) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 0; y < H; y += 36) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }

    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    const samples = track.samples;
    for (let i = 0; i < samples.length; i += 2) {
      const p = samples[i];
      if (p.s > track.finishS + 15) break;
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.z < minZ) minZ = p.z;
      if (p.z > maxZ) maxZ = p.z;
    }
    const pad = 28;
    const spanX = Math.max(80, maxX - minX);
    const spanZ = Math.max(80, maxZ - minZ);
    const sc = Math.min((W - pad * 2) / spanX, (H - pad * 2) / spanZ);
    const ox = W * 0.5 - ((minX + maxX) * 0.5) * sc;
    const oz = H * 0.5 - ((minZ + maxZ) * 0.5) * sc;

    // Outer red/gold glow ribbon
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.strokeStyle = 'rgba(239, 68, 68, 0.42)';
    g.lineWidth = 11;
    g.beginPath();
    for (let i = 0; i < samples.length; i += 2) {
      const p = samples[i];
      if (p.s > track.finishS + 5) break;
      const px = p.x * sc + ox, py = p.z * sc + oz;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke();

    // Inner bright yellow/cyan racing line
    g.strokeStyle = '#facc15';
    g.lineWidth = 4.2;
    g.stroke();

    // Turn apex dots
    for (let ti = 0; ti < track.turnMarkers.length; ti++) {
      const tm = track.turnMarkers[ti];
      g.fillStyle = '#38bdf8';
      g.beginPath();
      g.arc(tm.x * sc + ox, tm.z * sc + oz, 4.2, 0, Math.PI * 2);
      g.fill();
    }

    // Start Marker (Green) & CNE Finish Marker (Checkered Gold/Red)
    const st = sampleTrackAtS(track, 26);
    const fn = sampleTrackAtS(track, track.finishS);
    g.fillStyle = '#22c55e';
    g.beginPath(); g.arc(st.x * sc + ox, st.z * sc + oz, 7.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff';
    g.font = 'bold 15px "Chakra Petch", Arial, sans-serif';
    g.textAlign = 'left';
    g.fillText('START', Math.min(W - 64, st.x * sc + ox + 10), clamp(st.z * sc + oz + 4, 18, H - 10));

    g.fillStyle = '#ef4444';
    g.strokeStyle = '#fef08a';
    g.lineWidth = 3;
    g.beginPath(); g.arc(fn.x * sc + ox, fn.z * sc + oz, 8.5, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#fef08a';
    g.textAlign = 'left';
    g.fillText('🏁 CNE', clamp(fn.x * sc + ox + 11, 8, W - 72), clamp(fn.z * sc + oz - 6, 18, H - 10));
  }

  // ==========================================================================
  // WEBAUDIO SYNTHESIZED MULTI-GEAR F1 V10 / HYBRID ENGINE NOTE
  // ==========================================================================
  function createF1AudioController(bridge) {
    let nodes = null;

    function ensure() {
      if (nodes) return nodes;
      const audio = bridge.getAudio && bridge.getAudio();
      if (!audio || !audio.ctx) return null;
      const ctx = audio.ctx;
      try {
        if (ctx.state === 'suspended') ctx.resume();
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const sub = ctx.createOscillator();
        const bandpass = ctx.createBiquadFilter();
        const lowpass = ctx.createBiquadFilter();
        const master = ctx.createGain();

        osc1.type = 'sawtooth';
        osc2.type = 'sawtooth';
        osc2.detune.value = 14;
        sub.type = 'triangle';

        bandpass.type = 'peaking';
        bandpass.frequency.value = 420;
        bandpass.Q.value = 2.2;
        bandpass.gain.value = 7.0;

        lowpass.type = 'lowpass';
        lowpass.frequency.value = 1400;

        master.gain.value = 0.0;

        osc1.connect(bandpass);
        osc2.connect(bandpass);
        sub.connect(lowpass);
        bandpass.connect(lowpass);
        lowpass.connect(master);
        master.connect(ctx.destination);

        osc1.start();
        osc2.start();
        sub.start();
        nodes = { ctx, osc1, osc2, sub, bandpass, lowpass, master };
      } catch (e) {
        nodes = null;
      }
      return nodes;
    }

    function update(rpmFrac, throttle, active) {
      const audio = bridge.getAudio && bridge.getAudio();
      if (!active || !audio || audio.isMuted) {
        if (nodes) {
          nodes.master.gain.setTargetAtTime(0, nodes.ctx.currentTime, 0.05);
        }
        return;
      }
      const n = ensure();
      if (!n) return;
      const t = n.ctx.currentTime;
      // F1 scream climbs from ~85 Hz idle to ~370 Hz high-rev V10 wail!
      const baseHz = 82 + rpmFrac * 285;
      n.osc1.frequency.setTargetAtTime(baseHz, t, 0.035);
      n.osc2.frequency.setTargetAtTime(baseHz * 1.5, t, 0.035);
      n.sub.frequency.setTargetAtTime(baseHz * 0.5, t, 0.04);
      n.bandpass.frequency.setTargetAtTime(280 + rpmFrac * 950, t, 0.05);
      n.lowpass.frequency.setTargetAtTime(850 + rpmFrac * 2400 + (throttle > 0 ? 500 : 0), t, 0.05);
      const vol = 0.038 + rpmFrac * 0.045 + (throttle > 0 ? 0.025 : 0);
      n.master.gain.setTargetAtTime(vol, t, 0.05);
    }

    function playTone(freq, dur, type, vol) {
      const audio = bridge.getAudio && bridge.getAudio();
      if (!audio || !audio.ctx || audio.isMuted) return;
      try {
        const ctx = audio.ctx;
        if (ctx.state === 'suspended') ctx.resume();
        const t = ctx.currentTime;
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = type || 'sine';
        o.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(vol || 0.11, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(t);
        o.stop(t + dur + 0.02);
      } catch (e) {}
    }

    function playBumpSfx(intensity) {
      const audio = bridge.getAudio && bridge.getAudio();
      if (!audio || !audio.ctx || audio.isMuted) return;
      try {
        const ctx = audio.ctx;
        if (ctx.state === 'suspended') ctx.resume();
        const t = ctx.currentTime;
        const k = clamp(intensity || 0.75, 0.25, 1.0);

        // Cushioned rubber/carbon bumper thud (non-jarring, punchy feedback)
        const thud = ctx.createOscillator();
        const tg = ctx.createGain();
        thud.type = 'triangle';
        thud.frequency.setValueAtTime(135 * (0.85 + k * 0.25), t);
        thud.frequency.exponentialRampToValueAtTime(48, t + 0.14);
        tg.gain.setValueAtTime(0.16 * k, t);
        tg.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
        thud.connect(tg);
        tg.connect(ctx.destination);
        thud.start(t);
        thud.stop(t + 0.16);

        // Brief tire-rub chirp overtones
        const rub = ctx.createOscillator();
        const rg = ctx.createGain();
        rub.type = 'sawtooth';
        rub.frequency.setValueAtTime(220, t);
        rub.frequency.exponentialRampToValueAtTime(110, t + 0.09);
        rg.gain.setValueAtTime(0.045 * k, t);
        rg.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
        rub.connect(rg);
        rg.connect(ctx.destination);
        rub.start(t);
        rub.stop(t + 0.11);
      } catch (e) {}
    }

    function playVictoryFanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, idx) => {
        setTimeout(() => playTone(f, 0.32, 'triangle', 0.13), idx * 110);
      });
    }

    function silence() {
      if (nodes) {
        try { nodes.master.gain.setTargetAtTime(0, nodes.ctx.currentTime, 0.04); } catch (e) {}
      }
    }

    return { update, playTone, playBumpSfx, playVictoryFanfare, silence };
  }

  // ==========================================================================
  // MAIN CNE GRAND PRIX CONTROLLER
  // ==========================================================================
  const GEAR_MAX_SPEEDS = [11.0, 20.0, 29.5, 39.0, 47.0, 54.0]; // m/s (~195-218 KM/H displayed F1 scale!)
  const KM_SCALE = 4.05; // Display KM/H scale so 53 m/s reads ~215 KM/H F1 street top speed

  function createCneRaceSystem() {
    let bridge = null;
    let hub = null;
    let f1Audio = null;
    let hubAnimTime = 0;

    const race = {
      active: false,
      phase: 'idle', // 'countdown' | 'racing' | 'finished'
      suppressTraffic: false,
      track: null,
      barriersGroup: null,
      cockpit: null,
      rivals: [],
      countdown: 0,
      lastLampCount: -1,
      raceTime: 0,
      finishTimer: 0,
      finalPlace: 1,
      finalTime: 0,
      dashTick: 0,
      savedTrafficCars: [],
      savedStreetcars: [],
      // Player Car State
      car: {
        x: 0, y: 0, z: 0,
        yaw: 0,
        speed: 0,
        s: 0,
        lat: 0,
        steer: 0,         // -1 (left) .. +1 (right)
        mouseSteer: 0,    // accumulated pointer-lock / delta steer
        freeCursorSteer: 0,
        freeCursorActiveTimer: 0,
        gear: 'N',
        gearNum: 1,
        lastGearNum: 1,
        rpmFrac: 0.18,
        pitch: 0,
        roll: 0,
        place: 3,
        bumpCooldown: 0,
        wallBumpCooldown: 0,
        bumpShake: 0
      }
    };

    function initIfNeeded() {
      if (bridge) return true;
      if (!window.FOD_RACE_BRIDGE || !window.FOD_RACE_BRIDGE.scene) return false;
      bridge = window.FOD_RACE_BRIDGE;
      ensureRaceHudDom();
      hub = buildPermanentCneHub(bridge);
      f1Audio = createF1AudioController(bridge);

      // Track Free Mouse / Trackpad horizontal cursor movement during active race
      window.addEventListener('mousemove', (e) => {
        if (!race.active || bridge.state.isPaused || bridge.state.isPointerLocked) return;
        const w = Math.max(320, window.innerWidth || 1280);
        const norm = ((e.clientX / w) - 0.5) * 2.0; // -1 left .. +1 right
        const dead = 0.065;
        let val = 0;
        if (Math.abs(norm) > dead) {
          val = ((Math.abs(norm) - dead) / (0.72 - dead)) * Math.sign(norm);
        }
        race.car.freeCursorSteer = clamp(val, -1, 1);
        race.car.freeCursorActiveTimer = 0.9;
      }, { passive: true });

      return true;
    }

    function checkPrompt(playerPos, feetY) {
      if (!initIfNeeded() || race.active) return false;
      if (feetY < -2 || feetY > 12) return false;
      const dDir = Math.hypot(playerPos.x - CNE_DIRECTOR_X, playerPos.z - CNE_DIRECTOR_Z);
      const dGan = Math.hypot(playerPos.x - CNE_GANTRY_X, playerPos.z - CNE_GANTRY_Z);
      return dDir < 15.0 || dGan < 14.0;
    }

    function teleportToRaceDirector() {
      if (!initIfNeeded()) return false;
      if (race.active) stopRace(false);
      const st = bridge.state;
      const pl = bridge.player;
      const city = bridge.getCity();

      st.isPlayerFlying = false;
      st.isFlashSpeeding = false;
      st.onIsland = false;
      st.isUnderground = false;

      const tx = -1590.5, tz = 324.2;
      const fy = (city && city.floorAt) ? Math.max(0, city.floorAt(tx, tz, 0.2)) : 0;
      pl.pos.set(tx, fy + EYE_HEIGHT, tz);
      pl.velocity.set(0, 0, 0);
      pl.isGrounded = true;
      // Look straight at the CNE Race Director, Checkered Gantry & Princes' Gates!
      const dx = CNE_GANTRY_X - tx, dz = (CNE_GANTRY_Z + 2.4) - tz;
      pl.yaw = Math.atan2(-dx, -dz);
      pl.pitch = 0.085;
      bridge.camera.rotation.order = 'YXZ';
      bridge.camera.rotation.set(pl.pitch, pl.yaw, 0);

      if (f1Audio) f1Audio.playVictoryFanfare();
      if (bridge.showAnnouncement) {
        bridge.showAnnouncement('🏁 CNE F1 STREET GRAND PRIX (PRINCES\' GATES) • WALK UP & PRESS [E] TO RACE!', 3400);
      }
      return true;
    }

    function suppressAmbientTraffic(enable) {
      const traffic = bridge.getTraffic && bridge.getTraffic();
      if (!traffic) return;
      if (enable) {
        race.suppressTraffic = true;
        race.savedTrafficCars = [];
        if (Array.isArray(traffic.cars)) {
          for (let i = 0; i < traffic.cars.length; i++) {
            const c = traffic.cars[i];
            race.savedTrafficCars.push({ c, prevHidden: !!c.hiddenForRide });
            c.hiddenForRide = true;
          }
        }
        race.savedStreetcars = [];
        if (Array.isArray(traffic.streetcars)) {
          for (let i = 0; i < traffic.streetcars.length; i++) {
            const sc = traffic.streetcars[i];
            race.savedStreetcars.push({ sc, prevVis: sc.group ? sc.group.visible : true });
            if (sc.group) sc.group.visible = false;
          }
        }
        // Flush one tiny traffic matrix update so all ambient instanced cars move underground immediately
        try {
          traffic.update(0.001, {
            player: bridge.player,
            state: bridge.state,
            enemies: [],
            onHitPlayer: function () {},
            onHitEnemy: function () {},
            pushOut: function () {}
          });
          if (traffic.silence) traffic.silence();
        } catch (e) {}
      } else {
        race.suppressTraffic = false;
        for (let i = 0; i < race.savedTrafficCars.length; i++) {
          const item = race.savedTrafficCars[i];
          if (item.c) item.c.hiddenForRide = item.prevHidden;
        }
        for (let i = 0; i < race.savedStreetcars.length; i++) {
          const item = race.savedStreetcars[i];
          if (item.sc && item.sc.group) item.sc.group.visible = item.prevVis;
        }
        race.savedTrafficCars = [];
        race.savedStreetcars = [];
      }
    }

    function clearPedestriansFromTrack(track) {
      const enemies = bridge.getEnemies && bridge.getEnemies();
      const city = bridge.getCity();
      if (!Array.isArray(enemies) || !track) return;
      for (let i = 0; i < enemies.length; i++) {
        const e = enemies[i];
        if (!e || e.isDead || !e.rig || !e.rig.root) continue;
        const ep = e.rig.root.position;
        if (ep.y < -2 || ep.y > 8) continue;
        const proj = projectOntoTrack(track, ep.x, ep.z);
        const safeOut = proj.sample.halfWidth + 2.3;
        if (Math.abs(proj.lat) < safeOut) {
          const side = proj.lat >= 0 ? 1 : -1;
          const nx = proj.sample.x + proj.sample.nx * side * (safeOut + 0.6);
          const nz = proj.sample.z + proj.sample.nz * side * (safeOut + 0.6);
          if (!city || city.canMoveTo(nx, nz, 0.45, ep.y)) {
            ep.x = nx;
            ep.z = nz;
          }
        }
      }
    }

    function startRace() {
      if (!initIfNeeded()) return false;
      if (race.active) stopRace(true);

      const city = bridge.getCity();
      const track = generateRandomCneCircuit(city);
      race.track = track;
      race.active = true;
      race.phase = 'countdown';
      race.countdown = 3.6;
      race.lastLampCount = -1;
      race.raceTime = 0;
      race.finishTimer = 0;
      race.finalPlace = 1;

      bridge.state.onCneRace = true;
      bridge.state.isPlayerFlying = false;
      bridge.state.isFlashSpeeding = false;
      bridge.state.isAttacking = false;
      if (bridge.armsRig) bridge.armsRig.visible = false;

      // Build F1 street barriers, kerbs & glowing turn chevrons
      race.barriersGroup = buildTrackBarriers(bridge.scene, track);

      // Build & attach First-Person Car Cockpit to camera
      race.cockpit = buildFirstPersonCockpit();
      refreshCockpitHeroSkin(race.cockpit);
      bridge.camera.add(race.cockpit.root);

      // Suppress ambient street traffic & clear pedestrians off active track
      suppressAmbientTraffic(true);
      clearPedestriansFromTrack(track);

      // Pick 4 randomized Superhero Rival Drivers from HERO_ARCHETYPES
      const pool = bridge.HERO_ARCHETYPES.slice();
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
      }
      const chosenHeroes = pool.slice(0, 4);

      // Staggered 5-car F1 Starting Grid (>= 5.2m longitudinal spacing so zero overlap at start!)
      const gridSlots = [
        { s: 32.0, latFrac: -0.46 }, // P1 Front-Left Rival
        { s: 26.8, latFrac:  0.46 }, // P2 Front-Right Rival
        { s: 21.4, latFrac: -0.46 }, // P3 Row-2 Left Rival
        { s: 16.0, latFrac:  0.46 }, // P4 Row-2 Right Rival
        { s: 10.0, latFrac:  0.00 }  // P5 Player Center Slot (panoramic view of all 4 Superhero F1 cars!)
      ];

      race.rivals = [];
      for (let i = 0; i < 4; i++) {
        const hero = chosenHeroes[i];
        const carModel = buildHeroRaceCar(bridge, hero, i);
        const gs = gridSlots[i];
        const sp = sampleTrackAtS(track, gs.s);
        const lat = gs.latFrac * Math.max(2.0, sp.halfWidth - 1.35);
        const rx = sp.x + sp.nx * lat;
        const rz = sp.z + sp.nz * lat;
        carModel.root.position.set(rx, sp.y, rz);
        carModel.root.rotation.y = sp.yaw;
        bridge.scene.add(carModel.root);

        race.rivals.push({
          hero,
          model: carModel,
          s: gs.s,
          lat,
          targetLat: lat,
          laneTimer: 1.5 + i * 0.7,
          speed: 0,
          baseSkill: 0.94 + i * 0.025, // gentle spread across the 4 Heroes
          x: rx,
          y: sp.y,
          z: rz,
          yaw: sp.yaw,
          bumpCooldown: 0,
          wallBumpCooldown: 0,
          bumpFlashTimer: 0,
          finished: false,
          finishTime: 0
        });
      }

      // Place Player Car in Grid Slot 5 (s = 10.0m, centered behind the 2x2 Superhero grid!)
      const pSlot = gridSlots[4];
      const pSp = sampleTrackAtS(track, pSlot.s);
      const pc = race.car;
      pc.s = pSlot.s;
      pc.lat = 0;
      pc.x = pSp.x;
      pc.y = pSp.y;
      pc.z = pSp.z;
      pc.yaw = pSp.yaw;
      pc.speed = 0;
      pc.steer = 0;
      pc.mouseSteer = 0;
      pc.freeCursorSteer = 0;
      pc.freeCursorActiveTimer = 0;
      pc.gear = '1';
      pc.gearNum = 1;
      pc.lastGearNum = 1;
      pc.rpmFrac = 0.24;
      pc.pitch = 0;
      pc.roll = 0;
      pc.place = 5;
      pc.bumpCooldown = 0;
      pc.wallBumpCooldown = 0;
      pc.bumpShake = 0;

      syncPlayerCameraToCar(0);

      // Populate & display F1 Start Countdown Overlay + Random Circuit Map
      const ov = document.getElementById('cne-f1-overlay');
      const startCard = document.getElementById('cne-start-card');
      const finishBanner = document.getElementById('cne-finish-banner');
      const turnEl = document.getElementById('cne-hud-turn');
      if (ov) ov.classList.remove('hidden');
      if (startCard) {
        startCard.classList.remove('hidden');
        startCard.classList.remove('fade-out');
      }
      if (finishBanner) finishBanner.classList.add('hidden');
      if (turnEl) turnEl.classList.add('hidden');

      const rTitle = document.getElementById('cne-route-title');
      const rStreets = document.getElementById('cne-route-streets');
      const rStats = document.getElementById('cne-route-stats');
      if (rTitle) rTitle.textContent = 'START: ' + track.startLabel.toUpperCase();
      if (rStreets) {
        const via = track.streetHighlights.length ? track.streetHighlights.join(' → ') : 'Downtown Streets → Fleet St';
        rStreets.textContent = via + " → CNE Princes' Gates";
      }
      if (rStats) {
        rStats.textContent = track.turnCount + ' STREET TURNS • ' + (track.finishS / 1000).toFixed(2) + ' KM TO CNE';
      }
      drawStartCircuitMap(track);

      for (let li = 0; li < 5; li++) {
        const el = document.getElementById('cne-lamp-' + li);
        if (el) el.className = 'cne-f1-lamp';
      }

      renderDigitalDashboard(race.cockpit, {
        kmh: 0, gear: '1', rpmFrac: 0.25, place: 5, progressPct: 0, raceTime: 0, street: pSp.street, time: 0
      });
      renderRearViewMirror(race.cockpit, pc, race.rivals);

      return true;
    }

    function stopRace(silentTeleportSkip) {
      if (!race.active && !bridge) return;
      race.active = false;
      race.phase = 'idle';

      if (f1Audio) f1Audio.silence();
      suppressAmbientTraffic(false);

      if (race.barriersGroup && bridge && bridge.scene) {
        bridge.scene.remove(race.barriersGroup);
        race.barriersGroup = null;
      }
      if (race.cockpit && bridge && bridge.camera) {
        bridge.camera.remove(race.cockpit.root);
        race.cockpit = null;
      }
      if (race.rivals.length && bridge && bridge.scene) {
        for (let i = 0; i < race.rivals.length; i++) {
          bridge.scene.remove(race.rivals[i].model.root);
        }
      }
      race.rivals = [];
      race.track = null;

      const ov = document.getElementById('cne-f1-overlay');
      if (ov) ov.classList.add('hidden');

      if (bridge) {
        bridge.state.onCneRace = false;
        if (bridge.armsRig) bridge.armsRig.visible = true;

        // Reset gantry lights back to festive race-ready standby glow
        if (hub && hub.gantryLights) {
          hub.gantryLights.forEach(m => m.color.setHex(0xff2a2a));
        }

        if (!silentTeleportSkip) {
          const city = bridge.getCity();
          const tx = -1596.2, tz = 326.8;
          const fy = (city && city.floorAt) ? Math.max(0, city.floorAt(tx, tz, 0.2)) : 0;
          bridge.player.pos.set(tx, fy + EYE_HEIGHT, tz);
          bridge.player.velocity.set(0, 0, 0);
          bridge.player.isGrounded = true;
          bridge.player.yaw = Math.atan2(-(CNE_DIRECTOR_X - tx), -(CNE_DIRECTOR_Z - tz));
          bridge.player.pitch = 0;
          bridge.camera.rotation.order = 'YXZ';
          bridge.camera.rotation.set(0, bridge.player.yaw, 0);
        }
      }
    }

    function resetCarToCenterline(silent) {
      if (!race.active || !race.track) return;
      const pc = race.car;
      const sp = sampleTrackAtS(race.track, clamp(pc.s, 8, race.track.finishS + 10));
      pc.x = sp.x;
      pc.y = sp.y;
      pc.z = sp.z;
      pc.lat = 0;
      pc.yaw = sp.yaw;
      pc.speed = Math.max(0, Math.min(pc.speed, 16));
      pc.steer = 0;
      pc.mouseSteer = 0;
      syncPlayerCameraToCar(0);
      if (!silent && bridge && bridge.showAnnouncement) {
        bridge.showAnnouncement('↺ BACK ON TRACK CENTERLINE!', 1200);
      }
    }

    function onLookDelta(dx, dy, scale) {
      if (!race.active) return;
      // Mouse right (dx > 0) steers right (+); mouse left (dx < 0) steers left (-)
      const clampedDx = clamp(dx * (scale || 1), -60, 60);
      race.car.mouseSteer = clamp(race.car.mouseSteer + clampedDx * 0.0145, -1.0, 1.0);
    }

    function onKeyDown(e) {
      if (!race.active) return false;
      if (e.code === 'KeyR' && !e.shiftKey) {
        e.preventDefault();
        resetCarToCenterline();
        return true;
      }
      if (e.code === 'KeyX') {
        e.preventDefault();
        stopRace(false);
        if (bridge && bridge.showAnnouncement) {
          bridge.showAnnouncement('🏁 EXITED RACE TO CNE PRINCES\' GATES • PRESS [E] ANYTIME TO RACE!', 2400);
        }
        return true;
      }
      if (race.phase === 'finished' && (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        stopRace(false);
        return true;
      }
      // Block combat / flight / streetcar hotkeys while inside the F1 race car
      if (e.code === 'KeyF' || e.code === 'KeyE' || e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight' ||
          e.code === 'Digit1' || e.code === 'Digit2' || e.code === 'Digit3' || e.code === 'Digit4') {
        e.preventDefault();
        return true;
      }
      return false;
    }

    function syncPlayerCameraToCar(dt) {
      const pc = race.car;
      const pl = bridge.player;
      const cam = bridge.camera;

      // Driver helmet eye height inside low-slung F1/GT cockpit = 1.06m above street asphalt
      const driverEyeY = pc.y + 1.06;
      pl.pos.set(pc.x, driverEyeY, pc.z);
      pl.yaw = pc.yaw;
      pl.pitch = -0.02;

      cam.position.set(pc.x, driverEyeY, pc.z);
      cam.rotation.order = 'YXZ';
      cam.rotation.y = pc.yaw;
      cam.rotation.x = -0.018 + pc.pitch * 0.35;
      cam.rotation.z = -pc.steer * clamp(Math.abs(pc.speed) / 36, 0, 1) * 0.022;

      if (race.cockpit) {
        // Tactile steering wheel + gloved hands physical rotation (up to +-58 deg!)
        const wheelAngle = -pc.steer * 0.98;
        race.cockpit.wheelPivot.rotation.z = wheelAngle;

        // Subtle high-frequency F1 chassis vibration, kerb rumble & bump jolt on cockpit mesh
        const spdNorm = clamp(Math.abs(pc.speed) / 50, 0, 1);
        const vibe = spdNorm * 0.0014 * Math.sin(race.raceTime * 48);
        const joltX = (pc.bumpShake > 0) ? Math.sin(race.raceTime * 68) * pc.bumpShake * 0.042 : 0;
        const joltY = (pc.bumpShake > 0) ? Math.cos(race.raceTime * 54) * pc.bumpShake * 0.028 : 0;
        race.cockpit.root.position.set(joltX, vibe + joltY - pc.pitch * 0.04, 0);
        race.cockpit.root.rotation.z = pc.roll * 0.35;

        // Update 10 physical 3D LED RPM Shift Lights on the steering wheel rim!
        const leds = race.cockpit.shiftLeds;
        const litCount = Math.round(clamp(pc.rpmFrac, 0, 1) * 10);
        const flashAll = pc.rpmFrac > 0.94 && ((Math.floor(race.raceTime * 18) & 1) === 0);
        for (let i = 0; i < leds.length; i++) {
          if (flashAll) {
            leds[i].color.setHex(0x38bdf8);
          } else if (i < litCount) {
            if (i < 4) leds[i].color.setHex(0x22c55e);
            else if (i < 7) leds[i].color.setHex(0xfacc15);
            else leds[i].color.setHex(0xff2a2a);
          } else {
            leds[i].color.setHex(0x1e293b);
          }
        }
      }
    }

    function updateCountdown(dt) {
      race.countdown -= dt;
      // Rev engine playfully if holding W during countdown!
      const keys = bridge.keys || {};
      const revving = !!(keys['KeyW'] || keys['ArrowUp']);
      race.car.rpmFrac += ((revving ? 0.78 : 0.24) - race.car.rpmFrac) * (1 - Math.exp(-dt * 8));
      if (f1Audio) f1Audio.update(race.car.rpmFrac, revving ? 0.6 : 0, true);

      // 5 Red Lights illuminate sequentially across 3.6s -> 0.0s, then GREEN on GO!
      const elapsed = 3.6 - Math.max(0, race.countdown);
      const lampsLit = clamp(Math.floor((elapsed / 3.2) * 5) + 1, 1, 5);
      if (lampsLit !== race.lastLampCount && race.countdown > 0) {
        race.lastLampCount = lampsLit;
        for (let i = 0; i < 5; i++) {
          const el = document.getElementById('cne-lamp-' + i);
          if (el) el.className = 'cne-f1-lamp' + (i < lampsLit ? ' red' : '');
        }
        if (f1Audio) f1Audio.playTone(440, 0.14, 'square', 0.09);
      }

      const countTxt = document.getElementById('cne-count-text');
      const secLeft = Math.ceil(Math.max(0.1, race.countdown));
      if (countTxt && race.countdown > 0) {
        countTxt.textContent = secLeft + '... HOLD [W] FOR LAUNCH!';
      }

      if (race.countdown <= 0) {
        race.phase = 'racing';
        for (let i = 0; i < 5; i++) {
          const el = document.getElementById('cne-lamp-' + i);
          if (el) el.className = 'cne-f1-lamp green';
        }
        if (hub && hub.gantryLights) {
          hub.gantryLights.forEach(m => m.color.setHex(0x22c55e));
        }
        if (countTxt) countTxt.textContent = '🟢 LIGHTS OUT AND AWAY WE GO!';
        if (f1Audio) f1Audio.playTone(880, 0.34, 'sawtooth', 0.13);

        // Smoothly fade out the start circuit map card after 1.15s so windshield view is wide open!
        setTimeout(() => {
          const sc = document.getElementById('cne-start-card');
          if (sc && race.phase === 'racing') {
            sc.classList.add('fade-out');
            setTimeout(() => {
              if (sc && race.phase === 'racing') sc.classList.add('hidden');
            }, 380);
          }
        }, 1150);
      }
      syncPlayerCameraToCar(dt);
    }

    // Physical F1 Car Bounding Box Dimensions (4.80m bumper-to-bumper length x 2.10m wheel-to-wheel width)
    const CAR_HALF_LEN = 2.40;
    const CAR_HALF_WID = 1.05;

    function syncRivalMeshes(dt) {
      const track = race.track;
      for (let i = 0; i < race.rivals.length; i++) {
        const rv = race.rivals[i];
        const curSp = sampleTrackAtS(track, rv.s);
        rv.x = curSp.x + curSp.nx * rv.lat;
        rv.z = curSp.z + curSp.nz * rv.lat;
        rv.y = curSp.y;
        const lookSp = sampleTrackAtS(track, Math.min(track.totalLen, rv.s + 5.5));
        const tx = (lookSp.x + lookSp.nx * rv.lat) - rv.x;
        const tz = (lookSp.z + lookSp.nz * rv.lat) - rv.z;
        rv.yaw = Math.atan2(-tx, -tz);

        rv.model.root.position.set(rv.x, rv.y, rv.z);
        rv.model.root.rotation.y = rv.yaw;

        const wheelSpin = (rv.speed * dt) / 0.35;
        for (let wi = 0; wi < rv.model.wheels.length; wi++) {
          rv.model.wheels[wi].rotation.x -= wheelSpin;
        }
        const braking = rv.bumpFlashTimer > 0 || rv._braking;
        rv.model.brakeLightMat.color.setHex(braking ? 0xff3b30 : 0x7f1d1d);
      }
    }

    // Solid Non-Penetrating Car-to-Car Collisions (Player <-> Rivals AND Rival <-> Rival)
    // Cars NEVER drive through each other: rear-ending or rubbing wheels produces a clean
    // physical separation + slowdown bump (never an awful spinout crash!).
    function resolveAllCarCollisions(dt) {
      const track = race.track;
      if (!track) return;
      const pc = race.car;

      const entries = [{ isPlayer: true, c: pc }];
      for (let i = 0; i < race.rivals.length; i++) {
        entries.push({ isPlayer: false, c: race.rivals[i] });
      }

      // Two relaxation passes so tight 3-car corners separate cleanly without pushing through walls
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < entries.length; i++) {
          for (let j = i + 1; j < entries.length; j++) {
            const ea = entries[i], eb = entries[j];
            const a = ea.c, b = eb.c;

            // Quick broad-phase check
            const rawDx = b.x - a.x, rawDz = b.z - a.z;
            if (rawDx * rawDx + rawDz * rawDz > 38.0) continue;

            // Project separation into shared forward / lateral oriented car frame
            const yawDiff = normAngle(b.yaw - a.yaw);
            const avgYaw = normAngle(a.yaw + yawDiff * 0.5);
            const fwdX = -Math.sin(avgYaw), fwdZ = -Math.cos(avgYaw);
            const rgtX =  Math.cos(avgYaw), rgtZ = -Math.sin(avgYaw);

            const longDist = rawDx * fwdX + rawDz * fwdZ; // >0 means B is ahead of A
            const latDist  = rawDx * rgtX + rawDz * rgtZ; // >0 means B is right of A

            const minLong = CAR_HALF_LEN * 2.0; // 4.80m bumper-to-bumper
            const minLat  = CAR_HALF_WID * 2.0; // 2.10m wheel-to-wheel
            const ovLong = minLong - Math.abs(longDist);
            const ovLat  = minLat  - Math.abs(latDist);

            if (ovLong <= 0 || ovLat <= 0) continue;

            const playerInvolved = ea.isPlayer || eb.isPlayer;
            // Normalized penetration tells us whether this is a Nose-to-Tail bump vs Sidepod rub
            const normPenLong = ovLong / minLong;
            const normPenLat  = ovLat  / minLat;

            if (normPenLong <= normPenLat) {
              // --- CASE A: NOSE-TO-TAIL / REAR-END BUMP ---
              const bIsAhead = (longDist > 0.05) || (Math.abs(longDist) <= 0.05 && b.s >= a.s);
              const trailer = bIsAhead ? a : b;
              const leader  = bIsAhead ? b : a;
              const trailerIsPlayer = bIsAhead ? ea.isPlayer : eb.isPlayer;

              // Hard physical longitudinal separation so trailer CANNOT pass through leader!
              const pushTotal = ovLong + 0.05;
              const trailerShare = trailerIsPlayer ? 0.82 : (ea.isPlayer || eb.isPlayer ? 0.72 : 0.55);
              const leaderShare = 1.0 - trailerShare;

              trailer.x -= fwdX * (pushTotal * trailerShare);
              trailer.z -= fwdZ * (pushTotal * trailerShare);
              leader.x  += fwdX * (pushTotal * leaderShare);
              leader.z  += fwdZ * (pushTotal * leaderShare);

              // Re-project both cars onto spline (s, lat) and keep inside F1 barriers
              const pTr = projectOntoTrack(track, trailer.x, trailer.z, trailer.s);
              const limTrL = -(pTr.sample.halfWidthL - CAR_HALF_WID);
              const limTrR =  (pTr.sample.halfWidthR - CAR_HALF_WID);
              trailer.s = clamp(pTr.s, 4, track.totalLen - 3);
              trailer.lat = clamp(pTr.lat, limTrL, limTrR);
              trailer.x = pTr.sample.x + pTr.sample.nx * trailer.lat;
              trailer.z = pTr.sample.z + pTr.sample.nz * trailer.lat;

              const pLd = projectOntoTrack(track, leader.x, leader.z, leader.s);
              const limLdL = -(pLd.sample.halfWidthL - CAR_HALF_WID);
              const limLdR =  (pLd.sample.halfWidthR - CAR_HALF_WID);
              leader.s = clamp(pLd.s, 4, track.totalLen - 3);
              leader.lat = clamp(pLd.lat, limLdL, limLdR);
              leader.x = pLd.sample.x + pLd.sample.nx * leader.lat;
              leader.z = pLd.sample.z + pLd.sample.nz * leader.lat;

              // Apply Slowdown Bump on impact (once per cooldown, plus continuous speed cap so you never phase through)
              if (pass === 0) {
                const closingSpd = trailer.speed - leader.speed;
                if (trailer.bumpCooldown <= 0 && (closingSpd > 0.8 || trailer.speed > 6.0)) {
                  const bumpedCap = Math.max(3.5, Math.min(trailer.speed * 0.76, leader.speed * 0.85));
                  trailer.speed = (trailer.speed >= 0) ? bumpedCap : trailer.speed * 0.5;
                  leader.speed = Math.min(53.5, Math.max(leader.speed, leader.speed + Math.max(1.8, closingSpd * 0.28)));
                  trailer.bumpCooldown = 0.30;
                  leader.bumpCooldown = Math.max(leader.bumpCooldown || 0, 0.16);
                  if (!trailerIsPlayer && trailer.targetLat !== undefined) {
                    // Rival behind tries to steer around into an open overtaking lane!
                    const openSide = (leader.lat > 0) ? -1 : 1;
                    trailer.targetLat = clamp(leader.lat + openSide * 2.5, limTrL, limTrR);
                    trailer.laneTimer = 1.2;
                  }
                  if (leader.bumpFlashTimer !== undefined) leader.bumpFlashTimer = 0.32;
                  if (playerInvolved) {
                    pc.bumpShake = 0.20;
                    pc.pitch = clamp(pc.pitch + (trailerIsPlayer ? 0.052 : -0.035), -0.09, 0.09);
                    if (f1Audio) f1Audio.playBumpSfx(clamp(0.45 + Math.abs(closingSpd) / 26, 0.45, 1.0));
                  }
                } else if (trailer.speed > leader.speed) {
                  // Continuous physical block while nose is pressed against leader's rear diffuser
                  trailer.speed = Math.max(0, leader.speed * 0.92);
                }
              }
            } else {
              // --- CASE B: WHEEL-TO-WHEEL / SIDEPOD BUMP ---
              const sign = (latDist >= 0) ? 1 : -1; // +1 means B is to the right of A
              const pushTotal = ovLat + 0.05;
              a.x -= rgtX * sign * (pushTotal * 0.5);
              a.z -= rgtZ * sign * (pushTotal * 0.5);
              b.x += rgtX * sign * (pushTotal * 0.5);
              b.z += rgtZ * sign * (pushTotal * 0.5);

              // Re-project and enforce barrier limits; if one car is pinned against a barrier, push the other car out by full clearance!
              const pA = projectOntoTrack(track, a.x, a.z, a.s);
              const limAL = -(pA.sample.halfWidthL - CAR_HALF_WID);
              const limAR =  (pA.sample.halfWidthR - CAR_HALF_WID);
              let latA = pA.lat;
              let pinnedShift = 0;
              if (latA < limAL) { pinnedShift = limAL - latA; latA = limAL; }
              else if (latA > limAR) { pinnedShift = limAR - latA; latA = limAR; }

              const pB = projectOntoTrack(track, b.x, b.z, b.s);
              const limBL = -(pB.sample.halfWidthL - CAR_HALF_WID);
              const limBR =  (pB.sample.halfWidthR - CAR_HALF_WID);
              let latB = pB.lat + pinnedShift;
              if (latB < limBL) {
                const rem = limBL - latB;
                latB = limBL;
                latA = clamp(latA + rem, limAL, limAR);
              } else if (latB > limBR) {
                const rem = limBR - latB;
                latB = limBR;
                latA = clamp(latA + rem, limAL, limAR);
              }

              a.s = clamp(pA.s, 4, track.totalLen - 3);
              a.lat = latA;
              a.x = pA.sample.x + pA.sample.nx * a.lat;
              a.z = pA.sample.z + pA.sample.nz * a.lat;

              b.s = clamp(pB.s, 4, track.totalLen - 3);
              b.lat = latB;
              b.x = pB.sample.x + pB.sample.nx * b.lat;
              b.z = pB.sample.z + pB.sample.nz * b.lat;

              if (!ea.isPlayer && a.targetLat !== undefined) a.targetLat = clamp(a.lat - sign * 0.65, limAL, limAR);
              if (!eb.isPlayer && b.targetLat !== undefined) b.targetLat = clamp(b.lat + sign * 0.65, limBL, limBR);

              if (pass === 0 && (a.bumpCooldown <= 0 || b.bumpCooldown <= 0)) {
                // Noticeable wheel-rub slowdown bump (~17% scrub) without spinning out!
                if (a.bumpCooldown <= 0) {
                  a.speed *= 0.83;
                  a.bumpCooldown = 0.28;
                }
                if (b.bumpCooldown <= 0) {
                  b.speed *= 0.83;
                  b.bumpCooldown = 0.28;
                }
                if (a.bumpFlashTimer !== undefined) a.bumpFlashTimer = 0.28;
                if (b.bumpFlashTimer !== undefined) b.bumpFlashTimer = 0.28;

                if (playerInvolved) {
                  const pushDir = ea.isPlayer ? -sign : sign; // -1 pushed left, +1 pushed right
                  pc.yaw = normAngle(pc.yaw - pushDir * 0.045);
                  pc.roll = clamp(pc.roll + pushDir * 0.065, -0.14, 0.14);
                  pc.bumpShake = 0.17;
                  if (f1Audio) f1Audio.playBumpSfx(0.72);
                }
              }
            }
          }
        }
      }
    }

    function updateRivals(dt) {
      const track = race.track;
      const pc = race.car;

      for (let i = 0; i < race.rivals.length; i++) {
        const rv = race.rivals[i];
        if (rv.bumpCooldown > 0) rv.bumpCooldown = Math.max(0, rv.bumpCooldown - dt);
        if (rv.wallBumpCooldown > 0) rv.wallBumpCooldown = Math.max(0, rv.wallBumpCooldown - dt);
        if (rv.bumpFlashTimer > 0) rv.bumpFlashTimer = Math.max(0, rv.bumpFlashTimer - dt);

        const spAhead = sampleTrackAtS(track, Math.min(track.totalLen, rv.s + 18));
        const spFar = sampleTrackAtS(track, Math.min(track.totalLen, rv.s + 36));
        const maxCurv = Math.max(Math.abs(spAhead.curvature), Math.abs(spFar.curvature));

        // Realistic corner braking & straightaway top speed
        let cornerCap = 50.5;
        if (maxCurv > 0.045) cornerCap = 23.5;
        else if (maxCurv > 0.025) cornerCap = 32.5;
        else if (maxCurv > 0.012) cornerCap = 41.5;

        // Kid-friendly rubber-banding so rivals stay in thrilling wheel-to-wheel visual battle!
        const gapFromPlayer = rv.s - pc.s;
        let rubber = 1.0;
        if (gapFromPlayer > 26) {
          rubber = clamp(1.0 - (gapFromPlayer - 26) * 0.0052, 0.76, 1.0);
        } else if (gapFromPlayer < -18) {
          rubber = clamp(1.0 + (-gapFromPlayer - 18) * 0.0058, 1.0, 1.22);
        }

        const targetSpd = (race.phase === 'finished' && rv.finished)
          ? 14.0
          : cornerCap * rv.baseSkill * rubber;

        const accel = targetSpd > rv.speed ? 19.5 : 28.0;
        rv.speed += clamp(targetSpd - rv.speed, -accel * dt, accel * dt);
        rv._braking = (targetSpd < rv.speed - 2.0);
        rv.s = Math.min(track.totalLen - 4, rv.s + rv.speed * dt);

        if (!rv.finished && rv.s >= track.finishS) {
          rv.finished = true;
          rv.finishTime = race.raceTime;
        }

        // Smooth overtaking lane choice & proactive lane-change around slower cars ahead (incl. player!)
        rv.laneTimer -= dt;
        const curSp = sampleTrackAtS(track, rv.s);
        const safeHalf = Math.max(1.3, curSp.halfWidth - 1.38);
        if (rv.laneTimer <= 0) {
          rv.laneTimer = 1.6 + Math.random() * 1.8;
          const slots = [-0.62, -0.22, 0.22, 0.62];
          rv.targetLat = slots[(i + Math.floor(race.raceTime)) % slots.length] * safeHalf;
        }

        // Look ahead for both player and other rivals so AI tries to steer around rather than blindly ramming
        const obstacles = [pc].concat(race.rivals);
        for (let j = 0; j < obstacles.length; j++) {
          const o = obstacles[j];
          if (o === rv) continue;
          const ds = o.s - rv.s;
          if (ds > -2.5 && ds < 9.5 && Math.abs(o.lat - rv.lat) < 2.25) {
            const passSide = (Math.abs(o.lat) > safeHalf * 0.45)
              ? (o.lat > 0 ? -1 : 1)
              : (rv.lat >= o.lat ? 1 : -1);
            rv.targetLat = clamp(o.lat + passSide * 2.35, -safeHalf, safeHalf);
          }
        }

        rv.targetLat = clamp(rv.targetLat, -safeHalf, safeHalf);
        rv.lat += (rv.targetLat - rv.lat) * (1 - Math.exp(-dt * 2.9));

        // Rival barrier wall slowdown bump if pushed wide into wall
        const wallL = -(curSp.halfWidthL - CAR_HALF_WID);
        const wallR =  (curSp.halfWidthR - CAR_HALF_WID);
        if (rv.lat < wallL || rv.lat > wallR) {
          rv.lat = clamp(rv.lat, wallL + 0.14, wallR - 0.14);
          if (rv.wallBumpCooldown <= 0) {
            rv.speed *= 0.80;
            rv.wallBumpCooldown = 0.30;
          }
        }

        rv.x = curSp.x + curSp.nx * rv.lat;
        rv.z = curSp.z + curSp.nz * rv.lat;
        rv.y = curSp.y;
        const lookSp = sampleTrackAtS(track, Math.min(track.totalLen, rv.s + 5.5));
        const tx = (lookSp.x + lookSp.nx * rv.lat) - rv.x;
        const tz = (lookSp.z + lookSp.nz * rv.lat) - rv.z;
        rv.yaw = Math.atan2(-tx, -tz);
      }
    }

    function updatePlayerDriving(dt) {
      const keys = bridge.keys || {};
      const track = race.track;
      const pc = race.car;

      const gas = (race.phase === 'racing') && !!(keys['KeyW'] || keys['ArrowUp']);
      const brake = (race.phase === 'racing') && !!(keys['KeyS'] || keys['ArrowDown']);
      const keyLeft = !!(keys['KeyA'] || keys['ArrowLeft']);
      const keyRight = !!(keys['KeyD'] || keys['ArrowRight']);
      const keySteer = (keyRight ? 1 : 0) - (keyLeft ? 1 : 0);

      if (pc.bumpCooldown > 0) pc.bumpCooldown = Math.max(0, pc.bumpCooldown - dt);
      if (pc.wallBumpCooldown > 0) pc.wallBumpCooldown = Math.max(0, pc.wallBumpCooldown - dt);
      if (pc.bumpShake > 0) pc.bumpShake = Math.max(0, pc.bumpShake - dt * 1.35);

      // Decay free-cursor timer and self-center accumulated pointer-lock mouse steer smoothly
      if (pc.freeCursorActiveTimer > 0) pc.freeCursorActiveTimer = Math.max(0, pc.freeCursorActiveTimer - dt);
      const centerRate = 2.6 + clamp(Math.abs(pc.speed) / 28, 0, 1.8);
      pc.mouseSteer *= Math.exp(-dt * centerRate);
      if (Math.abs(pc.mouseSteer) < 0.004) pc.mouseSteer = 0;

      // Combine Keyboard + Pointer-Lock Mouse + Free-Mouse/Trackpad seamlessly!
      let targetSteer = pc.mouseSteer;
      if (keySteer !== 0) {
        targetSteer = clamp(keySteer + pc.mouseSteer * 0.5, -1, 1);
        pc.freeCursorSteer *= Math.exp(-dt * 6);
      } else if (!bridge.state.isPointerLocked && pc.freeCursorActiveTimer > 0) {
        targetSteer = clamp(pc.freeCursorSteer + pc.mouseSteer, -1, 1);
      }

      pc.steer += (targetSteer - pc.steer) * (1 - Math.exp(-dt * 14));
      pc.steer = clamp(pc.steer, -1, 1);

      // Longitudinal F1 Acceleration, Carbon Braking & Reverse
      if (race.phase === 'finished') {
        // Celebratory coast-down past Princes' Gates
        pc.speed *= Math.exp(-dt * 1.15);
      } else if (gas) {
        // Punchy low-end launch + progressive high-gear aero drag toward 53.5 m/s (~216 KM/H!)
        const spdRatio = clamp(pc.speed / 53.5, 0, 1);
        const accel = pc.speed < 0 ? 36.0 : (27.5 * (1 - spdRatio * 0.62));
        pc.speed = Math.min(53.5, pc.speed + accel * dt);
        pc.pitch += (-0.035 - pc.pitch) * (1 - Math.exp(-dt * 8));
      } else if (brake) {
        if (pc.speed > 0.6) {
          pc.speed = Math.max(0, pc.speed - 42.0 * dt); // F1 carbon-ceramic stopping power!
          pc.pitch += (0.055 - pc.pitch) * (1 - Math.exp(-dt * 10));
        } else {
          pc.speed = Math.max(-14.5, pc.speed - 16.0 * dt); // Reverse gear
          pc.pitch += (-0.02 - pc.pitch) * (1 - Math.exp(-dt * 8));
        }
      } else {
        // Natural coasting engine-braking drag
        pc.speed *= Math.exp(-dt * 0.85);
        if (Math.abs(pc.speed) < 0.12) pc.speed = 0;
        pc.pitch *= Math.exp(-dt * 7);
      }

      // Kid-friendly responsive steering + high-downforce yaw damping (zero spinouts!)
      const absSpd = Math.abs(pc.speed);
      if (absSpd > 0.15) {
        // Responsive turn rate at intersection cornering speeds, stable on high-speed straights
        const steerAuthority = clamp(absSpd / 5.5, 0, 1) * (1.58 - 0.52 * clamp(absSpd / 54, 0, 1));
        const dirSign = pc.speed >= 0 ? 1 : -1;
        pc.yaw = normAngle(pc.yaw - pc.steer * steerAuthority * dirSign * dt);
      }
      pc.roll += (pc.steer * clamp(absSpd / 35, 0, 1) * 0.06 - pc.roll) * (1 - Math.exp(-dt * 10));

      // Advance car along forward heading (-sin(yaw), -cos(yaw))
      const fx = -Math.sin(pc.yaw);
      const fz = -Math.cos(pc.yaw);
      pc.x += fx * pc.speed * dt;
      pc.z += fz * pc.speed * dt;

      // Project onto randomized F1 street spline & enforce smooth, zero-snag barrier deflection!
      const proj = projectOntoTrack(track, pc.x, pc.z, pc.s);
      const sp = proj.sample;
      pc.s = proj.s;
      pc.lat = proj.lat;
      pc.y = sp.y;

      // Subtle kid-friendly lane-assist when steering neutral so straights feel rock-solid
      if (Math.abs(pc.steer) < 0.08 && pc.speed > 6) {
        const alignDiff = normAngle(sp.yaw - pc.yaw);
        if (Math.abs(alignDiff) < 0.22) {
          pc.yaw = normAngle(pc.yaw + alignDiff * Math.min(1, dt * 1.45));
        }
      }

      // F1 Barrier Wall Collision: Tactile Slowdown Bump + Clean Inward Rebound (never snags at 0!)
      const carHalfW = CAR_HALF_WID;
      const limitL = -(sp.halfWidthL - carHalfW);
      const limitR =  (sp.halfWidthR - carHalfW);

      if (pc.lat < limitL || pc.lat > limitR) {
        const hitRight = pc.lat > limitR;
        // Gently bounce ~0.22m off the concrete barrier face so the car rebounds cleanly instead of sticking
        const bounceIn = Math.min(0.22, Math.max(0.06, (sp.halfWidth - carHalfW) * 0.12));
        const clampedLat = hitRight ? (limitR - bounceIn) : (limitL + bounceIn);
        pc.lat = clampedLat;
        pc.x = sp.x + sp.nx * clampedLat;
        pc.z = sp.z + sp.nz * clampedLat;

        const yawErr = normAngle(pc.yaw - sp.yaw);
        const intoWall = (hitRight && yawErr < 0.03) || (!hitRight && yawErr > -0.03);
        if (intoWall) {
          // Deflect heading smoothly parallel + slight 2-deg inward rebound off the wall
          const reboundYaw = normAngle(sp.yaw + (hitRight ? 0.038 : -0.038));
          pc.yaw = normAngle(pc.yaw + normAngle(reboundYaw - pc.yaw) * Math.min(1, dt * 14 + 0.52));
        }

        // Apply distinct Wall Slowdown Bump (~15%..25% speed drop on hit, matching car-to-car bump feel!)
        if (pc.wallBumpCooldown <= 0 && Math.abs(pc.speed) > 3.2) {
          const ang = Math.min(1.25, Math.abs(yawErr));
          const drop = clamp(0.15 + Math.sin(ang) * 0.13, 0.15, 0.26);
          pc.speed *= (1.0 - drop);
          pc.wallBumpCooldown = 0.32;
          pc.bumpShake = 0.17;
          pc.pitch = clamp(pc.pitch + 0.036, -0.09, 0.09);
          pc.roll = clamp(pc.roll + (hitRight ? -0.065 : 0.065), -0.15, 0.15);
          if (f1Audio) f1Audio.playBumpSfx(clamp(0.45 + ang * 0.50, 0.45, 0.95));
        } else if (Math.abs(pc.speed) > 8.5) {
          // Gentle wall-rub drag if steering continuously into the barrier (never stalls!)
          pc.speed *= Math.exp(-dt * 1.65);
        }
      }

      // Resolve Solid Non-Penetrating Car-to-Car Collisions across Player & All 4 Rival Hero Cars!
      resolveAllCarCollisions(dt);
      syncRivalMeshes(dt);

      // Refresh track projection after car-to-car bump resolution so HUD / placement / camera match exact position
      const postProj = projectOntoTrack(track, pc.x, pc.z, pc.s);
      pc.s = postProj.s;
      pc.lat = postProj.lat;
      pc.y = postProj.sample.y;

      // Automatic 6-Speed F1 Sequential Gearbox + RPM Calculation
      if (pc.speed < -0.4) {
        pc.gear = 'R';
        pc.gearNum = 0;
        pc.rpmFrac = clamp(0.25 + (Math.abs(pc.speed) / 14.5) * 0.65, 0.22, 0.92);
      } else if (pc.speed < 0.35 && !gas) {
        pc.gear = 'N';
        pc.gearNum = 1;
        pc.rpmFrac += (0.20 - pc.rpmFrac) * (1 - Math.exp(-dt * 8));
      } else {
        let gIdx = 0;
        while (gIdx < GEAR_MAX_SPEEDS.length - 1 && pc.speed > GEAR_MAX_SPEEDS[gIdx] * 0.94) {
          gIdx++;
        }
        pc.gearNum = gIdx + 1;
        pc.gear = String(pc.gearNum);
        const loSpd = gIdx === 0 ? 0 : GEAR_MAX_SPEEDS[gIdx - 1] * 0.62;
        const hiSpd = GEAR_MAX_SPEEDS[gIdx];
        const targetRpm = clamp(0.26 + ((pc.speed - loSpd) / Math.max(1, hiSpd - loSpd)) * 0.72, 0.22, 0.99);
        pc.rpmFrac += (targetRpm - pc.rpmFrac) * (1 - Math.exp(-dt * 16));

        if (pc.gearNum !== pc.lastGearNum) {
          if (pc.gearNum > pc.lastGearNum && f1Audio) {
            f1Audio.playTone(210 + pc.gearNum * 35, 0.06, 'sawtooth', 0.05);
          }
          pc.lastGearNum = pc.gearNum;
        }
      }

      if (f1Audio) f1Audio.update(pc.rpmFrac, gas ? 1 : 0, race.phase !== 'idle');

      // Compute Live Race Placement (1ST..5TH)
      let ahead = 0;
      for (let i = 0; i < race.rivals.length; i++) {
        if (race.rivals[i].s > pc.s) ahead++;
      }
      pc.place = 1 + ahead;

      // Check Checkered Finish Line Crossing at CNE Princes' Gates!
      if (race.phase === 'racing' && pc.s >= track.finishS) {
        triggerFinishCelebration();
      }

      syncPlayerCameraToCar(dt);
      return sp;
    }

    function triggerFinishCelebration() {
      race.phase = 'finished';
      race.finishTimer = 3.6;
      race.finalPlace = race.car.place;
      race.finalTime = race.raceTime;

      const bonusByPlace = [0, 2500, 1750, 1250, 900, 750];
      const bonus = bonusByPlace[race.finalPlace] || 750;
      bridge.state.score = (bridge.state.score || 0) + bonus;
      const scoreEl = document.getElementById('hud-score');
      if (scoreEl) scoreEl.innerText = bridge.state.score;

      if (f1Audio) f1Audio.playVictoryFanfare();
      if (typeof bridge.createFireworkBurst === 'function') {
        bridge.createFireworkBurst(CNE_GANTRY_X, 24, CNE_GANTRY_Z - 14);
        bridge.createFireworkBurst(CNE_ARCH_X, 34, CNE_ARCH_Z);
        bridge.createFireworkBurst(CNE_GANTRY_X, 24, CNE_GANTRY_Z + 14);
      }

      const banner = document.getElementById('cne-finish-banner');
      const titleEl = document.getElementById('cne-finish-title');
      const subEl = document.getElementById('cne-finish-sub');
      const turnEl = document.getElementById('cne-hud-turn');
      if (turnEl) turnEl.classList.add('hidden');
      if (titleEl) {
        const trophy = race.finalPlace === 1 ? '🏆 ' : (race.finalPlace <= 3 ? '🥈 ' : '🏁 ');
        titleEl.textContent = trophy + ordinal(race.finalPlace) + ' PLACE AT THE CNE GRAND PRIX!';
      }
      if (subEl) {
        subEl.textContent = 'RACE TIME: ' + formatRaceTime(race.finalTime) + '  •  +' + bonus + ' HERO PTS!';
      }
      if (banner) banner.classList.remove('hidden');
    }

    function updateHudAndCockpitScreens(dt, curSample) {
      const track = race.track;
      const pc = race.car;
      if (!track || !race.cockpit) return;

      const progPct = Math.round(clamp((pc.s / Math.max(1, track.finishS)) * 100, 0, 100));
      const kmh = Math.round(Math.abs(pc.speed) * KM_SCALE);
      const street = (curSample && curSample.street) || "Princes' Boulevard";

      // Throttle 2D CanvasTexture uploads to ~24 Hz for silky-smooth 60 FPS GPU performance
      race.dashTick += dt;
      if (race.dashTick >= 0.042) {
        race.dashTick = 0;
        renderDigitalDashboard(race.cockpit, {
          kmh,
          gear: pc.gear,
          rpmFrac: pc.rpmFrac,
          place: pc.place,
          progressPct: progPct,
          raceTime: race.raceTime,
          street,
          time: race.raceTime
        });
        renderRearViewMirror(race.cockpit, pc, race.rivals);
      }

      // Top HUD Telemetry Strip
      const posEl = document.getElementById('cne-hud-pos');
      const stEl = document.getElementById('cne-hud-street');
      const prLbl = document.getElementById('cne-hud-prog-lbl');
      const prFill = document.getElementById('cne-hud-prog-fill');
      const tmEl = document.getElementById('cne-hud-time');
      if (posEl) posEl.textContent = ordinal(pc.place) + ' / 5';
      if (stEl) stEl.textContent = street.toUpperCase();
      if (prLbl) prLbl.textContent = progPct + '% → CNE';
      if (prFill) prFill.style.width = progPct + '%';
      if (tmEl) tmEl.textContent = formatRaceTime(race.raceTime);

      // Upcoming Turn Callout (45m..10m before corner apex)
      const turnEl = document.getElementById('cne-hud-turn');
      if (turnEl && race.phase === 'racing') {
        let nextTurn = null;
        for (let i = 0; i < track.turnMarkers.length; i++) {
          const tm = track.turnMarkers[i];
          const dAhead = tm.s - pc.s;
          if (dAhead > -4 && dAhead < 72) {
            nextTurn = { tm, dAhead };
            break;
          }
        }
        if (nextTurn) {
          turnEl.classList.remove('hidden');
          const distM = Math.max(0, Math.round(nextTurn.dAhead));
          if (nextTurn.tm.dir === 'right') {
            turnEl.textContent = 'TURN RIGHT ▶▶ (' + distM + 'm)';
            turnEl.style.borderColor = '#38bdf8';
          } else {
            turnEl.textContent = '◀◀ TURN LEFT (' + distM + 'm)';
            turnEl.style.borderColor = '#facc15';
          }
        } else {
          turnEl.classList.add('hidden');
        }
      }
    }

    function animatePermanentHub(dt) {
      if (!hub) return;
      const pObj = bridge && (bridge.player || (bridge.getPlayer ? bridge.getPlayer() : null));
      const pPos = pObj && pObj.pos ? pObj.pos : null;
      if (hub.group && pPos) {
        const dCne = Math.hypot(pPos.x - CNE_GANTRY_X, pPos.z - CNE_GANTRY_Z);
        const showHub = race.active || dCne < 520;
        if (hub.group.visible !== showHub) hub.group.visible = showHub;
        if (!showHub) return;
      }
      hubAnimTime += dt;
      // Gently wave rooftop checkered flags & Race Director's checkered hand flag!
      hub.gantry.children.forEach((ch) => {
        if (ch.userData && ch.userData.isCneFlag) {
          ch.rotation.y = Math.sin(hubAnimTime * 4.2 + ch.userData.baseX) * 0.24;
        }
      });
      if (hub.directorRig && hub.directorRig.rightArmPivot) {
        hub.directorRig.rightArmPivot.rotation.z = -0.35 + Math.sin(hubAnimTime * 3.8) * 0.26;
        hub.directorRig.rightArmPivot.rotation.x = -1.85 + Math.cos(hubAnimTime * 3.8) * 0.14;
      }
      if (hub.groundRing) {
        const sc = 1 + Math.sin(hubAnimTime * 3.2) * 0.06;
        hub.groundRing.scale.set(sc, 1, sc);
      }
    }

    function update(dt) {
      if (!initIfNeeded()) return;
      animatePermanentHub(dt);

      if (!race.active) return;

      if (race.phase === 'countdown') {
        updateCountdown(dt);
        return;
      }

      if (race.phase === 'racing') {
        race.raceTime += dt;
      } else if (race.phase === 'finished') {
        race.finishTimer -= dt;
        if (race.finishTimer <= 0) {
          stopRace(false);
          return;
        }
      }

      // Periodically ensure wandering NPCs stay behind F1 catch-fences
      if ((Math.floor(race.raceTime * 10) % 12) === 0) {
        clearPedestriansFromTrack(race.track);
      }

      updateRivals(dt);
      const curSample = updatePlayerDriving(dt);
      updateHudAndCockpitScreens(dt, curSample);
    }

    // ---------- Minimap Overlay: Permanent CNE Flag Marker + Live Race Track & Racer Dots ----------
    function drawMinimapOverlay(ctx, size, playerPos, playerYaw) {
      if (!ctx || !playerPos) return;
      const radiusM = 110;
      const s = size / (radiusM * 2);
      const radiusLimit = size / 2 - 11;

      ctx.save();
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2 - 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.translate(size / 2, size / 2);
      ctx.rotate(playerYaw);

      // 1. During active race: Draw Glowing F1 Track Route Line & All 4 Rival Superhero Racer Dots!
      if (race.active && race.track) {
        const samples = race.track.samples;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
        ctx.lineWidth = 6.5;
        ctx.beginPath();
        let started = false;
        for (let i = 0; i < samples.length; i += 2) {
          const sp = samples[i];
          if (sp.s > race.track.finishS + 10) break;
          const dx = (sp.x - playerPos.x) * s;
          const dz = (sp.z - playerPos.z) * s;
          if (!started) { ctx.moveTo(dx, dz); started = true; }
          else ctx.lineTo(dx, dz);
        }
        ctx.stroke();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.restore();

        // Draw 4 Rival Superhero Racer Dots (clamped to radar edge if >110m ahead/behind!)
        for (let i = 0; i < race.rivals.length; i++) {
          const rv = race.rivals[i];
          const rdx = (rv.x - playerPos.x) * s;
          const rdz = (rv.z - playerPos.z) * s;
          const dist = Math.hypot(rdx, rdz);
          const px = dist > radiusLimit ? (rdx / dist) * radiusLimit : rdx;
          const pz = dist > radiusLimit ? (rdz / dist) * radiusLimit : rdz;
          const col = '#' + new THREE.Color(rv.hero.vestColor || 0x38bdf8).getHexString();

          ctx.save();
          ctx.translate(px, pz);
          ctx.rotate(-playerYaw);
          ctx.fillStyle = col;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(0, 0, 5.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 7px Arial';
          ctx.textAlign = 'center';
          ctx.fillText(rv.hero.name.charAt(0), 0, 2.5);
          ctx.restore();
        }
      }

      // 2. Always Draw Distinct Checkered-Flag CNE Grand Prix Marker (on map or perimeter pointer!)
      const fx = (CNE_GANTRY_X - playerPos.x) * s;
      const fz = (CNE_GANTRY_Z - playerPos.z) * s;
      const fDist = Math.hypot(fx, fz);
      const offRadar = fDist > radiusLimit;
      const bx = offRadar ? (fx / (fDist || 1)) * (radiusLimit - 3) : fx;
      const bz = offRadar ? (fz / (fDist || 1)) * (radiusLimit - 3) : fz;

      if (offRadar) {
        ctx.save();
        ctx.translate(bx, bz);
        ctx.rotate(Math.atan2(fz, fx) + Math.PI / 2);
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.moveTo(0, -9);
        ctx.lineTo(-5, 0);
        ctx.lineTo(5, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(bx, bz);
      ctx.rotate(-playerYaw);
      ctx.fillStyle = '#090d16';
      ctx.strokeStyle = race.active ? '#ef4444' : '#facc15';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(0, 0, 8.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = 'bold 9px Arial';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fef08a';
      ctx.fillText('🏁', 0, 3.2);
      ctx.restore();

      ctx.restore();
    }

    function getTargetFov() {
      const spdNorm = clamp(Math.abs(race.car.speed) / 53.5, 0, 1);
      return 78 + spdNorm * 11.0;
    }

    function getStreetStatus() {
      if (!race.active || !race.track) return 'CNE Grand Prix';
      const sp = sampleTrackAtS(race.track, race.car.s);
      return '🏁 CNE F1 GP • ' + (sp.street || "Princes' Blvd");
    }

    function pauseAudio() {
      if (f1Audio) f1Audio.silence();
    }

    return {
      get active() { return race.active; },
      get phase() { return race.phase; },
      get suppressTraffic() { return race.suppressTraffic; },
      get state() { return race; },
      initIfNeeded,
      checkPrompt,
      teleportToRaceDirector,
      startRace,
      stopRace,
      resetCarToCenterline,
      onLookDelta,
      onKeyDown,
      update,
      drawMinimapOverlay,
      getTargetFov,
      getStreetStatus,
      pauseAudio
    };
  }

  window.cneRace = createCneRaceSystem();
})();
