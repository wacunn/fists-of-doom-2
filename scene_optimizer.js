/* ============================================================================
 * Fists of Doom 2 — Static & Rigid-Dynamic Scene Batcher, KD Splitter & Size Culler
 * ----------------------------------------------------------------------------
 * Eliminates the Windows Direct3D11 / Intel integrated GPU draw-call, triangle,
 * and shader-compilation bottleneck on BALANCED & LITE tiers (FOD_HW.perfMode)
 * while leaving ULTRA 100% untouched (unless ?batch=1) and supporting ?batch=0:
 *
 *   1. Automatic Day <-> Night Mutation Probe: Toggles setTimeOfDay() once at
 *      capture time to automatically discover & protect 100% of closure-scoped
 *      materials and visibility-toggled meshes (lamp halos, pools, windows, sky).
 *   2. Vertex-Color Mega-Batching + Multi-Material Extrude Group Splitting:
 *      Bakes untextured static opaque material colors (in linear shader space)
 *      into vertex colors across shared palettes (~320 materials -> ~19 shaders).
 *   3. Recursive KD Longest-Axis Spatial Splitting (No Fixed-Grid Explosion!):
 *      Starts with 1 batch per material/class and splits in half along its longer
 *      X or Z axis ONLY while triangles > 5,500 and span > 170m. Also splits
 *      giant city-wide static Meshes (by triangle centroid) and static city-wide
 *      InstancedMeshes (by instance position, preserving instanceColor and locking
 *      Three.js r128 geometry.boundingSphere so native frustum culling cuts ~60%
 *      of off-screen triangles at 0ms runtime cost!).
 *   4. Rigid Dynamic Group Local-Space Batching: Merges static child meshes inside
 *      each moving GO Transit car, Harbour ferry, boat, parked Beck Taxi stand cab,
 *      Ferris wheel, carousel, and stadium dome in local space (excluding subway
 *      sliding-door trains & scrolling tunnels).
 *   5. On-Screen Pixel-Size Culling with 8% Hysteresis & Adaptive Governor (0..4):
 *      Culls sub-pixel localized clutter & micro-instanced props by on-screen CSS
 *      pixel radius (with 8% hysteresis & long-thin curb/rail exemption), scaling
 *      smoothly up to 4x via setDetail(0..4) if laptop FPS drops at min DPR.
 * ============================================================================ */
