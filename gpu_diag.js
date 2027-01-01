/* ============================================================================
 * Fists of Doom 2 — Cross-Platform PC / Windows Lenovo Yoga GPU & Frame Profiler
 * ----------------------------------------------------------------------------
 * 1. Zero-allocation continuous ring-buffer recording real gameplay frame times,
 *    JS simulation ms, WebGL draw-submission ms, WebGL2 hardware GPU timer queries
 *    (EXT_disjoint_timer_query_webgl2), and shader-compile / stutter spikes.
 * 2. Full WebGL / ANGLE / D3D11 / SwiftShader / MajorPerformanceCaveat / Battery /
 *    HiDPI scaling / iframe embedding inspection.
 * 3. Silent auto-save to local server (`~/FistsOfDoom/data/diagnostics/`) after
 *    15s of gameplay + every 30s, PLUS 1-click "Save to Desktop + Copy + Email"
 *    report modal (via Graphics Drawer button, Home chip, or [F9] anytime).
 * ============================================================================ */
(function () {
  'use strict';

  const RING_CAP = 600;
  const dtRing = new Float32Array(RING_CAP);
  const simRing = new Float32Array(RING_CAP);
  const renRing = new Float32Array(RING_CAP);
  const gpuRing = new Float32Array(RING_CAP);
  let ringIdx = 0;
  let ringCount = 0;
  let totalRecordedFrames = 0;

  const modeBuckets = {
    city: { n: 0, dtSum: 0, maxDt: 0 },
    flight: { n: 0, dtSum: 0, maxDt: 0 },
    ufo: { n: 0, dtSum: 0, maxDt: 0 },
    cne_race: { n: 0, dtSum: 0, maxDt: 0 },
    island: { n: 0, dtSum: 0, maxDt: 0 }
  };

  const spikes = []; // worst frame hitches (>65ms) with suspected root cause
  let lastProgramCount = -1;
  let autoSaveElapsedSec = 0;
  let autoSaveDoneFirst = false;
  let autoSaveInFlight = false;
  let batteryInfo = { supported: false };

  // Probe Battery / AC power status asynchronously (critical on Windows Yoga Eco/Battery throttling!)
  if (typeof navigator !== 'undefined' && typeof navigator.getBattery === 'function') {
    navigator.getBattery().then((b) => {
      const syncBat = () => {
        batteryInfo = {
          supported: true,
          charging: !!b.charging,
          levelPct: Math.round((b.level || 0) * 100),
          dischargingTimeSec: b.dischargingTime
        };
      };
      syncBat();
      b.addEventListener('chargingchange', syncBat);
      b.addEventListener('levelchange', syncBat);
    }).catch(() => {});
  }

  // WebGL2 Hardware GPU Disjoint Timer Query ring (measures true GPU execution ms separately from CPU!)
  let timerExt = null;
  let timerGl = null;
  let timerInitTried = false;
  const pendingQueries = [];
  let activeQuery = null;
  let lastGpuMs = 0;
  let gpuQuerySampleMod = 0;

  function ensureGpuTimer() {
    if (timerInitTried) return timerExt;
    const br = window.FOD_DIAG_BRIDGE;
    if (!br || !br.getRenderer) return null;
    const renderer = br.getRenderer();
    if (!renderer) return null;
    timerInitTried = true;
    try {
      const gl = renderer.getContext();
      if (gl && typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext) {
        const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
        if (ext) {
          timerGl = gl;
          timerExt = ext;
        }
      }
    } catch (_) {}
    return timerExt;
  }

  function pollFinishedGpuQueries() {
    if (!timerExt || !timerGl || pendingQueries.length === 0) return;
    try {
      const disjoint = timerGl.getParameter(timerExt.GPU_DISJOINT_EXT);
      while (pendingQueries.length > 0) {
        const q = pendingQueries[0];
        const avail = timerGl.getQueryParameter(q, timerGl.QUERY_RESULT_AVAILABLE);
        if (!avail) break;
        pendingQueries.shift();
        if (!disjoint) {
          const ns = timerGl.getQueryParameter(q, timerGl.QUERY_RESULT);
          if (typeof ns === 'number' && ns > 0) {
            lastGpuMs = ns / 1e6;
          }
        }
        timerGl.deleteQuery(q);
      }
    } catch (_) {}
  }

  function beginGpuSample() {
    const ext = ensureGpuTimer();
    if (!ext || !timerGl || activeQuery) return;
    pollFinishedGpuQueries();
    // Sample 1 out of every 3 frames so query overhead is literally ~0
    gpuQuerySampleMod = (gpuQuerySampleMod + 1) % 3;
    if (gpuQuerySampleMod !== 0 || pendingQueries.length >= 6) return;
    try {
      const q = timerGl.createQuery();
      if (q) {
        timerGl.beginQuery(ext.TIME_ELAPSED_EXT, q);
        activeQuery = q;
      }
    } catch (_) {
      activeQuery = null;
    }
  }

  function endGpuSample() {
    if (!activeQuery || !timerExt || !timerGl) return;
    try {
      timerGl.endQuery(timerExt.TIME_ELAPSED_EXT);
      pendingQueries.push(activeQuery);
    } catch (_) {}
    activeQuery = null;
  }

  function recordFrame(dtMs, cpuSimMs, cpuRenMs, mode) {
    if (!(dtMs > 0 && dtMs < 5000)) return;
    dtRing[ringIdx] = dtMs;
    simRing[ringIdx] = cpuSimMs;
    renRing[ringIdx] = cpuRenMs;
    gpuRing[ringIdx] = lastGpuMs;
    ringIdx = (ringIdx + 1) % RING_CAP;
    if (ringCount < RING_CAP) ringCount++;
    totalRecordedFrames++;

    const mb = modeBuckets[mode] || modeBuckets.city;
    mb.n++;
    mb.dtSum += dtMs;
    if (dtMs > mb.maxDt) mb.maxDt = dtMs;

    const br = window.FOD_DIAG_BRIDGE;
    let curPrograms = -1;
    if (br && br.getRenderer) {
      const r = br.getRenderer();
      if (r && r.info && r.info.programs) curPrograms = r.info.programs.length;
    }
    const progDelta = (lastProgramCount >= 0 && curPrograms > lastProgramCount) ? (curPrograms - lastProgramCount) : 0;
    if (curPrograms >= 0) lastProgramCount = curPrograms;

    if (dtMs > 65 || progDelta > 0) {
      let cause = 'gpu_fillrate_or_dwm_vsync_wait';
      if (progDelta > 0) cause = 'd3d11_shader_compile (+' + progDelta + ' shaders)';
      else if (cpuSimMs > dtMs * 0.55 && cpuSimMs > 28) cause = 'cpu_js_simulation_spike';
      else if (cpuRenMs > dtMs * 0.55 && cpuRenMs > 28) cause = 'cpu_webgl_draw_submit_or_driver_stall';

      if (spikes.length < 24) {
        const pl = br && br.getPlayer ? br.getPlayer() : null;
        spikes.push({
          frame: totalRecordedFrames,
          dtMs: Math.round(dtMs * 10) / 10,
          simMs: Math.round(cpuSimMs * 10) / 10,
          renMs: Math.round(cpuRenMs * 10) / 10,
          gpuMs: Math.round(lastGpuMs * 10) / 10,
          mode: mode || 'city',
          cause,
          pos: pl && pl.pos ? [Math.round(pl.pos.x), Math.round(pl.pos.y), Math.round(pl.pos.z)] : null
        });
      }
    }

    // Background silent auto-save: first snapshot at 15s of gameplay, then every 30s
    autoSaveElapsedSec += dtMs * 0.001;
    const threshold = autoSaveDoneFirst ? 30.0 : 15.0;
    if (autoSaveElapsedSec >= threshold && ringCount >= 90 && !autoSaveInFlight) {
      autoSaveElapsedSec = 0;
      autoSaveDoneFirst = true;
      saveDiagnosticToServer(false).catch(() => {});
    }
  }

  function percentile(sortedArr, p) {
    if (!sortedArr.length) return 0;
    const idx = Math.min(sortedArr.length - 1, Math.max(0, Math.floor(sortedArr.length * p)));
    return sortedArr[idx];
  }

  function probeMajorPerformanceCaveat() {
    try {
      const cv = document.createElement('canvas');
      cv.width = 1; cv.height = 1;
      const gl = cv.getContext('webgl2', { failIfMajorPerformanceCaveat: true, powerPreference: 'high-performance' })
              || cv.getContext('webgl', { failIfMajorPerformanceCaveat: true, powerPreference: 'high-performance' });
      if (!gl) return { hasMajorCaveat: true, note: 'Browser rejected failIfMajorPerformanceCaveat=true (software fallback or blocklisted driver!)' };
      const lc = gl.getExtension('WEBGL_lose_context');
      if (lc) lc.loseContext();
      return { hasMajorCaveat: false, note: 'Hardware WebGL passed caveat check' };
    } catch (e) {
      return { hasMajorCaveat: true, note: String(e) };
    }
  }

  function collectSceneAndGpuSnapshot() {
    const br = window.FOD_DIAG_BRIDGE;
    const renderer = br && br.getRenderer ? br.getRenderer() : null;
    const scene = br && br.getScene ? br.getScene() : null;

    let glInfo = {};
    let renderInfo = {};
    if (renderer) {
      const gl = renderer.getContext();
      const dbg = gl ? gl.getExtension('WEBGL_debug_renderer_info') : null;
      const unmaskedVendor = (dbg && gl) ? String(gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) || '') : '';
      const unmaskedRenderer = (dbg && gl) ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
      const attrs = (gl && gl.getContextAttributes) ? gl.getContextAttributes() : {};

      let angleBackend = 'Unknown';
      if (/Direct3D11/i.test(unmaskedRenderer)) angleBackend = 'Direct3D11';
      else if (/Direct3D9/i.test(unmaskedRenderer)) angleBackend = 'Direct3D9 (LEGACY SLOW!)';
      else if (/Metal/i.test(unmaskedRenderer)) angleBackend = 'Apple Metal';
      else if (/Vulkan/i.test(unmaskedRenderer)) angleBackend = 'Vulkan';
      else if (/OpenGL/i.test(unmaskedRenderer)) angleBackend = 'OpenGL';
      if (/SwiftShader|Microsoft Basic Render|Software/i.test(unmaskedRenderer)) {
        angleBackend = 'SOFTWARE CPU EMULATION (NO HARDWARE GPU!)';
      }

      glInfo = {
        webglVersion: gl ? String(gl.getParameter(gl.VERSION) || '') : '',
        shadingLanguage: gl ? String(gl.getParameter(gl.SHADING_LANGUAGE_VERSION) || '') : '',
        unmaskedVendor,
        unmaskedRenderer,
        angleBackend,
        maxTextureSize: gl ? gl.getParameter(gl.MAX_TEXTURE_SIZE) : 0,
        maxVertexUniformVectors: gl ? gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS) : 0,
        maxFragmentUniformVectors: gl ? gl.getParameter(gl.MAX_FRAGMENT_UNIFORM_VECTORS) : 0,
        gpuTimerSupported: !!ensureGpuTimer(),
        contextAttributes: attrs,
        canvasPixelWidth: renderer.domElement ? renderer.domElement.width : 0,
        canvasPixelHeight: renderer.domElement ? renderer.domElement.height : 0,
        megapixelsPerFrame: renderer.domElement
          ? Math.round(((renderer.domElement.width * renderer.domElement.height) / 1e6) * 100) / 100
          : 0,
        threePixelRatio: renderer.getPixelRatio ? Math.round(renderer.getPixelRatio() * 100) / 100 : 1,
        shadowMapEnabled: !!(renderer.shadowMap && renderer.shadowMap.enabled)
      };

      renderInfo = {
        drawCallsPerFrame: renderer.info.render.calls,
        trianglesPerFrame: renderer.info.render.triangles,
        compiledShaderPrograms: renderer.info.programs ? renderer.info.programs.length : -1,
        geometriesInVram: renderer.info.memory.geometries,
        texturesInVram: renderer.info.memory.textures
      };
    }

    let pointLights = 0, dirLights = 0, totalMeshes = 0, visibleMeshes = 0, instancedMeshes = 0;
    if (scene && scene.traverse) {
      scene.traverse((o) => {
        if (o.isPointLight) pointLights++;
        else if (o.isDirectionalLight) dirLights++;
        if (o.isInstancedMesh) instancedMeshes++;
        if (o.isMesh || o.isInstancedMesh) {
          totalMeshes++;
          if (o.visible) visibleMeshes++;
        }
      });
    }

    return {
      glInfo,
      renderInfo,
      sceneCounts: { pointLights, dirLights, totalMeshes, visibleMeshes, instancedMeshes }
    };
  }

  function computeTimingSummary() {
    const n = ringCount;
    if (n === 0) {
      return {
        sampledFrames: 0,
        avgFps: 0,
        medianFps: 0,
        onePercentLowFps: 0,
        avgFrameMs: 0,
        p50FrameMs: 0,
        p95FrameMs: 0,
        p99FrameMs: 0,
        maxSpikeMs: 0,
        cpuSimAvgMs: 0,
        cpuRenderSubmitAvgMs: 0,
        gpuHardwareAvgMs: 0,
        framesUnder30FpsPct: 0,
        jankSpikesOver50Ms: 0,
        bottleneckDiagnosis: 'No live gameplay frames sampled yet.'
      };
    }

    const dts = [];
    let dtSum = 0, simSum = 0, renSum = 0, gpuSum = 0, gpuCnt = 0;
    let under30 = 0, over50 = 0;
    for (let i = 0; i < n; i++) {
      const d = dtRing[i];
      dts.push(d);
      dtSum += d;
      simSum += simRing[i];
      renSum += renRing[i];
      if (gpuRing[i] > 0) { gpuSum += gpuRing[i]; gpuCnt++; }
      if (d > 33.4) under30++;
      if (d > 50.0) over50++;
    }
    dts.sort((a, b) => a - b);

    const avgMs = dtSum / n;
    const p50 = percentile(dts, 0.50);
    const p95 = percentile(dts, 0.95);
    const p99 = percentile(dts, 0.99);
    const maxMs = dts[dts.length - 1];
    const simAvg = simSum / n;
    const renAvg = renSum / n;
    const gpuAvg = gpuCnt > 0 ? (gpuSum / gpuCnt) : 0;
    const avgFps = Math.round((1000 / Math.max(1, avgMs)) * 10) / 10;
    // Time spent outside JS simulation + WebGL submit + non-overlapping GPU execution
    // (e.g. ANGLE D3D11 GPU-process queue stall, Windows DWM compositor VSync wait, or Battery EcoQoS throttling)
    const explainedMs = simAvg + Math.max(renAvg, gpuAvg);
    const outsideJsGpuMs = Math.max(0, avgMs - explainedMs);

    // Automatic human-readable bottleneck classification for the Lenovo Yoga!
    const hw = window.FOD_HW || {};
    let diagnosis = 'HEALTHY (Smooth >= 50 FPS)';
    if (hw.isSoftwareGpu) {
      diagnosis = 'CRITICAL: SOFTWARE GPU ACTIVE (Chrome/Edge is NOT using hardware acceleration — SwiftShader / Basic Render Driver!)';
    } else if (avgFps < 45) {
      const cpuTotal = simAvg + renAvg;
      if (outsideJsGpuMs > 16 && outsideJsGpuMs > cpuTotal * 0.65) {
        diagnosis = 'GPU-PROCESS / D3D11 DRIVER / BATTERY THROTTLE (' + outsideJsGpuMs.toFixed(1) + 'ms/frame spent outside JS [' + cpuTotal.toFixed(1) + 'ms] & GPU [' + gpuAvg.toFixed(1) + 'ms] — ANGLE D3D11 queue / DWM VSync / Battery EcoMode)';
      } else if (gpuAvg > 18 && gpuAvg > cpuTotal * 1.15) {
        diagnosis = 'GPU-BOUND (Integrated GPU fill-rate/shader bottleneck: ' + gpuAvg.toFixed(1) + 'ms GPU vs ' + cpuTotal.toFixed(1) + 'ms CPU)';
      } else if (simAvg > 12 && simAvg >= renAvg) {
        diagnosis = 'CPU SIMULATION-BOUND (JS game/AI/physics loop taking ' + simAvg.toFixed(1) + 'ms/frame — check Windows Power/Battery EcoMode)';
      } else if (renAvg > 11) {
        diagnosis = 'CPU DRAW-CALL / WEBGL DRIVER-BOUND (Three.js scene traversal & D3D11 draw submission taking ' + renAvg.toFixed(1) + 'ms/frame)';
      } else if (Math.abs(avgFps - 30) < 2.5 && cpuTotal < 16) {
        diagnosis = 'DISPLAY / COMPOSITOR 30Hz CAP (CPU only uses ' + cpuTotal.toFixed(1) + 'ms, but Windows Battery Saver / DRR / iframe VSync is capping rAF at 30 FPS!)';
      } else {
        diagnosis = 'MIXED GPU/COMPOSITOR LOAD (Avg ' + avgFps + ' FPS, CPU ' + cpuTotal.toFixed(1) + 'ms/frame, Outside JS/GPU ' + outsideJsGpuMs.toFixed(1) + 'ms/frame)';
      }
    } else if (p99 > 55) {
      diagnosis = 'GOOD AVG FPS (' + avgFps + ' FPS) WITH INTERMITTENT FRAME SPIKES (P99 ' + p99.toFixed(1) + 'ms — see spike log)';
    }

    return {
      sampledFrames: n,
      totalSessionFrames: totalRecordedFrames,
      avgFps,
      medianFps: Math.round((1000 / Math.max(1, p50)) * 10) / 10,
      onePercentLowFps: Math.round((1000 / Math.max(1, p99)) * 10) / 10,
      avgFrameMs: Math.round(avgMs * 100) / 100,
      p50FrameMs: Math.round(p50 * 100) / 100,
      p95FrameMs: Math.round(p95 * 100) / 100,
      p99FrameMs: Math.round(p99 * 100) / 100,
      maxSpikeMs: Math.round(maxMs * 10) / 10,
      cpuSimAvgMs: Math.round(simAvg * 100) / 100,
      cpuRenderSubmitAvgMs: Math.round(renAvg * 100) / 100,
      gpuHardwareAvgMs: gpuCnt > 0 ? Math.round(gpuAvg * 100) / 100 : null,
      outsideJsAndGpuAvgMs: Math.round(outsideJsGpuMs * 100) / 100,
      framesUnder30FpsPct: Math.round((under30 / n) * 1000) / 10,
      jankSpikesOver50Ms: over50,
      bottleneckDiagnosis: diagnosis
    };
  }

  // Run a dedicated 2.0-second 3D camera pan with WebGL2 GPU Timer Queries ONLY when the user
  // manually opens "🩺 PC DIAG" / F9 (zero GPU_DISJOINT_EXT IPC overhead during normal gameplay!)
  async function runDedicatedGpuTimerProbe() {
    const br = window.FOD_DIAG_BRIDGE;
    if (!br || !br.getRenderer || !br.getScene || !br.getCamera) return;
    const renderer = br.getRenderer();
    const scene = br.getScene();
    const camera = br.getCamera();
    const savedPos = camera.position.clone();
    const savedRot = camera.rotation.clone();
    const nextRaf = () => new Promise((r) => requestAnimationFrame(r));
    const recordLiveFrames = (ringCount < 45);

    window._fodBenchActive = true;
    try {
      if (recordLiveFrames) {
        camera.position.set(0, 8.5, 85);
        camera.rotation.order = 'YXZ';
        camera.rotation.set(-0.03, 0, 0);
      }
      for (let w = 0; w < 3; w++) {
        renderer.render(scene, camera);
        await nextRaf();
      }
      let prev = performance.now();
      const probeCount = recordLiveFrames ? 75 : 24;
      for (let i = 0; i < probeCount; i++) {
        await nextRaf();
        const t0 = performance.now();
        const dtMs = t0 - prev;
        prev = t0;
        if (recordLiveFrames) {
          camera.rotation.y = Math.sin(i * 0.06) * 0.65;
          camera.position.z = 85 - i * 0.55;
        }
        const tSim = performance.now();
        beginGpuSample();
        renderer.render(scene, camera);
        endGpuSample();
        pollFinishedGpuQueries();
        const tRen = performance.now();
        if (recordLiveFrames) {
          recordFrame(dtMs, tSim - t0, tRen - tSim, 'city');
        } else if (lastGpuMs > 0 && ringCount > 0) {
          gpuRing[(ringIdx + RING_CAP - 1) % RING_CAP] = lastGpuMs;
        }
      }
      pollFinishedGpuQueries();
      if (lastGpuMs > 0 && ringCount > 0) {
        for (let k = 0; k < Math.min(ringCount, 12); k++) {
          const idx = (ringIdx + RING_CAP - 1 - k) % RING_CAP;
          if (gpuRing[idx] <= 0) gpuRing[idx] = lastGpuMs;
        }
      }
    } finally {
      camera.position.copy(savedPos);
      camera.rotation.copy(savedRot);
      window._fodBenchActive = false;
    }
  }

  async function buildFullReportPayload() {
    const caveat = probeMajorPerformanceCaveat();
    const snap = collectSceneAndGpuSnapshot();
    const timing = computeTimingSummary();

    let uaData = null;
    try {
      if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) {
        uaData = await navigator.userAgentData.getHighEntropyValues([
          'architecture', 'bitness', 'model', 'platform', 'platformVersion', 'fullVersionList'
        ]);
      }
    } catch (_) {}

    const modesOut = {};
    Object.keys(modeBuckets).forEach((k) => {
      const b = modeBuckets[k];
      if (b.n > 0) {
        modesOut[k] = {
          frames: b.n,
          avgFps: Math.round((1000 / (b.dtSum / b.n)) * 10) / 10,
          maxSpikeMs: Math.round(b.maxDt * 10) / 10
        };
      }
    });

    let lsQuality = null, lsDpr = null, lsBenchMeta = null;
    try {
      lsQuality = localStorage.getItem('fod_quality');
      lsDpr = localStorage.getItem('fod_dpr');
      lsBenchMeta = JSON.parse(localStorage.getItem('fod_bench_meta') || 'null');
    } catch (_) {}

    return {
      generatedAtIso: new Date().toISOString(),
      gameVersion: (document.getElementById('local-ver-badge') || {}).innerText || 'v4.1.0',
      url: window.location.href,
      embeddedInGeminiTutorIframe: (window.self !== window.top) || /embedded=tutor/i.test(window.location.search),
      isFullscreen: !!(document.fullscreenElement || document.webkitFullscreenElement),
      hardwareTierActive: window.FOD_HW || {},
      savedQualitySettings: { fod_quality: lsQuality, fod_dpr: lsDpr, fod_bench_meta: lsBenchMeta },
      browserAndDisplay: {
        userAgent: navigator.userAgent,
        highEntropyUaData: uaData,
        hardwareConcurrencyCores: navigator.hardwareConcurrency || null,
        deviceMemoryGbApprox: navigator.deviceMemory || null,
        screenCssPx: [window.screen ? window.screen.width : 0, window.screen ? window.screen.height : 0],
        windowInnerCssPx: [window.innerWidth, window.innerHeight],
        osDevicePixelRatio: Math.round((window.devicePixelRatio || 1) * 100) / 100,
        battery: batteryInfo
      },
      webglCaveatCheck: caveat,
      gpuAndWebgl: snap.glInfo,
      threeJsSceneLoad: Object.assign({}, snap.renderInfo, snap.sceneCounts),
      batchOptimizer: (typeof window !== 'undefined' && window.FOD_SCENE_OPT) ? {
        enabled: !!window.FOD_SCENE_OPT.enabled,
        ready: !!(window.FOD_SCENE_OPT.isReady && window.FOD_SCENE_OPT.isReady()),
        detailLevel: window.FOD_SCENE_OPT.getDetail ? window.FOD_SCENE_OPT.getDetail() : 0,
        stats: window.FOD_SCENE_OPT.stats || null
      } : null,
      frameTimingProfile: timing,
      fpsByGameMode: modesOut,
      worstFrameSpikes: spikes.slice(-15)
    };
  }

  function formatHumanReadableText(payload, serverOsInfo) {
    const g = payload.gpuAndWebgl || {};
    const t = payload.frameTimingProfile || {};
    const s = payload.threeJsSceneLoad || {};
    const b = payload.browserAndDisplay || {};
    const hw = payload.hardwareTierActive || {};
    const bat = b.battery && b.battery.supported
      ? (b.battery.charging ? 'Plugged In (AC Charging, ' + b.battery.levelPct + '%)' : 'ON BATTERY (' + b.battery.levelPct + '% — Windows may throttle GPU!)')
      : 'Unknown / Desktop';

    const lines = [
      '========================================================================',
      'FISTS OF DOOM 2 — PC / LENOVO YOGA GPU & PERFORMANCE DIAGNOSTIC REPORT',
      '========================================================================',
      'Timestamp:        ' + payload.generatedAtIso,
      'Game Version:     ' + payload.gameVersion,
      'Launch Context:   ' + (payload.embeddedInGeminiTutorIframe ? 'Embedded inside Gemini Tutor iframe (?embedded=tutor)' : 'Standalone App Window') + (payload.isFullscreen ? ' [FULLSCREEN]' : ' [WINDOWED]'),
      'Active GFX Tier:  ' + String(hw.tier || 'unknown').toUpperCase() + ' (isSoftwareGpu=' + !!hw.isSoftwareGpu + ')',
      '',
      '--- 1. AUTOMATIC BOTTLENECK DIAGNOSIS ---',
      '>> ' + (t.bottleneckDiagnosis || 'N/A'),
      '',
      '--- 2. FRAME RATE & CPU vs. GPU TIMING (' + (t.sampledFrames || 0) + ' frames) ---',
      'Average FPS:      ' + t.avgFps + ' FPS   (Median: ' + t.medianFps + ' FPS | 1% Low: ' + t.onePercentLowFps + ' FPS)',
      'Frame Time (ms):  Avg ' + t.avgFrameMs + ' ms | P50 ' + t.p50FrameMs + ' ms | P95 ' + t.p95FrameMs + ' ms | P99 ' + t.p99FrameMs + ' ms | Max Spike ' + t.maxSpikeMs + ' ms',
      'JS Sim CPU Time:  ' + t.cpuSimAvgMs + ' ms/frame',
      'WebGL Draw CPU:   ' + t.cpuRenderSubmitAvgMs + ' ms/frame',
      'Hardware GPU ms:  ' + (t.gpuHardwareAvgMs !== null ? (t.gpuHardwareAvgMs + ' ms/frame (WebGL2 Timer Query)') : 'N/A on this driver'),
      'Outside JS+GPU:   ' + (t.outsideJsAndGpuAvgMs !== undefined ? (t.outsideJsAndGpuAvgMs + ' ms/frame (GPU-process / D3D11 / VSync / Battery wait)') : 'N/A'),
      'Frames <30 FPS:   ' + t.framesUnder30FpsPct + '%   (Spikes >50ms: ' + t.jankSpikesOver50Ms + ')',
      '',
      '--- 3. WEBGL & ANGLE GPU ACCELERATION TRUTH ---',
      'Unmasked GPU:     ' + (g.unmaskedRenderer || 'UNKNOWN'),
      'Unmasked Vendor:  ' + (g.unmaskedVendor || 'UNKNOWN'),
      'ANGLE Backend:    ' + (g.angleBackend || 'UNKNOWN'),
      'WebGL Version:    ' + (g.webglVersion || 'UNKNOWN'),
      'Major Caveat?:    ' + (payload.webglCaveatCheck && payload.webglCaveatCheck.hasMajorCaveat ? 'YES — ' + payload.webglCaveatCheck.note : 'NO (Hardware Acceleration Active)'),
      'PowerPref Attr:   ' + ((g.contextAttributes && g.contextAttributes.powerPreference) || 'default') + ' | Antialias: ' + !!(g.contextAttributes && g.contextAttributes.antialias),
      '',
      '--- 4. DISPLAY RESOLUTION, SCALING & POWER ---',
      'Screen / Window:  Screen ' + (b.screenCssPx || []).join('x') + ' | Window ' + (b.windowInnerCssPx || []).join('x') + ' CSS px (OS DPR ' + b.osDevicePixelRatio + 'x)',
      '3D Render Buffer: ' + g.canvasPixelWidth + 'x' + g.canvasPixelHeight + ' px (' + g.megapixelsPerFrame + ' MP/frame @ Three DPR ' + g.threePixelRatio + 'x)',
      'CPU / RAM / Pwr:  ' + (b.hardwareConcurrencyCores || '?') + ' threads | ~' + (b.deviceMemoryGbApprox || '?') + ' GB browser cap | Power: ' + bat,
      'CPU Arch / Model: ' + (b.highEntropyUaData ? JSON.stringify({ arch: b.highEntropyUaData.architecture, bitness: b.highEntropyUaData.bitness, platformVersion: b.highEntropyUaData.platformVersion }) : b.userAgent),
      '',
      '--- 5. 3D SCENE LOAD ---',
      'Draw Calls/Frame: ' + s.drawCallsPerFrame + ' | Triangles/Frame: ' + s.trianglesPerFrame + ' | Shaders: ' + s.compiledShaderPrograms,
      'Lights in Scene:  ' + s.pointLights + ' PointLights | ' + s.dirLights + ' DirectionalLights | Shadows: ' + !!g.shadowMapEnabled,
      'Meshes in Scene:  ' + s.visibleMeshes + ' visible / ' + s.totalMeshes + ' total (' + s.instancedMeshes + ' InstancedMeshes)',
      'World Batcher:    ' + (payload.batchOptimizer ? ('enabled=' + payload.batchOptimizer.enabled + ' | detail=' + payload.batchOptimizer.detailLevel + ' | city ' + ((payload.batchOptimizer.stats && payload.batchOptimizer.stats.cityOriginalMeshes) || 0) + '->' + ((payload.batchOptimizer.stats && payload.batchOptimizer.stats.cityMergedBatches) || 0) + ' batches | KD instTiles=' + ((payload.batchOptimizer.stats && payload.batchOptimizer.stats.instancedTilesCreated) || 0)) : 'N/A')
    ];

    if (serverOsInfo && Object.keys(serverOsInfo).length > 0) {
      lines.push('');
      lines.push('--- 6. WINDOWS / OS HARDWARE & BROWSER FLAGS (FROM LOCAL PYTHON SERVER) ---');
      lines.push('OS Platform:      ' + (serverOsInfo.platform || '') + ' (' + (serverOsInfo.machine || '') + ')');
      if (serverOsInfo.cpu_name) lines.push('OS CPU Model:     ' + serverOsInfo.cpu_name);
      if (serverOsInfo.windows_gpus) lines.push('OS GPU Adapters:  ' + serverOsInfo.windows_gpus);
      if (serverOsInfo.windows_power) lines.push('OS Power Status:  ' + serverOsInfo.windows_power);
      if (serverOsInfo.browser_cmdlines) lines.push('Browser Flags:    ' + serverOsInfo.browser_cmdlines);
      if (serverOsInfo.saved_desktop_path) lines.push('Saved on Desktop: ' + serverOsInfo.saved_desktop_path);
      if (serverOsInfo.saved_data_path) lines.push('Saved in AppDir:  ' + serverOsInfo.saved_data_path);
    }

    if (payload.worstFrameSpikes && payload.worstFrameSpikes.length) {
      lines.push('');
      lines.push('--- 7. WORST FRAME SPIKES ---');
      payload.worstFrameSpikes.forEach((sp) => {
        lines.push('  Frame #' + sp.frame + ' [' + sp.mode + ']: ' + sp.dtMs + 'ms (sim ' + sp.simMs + 'ms, draw ' + sp.renMs + 'ms) -> ' + sp.cause);
      });
    }

    lines.push('');
    lines.push('--- RAW JSON TELEMETRY ---');
    lines.push(JSON.stringify({ client: payload, serverOs: serverOsInfo || null }, null, 2));
    return lines.join('\n');
  }

  async function saveDiagnosticToServer(saveToDesktop) {
    autoSaveInFlight = true;
    try {
      const payload = await buildFullReportPayload();
      const draftText = formatHumanReadableText(payload, null);
      let serverOs = null;
      try {
        const resp = await fetch('/api/diagnostics/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            save_to_desktop: !!saveToDesktop,
            report: payload,
            text_preview: draftText
          })
        });
        if (resp.ok) {
          const data = await resp.json();
          serverOs = data.os_info || data;
        }
      } catch (_) {}
      const fullText = formatHumanReadableText(payload, serverOs);
      return { payload, serverOs, fullText };
    } finally {
      autoSaveInFlight = false;
    }
  }

  // Build compact Email mailto body (fits cleanly under Windows 2,000-char mailto URL limits while keeping every critical metric!)
  function buildCompactEmailBody(payload, serverOs) {
    const g = payload.gpuAndWebgl || {};
    const t = payload.frameTimingProfile || {};
    const s = payload.threeJsSceneLoad || {};
    const b = payload.browserAndDisplay || {};
    const bat = b.battery && b.battery.supported
      ? (b.battery.charging ? 'AC Charging ' + b.battery.levelPct + '%' : 'ON BATTERY ' + b.battery.levelPct + '%')
      : 'Unknown';
    const deskNote = (serverOs && serverOs.saved_desktop_path)
      ? ('\nFull report also saved on PC Desktop: ' + serverOs.saved_desktop_path)
      : '';
    return [
      'Fists of Doom 2 — Yoga / PC GPU Diagnostic (' + payload.gameVersion + ')',
      'Diagnosis: ' + (t.bottleneckDiagnosis || 'N/A'),
      'FPS: Avg ' + t.avgFps + ' | Median ' + t.medianFps + ' | 1% Low ' + t.onePercentLowFps + ' | Max Spike ' + t.maxSpikeMs + 'ms',
      'Timings: Frame ' + t.avgFrameMs + 'ms | CPU Sim ' + t.cpuSimAvgMs + 'ms | CPU Draw ' + t.cpuRenderSubmitAvgMs + 'ms | HW GPU ' + (t.gpuHardwareAvgMs ?? 'n/a') + 'ms',
      'WebGL GPU: ' + (g.unmaskedRenderer || 'unknown'),
      'ANGLE: ' + (g.angleBackend || '?') + ' | Caveat: ' + !!(payload.webglCaveatCheck && payload.webglCaveatCheck.hasMajorCaveat),
      'Tier: ' + ((payload.hardwareTierActive && payload.hardwareTierActive.tier) || '?') + ' | Embedded Tutor: ' + !!payload.embeddedInGeminiTutorIframe,
      'Display: Win ' + (b.windowInnerCssPx || []).join('x') + ' @ OS DPR ' + b.osDevicePixelRatio + ' -> 3D ' + g.canvasPixelWidth + 'x' + g.canvasPixelHeight + ' (' + g.megapixelsPerFrame + ' MP)',
      'Scene: ' + s.drawCallsPerFrame + ' calls | ' + s.trianglesPerFrame + ' tris | ' + s.pointLights + ' PtLights | ' + s.compiledShaderPrograms + ' shaders',
      'Power: ' + bat + ' | Cores: ' + (b.hardwareConcurrencyCores || '?'),
      serverOs && serverOs.windows_gpus ? ('OS GPUs: ' + serverOs.windows_gpus) : '',
      serverOs && serverOs.cpu_name ? ('OS CPU: ' + serverOs.cpu_name) : '',
      serverOs && serverOs.browser_cmdlines ? ('Flags: ' + String(serverOs.browser_cmdlines).slice(0, 220)) : '',
      deskNote
    ].filter(Boolean).join('\n');
  }

  function triggerTxtDownload(text) {
    try {
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      a.href = url;
      a.download = 'FistsOfDoom_PC_Diagnostic_' + stamp + '.txt';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 400);
    } catch (_) {}
  }

  function ensureDiagModalDom() {
    let modal = document.getElementById('fod-diag-modal');
    if (modal) return modal;

    const st = document.createElement('style');
    st.textContent = `
      #fod-diag-modal {
        position: fixed;
        inset: 0;
        z-index: 9999;
        background: rgba(5, 8, 16, 0.86);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 18px;
        font-family: 'Chakra Petch', 'Segoe UI', Arial, sans-serif;
      }
      #fod-diag-modal.hidden { display: none !important; }
      .fod-diag-card {
        width: min(760px, 96vw);
        max-height: 90vh;
        background: #0f1524;
        border: 2px solid #38bdf8;
        border-radius: 16px;
        padding: 18px 20px;
        display: flex;
        flex-direction: column;
        gap: 11px;
        color: #f1f5f9;
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.85);
      }
      .fod-diag-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
      }
      .fod-diag-title {
        font-size: 18px;
        font-weight: 900;
        color: #38bdf8;
        letter-spacing: 0.6px;
      }
      .fod-diag-close {
        background: #1e293b;
        color: #f8fafc;
        border: 1px solid #475569;
        border-radius: 8px;
        padding: 5px 12px;
        font-weight: 800;
        cursor: pointer;
      }
      .fod-diag-status {
        background: rgba(34, 197, 94, 0.14);
        border: 1px solid rgba(34, 197, 94, 0.55);
        color: #bbf7d0;
        padding: 8px 12px;
        border-radius: 10px;
        font-size: 12.5px;
        font-weight: 700;
        line-height: 1.4;
      }
      .fod-diag-email-row {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        align-items: center;
      }
      .fod-diag-email-input {
        flex: 1;
        min-width: 210px;
        background: #070b14;
        color: #f8fafc;
        border: 1px solid #334155;
        border-radius: 8px;
        padding: 8px 11px;
        font-size: 13px;
        user-select: text !important;
        -webkit-user-select: text !important;
      }
      .fod-diag-btn {
        border: none;
        border-radius: 9px;
        padding: 9px 14px;
        font-weight: 800;
        font-size: 12.5px;
        cursor: pointer;
        letter-spacing: 0.4px;
      }
      .fod-diag-btn.primary { background: #38bdf8; color: #06121e; }
      .fod-diag-btn.green { background: #22c55e; color: #051b0e; }
      .fod-diag-btn.ghost { background: #1e293b; color: #e2e8f0; border: 1px solid #475569; }
      .fod-diag-pre {
        background: #070a12;
        border: 1px solid #1e293b;
        border-radius: 10px;
        padding: 10px 12px;
        font-family: ui-monospace, Menlo, Consolas, monospace;
        font-size: 11.5px;
        color: #cbd5e1;
        overflow: auto;
        max-height: 44vh;
        white-space: pre-wrap;
        user-select: text !important;
        -webkit-user-select: text !important;
      }
    `;
    document.head.appendChild(st);

    modal = document.createElement('div');
    modal.id = 'fod-diag-modal';
    modal.className = 'hidden';
    modal.innerHTML = `
      <div class="fod-diag-card">
        <div class="fod-diag-top">
          <div class="fod-diag-title">🩺 PC / LENOVO YOGA GPU &amp; FPS DIAGNOSTIC REPORT</div>
          <button type="button" class="fod-diag-close" id="fod-diag-close-btn">✕ CLOSE</button>
        </div>
        <div class="fod-diag-status" id="fod-diag-status-box">Collecting GPU &amp; frame-time telemetry...</div>
        <div class="fod-diag-email-row">
          <input type="email" id="fod-diag-email-to" class="fod-diag-email-input" placeholder="Your email address (optional — to email this report home)" />
          <button type="button" class="fod-diag-btn primary" id="fod-diag-mailto-btn">📧 OPEN EMAIL DRAFT</button>
          <button type="button" class="fod-diag-btn green" id="fod-diag-copy-btn">📋 COPY FULL REPORT</button>
          <button type="button" class="fod-diag-btn ghost" id="fod-diag-dl-btn">💾 DOWNLOAD .TXT</button>
        </div>
        <pre class="fod-diag-pre" id="fod-diag-pre">Running GPU probe...</pre>
      </div>
    `;
    document.body.appendChild(modal);

    try {
      const savedEmail = localStorage.getItem('fod_diag_email') || '';
      if (savedEmail) document.getElementById('fod-diag-email-to').value = savedEmail;
    } catch (_) {}

    document.getElementById('fod-diag-close-btn').addEventListener('click', () => {
      modal.classList.add('hidden');
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.add('hidden');
    });
    return modal;
  }

  let latestBundle = null;

  async function openAndSaveDiagnosticReport() {
    try { if (document.pointerLockElement) document.exitPointerLock(); } catch (_) {}
    const modal = ensureDiagModalDom();
    const statusBox = document.getElementById('fod-diag-status-box');
    const preEl = document.getElementById('fod-diag-pre');
    modal.classList.remove('hidden');

    statusBox.textContent = ringCount < 45
      ? '⏳ Running 2-second live 3D GPU & shader timing sample on this computer...'
      : '⏳ Packaging live gameplay telemetry & querying OS GPU driver info...';
    preEl.textContent = 'Measuring WebGL / ANGLE / CPU / GPU frame times...';

    await runDedicatedGpuTimerProbe();
    const bundle = await saveDiagnosticToServer(true);
    latestBundle = bundle;

    preEl.textContent = bundle.fullText;
    triggerTxtDownload(bundle.fullText);

    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(bundle.fullText);
        copied = true;
      }
    } catch (_) {}

    const deskPath = bundle.serverOs && bundle.serverOs.saved_desktop_path;
    statusBox.textContent = '✓ Report saved'
      + (deskPath ? (' to Desktop (' + deskPath + ')') : ' & downloaded')
      + (copied ? ' + copied to Clipboard!' : '!')
      + ' Click "📧 OPEN EMAIL DRAFT" or paste (Ctrl+V) into any email.';

    const copyBtn = document.getElementById('fod-diag-copy-btn');
    const dlBtn = document.getElementById('fod-diag-dl-btn');
    const mailBtn = document.getElementById('fod-diag-mailto-btn');
    const emailInput = document.getElementById('fod-diag-email-to');

    copyBtn.onclick = async () => {
      if (!latestBundle) return;
      try {
        await navigator.clipboard.writeText(latestBundle.fullText);
        copyBtn.textContent = '✓ COPIED TO CLIPBOARD!';
        setTimeout(() => { copyBtn.textContent = '📋 COPY FULL REPORT'; }, 2200);
      } catch (_) {}
    };

    dlBtn.onclick = () => {
      if (latestBundle) triggerTxtDownload(latestBundle.fullText);
    };

    mailBtn.onclick = () => {
      if (!latestBundle) return;
      const to = (emailInput.value || '').trim();
      try { if (to) localStorage.setItem('fod_diag_email', to); } catch (_) {}
      const subj = encodeURIComponent('Fists of Doom 2 — PC/Yoga GPU Diagnostic Report');
      const body = encodeURIComponent(buildCompactEmailBody(latestBundle.payload, latestBundle.serverOs));
      window.location.href = 'mailto:' + encodeURIComponent(to) + '?subject=' + subj + '&body=' + body;
    };
  }

  function bindUiButtons() {
    ['gfx-diag-btn', 'chip-pc-diag'].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          openAndSaveDiagnosticReport();
        });
      }
    });

    // Global [F9] hotkey so parent/kid can capture & save live diagnostic mid-game with 1 key!
    window.addEventListener('keydown', (e) => {
      if (e.code === 'F9' && !e.repeat) {
        e.preventDefault();
        openAndSaveDiagnosticReport();
      }
    });

    // Auto-flush diagnostic snapshot when closing tab / exiting arcade iframe
    window.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden' && ringCount >= 30 && !autoSaveInFlight) {
        saveDiagnosticToServer(false).catch(() => {});
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindUiButtons);
  } else {
    bindUiButtons();
  }

  window.FOD_DIAG = {
    beginGpuSample,
    endGpuSample,
    recordFrame,
    openAndSaveDiagnosticReport,
    buildFullReportPayload
  };
})();