(function () {
  'use strict';

  const _params = (typeof window !== 'undefined' && window.location)
    ? new URLSearchParams(window.location.search)
    : null;
  const _batchParam = _params ? _params.get('batch') : null;
  const _hwBoot = (typeof window !== 'undefined' && window.FOD_HW) ? window.FOD_HW : {};
  const ENABLED = (_batchParam === '0')
    ? false
    : !!(_batchParam === '1' || _hwBoot.perfMode);

  const KD_MESH_MAX_TRIS = 5500;
  const KD_MESH_MIN_SPAN_M = 170;
  const KD_INST_MAX_TRIS = 7500;
  const KD_INST_MIN_SPAN_M = 175;

  let _detailLevel = 0; // 0 (default) .. 4 (most aggressive size-cull, up to 4x px threshold)
  let _ready = !ENABLED;

  function buildProtectedHierarchySet(roots) {
    const set = new Set();
    if (!Array.isArray(roots)) return set;
    for (let i = 0; i < roots.length; i++) {
      const r = roots[i];
      if (!r) continue;
      set.add(r);
      if (typeof r.traverse === 'function') {
        r.traverse((child) => set.add(child));
      }
    }
    return set;
  }

  // Automatically probe setTimeOfDay() to discover every mesh whose .visible changes
  // and every material whose color/emissive/intensity/opacity/map changes between Day and Night!
  function probeTimeOfDayMutations(rootContainer, getTodFn, setTodFn) {
    const dynObjs = [];
    const dynMats = [];
    if (!rootContainer || typeof setTodFn !== 'function') return { dynObjs, dynMats };

    const origIsDay = (typeof getTodFn === 'function') ? (getTodFn() === 'day') : true;
    const objSnap = new Map();
    const matSnap = new Map();

    function snapMat(m) {
      if (!m || matSnap.has(m)) return;
      matSnap.set(m, {
        c: m.color && m.color.getHex ? m.color.getHex() : -1,
        e: m.emissive && m.emissive.getHex ? m.emissive.getHex() : -1,
        ei: m.emissiveIntensity !== undefined ? m.emissiveIntensity : -1,
        env: m.envMapIntensity !== undefined ? m.envMapIntensity : -1,
        op: m.opacity !== undefined ? m.opacity : 1,
        r: m.roughness !== undefined ? m.roughness : -1,
        me: m.metalness !== undefined ? m.metalness : -1,
        map: m.map || null,
        rmap: m.roughnessMap || null
      });
    }

    rootContainer.traverse((o) => {
      objSnap.set(o, o.visible);
      if (o.material) {
        if (Array.isArray(o.material)) o.material.forEach(snapMat);
        else snapMat(o.material);
      }
    });

    try {
      // city.setTimeOfDay takes ('day'|'night'); islands.setTimeOfDay takes boolean isDay
      const probeArg = (typeof getTodFn === 'function') ? (origIsDay ? 'night' : 'day') : (!origIsDay);
      const restoreArg = (typeof getTodFn === 'function') ? (origIsDay ? 'day' : 'night') : origIsDay;
      setTodFn(probeArg);

      rootContainer.traverse((o) => {
        if (objSnap.has(o) && objSnap.get(o) !== o.visible) {
          dynObjs.push(o);
        }
      });

      matSnap.forEach((sn, m) => {
        const changed =
          (m.color && m.color.getHex ? m.color.getHex() : -1) !== sn.c ||
          (m.emissive && m.emissive.getHex ? m.emissive.getHex() : -1) !== sn.e ||
          (m.emissiveIntensity !== undefined ? m.emissiveIntensity : -1) !== sn.ei ||
          (m.envMapIntensity !== undefined ? m.envMapIntensity : -1) !== sn.env ||
          (m.opacity !== undefined ? m.opacity : 1) !== sn.op ||
          (m.roughness !== undefined ? m.roughness : -1) !== sn.r ||
          (m.metalness !== undefined ? m.metalness : -1) !== sn.me ||
          (m.map || null) !== sn.map ||
          (m.roughnessMap || null) !== sn.rmap;
        if (changed) dynMats.push(m);
      });

      setTodFn(restoreArg);
    } catch (_) { }

    return { dynObjs, dynMats };
  }

  function hasAnyTextureOrCustomHook(mat) {
    return !!(
      mat.map ||
      mat.normalMap ||
      mat.roughnessMap ||
      mat.metalnessMap ||
      mat.emissiveMap ||
      mat.bumpMap ||
      mat.alphaMap ||
      mat.aoMap ||
      mat.lightMap ||
      mat.displacementMap ||
      mat.isShaderMaterial ||
      mat.wireframe ||
      (typeof mat.onBeforeCompile === 'function' && mat.onBeforeCompile.toString().length > 35)
    );
  }

  const _vcPalettes = new Map();
  const _canonMatMap = new Map();
  const _tmpColor = (typeof THREE !== 'undefined') ? new THREE.Color() : null;

  function isSrgbRenderer() {
    const br = window.FOD_DIAG_BRIDGE;
    const r = br && br.getRenderer ? br.getRenderer() : null;
    return !!(r && THREE.sRGBEncoding !== undefined && r.outputEncoding === THREE.sRGBEncoding);
  }

  function resolveBatchMaterial(mat, protectedMaterials, meshHasVertColors, srgbOut) {
    if (!mat || Array.isArray(mat)) return { mat, bakeColor: null };
    if (protectedMaterials && protectedMaterials.has(mat)) return { mat, bakeColor: null };
    if (mat.transparent || (mat.opacity !== undefined && mat.opacity < 1)) return { mat, bakeColor: null };
    if (mat.emissive && mat.emissive.getHex() !== 0) {
      if (!hasAnyTextureOrCustomHook(mat) && !mat.polygonOffset) {
        const cHex = mat.color ? mat.color.getHexString() : '000000';
        const eHex = mat.emissive.getHexString();
        const eInt = mat.emissiveIntensity !== undefined ? Math.round(mat.emissiveIntensity * 20) : 20;
        const rgh = mat.roughness !== undefined ? Math.round(mat.roughness * 10) : 5;
        const side = mat.side !== undefined ? mat.side : THREE.FrontSide;
        const eKey = ['EMISS', mat.type, cHex, eHex, eInt, rgh, side, mat.fog !== false ? 1 : 0].join('|');
        let sharedE = _canonMatMap.get(eKey);
        if (!sharedE) {
          sharedE = mat;
          _canonMatMap.set(eKey, sharedE);
        }
        return { mat: sharedE, bakeColor: null };
      }
      return { mat, bakeColor: null };
    }
    if (hasAnyTextureOrCustomHook(mat)) return { mat, bakeColor: null };
    if (mat.polygonOffset) return { mat, bakeColor: null };

    if (!meshHasVertColors && mat.color && (mat.isMeshStandardMaterial || mat.isMeshBasicMaterial || mat.isMeshLambertMaterial || mat.isMeshPhongMaterial)) {
      _tmpColor.copy(mat.color);
      if (srgbOut && typeof _tmpColor.convertSRGBToLinear === 'function') {
        _tmpColor.convertSRGBToLinear();
      }
      const rgb = [_tmpColor.r, _tmpColor.g, _tmpColor.b];
      const side = mat.side !== undefined ? mat.side : THREE.FrontSide;
      const fog = mat.fog !== false;
      const tm = mat.toneMapped !== false;
      const flat = !!mat.flatShading;

      if (mat.isMeshBasicMaterial) {
        const pKey = 'VC_BASIC|' + side + '|' + (fog ? 1 : 0) + '|' + (tm ? 1 : 0);
        let shared = _vcPalettes.get(pKey);
        if (!shared) {
          shared = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            vertexColors: true,
            side,
            fog,
            toneMapped: tm
          });
          _vcPalettes.set(pKey, shared);
        }
        return { mat: shared, bakeColor: rgb };
      }

      const rRaw = mat.roughness !== undefined ? mat.roughness : 0.78;
      const mRaw = mat.metalness !== undefined ? mat.metalness : 0.08;
      const rTier = rRaw < 0.46 ? 0.30 : (rRaw < 0.76 ? 0.64 : 0.88);
      const mTier = mRaw > 0.38 ? 0.68 : 0.08;
      const envTier = mTier > 0.4 ? 0.85 : 0.35;

      const pKey = 'VC_STD|' + rTier + '|' + mTier + '|' + side + '|' + (fog ? 1 : 0) + '|' + (flat ? 1 : 0);
      let shared = _vcPalettes.get(pKey);
      if (!shared) {
        shared = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          vertexColors: true,
          roughness: rTier,
          metalness: mTier,
          envMapIntensity: envTier,
          side,
          fog,
          flatShading: flat
        });
        _vcPalettes.set(pKey, shared);
      }
      return { mat: shared, bakeColor: rgb };
    }

    const col = mat.color ? mat.color.getHexString() : 'none';
    const rough = mat.roughness !== undefined ? Math.round(mat.roughness * 20) : -1;
    const metal = mat.metalness !== undefined ? Math.round(mat.metalness * 20) : -1;
    const key = [mat.type, col, rough, metal, mat.side, mat.fog !== false ? 1 : 0, mat.vertexColors ? 1 : 0].join('|');
    let shared = _canonMatMap.get(key);
    if (!shared) {
      shared = mat;
      _canonMatMap.set(key, shared);
    }
    return { mat: shared, bakeColor: null };
  }

  function getGeoTriCount(geo) {
    if (!geo || !geo.attributes || !geo.attributes.position) return 0;
    return Math.floor((geo.index ? geo.index.count : geo.attributes.position.count) / 3);
  }

  function extractSubGeometryGroup(srcGeo, start, count) {
    const posA = srcGeo.attributes.position;
    if (!posA || count < 3) return null;
    const nrmA = srcGeo.attributes.normal;
    const uvA = srcGeo.attributes.uv;
    const colA = srcGeo.attributes.color;
    const idxA = srcGeo.index;

    const maxIdx = idxA ? idxA.count : posA.count;
    const end = Math.min(maxIdx, start + count);
    const actual = end - start;
    if (actual < 3) return null;

    const outPos = new Float32Array(actual * 3);
    const outNrm = nrmA ? new Float32Array(actual * 3) : null;
    const outUv = uvA ? new Float32Array(actual * 2) : null;
    const outCol = colA ? new Float32Array(actual * 3) : null;

    for (let i = 0; i < actual; i++) {
      const vi = idxA ? idxA.getX(start + i) : (start + i);
      const d3 = i * 3;
      outPos[d3] = posA.getX(vi);
      outPos[d3 + 1] = posA.getY(vi);
      outPos[d3 + 2] = posA.getZ(vi);
      if (outNrm) {
        outNrm[d3] = nrmA.getX(vi);
        outNrm[d3 + 1] = nrmA.getY(vi);
        outNrm[d3 + 2] = nrmA.getZ(vi);
      }
      if (outUv) {
        const d2 = i * 2;
        outUv[d2] = uvA.getX(vi);
        outUv[d2 + 1] = uvA.getY(vi);
      }
      if (outCol) {
        outCol[d3] = colA.getX(vi);
        outCol[d3 + 1] = colA.getY(vi);
        outCol[d3 + 2] = colA.getZ(vi);
      }
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(outPos, 3));
    if (outNrm) g.setAttribute('normal', new THREE.BufferAttribute(outNrm, 3));
    else g.computeVertexNormals();
    if (outUv) g.setAttribute('uv', new THREE.BufferAttribute(outUv, 2));
    if (outCol) g.setAttribute('color', new THREE.BufferAttribute(outCol, 3));
    return g;
  }

  function mergeSlicesWithTransform(slices, needColorAttr) {
    let totalVerts = 0;
    let totalIndices = 0;

    const prepped = [];
    const nrmMat = new THREE.Matrix3();
    const v3 = new THREE.Vector3();

    for (let i = 0; i < slices.length; i++) {
      const sl = slices[i];
      const srcGeo = sl.geo;
      if (!srcGeo || !srcGeo.attributes || !srcGeo.attributes.position) continue;
      const posAttr = srcGeo.attributes.position;
      const vCount = posAttr.count;
      if (vCount === 0) continue;

      let geo = srcGeo;
      let nrmAttr = geo.attributes.normal;
      if (!nrmAttr || nrmAttr.count !== vCount) {
        geo = srcGeo.clone();
        geo.computeVertexNormals();
        nrmAttr = geo.attributes.normal;
      }

      const idxAttr = geo.index;
      const iCount = idxAttr ? idxAttr.count : vCount;
      if (iCount < 3) continue;

      const xform = sl.transformMatrix || sl.matrixWorld;
      prepped.push({
        mw: xform,
        bakeColor: sl.bakeColor,
        posAttr,
        nrmAttr,
        uvAttr: geo.attributes.uv || null,
        colAttr: needColorAttr ? (geo.attributes.color || null) : null,
        idxAttr,
        vCount,
        iCount,
        flipWinding: xform.determinant() < 0
      });

      totalVerts += vCount;
      totalIndices += iCount;
    }

    if (prepped.length === 0 || totalVerts === 0 || totalIndices === 0) return null;

    const outPos = new Float32Array(totalVerts * 3);
    const outNrm = new Float32Array(totalVerts * 3);
    const outUv = new Float32Array(totalVerts * 2);
    const outCol = needColorAttr ? new Float32Array(totalVerts * 3) : null;
    const outIdx = (totalVerts > 65535) ? new Uint32Array(totalIndices) : new Uint16Array(totalIndices);

    let vOffset = 0;
    let iOffset = 0;

    for (let p = 0; p < prepped.length; p++) {
      const item = prepped[p];
      const mw = item.mw;
      nrmMat.getNormalMatrix(mw);

      const posA = item.posAttr;
      const nrmA = item.nrmAttr;
      const uvA = item.uvAttr;
      const colA = item.colAttr;
      const bake = item.bakeColor;
      const vc = item.vCount;

      for (let k = 0; k < vc; k++) {
        const dst3 = (vOffset + k) * 3;
        v3.set(posA.getX(k), posA.getY(k), posA.getZ(k)).applyMatrix4(mw);
        outPos[dst3] = v3.x;
        outPos[dst3 + 1] = v3.y;
        outPos[dst3 + 2] = v3.z;

        if (nrmA) {
          v3.set(nrmA.getX(k), nrmA.getY(k), nrmA.getZ(k)).applyMatrix3(nrmMat).normalize();
          outNrm[dst3] = v3.x;
          outNrm[dst3 + 1] = v3.y;
          outNrm[dst3 + 2] = v3.z;
        } else {
          outNrm[dst3 + 1] = 1;
        }

        const dst2 = (vOffset + k) * 2;
        if (uvA && k < uvA.count) {
          outUv[dst2] = uvA.getX(k);
          outUv[dst2 + 1] = uvA.getY(k);
        }

        if (outCol) {
          if (bake) {
            outCol[dst3] = bake[0];
            outCol[dst3 + 1] = bake[1];
            outCol[dst3 + 2] = bake[2];
          } else if (colA && k < colA.count) {
            outCol[dst3] = colA.getX(k);
            outCol[dst3 + 1] = colA.getY(k);
            outCol[dst3 + 2] = colA.getZ(k);
          } else {
            outCol[dst3] = 1;
            outCol[dst3 + 1] = 1;
            outCol[dst3 + 2] = 1;
          }
        }
      }

      const idxA = item.idxAttr;
      const ic = item.iCount;
      if (idxA) {
        if (item.flipWinding) {
          for (let t = 0; t + 2 < ic; t += 3) {
            outIdx[iOffset + t] = vOffset + idxA.getX(t);
            outIdx[iOffset + t + 1] = vOffset + idxA.getX(t + 2);
            outIdx[iOffset + t + 2] = vOffset + idxA.getX(t + 1);
          }
        } else {
          for (let t = 0; t < ic; t++) {
            outIdx[iOffset + t] = vOffset + idxA.getX(t);
          }
        }
      } else {
        if (item.flipWinding) {
          for (let t = 0; t + 2 < ic; t += 3) {
            outIdx[iOffset + t] = vOffset + t;
            outIdx[iOffset + t + 1] = vOffset + t + 2;
            outIdx[iOffset + t + 2] = vOffset + t + 1;
          }
        } else {
          for (let t = 0; t < ic; t++) {
            outIdx[iOffset + t] = vOffset + t;
          }
        }
      }

      vOffset += vc;
      iOffset += ic;
    }

    const merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.BufferAttribute(outPos, 3));
    merged.setAttribute('normal', new THREE.BufferAttribute(outNrm, 3));
    merged.setAttribute('uv', new THREE.BufferAttribute(outUv, 2));
    if (outCol) merged.setAttribute('color', new THREE.BufferAttribute(outCol, 3));
    merged.setIndex(new THREE.BufferAttribute(outIdx, 1));
    merged.computeBoundingSphere();
    return merged;
  }

  // Recursive KD longest-axis splitter for item lists [{ cx, cz, tris, ... }]
  // Splits in two ONLY while totalTris > maxTris AND max(spanX, spanZ) > minSpanM!
  function splitItemsByKD(items, maxTris, minSpanM, outLeaves, depth) {
    if (!items || items.length === 0) return;
    if (items.length === 1 || depth >= 8) {
      outLeaves.push(items);
      return;
    }
    let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9, sumTris = 0;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it.cx < minX) minX = it.cx;
      if (it.cx > maxX) maxX = it.cx;
      if (it.cz < minZ) minZ = it.cz;
      if (it.cz > maxZ) maxZ = it.cz;
      sumTris += (it.tris || 1);
    }
    const spanX = maxX - minX;
    const spanZ = maxZ - minZ;
    const maxSpan = Math.max(spanX, spanZ);
    if (sumTris <= maxTris || maxSpan <= minSpanM) {
      outLeaves.push(items);
      return;
    }
    const useX = spanX >= spanZ;
    items.sort(useX ? ((a, b) => a.cx - b.cx) : ((a, b) => a.cz - b.cz));
    // Split near median triangle weight
    let half = sumTris * 0.5;
    let acc = 0;
    let mid = Math.floor(items.length * 0.5);
    for (let i = 0; i < items.length - 1; i++) {
      acc += (items[i].tris || 1);
      if (acc >= half) {
        mid = i + 1;
        break;
      }
    }
    if (mid <= 0 || mid >= items.length) mid = Math.floor(items.length * 0.5);
    splitItemsByKD(items.slice(0, mid), maxTris, minSpanM, outLeaves, depth + 1);
    splitItemsByKD(items.slice(mid), maxTris, minSpanM, outLeaves, depth + 1);
  }

  // Split a single giant city-wide static Mesh (e.g. 241k-tri OSM buildings / roads) by triangle centroid via KD tree!
  function splitGiantStaticMeshByTriangles(mesh, batchRoot) {
    const geo = mesh.geometry;
    const posA = geo && geo.attributes && geo.attributes.position;
    if (!posA) return 0;
    const nrmA = geo.attributes.normal;
    const uvA = geo.attributes.uv;
    const colA = geo.attributes.color;
    const idxA = geo.index;
    const totalIdx = idxA ? idxA.count : posA.count;
    const triCount = Math.floor(totalIdx / 3);
    if (triCount < 8000) return 0;

    const mw = mesh.matrixWorld;
    const nrmMat = new THREE.Matrix3().getNormalMatrix(mw);
    const flip = mw.determinant() < 0;
    const vCount = posA.count;

    // Transform all vertices to world space once
    const wPos = new Float32Array(vCount * 3);
    const wNrm = nrmA ? new Float32Array(vCount * 3) : null;
    const v = new THREE.Vector3();
    for (let i = 0; i < vCount; i++) {
      const i3 = i * 3;
      v.set(posA.getX(i), posA.getY(i), posA.getZ(i)).applyMatrix4(mw);
      wPos[i3] = v.x; wPos[i3 + 1] = v.y; wPos[i3 + 2] = v.z;
      if (wNrm) {
        v.set(nrmA.getX(i), nrmA.getY(i), nrmA.getZ(i)).applyMatrix3(nrmMat).normalize();
        wNrm[i3] = v.x; wNrm[i3 + 1] = v.y; wNrm[i3 + 2] = v.z;
      }
    }

    const tris = new Array(triCount);
    for (let t = 0; t < triCount; t++) {
      const base = t * 3;
      const i0 = idxA ? idxA.getX(base) : base;
      const i1 = idxA ? idxA.getX(base + (flip ? 2 : 1)) : (base + (flip ? 2 : 1));
      const i2 = idxA ? idxA.getX(base + (flip ? 1 : 2)) : (base + (flip ? 1 : 2));
      const cx = (wPos[i0 * 3] + wPos[i1 * 3] + wPos[i2 * 3]) * 0.3333333;
      const cz = (wPos[i0 * 3 + 2] + wPos[i1 * 3 + 2] + wPos[i2 * 3 + 2]) * 0.3333333;
      tris[t] = { i0, i1, i2, cx, cz, tris: 1 };
    }

    const leaves = [];
    // Split giant city-wide meshes down to ~14,000 tris / 260m chunks (~16-20 frustum-culled tiles!)
    splitItemsByKD(tris, 14000, 260, leaves, 0);
    if (leaves.length <= 1) return 0;

    let created = 0;
    const remap = new Int32Array(vCount);
    remap.fill(-1);

    for (let li = 0; li < leaves.length; li++) {
      const leaf = leaves[li];
      const usedVerts = [];
      const leafIdx = new Uint32Array(leaf.length * 3);

      for (let ti = 0; ti < leaf.length; ti++) {
        const tr = leaf[ti];
        const vs = [tr.i0, tr.i1, tr.i2];
        for (let k = 0; k < 3; k++) {
          const oldV = vs[k];
          let nv = remap[oldV];
          if (nv === -1) {
            nv = usedVerts.length;
            remap[oldV] = nv;
            usedVerts.push(oldV);
          }
          leafIdx[ti * 3 + k] = nv;
        }
      }

      const uvc = usedVerts.length;
      const pArr = new Float32Array(uvc * 3);
      const nArr = wNrm ? new Float32Array(uvc * 3) : null;
      const uArr = uvA ? new Float32Array(uvc * 2) : null;
      const cArr = colA ? new Float32Array(uvc * 3) : null;

      for (let ui = 0; ui < uvc; ui++) {
        const ov = usedVerts[ui];
        remap[ov] = -1; // reset for next leaf in O(used)
        const d3 = ui * 3, s3 = ov * 3;
        pArr[d3] = wPos[s3]; pArr[d3 + 1] = wPos[s3 + 1]; pArr[d3 + 2] = wPos[s3 + 2];
        if (nArr) { nArr[d3] = wNrm[s3]; nArr[d3 + 1] = wNrm[s3 + 1]; nArr[d3 + 2] = wNrm[s3 + 2]; }
        if (uArr && ov < uvA.count) { uArr[ui * 2] = uvA.getX(ov); uArr[ui * 2 + 1] = uvA.getY(ov); }
        if (cArr && ov < colA.count) { cArr[d3] = colA.getX(ov); cArr[d3 + 1] = colA.getY(ov); cArr[d3 + 2] = colA.getZ(ov); }
      }

      const subG = new THREE.BufferGeometry();
      subG.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
      if (nArr) subG.setAttribute('normal', new THREE.BufferAttribute(nArr, 3));
      else subG.computeVertexNormals();
      if (uArr) subG.setAttribute('uv', new THREE.BufferAttribute(uArr, 2));
      if (cArr) subG.setAttribute('color', new THREE.BufferAttribute(cArr, 3));
      const finalIdx = (uvc > 65535) ? leafIdx : new Uint16Array(leafIdx);
      subG.setIndex(new THREE.BufferAttribute(finalIdx, 1));
      subG.computeBoundingSphere();

      const subM = new THREE.Mesh(subG, mesh.material);
      subM.name = 'fod_opt_kd_giant';
      subM.matrixAutoUpdate = false;
      subM.frustumCulled = true;
      subM.castShadow = !!mesh.castShadow;
      subM.receiveShadow = !!mesh.receiveShadow;
      subM.renderOrder = mesh.renderOrder || 0;
      batchRoot.add(subM);
      created++;
    }

    return created;
  }

  const allSizeCulledItems = []; // { obj, cx, cy, cz, span, maxPartR, vis, ownerRoot }
  const allSmallDynProps = [];   // { root, span }
  const _seenInstanced = new WeakSet();

  const stats = {
    enabled: ENABLED,
    cityOriginalMeshes: 0,
    cityMergedBatches: 0,
    giantMeshesSplit: 0,
    giantMeshTilesCreated: 0,
    instancedSplit: 0,
    instancedTilesCreated: 0,
    dynamicOriginalMeshes: 0,
    dynamicMergedBatches: 0,
    sizeCulledTracked: 0,
    smallDynPropsTracked: 0,
    islandsOriginalMeshes: 0,
    islandsMergedBatches: 0,
    todProtectedObjects: 0,
    todProtectedMaterials: 0,
    vcPalettes: 0,
    canonicalMaterials: 0,
    batchTimeMs: 0
  };

  // Lock exact Three.js r128 InstancedMesh boundingSphere on a cloned BufferGeometry so native frustum culling works!
  function lockR128InstancedBounds(im, localCx, localCy, localCz, localRadius) {
    if (!im || !im.geometry) return;
    const gClone = im.geometry.clone();
    const lockedSphere = new THREE.Sphere(new THREE.Vector3(localCx, localCy, localCz), Math.max(1, localRadius));
    gClone.boundingSphere = lockedSphere;
    gClone.computeBoundingSphere = function () { this.boundingSphere = lockedSphere; };
    im.geometry = gClone;
    im.frustumCulled = true;
    im.matrixAutoUpdate = false;
  }

  // Process static InstancedMesh: either KD-split heavy city-wide InstancedMeshes for r128 frustum culling,
  // or register localized micro-InstancedMeshes for screen-pixel size culling!
  function processStaticInstancedMesh(im, ownerRoot, protectedSet) {
    if (!im || !im.isInstancedMesh || _seenInstanced.has(im)) return;
    if (protectedSet && protectedSet.has(im)) return;
    _seenInstanced.add(im);

    const count = im.count || 0;
    const arr = im.instanceMatrix && im.instanceMatrix.array;
    if (!arr || count <= 0) return;
    if (im.instanceMatrix.usage === THREE.DynamicDrawUsage) return;

    const geo = im.geometry;
    if (!geo) return;
    if (!geo.boundingSphere) geo.computeBoundingSphere();
    const partRad = (geo.boundingSphere && Number.isFinite(geo.boundingSphere.radius)) ? geo.boundingSphere.radius : 2.0;
    const baseTris = Math.max(1, getGeoTriCount(geo));
    const totalTris = baseTris * count;

    im.updateMatrixWorld(true);
    const parent = im.parent;
    const v = new THREE.Vector3();
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, minZ = 1e9, maxZ = -1e9, maxPartR = 0;

    const instList = new Array(count);
    for (let i = 0; i < count; i++) {
      const b = i * 16;
      const sx = Math.hypot(arr[b], arr[b + 1], arr[b + 2]);
      const sy = Math.hypot(arr[b + 4], arr[b + 5], arr[b + 6]);
      const sz = Math.hypot(arr[b + 8], arr[b + 9], arr[b + 10]);
      const sMax = Math.max(sx, sy, sz, 0.001);
      const rPad = partRad * sMax;
      if (rPad > maxPartR) maxPartR = rPad;
      v.set(arr[b + 12], arr[b + 13], arr[b + 14]).applyMatrix4(im.matrixWorld);
      if (v.x - rPad < minX) minX = v.x - rPad;
      if (v.x + rPad > maxX) maxX = v.x + rPad;
      if (v.y - rPad < minY) minY = v.y - rPad;
      if (v.y + rPad > maxY) maxY = v.y + rPad;
      if (v.z - rPad < minZ) minZ = v.z - rPad;
      if (v.z + rPad > maxZ) maxZ = v.z + rPad;
      instList[i] = { idx: i, cx: v.x, cy: v.y, cz: v.z, rPad, tris: baseTris };
    }

    const spanX = maxX - minX, spanZ = maxZ - minZ;
    const span = Math.hypot(spanX, spanZ) * 0.5;
    const hSpan = maxY - minY;

    // 1. Heavy spread-out static InstancedMesh -> KD-split into frustum-culled sub-InstancedMeshes!
    if (parent && totalTris > KD_INST_MAX_TRIS && Math.max(spanX, spanZ) > KD_INST_MIN_SPAN_M && count >= 32) {
      const leaves = [];
      splitItemsByKD(instList, KD_INST_MAX_TRIS, KD_INST_MIN_SPAN_M, leaves, 0);
      if (leaves.length > 1) {
        const colArr = im.instanceColor && im.instanceColor.array ? im.instanceColor.array : null;
        const m4 = new THREE.Matrix4();
        const col = new THREE.Color();
        const invImWorld = new THREE.Matrix4().copy(im.matrixWorld).invert();

        for (let li = 0; li < leaves.length; li++) {
          const leaf = leaves[li];
          const subIM = new THREE.InstancedMesh(geo, im.material, leaf.length);
          subIM.name = 'fod_opt_kd_inst';
          subIM.position.copy(im.position);
          subIM.quaternion.copy(im.quaternion);
          subIM.scale.copy(im.scale);
          subIM.castShadow = !!im.castShadow;
          subIM.receiveShadow = !!im.receiveShadow;
          subIM.renderOrder = im.renderOrder || 0;

          let lMinX = 1e9, lMaxX = -1e9, lMinY = 1e9, lMaxY = -1e9, lMinZ = 1e9, lMaxZ = -1e9;
          for (let k = 0; k < leaf.length; k++) {
            const it = leaf[k];
            const srcB = it.idx * 16;
            m4.fromArray(arr, srcB);
            subIM.setMatrixAt(k, m4);
            if (colArr && typeof subIM.setColorAt === 'function') {
              const cb = it.idx * 3;
              col.setRGB(colArr[cb], colArr[cb + 1], colArr[cb + 2]);
              subIM.setColorAt(k, col);
            }
            if (it.cx - it.rPad < lMinX) lMinX = it.cx - it.rPad;
            if (it.cx + it.rPad > lMaxX) lMaxX = it.cx + it.rPad;
            if (it.cy - it.rPad < lMinY) lMinY = it.cy - it.rPad;
            if (it.cy + it.rPad > lMaxY) lMaxY = it.cy + it.rPad;
            if (it.cz - it.rPad < lMinZ) lMinZ = it.cz - it.rPad;
            if (it.cz + it.rPad > lMaxZ) lMaxZ = it.cz + it.rPad;
          }
          subIM.instanceMatrix.needsUpdate = true;
          if (subIM.instanceColor) subIM.instanceColor.needsUpdate = true;
          subIM.updateMatrixWorld(true);

          const wCenter = new THREE.Vector3((lMinX + lMaxX) * 0.5, (lMinY + lMaxY) * 0.5, (lMinZ + lMaxZ) * 0.5);
          const wRad = Math.hypot(lMaxX - lMinX, lMaxY - lMinY, lMaxZ - lMinZ) * 0.5 + 2.0;
          const localCenter = wCenter.clone().applyMatrix4(invImWorld);
          lockR128InstancedBounds(subIM, localCenter.x, localCenter.y, localCenter.z, wRad);
          _seenInstanced.add(subIM);
          parent.add(subIM);
        }

        parent.remove(im);
        stats.instancedSplit++;
        stats.instancedTilesCreated += leaves.length;
        return;
      }
    }

    // Even if not split, lock exact r128 frustum boundingSphere on every static InstancedMesh!
    if (Number.isFinite(span) && span > 0.5) {
      const invImWorld = new THREE.Matrix4().copy(im.matrixWorld).invert();
      const wCenter = new THREE.Vector3((minX + maxX) * 0.5, (minY + maxY) * 0.5, (minZ + maxZ) * 0.5);
      const wRad = Math.hypot(maxX - minX, maxY - minY, maxZ - minZ) * 0.5 + 2.0;
      const localCenter = wCenter.clone().applyMatrix4(invImWorld);
      lockR128InstancedBounds(im, localCenter.x, localCenter.y, localCenter.z, wRad);
    }

    // 2. Localized micro-InstancedMeshes (plaza chairs, bollards, station benches) -> screen-pixel size culling
    if (Number.isFinite(span) && span < 115 && hSpan < 44.0 && maxPartR < 11.5) {
      allSizeCulledItems.push({
        obj: im,
        cx: (minX + maxX) * 0.5,
        cy: (minY + maxY) * 0.5,
        cz: (minZ + maxZ) * 0.5,
        span,
        maxPartR: Math.max(0.45, maxPartR),
        vis: true,
        ownerRoot
      });
      stats.sizeCulledTracked = allSizeCulledItems.length;
    }
  }

  function optimizeRigidDynamicRoots(dynamicRoots, protectedMaterials, skipSet) {
    if (!Array.isArray(dynamicRoots) || typeof THREE === 'undefined') return;
    const srgbOut = isSrgbRenderer();
    const rootSet = new Set(dynamicRoots.filter(Boolean));
    const protectedMats = new Set(Array.isArray(protectedMaterials) ? protectedMaterials.filter(Boolean) : []);
    const invRootMat = new THREE.Matrix4();
    const box = new THREE.Box3();
    const v3 = new THREE.Vector3();

    for (let ri = 0; ri < dynamicRoots.length; ri++) {
      const grp = dynamicRoots[ri];
      if (!grp || grp.isMesh || grp.isInstancedMesh || grp.isPoints || grp.isLine) continue;
      if (skipSet && skipSet.has(grp)) continue;
      if (!grp.children || grp.children.length < 2) continue;

      let containsNestedDynamicRoot = false;
      grp.traverse((ch) => {
        if (ch !== grp && (rootSet.has(ch) || (skipSet && skipSet.has(ch)))) {
          containsNestedDynamicRoot = true;
        }
      });
      if (containsNestedDynamicRoot) continue;

      grp.updateMatrixWorld(true);
      invRootMat.copy(grp.matrixWorld).invert();

      const slices = [];
      const toRemove = [];
      const tempGeos = [];
      let localMaxY = -1e9, localMinX = 1e9, localMaxX = -1e9, localMinZ = 1e9, localMaxZ = -1e9;

      function walkLocal(obj, vis) {
        if (!obj) return;
        const curVis = vis && (obj.visible !== false);
        if (!curVis) return;

        if (obj !== grp && obj.isMesh && !obj.isSkinnedMesh && !obj.isInstancedMesh) {
          const mat = obj.material;
          const geo = obj.geometry;
          const hasUd = obj.userData && Object.keys(obj.userData).length > 0;
          if (
            mat &&
            geo &&
            geo.isBufferGeometry &&
            geo.attributes &&
            geo.attributes.position &&
            !(geo.morphAttributes && geo.morphAttributes.position) &&
            !hasUd &&
            !(obj.children && obj.children.length > 0)
          ) {
            const localMat = new THREE.Matrix4().multiplyMatrices(invRootMat, obj.matrixWorld);
            if (!geo.boundingBox) geo.computeBoundingBox();
            if (geo.boundingBox) {
              box.copy(geo.boundingBox).applyMatrix4(localMat);
              if (box.min.x < localMinX) localMinX = box.min.x;
              if (box.max.x > localMaxX) localMaxX = box.max.x;
              if (box.min.z < localMinZ) localMinZ = box.min.z;
              if (box.max.z > localMaxZ) localMaxZ = box.max.z;
              if (box.max.y > localMaxY) localMaxY = box.max.y;
            }

            if (Array.isArray(mat) && geo.groups && geo.groups.length > 0) {
              let ok = true;
              const pend = [];
              for (let gi = 0; gi < geo.groups.length; gi++) {
                const gItem = geo.groups[gi];
                const subMat = mat[gItem.materialIndex];
                if (!subMat || gItem.count < 3) continue;
                const subGeo = extractSubGeometryGroup(geo, gItem.start, gItem.count);
                if (!subGeo) { ok = false; break; }
                tempGeos.push(subGeo);
                const res = resolveBatchMaterial(subMat, protectedMats, !!subGeo.attributes.color, srgbOut);
                pend.push({
                  geo: subGeo,
                  transformMatrix: localMat,
                  mat: res.mat,
                  bakeColor: res.bakeColor,
                  needCol: !!(res.bakeColor || subGeo.attributes.color),
                  renderOrder: obj.renderOrder || 0,
                  castShadow: !!obj.castShadow,
                  receiveShadow: !!obj.receiveShadow
                });
              }
              if (ok && pend.length > 0) {
                for (let pi = 0; pi < pend.length; pi++) slices.push(pend[pi]);
                toRemove.push(obj);
              }
            } else if (!Array.isArray(mat)) {
              const res = resolveBatchMaterial(mat, protectedMats, !!geo.attributes.color, srgbOut);
              slices.push({
                geo,
                transformMatrix: localMat,
                mat: res.mat,
                bakeColor: res.bakeColor,
                needCol: !!(res.bakeColor || geo.attributes.color),
                renderOrder: obj.renderOrder || 0,
                castShadow: !!obj.castShadow,
                receiveShadow: !!obj.receiveShadow
              });
              toRemove.push(obj);
            }
          }
        }
        const kids = obj.children;
        for (let i = 0; i < kids.length; i++) walkLocal(kids[i], curVis);
      }

      walkLocal(grp, true);
      if (toRemove.length < 2) continue;

      const buckets = new Map();
      for (let i = 0; i < slices.length; i++) {
        const s = slices[i];
        const bKey = s.mat.uuid + '|' + (s.needCol ? 1 : 0) + '|' + s.renderOrder;
        let b = buckets.get(bKey);
        if (!b) {
          b = { mat: s.mat, needCol: s.needCol, renderOrder: s.renderOrder, items: [] };
          buckets.set(bKey, b);
        }
        b.items.push(s);
      }

      let created = 0;
      buckets.forEach((b) => {
        const mergedGeo = mergeSlicesWithTransform(b.items, b.needCol);
        if (!mergedGeo) return;
        const m = new THREE.Mesh(mergedGeo, b.mat);
        m.name = 'fod_opt_dyn_batch';
        m.renderOrder = b.renderOrder;
        let castSh = false, recvSh = false;
        for (let i = 0; i < b.items.length; i++) {
          if (b.items[i].castShadow) castSh = true;
          if (b.items[i].receiveShadow) recvSh = true;
        }
        m.castShadow = castSh;
        m.receiveShadow = recvSh;
        grp.add(m);
        created++;
      });

      for (let i = 0; i < toRemove.length; i++) {
        const m = toRemove[i];
        if (m.parent) m.parent.remove(m);
      }
      for (let i = 0; i < tempGeos.length; i++) {
        if (typeof tempGeos[i].dispose === 'function') tempGeos[i].dispose();
      }

      stats.dynamicOriginalMeshes += toRemove.length;
      stats.dynamicMergedBatches += created;

      // Do NOT distance-cull taxi stand cabs (span ~2.6m at y=0? Wait: game.js owns stand.cabMesh.visible when hailed!)
      // Only distance-cull moving GO train cars (y < -4m), small harbour boats, and flags!
      const localSpan = Math.hypot(localMaxX - localMinX, localMaxZ - localMinZ) * 0.5;
      v3.setFromMatrixPosition(grp.matrixWorld);
      const isHailTaxiStandCab = !!(window.city && window.city.taxiStands && Array.isArray(window.city.taxiStands.stands) &&
        window.city.taxiStands.stands.some((st) => st && st.cabMesh === grp));
      if (!isHailTaxiStandCab && Number.isFinite(localSpan) && localSpan < 34.0 && localMaxY < 22.0 && v3.y < 24.0) {
        allSmallDynProps.push({ root: grp, span: localSpan });
        stats.smallDynPropsTracked = allSmallDynProps.length;
      }
    }
  }

  function optimizeContainer(rootContainer, dynamicRoots, dynamicMaterials, tag) {
    if (!ENABLED || !rootContainer || typeof THREE === 'undefined') return null;
    const t0 = performance.now();
    const srgbOut = isSrgbRenderer();

    const protectedSet = buildProtectedHierarchySet(dynamicRoots);
    const protectedMats = new Set(Array.isArray(dynamicMaterials) ? dynamicMaterials.filter(Boolean) : []);

    rootContainer.updateMatrixWorld(true);

    const slices = [];
    const giantMeshes = [];
    const staticInstancedToProcess = [];
    const meshesToRemove = new Set();
    const tempSubGeos = [];
    const sphere = new THREE.Sphere();
    const box = new THREE.Box3();

    function walk(obj, ancestorsVisible) {
      if (!obj || protectedSet.has(obj)) return;
      const vis = ancestorsVisible && (obj.visible !== false);
      if (!vis) return;

      if (obj.isInstancedMesh) {
        staticInstancedToProcess.push(obj);
        return;
      }

      if (obj.isMesh && !obj.isSkinnedMesh) {
        const mat = obj.material;
        const geo = obj.geometry;
        const hasUserData = obj.userData && Object.keys(obj.userData).length > 0;
        const hasChildren = obj.children && obj.children.length > 0;
        if (
          mat &&
          geo &&
          geo.isBufferGeometry &&
          geo.attributes &&
          geo.attributes.position &&
          !(geo.morphAttributes && geo.morphAttributes.position) &&
          !hasUserData &&
          !hasChildren &&
          obj.frustumCulled !== false
        ) {
          if (!geo.boundingSphere) geo.computeBoundingSphere();
          if (!geo.boundingBox) geo.computeBoundingBox();
          sphere.copy(geo.boundingSphere).applyMatrix4(obj.matrixWorld);
          box.copy(geo.boundingBox).applyMatrix4(obj.matrixWorld);

          if (Number.isFinite(sphere.radius) && Number.isFinite(sphere.center.x)) {
            const triCnt = getGeoTriCount(geo);
            if (sphere.radius > 550) {
              // Giant city-wide static mesh (e.g. 241k-tri OSM buildings/roads): split by triangle centroid via KD tree!
              if (!Array.isArray(mat) && triCnt > 9000) {
                giantMeshes.push(obj);
              } else {
                obj.matrixAutoUpdate = false;
              }
            } else if (Array.isArray(mat) && geo.groups && geo.groups.length > 0) {
              let allValid = true;
              const pending = [];
              for (let gi = 0; gi < geo.groups.length; gi++) {
                const grp = geo.groups[gi];
                const subMat = mat[grp.materialIndex];
                if (!subMat || grp.count < 3) continue;
                const subGeo = extractSubGeometryGroup(geo, grp.start, grp.count);
                if (!subGeo) { allValid = false; break; }
                tempSubGeos.push(subGeo);
                const res = resolveBatchMaterial(subMat, protectedMats, !!subGeo.attributes.color, srgbOut);
                pending.push({
                  origMesh: obj,
                  geo: subGeo,
                  tris: getGeoTriCount(subGeo),
                  matrixWorld: obj.matrixWorld,
                  mat: res.mat,
                  bakeColor: res.bakeColor,
                  needCol: !!(res.bakeColor || subGeo.attributes.color),
                  cx: sphere.center.x,
                  cy: sphere.center.y,
                  cz: sphere.center.z,
                  radius: sphere.radius,
                  minY: box.min.y,
                  maxY: box.max.y,
                  renderOrder: obj.renderOrder || 0,
                  castShadow: !!obj.castShadow,
                  receiveShadow: !!obj.receiveShadow
                });
              }
              if (allValid && pending.length > 0) {
                for (let pi = 0; pi < pending.length; pi++) slices.push(pending[pi]);
                meshesToRemove.add(obj);
              }
            } else if (!Array.isArray(mat)) {
              const res = resolveBatchMaterial(mat, protectedMats, !!geo.attributes.color, srgbOut);
              slices.push({
                origMesh: obj,
                geo,
                tris: Math.max(1, triCnt),
                matrixWorld: obj.matrixWorld,
                mat: res.mat,
                bakeColor: res.bakeColor,
                needCol: !!(res.bakeColor || geo.attributes.color),
                cx: sphere.center.x,
                cy: sphere.center.y,
                cz: sphere.center.z,
                radius: sphere.radius,
                minY: box.min.y,
                maxY: box.max.y,
                renderOrder: obj.renderOrder || 0,
                castShadow: !!obj.castShadow,
                receiveShadow: !!obj.receiveShadow
              });
              meshesToRemove.add(obj);
            }
          }
        }
      }

      const kids = obj.children;
      for (let i = 0; i < kids.length; i++) {
        walk(kids[i], vis);
      }
    }

    walk(rootContainer, true);

    // KD-split / bounds-lock all static InstancedMeshes collected during walk
    for (let i = 0; i < staticInstancedToProcess.length; i++) {
      processStaticInstancedMesh(staticInstancedToProcess[i], rootContainer, protectedSet);
    }

    const batchRoot = new THREE.Group();
    batchRoot.name = tag + '_staticMergedBatches';
    batchRoot.matrixAutoUpdate = false;

    // 1. KD-split giant pre-merged city-wide static Meshes (241k + 231k OSM building/road meshes)
    const removedGeos = new Set();
    for (let gi = 0; gi < giantMeshes.length; gi++) {
      const gm = giantMeshes[gi];
      const nTiles = splitGiantStaticMeshByTriangles(gm, batchRoot);
      if (nTiles > 1) {
        stats.giantMeshesSplit++;
        stats.giantMeshTilesCreated += nTiles;
        meshesToRemove.add(gm);
      } else {
        gm.matrixAutoUpdate = false;
      }
    }

    // 2. Group slices by (sizeClass: clutter vs macro, material, needCol, renderOrder)
    //    - Clutter (small localized props/plaques/signs: radius < 12.5m & vertical thickness < 11.5m):
    //      grouped into 130m 3D spatial sectors for screen-pixel size culling (so long-thin curbs/rails stay Macro!).
    //    - Macro (all buildings, skyscrapers, roofs, roads, curbs, rails, bridges, island landforms):
    //      1 bucket per material -> recursively KD-split along longest X/Z axis while tris > 5,500 & span > 170m!
    const CLUTTER_CELL_M = 130;
    const materialGroups = new Map();

    for (let i = 0; i < slices.length; i++) {
      const s = slices[i];
      const heightSpan = s.maxY - (s.minY !== undefined ? s.minY : 0);
      const isClutter = (s.radius < 12.5 && heightSpan < 11.5 && s.maxY > -12.0);
      let gKey;
      if (isClutter) {
        const sx = Math.floor(s.cx / CLUTTER_CELL_M);
        const sy = Math.floor(s.cy / CLUTTER_CELL_M);
        const sz = Math.floor(s.cz / CLUTTER_CELL_M);
        gKey = 'C:' + sx + ',' + sy + ',' + sz + '|' + s.mat.uuid + '|' + (s.needCol ? 1 : 0) + '|' + s.renderOrder;
      } else {
        gKey = 'M|' + s.mat.uuid + '|' + (s.needCol ? 1 : 0) + '|' + s.renderOrder;
      }
      let grp = materialGroups.get(gKey);
      if (!grp) {
        grp = { isClutter, mat: s.mat, needCol: s.needCol, renderOrder: s.renderOrder, items: [] };
        materialGroups.set(gKey, grp);
      }
      grp.items.push(s);
    }

    const clutterSectorGroups = new Map();
    let mergedMeshCount = 0;

    function emitBatchMesh(items, mat, needCol, renderOrder, isClutter) {
      let finalMesh = null;
      if (items.length === 1 && !items[0].bakeColor && items[0].origMesh && !Array.isArray(items[0].origMesh.material)) {
        const it = items[0];
        const m = new THREE.Mesh(it.geo, mat);
        m.applyMatrix4(it.matrixWorld);
        m.updateMatrixWorld(true);
        m.matrixAutoUpdate = false;
        m.renderOrder = renderOrder;
        m.castShadow = it.castShadow;
        m.receiveShadow = it.receiveShadow;
        finalMesh = m;
      } else {
        const mergedGeo = mergeSlicesWithTransform(items, needCol);
        if (!mergedGeo) return;
        const m = new THREE.Mesh(mergedGeo, mat);
        m.renderOrder = renderOrder;
        m.matrixAutoUpdate = false;
        let castSh = false, recvSh = false;
        for (let i = 0; i < items.length; i++) {
          if (items[i].castShadow) castSh = true;
          if (items[i].receiveShadow) recvSh = true;
        }
        m.castShadow = castSh;
        m.receiveShadow = recvSh;
        finalMesh = m;
      }
      finalMesh.name = isClutter ? 'fod_opt_clutter' : 'fod_opt_macro';
      finalMesh.frustumCulled = true;

      if (isClutter) {
        const s0 = items[0];
        const sx = Math.floor(s0.cx / CLUTTER_CELL_M);
        const sy = Math.floor(s0.cy / CLUTTER_CELL_M);
        const sz = Math.floor(s0.cz / CLUTTER_CELL_M);
        const sKey = sx + ',' + sy + ',' + sz;
        let sgEntry = clutterSectorGroups.get(sKey);
        if (!sgEntry) {
          const sg = new THREE.Group();
          sg.name = 'fod_opt_clutter_sector';
          sg.matrixAutoUpdate = false;
          sgEntry = {
            obj: sg,
            cx: (sx + 0.5) * CLUTTER_CELL_M,
            cy: (sy + 0.5) * CLUTTER_CELL_M,
            cz: (sz + 0.5) * CLUTTER_CELL_M,
            span: CLUTTER_CELL_M * 0.87,
            maxPartR: 0.5,
            vis: true,
            ownerRoot: rootContainer
          };
          clutterSectorGroups.set(sKey, sgEntry);
          batchRoot.add(sg);
          allSizeCulledItems.push(sgEntry);
          stats.sizeCulledTracked = allSizeCulledItems.length;
        }
        for (let i = 0; i < items.length; i++) {
          if (items[i].radius > sgEntry.maxPartR) sgEntry.maxPartR = items[i].radius;
        }
        sgEntry.obj.add(finalMesh);
      } else {
        batchRoot.add(finalMesh);
      }
      mergedMeshCount++;
    }

    materialGroups.forEach((grp) => {
      if (grp.isClutter) {
        emitBatchMesh(grp.items, grp.mat, grp.needCol, grp.renderOrder, true);
      } else {
        const leaves = [];
        splitItemsByKD(grp.items, KD_MESH_MAX_TRIS, KD_MESH_MIN_SPAN_M, leaves, 0);
        for (let li = 0; li < leaves.length; li++) {
          emitBatchMesh(leaves[li], grp.mat, grp.needCol, grp.renderOrder, false);
        }
      }
    });

    meshesToRemove.forEach((m) => {
      if (m.geometry) removedGeos.add(m.geometry);
      if (m.parent) m.parent.remove(m);
    });
    for (let i = 0; i < tempSubGeos.length; i++) {
      removedGeos.add(tempSubGeos[i]);
    }

    rootContainer.add(batchRoot);

    const stillUsedGeos = new Set();
    rootContainer.traverse((o) => {
      if (o.geometry) stillUsedGeos.add(o.geometry);
    });
    removedGeos.forEach((g) => {
      if (!stillUsedGeos.has(g) && typeof g.dispose === 'function') {
        g.dispose();
      }
    });

    const elapsed = Math.round((performance.now() - t0) * 10) / 10;
    stats.batchTimeMs = Math.round((stats.batchTimeMs + elapsed) * 10) / 10;
    stats.vcPalettes = _vcPalettes.size;
    stats.canonicalMaterials = _canonMatMap.size;
    if (tag === 'city') {
      stats.cityOriginalMeshes = meshesToRemove.size;
      stats.cityMergedBatches = mergedMeshCount;
    } else if (tag === 'islands') {
      stats.islandsOriginalMeshes = meshesToRemove.size;
      stats.islandsMergedBatches = mergedMeshCount;
    }
    return batchRoot;
  }

  let _cullAccum = 99;
  function updateDistanceCulling(dt, playerPos, isFlying) {
    if (!ENABLED || !playerPos) return;
    _cullAccum += dt;
    if (_cullAccum < 0.16) return;
    _cullAccum = 0;

    const hw = window.FOD_HW || {};
    const px = playerPos.x, py = playerPos.y || 0, pz = playerPos.z;

    // Compute camera CSS-pixel focal factor: pxRadius = (worldRadius / dist) * focalPx
    const br = window.FOD_DIAG_BRIDGE;
    const cam = br && br.getCamera ? br.getCamera() : null;
    const fovRad = ((cam && cam.fov) ? cam.fov : 68) * (Math.PI / 180);
    const cssH = (typeof window !== 'undefined' && window.innerHeight) ? window.innerHeight : 800;
    const focalPx = (0.5 * cssH) / Math.tan(fovRad * 0.5);

    // Base screen-size threshold: 1.55 CSS px on balanced, 2.30 CSS px on lite,
    // scaled up to 4.0x across governor levels 0..4 (1.0x, 1.75x, 2.5x, 3.25x, 4.0x)!
    const basePxThresh = (hw.lite ? 2.30 : 1.55) * (1.0 + _detailLevel * 0.75) * (isFlying ? 0.88 : 1.0);
    const hidePxThresh = basePxThresh * 0.92; // 8% hysteresis prevents boundary pop/flicker!
    const hardDistCap = (hw.lite ? 195 : 255) * (1.0 / (1.0 + _detailLevel * 0.22)) + (isFlying ? 55 : 0);

    for (let i = 0; i < allSizeCulledItems.length; i++) {
      const it = allSizeCulledItems[i];
      if (it.ownerRoot && it.ownerRoot.visible === false) continue;
      const dx = it.cx - px, dy = (it.cy || 0) - py, dz = it.cz - pz;
      const edgeDist = Math.max(1.0, Math.hypot(dx, dy, dz) - (it.span || 0));
      const pxRad = (it.maxPartR / edgeDist) * focalPx;
      const curVis = it.vis;
      const distLimit = curVis ? (hardDistCap * 1.06) : hardDistCap;
      const pxLimit = curVis ? hidePxThresh : basePxThresh;
      const nextVis = (edgeDist <= distLimit) || (edgeDist <= distLimit * 1.65 && pxRad >= pxLimit);
      if (curVis !== nextVis) {
        it.vis = nextVis;
        it.obj.visible = nextVis;
      }
    }

    // Low-lying moving dynamic props (sunken GO train coaches, small harbour boats, flags)
    const dynLimit = ((hw.lite ? 280 : 360) * (1.0 / (1.0 + _detailLevel * 0.20))) + (isFlying ? 180 : 0);
    const dynLimitSq = dynLimit * dynLimit;
    for (let i = 0; i < allSmallDynProps.length; i++) {
      const dp = allSmallDynProps[i];
      const r = dp.root;
      if (!r || !r.parent || r.parent.visible === false) continue;
      const dx = r.position.x - px, dz = r.position.z - pz;
      const vis = (dx * dx + dz * dz) <= dynLimitSq;
      if (r.visible !== vis) r.visible = vis;
    }
  }

  function optimizeCity(scene, city, extraProtectedRoots) {
    if (!ENABLED || !scene || !city) { _ready = true; return; }
    if (typeof window !== 'undefined') window.city = city;

    const todProbe = probeTimeOfDayMutations(
      scene,
      city.getTimeOfDay ? () => city.getTimeOfDay() : null,
      city.setTimeOfDay ? (m) => city.setTimeOfDay(m) : null
    );
    stats.todProtectedObjects += todProbe.dynObjs.length;
    stats.todProtectedMaterials += todProbe.dynMats.length;

    const extraSkip = buildProtectedHierarchySet(
      (extraProtectedRoots || []).concat(city.skipRigidMerge || [])
    );
    const dynRoots = (city.dynamicRoots || [])
      .concat(extraProtectedRoots || [])
      .concat(todProbe.dynObjs);
    const dynMats = (city.dynamicMaterials || []).concat(todProbe.dynMats);

    optimizeContainer(scene, dynRoots, dynMats, 'city');
    optimizeRigidDynamicRoots(city.dynamicRoots || [], dynMats, extraSkip);
    stats.vcPalettes = _vcPalettes.size;
    stats.canonicalMaterials = _canonMatMap.size;
    _ready = true;

    if (window.gamePlayer && window.gamePlayer.pos) {
      _cullAccum = 99;
      updateDistanceCulling(0.5, window.gamePlayer.pos, false);
    }
  }

  // KD-split static traffic InstancedMeshes (e.g. 939 mast-arm signal poles) while protecting live signal lamps & cars!
  function optimizeTraffic(scene, trafficObj) {
    if (!ENABLED || !scene || !trafficObj || trafficObj._batched) return;
    trafficObj._batched = true;
    const t0 = performance.now();
    const prot = new Set((trafficObj.dynamicInstanced || []).filter(Boolean));
    if (Array.isArray(trafficObj.streetcars)) {
      trafficObj.streetcars.forEach((sc) => {
        if (sc && sc.group) sc.group.traverse((o) => prot.add(o));
      });
    }
    const candidates = [];
    scene.traverse((o) => {
      if (o.isInstancedMesh && !_seenInstanced.has(o) && !prot.has(o)) {
        candidates.push(o);
      }
    });
    for (let i = 0; i < candidates.length; i++) {
      processStaticInstancedMesh(candidates[i], scene, prot);
    }
    stats.batchTimeMs = Math.round((stats.batchTimeMs + (performance.now() - t0)) * 10) / 10;
  }

  function optimizeIslands(islands) {
    if (!ENABLED || !islands || !islands.group || islands._batched) return;
    islands._batched = true;

    const todProbe = probeTimeOfDayMutations(
      islands.group,
      null,
      islands.setTimeOfDay ? (isDay) => islands.setTimeOfDay(isDay) : null
    );
    stats.todProtectedObjects += todProbe.dynObjs.length;
    stats.todProtectedMaterials += todProbe.dynMats.length;

    const dynRoots = (islands.dynamicRoots || []).concat(todProbe.dynObjs);
    const dynMats = (islands.dynamicMaterials || []).concat(todProbe.dynMats);
    optimizeContainer(islands.group, dynRoots, dynMats, 'islands');
    optimizeRigidDynamicRoots(islands.dynamicRoots || [], dynMats, null);
    stats.vcPalettes = _vcPalettes.size;
    stats.canonicalMaterials = _canonMatMap.size;

    if (window.gamePlayer && window.gamePlayer.pos) {
      _cullAccum = 99;
      updateDistanceCulling(0.5, window.gamePlayer.pos, false);
    }
  }

  function setDetail(lvl) {
    const next = Math.max(0, Math.min(4, Math.round(Number(lvl) || 0)));
    if (next !== _detailLevel) {
      _detailLevel = next;
      _cullAccum = 99;
      const br = window.FOD_DIAG_BRIDGE;
      const pl = br && br.getPlayer ? br.getPlayer() : window.gamePlayer;
      const st = br && br.getState ? br.getState() : null;
      if (pl && pl.pos) {
        updateDistanceCulling(0.5, pl.pos, !!(st && (st.isPlayerFlying || st.onUfo || st.onPlane)));
      }
    }
    return _detailLevel;
  }

  const api = {
    enabled: ENABLED,
    isReady: () => _ready,
    getDetail: () => _detailLevel,
    setDetail,
    optimizeCity,
    optimizeTraffic,
    optimizeIslands,
    updateDistanceCulling,
    stats
  };

  window.FOD_SCENE_OPT = api;
  window.FOD_BATCH = api;
})();
