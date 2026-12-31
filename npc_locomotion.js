/**
 * FISTS OF DOOM 2.0 — NATURALISTIC AUTONOMOUS LOCOMOTION & CROWD ENGINE (Powered by Yuka.js)
 *
 * Replaces rigid point-to-point waypoint stepping (`pos += dir * speed * dt`, instant `atan2` snaps)
 * with classic 1990s-2020s game locomotion physics built on official Yuka.js (`window.YUKA`):
 *   1. Mass / Force / Turn-Rate Inertia (`YUKA.Vehicle` + `YUKA.Smoother`) + subtle torso banking into turns.
 *   2. Wide Sidewalk Corridor Splines (`YUKA.FollowPathBehavior` + `YUKA.OnPathBehavior` radius 1.65m)
 *      paired with Craig Reynolds' Jittered Wander Sphere (`YUKA.WanderBehavior`) so pedestrians weave
 *      organic S-curves inside wide corridors instead of marching on 1D rails.
 *   3. Predictive 2.6s Time-To-Collision (RVO/TTC) Anticipatory Avoidance (`PredictiveTTCAvoidanceBehavior`)
 *      + 3 continuous building/curb whiskers so oncoming walkers smoothly part ways 6-8m early.
 *   4. Dyadic Side-by-Side Walking Companions (`YUKA.OffsetPursuitBehavior`), en-route Window-Browse
 *      slowdowns, spontaneous Phone/Pocket micro-pauses, Safe-Distance Battle Spectators (19-32m),
 *      and independent Half-Life-style Head/Gaze tracking (`headPivot` yaw & pitch).
 *   5. Yuka `PursuitBehavior`, `InterposeBehavior`, and `ArriveBehavior` for tactical Hero & Villain footwork,
 *      wrapped in a hard physical wall + 1.40m Player-NPC capsule guarantee.
 */
(function () {
  'use strict';

  const Y = window.YUKA;
  if (!Y) {
    console.error('[NPCLocomotion] window.YUKA is missing! Load static/vendor/yuka.min.js before npc_locomotion.js.');
    return;
  }

  // Tracked YUKA.MovingEntity mirror of the human player (with live velocity for predictive TTC & Pursuit!)
  const playerEntity = new Y.MovingEntity();
  playerEntity.boundingRadius = 0.65;
  let _prevPlayerX = 0, _prevPlayerY = 0, _prevPlayerZ = 0, _playerVelReady = false;

  // Shared runtime context updated once per frame before ticking NPCs
  const ctx = {
    city: null,
    traffic: null,
    islands: null,
    player: null,
    state: null,
    netTargets: null,
    nearEnemies: null,
    eyeHeight: 1.7,
    nowMs: 0,
    dt: 0.016
  };

  function wrapAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  // ==========================================================================
  // CUSTOM YUKA STEERING BEHAVIOR: 2.6s PREDICTIVE TIME-TO-COLLISION (RVO/TTC)
  // + CONTINUOUS 3-WHISKER BUILDING / CURB / TRAFFIC FEELERS
  // ==========================================================================
  class PredictiveTTCAvoidanceBehavior extends Y.SteeringBehavior {
    constructor() {
      super();
      this.timeHorizon = 2.6;       // seconds of predictive lookahead (spots oncoming walkers ~6-8m early!)
      this.avoidRoad = true;
      this.forbidPeace = false;
      this.checkTraffic = true;
      this.passSign = 1;            // +1 keep-right passing bias
      this.ownerNpc = null;
    }

    calculate(vehicle, force /*, delta */) {
      const npc = this.ownerNpc;
      const myPos = vehicle.position;
      const myVel = vehicle.velocity;
      const mySpd = myVel.length();
      const fwdX = mySpd > 0.08 ? (myVel.x / mySpd) : Math.sin(npc ? (npc._yukaYaw || 0) : 0);
      const fwdZ = mySpd > 0.08 ? (myVel.z / mySpd) : Math.cos(npc ? (npc._yukaYaw || 0) : 0);
      const rightX = fwdZ, rightZ = -fwdX;
      const yCheck = npc && npc.rig ? npc.rig.root.position.y : 0;
      const isCalmCiv = !!(npc && npc.kind === 'civilian' && !(npc.ambientPanicTimer > 0) && !npc.isFleeing);

      let fx = 0, fz = 0;

      // 1. Predictive Time-To-Collision (TTC) against neighboring NPCs + live Player velocity!
      const neighbors = vehicle.neighbors;
      const totalCheck = neighbors.length + 1; // +1 for playerEntity
      for (let i = 0; i < totalCheck; i++) {
        const isPlayer = (i === neighbors.length);
        const other = isPlayer ? playerEntity : neighbors[i];
        if (!other || other === vehicle) continue;
        if (isPlayer) {
          if (!ctx.player || (ctx.state && (ctx.state.isDead || ctx.state.onTaxi || ctx.state.onSubway))) continue;
          if (Math.abs((ctx.player.pos.y - ctx.eyeHeight) - yCheck) > 2.2) continue;
          // If hostile enemy is actively targeting the player in melee, don't shy away 6m early—let melee/capsule handle close contact
          if (npc && npc.kind !== 'civilian' && npc.kind !== 'hero' && npc.combatTargetType === 'player') continue;
        } else {
          const oNpc = other._ownerNpc;
          // Bonded side-by-side walking companions don't repel each other outside 0.72m!
          if (npc && oNpc && (npc.walkLeader === oNpc || npc.walkCompanion === oNpc)) {
            const cdx = other.position.x - myPos.x, cdz = other.position.z - myPos.z;
            const cd = Math.hypot(cdx, cdz);
            if (cd > 0.05 && cd < 0.72) {
              const push = (0.72 - cd) * 4.0;
              fx -= (cdx / cd) * push;
              fz -= (cdz / cd) * push;
            }
            continue;
          }
        }

        const rx = other.position.x - myPos.x;
        const rz = other.position.z - myPos.z;
        const distSq = rx * rx + rz * rz;
        if (distSq > 72.0 || distSq < 1e-5) continue; // 8.5m predictive horizon

        const dist = Math.sqrt(distSq);
        const comfortR = isPlayer
          ? (isCalmCiv ? 1.85 : 1.55)
          : ((vehicle.boundingRadius + (other.boundingRadius || 0.48)) + (isCalmCiv ? 0.68 : 0.35));

        // Immediate soft personal-space repulsion if already within comfort radius
        if (dist < comfortR) {
          const pen = (comfortR - dist) / comfortR;
          fx -= (rx / dist) * pen * 9.5;
          fz -= (rz / dist) * pen * 9.5;
        }

        // Relative velocity: how soon will our trajectories cross?
        const rvx = myVel.x - other.velocity.x;
        const rvz = myVel.z - other.velocity.z;
        const rvSq = rvx * rvx + rvz * rvz;
        if (rvSq < 0.04) continue;

        const tStar = (rx * rvx + rz * rvz) / rvSq;
        if (tStar <= 0 || tStar > this.timeHorizon) continue;

        // Closest approach miss vector at t = tStar
        const missX = rx - rvx * tStar;
        const missZ = rz - rvz * tStar;
        const missDist = Math.hypot(missX, missZ);
        if (missDist >= comfortR) continue;

        const urgency = (1.0 - tStar / this.timeHorizon) * (1.0 - missDist / comfortR);
        // Deflect laterally (preferring keep-right passing when head-on!) + gentle speed moderation
        let evadeX, evadeZ;
        if (missDist > 0.12) {
          // Steer away from projected future miss offset, biased toward right-hand passing
          evadeX = -(missX / missDist) + rightX * this.passSign * 0.55;
          evadeZ = -(missZ / missDist) + rightZ * this.passSign * 0.55;
        } else {
          // Dead-center head-on collision course: smoothly peel to the right!
          evadeX = rightX * this.passSign;
          evadeZ = rightZ * this.passSign;
        }
        const el = Math.hypot(evadeX, evadeZ) || 1;
        const mag = urgency * (isCalmCiv ? 8.2 : 6.0);
        fx += (evadeX / el) * mag - fwdX * urgency * 1.4;
        fz += (evadeZ / el) * mag - fwdZ * urgency * 1.4;
      }

      // 2. Continuous 3-Whisker Building, Curb & Approaching-Car Feelers!
      const city = ctx.city;
      if (city && (mySpd > 0.12 || isCalmCiv)) {
        const baseLen = clamp(0.95 + mySpd * 0.55, 1.15, 2.55);
        // Center feeler (0°), Left feeler (+36°), Right feeler (-36°)
        const c36 = 0.809, s36 = 0.588;
        const whiskers = [
          [fwdX, fwdZ, baseLen, 1.0],
          [fwdX * c36 + rightX * s36, fwdZ * c36 + rightZ * s36, baseLen * 0.82, 0.85],
          [fwdX * c36 - rightX * s36, fwdZ * c36 - rightZ * s36, baseLen * 0.82, -0.85]
        ];
        for (let w = 0; w < 3; w++) {
          const wx = whiskers[w][0], wz = whiskers[w][1], wLen = whiskers[w][2], sideHint = whiskers[w][3];
          const px = myPos.x + wx * wLen;
          const pz = myPos.z + wz * wLen;
          let blocked = false;
          if (city.canMoveTo && !city.canMoveTo(px, pz, 0.52, yCheck)) {
            blocked = true;
          } else if (this.forbidPeace && city.isInsidePeaceZone && city.isInsidePeaceZone(px, pz)) {
            blocked = true;
          } else if (this.avoidRoad && city.isOnRoad && city.isOnRoad(px, pz, 0.42)) {
            blocked = true;
          } else if (this.checkTraffic && ctx.traffic && ctx.traffic.isVehicleApproaching) {
            if (ctx.traffic.isVehicleApproaching(px, pz, 2.1, 2.0).danger) blocked = true;
          }
          if (blocked) {
            if (w === 0) {
              // Center whisker blocked -> deflect tangentially & brake slightly
              fx += -wx * 4.5 + rightX * this.passSign * 6.8;
              fz += -wz * 4.5 + rightZ * this.passSign * 6.8;
            } else {
              // Side whisker blocked -> push smoothly toward opposite clear side!
              fx -= rightX * Math.sign(sideHint) * 6.4;
              fz -= rightZ * Math.sign(sideHint) * 6.4;
            }
          }
        }
      }

      force.x += fx;
      force.z += fz;
      return force;
    }
  }

  // ==========================================================================
  // VEHICLE INITIALIZATION & CORNER-ROUNDED CORRIDOR PATH BUILDER
  // ==========================================================================
  function ensureVehicle(npc, ePos, idx) {
    if (npc._yukaVehicle) return npc._yukaVehicle;

    const v = new Y.Vehicle();
    const isCiv = (npc.kind === 'civilian');
    const isBot = (npc.kind === 'robot');
    const isAlien = (npc.kind === 'snatcher');

    v.position.set(ePos.x, 0, ePos.z);
    v.boundingRadius = isCiv ? 0.45 : 0.52;
    v.mass = isBot ? 1.32 : (isAlien ? 0.84 : (0.92 + (idx % 5) * 0.045));
    v.maxForce = isCiv ? 7.4 : 15.5;
    v.maxTurnRate = isCiv ? 2.65 : 5.4;
    v.updateOrientation = false; // We extract smoothed velocity yaw + angular bank rate cleanly
    v.updateNeighborhood = false;
    v.smoother = new Y.Smoother(isCiv ? 10 : 6);
    v._ownerNpc = npc;

    const path = new Y.Path();
    v._path = path;

    const followPath = new Y.FollowPathBehavior(path, 2.9);
    if (followPath._arrive) followPath._arrive.deceleration = 1;
    const onPath = new Y.OnPathBehavior(path, 1.65, 1.35); // 3.3m wide sidewalk corridor!
    // Craig Reynolds' jittered wander circle projected ahead -> natural human S-curve meander!
    const wander = new Y.WanderBehavior(0.66, 2.6, 0.92);
    const dummyLeader = new Y.Vehicle();
    const offsetPursuit = new Y.OffsetPursuitBehavior(dummyLeader, new Y.Vector3(0.88, 0, -0.18));
    const arrive = new Y.ArriveBehavior(new Y.Vector3(), 2, 0.32);
    const pursuit = new Y.PursuitBehavior(playerEntity);
    const interpose = new Y.InterposeBehavior(playerEntity, dummyLeader, 2);
    const separation = new Y.SeparationBehavior();
    const predictive = new PredictiveTTCAvoidanceBehavior();
    predictive.ownerNpc = npc;
    predictive.passSign = npc.bdiPassSign || 1;

    followPath.active = false;
    onPath.active = false;
    wander.active = false;
    offsetPursuit.active = false;
    arrive.active = false;
    pursuit.active = false;
    interpose.active = false;
    separation.active = true;
    separation.weight = 0.85;
    predictive.active = true;
    predictive.weight = 1.15;

    v.steering.add(followPath);
    v.steering.add(onPath);
    v.steering.add(wander);
    v.steering.add(offsetPursuit);
    v.steering.add(arrive);
    v.steering.add(pursuit);
    v.steering.add(interpose);
    v.steering.add(separation);
    v.steering.add(predictive);

    v._behaviors = {
      followPath,
      onPath,
      wander,
      offsetPursuit,
      arrive,
      pursuit,
      interpose,
      separation,
      predictive
    };
    v._smoothedHeading = new Y.Vector3(0, 0, 1);
    v._rawHeading = new Y.Vector3(0, 0, 1);

    npc._yukaVehicle = v;
    npc._yukaYaw = (npc.rig && npc.rig.root) ? (npc.rig.root.rotation.y || 0) : 0;
    v.rotation.fromEuler(0, npc._yukaYaw, 0);
    npc._yukaYawRate = 0;
    npc._pairScanTimer = 1.0 + (idx % 5) * 0.45;
    npc._gazeYaw = 0;
    npc._gazePitch = 0;
    npc._gazeTargetYaw = 0;
    npc._gazeTargetPitch = 0;
    npc._gazeTimer = 0;
    npc._microTimer = 6.0 + (idx % 9) * 1.4;
    npc._microState = null;
    npc._microDur = 0;
    return v;
  }

  function disableGoalBehaviors(b) {
    b.followPath.active = false;
    b.onPath.active = false;
    b.wander.active = false;
    b.offsetPursuit.active = false;
    b.arrive.active = false;
    b.pursuit.active = false;
    b.interpose.active = false;
  }

  // Build a corner-rounded (chamfered spline) YUKA.Path from A* corner waypoints so corners curve naturally!
  function buildCorridorPath(npc, rawRoute, fromX, fromZ) {
    const v = npc._yukaVehicle;
    if (!v || !rawRoute || rawRoute.length === 0) return;
    const path = v._path;
    path.clear();

    const city = ctx.city;
    const laneOff = npc.bdiLaneOffset || 0;
    const pts = [{ x: fromX, z: fromZ, cross: false }];
    for (let i = 0; i < rawRoute.length; i++) {
      pts.push(rawRoute[i]);
    }

    // Offset interior waypoints by a gentle fraction of personal lane preference & chamfer sharp >30° corners!
    const shifted = pts.map((p, idx) => {
      if (idx === 0 || idx === pts.length - 1) return { x: p.x, z: p.z, cross: !!p.cross };
      const prev = pts[idx - 1], next = pts[idx + 1];
      const dx = next.x - prev.x, dz = next.z - prev.z;
      const len = Math.hypot(dx, dz);
      if (len > 2.0) {
        const px = p.x + (dz / len) * laneOff * 0.72;
        const pz = p.z - (dx / len) * laneOff * 0.72;
        if (!city || ((!city.isOnRoad || !city.isOnRoad(px, pz, 0.45)) && (!city.canMoveTo || city.canMoveTo(px, pz, 0.52, 0)))) {
          return { x: px, z: pz, cross: !!p.cross };
        }
      }
      return { x: p.x, z: p.z, cross: !!p.cross };
    });

    const metaFlags = [];
    const pushSeg = (ax, az, bx, bz, crossFlag, includeStart) => {
      if (includeStart) {
        path.add(new Y.Vector3(ax, 0, az));
        metaFlags.push(crossFlag);
      }
      const segD = Math.hypot(bx - ax, bz - az);
      const sub = Math.max(1, Math.floor(segD / 13.0));
      for (let s = 1; s <= sub; s++) {
        const t = s / sub;
        path.add(new Y.Vector3(ax + (bx - ax) * t, 0, az + (bz - az) * t));
        metaFlags.push(crossFlag);
      }
    };
    let lastPx = shifted[0].x, lastPz = shifted[0].z;
    path.add(new Y.Vector3(lastPx, 0, lastPz));
    metaFlags.push(false);
    for (let i = 1; i < shifted.length; i++) {
      const cur = shifted[i];
      if (i < shifted.length - 1) {
        const prev = shifted[i - 1];
        const next = shifted[i + 1];
        const dIn = Math.hypot(cur.x - prev.x, cur.z - prev.z);
        const dOut = Math.hypot(next.x - cur.x, next.z - cur.z);
        if (dIn > 7.5 && dOut > 7.5) {
          const r = Math.min(3.4, dIn * 0.32, dOut * 0.32);
          const ax = cur.x - ((cur.x - prev.x) / dIn) * r;
          const az = cur.z - ((cur.z - prev.z) / dIn) * r;
          const bx = cur.x + ((next.x - cur.x) / dOut) * r;
          const bz = cur.z + ((next.z - cur.z) / dOut) * r;
          const mx = (ax + cur.x + bx) / 3;
          const mz = (az + cur.z + bz) / 3;
          const okMid = !city || !city.canMoveTo || city.canMoveTo(mx, mz, 0.5, 0);
          if (okMid) {
            pushSeg(lastPx, lastPz, ax, az, !!cur.cross, false);
            path.add(new Y.Vector3(mx, 0, mz));
            metaFlags.push(!!cur.cross);
            path.add(new Y.Vector3(bx, 0, bz));
            metaFlags.push(!!next.cross);
            lastPx = bx; lastPz = bz;
            continue;
          }
        }
      }
      pushSeg(lastPx, lastPz, cur.x, cur.z, !!cur.cross, false);
      lastPx = cur.x; lastPz = cur.z;
    }
    v._pathCrossFlags = metaFlags;
    npc._yukaPathDirty = false;
  }

  // ==========================================================================
  // FRAME SYNC & NEIGHBORHOOD POPULATOR (O(k) active window, zero allocations)
  // ==========================================================================
  function beginFrame(frameCtx) {
    ctx.city = frameCtx.city;
    ctx.traffic = frameCtx.traffic;
    ctx.islands = frameCtx.islands;
    ctx.player = frameCtx.player;
    ctx.state = frameCtx.state;
    ctx.netTargets = frameCtx.netTargets;
    ctx.nearEnemies = frameCtx.nearEnemies;
    ctx.eyeHeight = frameCtx.eyeHeight || 1.7;
    ctx.nowMs = frameCtx.nowMs || performance.now();
    ctx.dt = Math.min(0.05, Math.max(0.001, frameCtx.dt || 0.016));

    if (ctx.player && ctx.player.pos) {
      const px = ctx.player.pos.x;
      const py = ctx.player.pos.y - ctx.eyeHeight;
      const pz = ctx.player.pos.z;
      if (_playerVelReady && ctx.dt > 1e-4) {
        const vx = clamp((px - _prevPlayerX) / ctx.dt, -18, 18);
        const vz = clamp((pz - _prevPlayerZ) / ctx.dt, -18, 18);
        playerEntity.velocity.set(vx, 0, vz);
      }
      _prevPlayerX = px; _prevPlayerY = py; _prevPlayerZ = pz;
      _playerVelReady = true;
      playerEntity.position.set(px, 0, pz);
    }
  }

  function syncNeighbors(npc, v, ePos) {
    v.neighbors.length = 0;
    const list = ctx.nearEnemies;
    if (!list) return;
    const y0 = ePos.y || 0;
    for (let i = 0; i < list.length; i++) {
      const nb = list[i];
      if (!nb || nb === npc || nb.isDead || nb.isKnockedOut || !nb._yukaVehicle || !nb.rig) continue;
      const np = nb.rig.root.position;
      if (Math.abs(np.y - y0) > 2.2) continue;
      const dx = np.x - ePos.x, dz = np.z - ePos.z;
      if (dx * dx + dz * dz < 81.0) { // 9m social + predictive TTC neighborhood
        v.neighbors.push(nb._yukaVehicle);
      }
    }
  }

  // ==========================================================================
  // HARD PHYSICAL SAFETY FILTER + SMOOTH YAW & TORSO BANK INTEGRATION
  // ==========================================================================
  function integrateVehicleSafely(npc, v, ePos, dt, opts) {
    const avoidRoad = !!(opts && opts.avoidRoad);
    const forbidPeace = !!(opts && opts.forbidPeace);
    const checkTraffic = !!(opts && opts.checkTraffic);
    const minPlayerClear = (npc.kind === 'civilian') ? 1.10 : 1.40;
    const rad = (opts && opts.radius) || (npc.kind === 'civilian' ? 0.45 : 0.50);
    const yCheck = ePos.y || 0;

    // Keep Yuka vehicle synced if external knockback / bench step-out moved ePos
    if (Math.hypot(v.position.x - ePos.x, v.position.z - ePos.z) > 0.35) {
      v.position.set(ePos.x, 0, ePos.z);
    }

    syncNeighbors(npc, v, ePos);
    const prevX = v.position.x, prevZ = v.position.z;

    // Run official YUKA Vehicle force integration!
    v.update(dt);
    v.position.y = 0;
    v.velocity.y = 0;

    let nx = v.position.x;
    let nz = v.position.z;
    const moveDx = nx - prevX;
    const moveDz = nz - prevZ;
    const stepLen = Math.hypot(moveDx, moveDz);

    const isAllowedSpot = (tx, tz) => {
      // 1. Hard physical player capsule check (NEVER step through any living player!)
      if (ctx.state && !ctx.state.onTaxi && !ctx.state.onSubway && !ctx.state.isDead && ctx.netTargets) {
        for (let pi = 0; pi < ctx.netTargets.length; pi++) {
          const pt = ctx.netTargets[pi];
          if (!pt || pt.dead || !pt.pos) continue;
          if (Math.abs((pt.pos.y - ctx.eyeHeight) - yCheck) > 2.2) continue;
          const dNew = Math.hypot(tx - pt.pos.x, tz - pt.pos.z);
          if (dNew < minPlayerClear) {
            const dCur = Math.hypot(prevX - pt.pos.x, prevZ - pt.pos.z);
            if (dNew < dCur - 1e-4) return false;
          }
        }
      }
      if (tx < -850 && tz > 840) {
        const rw = (ctx.islands && ctx.islands.isAirportRunway && ctx.islands.isAirportRunway(tx, tz)) ||
          (ctx.city && ctx.city.isAirportRunway && ctx.city.isAirportRunway(tx, tz));
        if (rw) return false;
      }
      if (forbidPeace && ctx.city && ctx.city.isInsidePeaceZone && ctx.city.isInsidePeaceZone(tx, tz)) return false;
      if (ctx.city && ctx.city.canMoveTo && !ctx.city.canMoveTo(tx, tz, rad, yCheck)) return false;
      if (avoidRoad && ctx.city && ctx.city.isOnRoad && ctx.city.isOnRoad(tx, tz, 0.45)) return false;
      if (checkTraffic && ctx.traffic && ctx.traffic.isVehicleApproaching) {
        if (ctx.traffic.isVehicleApproaching(tx, tz, 2.0, 1.9).danger) return false;
      }
      return true;
    };

    let accepted = false;
    if (stepLen < 1e-5) {
      accepted = true;
    } else if (isAllowedSpot(nx, nz)) {
      accepted = true;
    } else {
      // Smooth tangential slide angles (±38°, ±72°, ±112°) so momentum glides around obstacles instead of stalling!
      const baseAng = Math.atan2(moveDx, moveDz);
      const slideOffsets = [0.66, -0.66, 1.25, -1.25, 1.95, -1.95];
      const passFlip = npc.bdiPassSign || 1;
      for (let si = 0; si < slideOffsets.length; si++) {
        const ang = baseAng + slideOffsets[si] * passFlip;
        const sx = prevX + Math.sin(ang) * stepLen * 0.88;
        const sz = prevZ + Math.cos(ang) * stepLen * 0.88;
        if (isAllowedSpot(sx, sz)) {
          nx = sx; nz = sz;
          const spdNow = v.velocity.length() * 0.88;
          v.velocity.set(Math.sin(ang) * spdNow, 0, Math.cos(ang) * spdNow);
          accepted = true;
          break;
        }
      }
    }

    if (!accepted) {
      nx = prevX;
      nz = prevZ;
      v.velocity.multiplyScalar(0.35);
    }

    v.position.set(nx, 0, nz);
    ePos.x = nx;
    ePos.z = nz;

    const actualSpd = v.velocity.length();
    if (actualSpd > 0.14) {
      v._rawHeading.set(v.velocity.x / actualSpd, 0, v.velocity.z / actualSpd);
      v.smoother.calculate(v._rawHeading, v._smoothedHeading);
      const targetYaw = Math.atan2(v._smoothedHeading.x, v._smoothedHeading.z);
      const prevYaw = npc._yukaYaw !== undefined ? npc._yukaYaw : targetYaw;
      const diff = wrapAngle(targetYaw - prevYaw);
      const maxDelta = v.maxTurnRate * dt;
      const stepYaw = clamp(diff, -maxDelta, maxDelta);
      npc._yukaYaw = wrapAngle(prevYaw + stepYaw);
      v.rotation.fromEuler(0, npc._yukaYaw, 0);
      npc._yukaYawRate = dt > 1e-4 ? (stepYaw / dt) : 0;
      return { moved: accepted && stepLen > 1e-4, yaw: npc._yukaYaw, speed: actualSpd, yawRate: npc._yukaYawRate };
    }
    v.rotation.fromEuler(0, npc._yukaYaw || 0, 0);
    npc._yukaYawRate *= 0.82;
    return { moved: false, yaw: npc._yukaYaw || 0, speed: actualSpd, yawRate: npc._yukaYawRate };
  }

  // ==========================================================================
  // DYADIC WALKING PAIRS, EN-ROUTE HUMAN MICRO-BEHAVIORS & INDEPENDENT GAZE
  // ==========================================================================
  function breakWalkingPair(npc) {
    if (!npc) return;
    if (npc.walkCompanion) {
      const c = npc.walkCompanion;
      npc.walkCompanion = null;
      if (c && c.walkLeader === npc) c.walkLeader = null;
    }
    if (npc.walkLeader) {
      const l = npc.walkLeader;
      npc.walkLeader = null;
      if (l && l.walkCompanion === npc) l.walkCompanion = null;
    }
  }

  function tryFormWalkingPair(npc, ePos, idx) {
    if (npc.walkLeader || npc.walkCompanion || (npc._pairCd || 0) > 0) return;
    if ((idx % 3) === 2) return; // Keep ~60-65% solo walkers + ~35-40% social dyads!
    const list = ctx.nearEnemies;
    if (!list) return;
    for (let i = 0; i < list.length; i++) {
      const nb = list[i];
      if (!nb || nb === npc || nb.kind !== 'civilian' || nb.isDead || nb.isSubwayCitizen) continue;
      if (nb.walkLeader || nb.walkCompanion || nb.bdiSitting || nb.ambientPanicTimer > 0) continue;
      if (nb.bdiAction !== 'WALK_ROUTE' && nb.bdiAction !== 'SLOW_BROWSE') continue;
      const np = nb.rig.root.position;
      const d = Math.hypot(np.x - ePos.x, np.z - ePos.z);
      if (d < 1.1 || d > 4.2) continue;
      const yawDiff = Math.abs(wrapAngle((nb._yukaYaw || 0) - (npc._yukaYaw || 0)));
      if (yawDiff < 0.85 && nb._yukaVehicle) {
        // Form a natural walking dyad for 16-28 seconds!
        nb.walkCompanion = npc;
        npc.walkLeader = nb;
        npc.walkPairTimer = 16.0 + (idx % 7) * 1.8;
        npc.walkSideSign = (idx % 2 === 0) ? 1 : -1;
        return;
      }
    }
  }

  // Independent Half-Life / GTA style head & eye gaze tracking while walking!
  function updateNaturalGaze(npc, ePos, bodyYaw, dt, idx, nowMs) {
    if (!npc || !npc.rig || !npc.rig.headPivot) return;

    npc._gazeTimer = (npc._gazeTimer || 0) - dt;
    if (npc._gazeTimer <= 0) {
      npc._gazeTimer = 1.6 + ((idx * 37) % 19) * 0.12;
      let worldLookYaw = null;
      let desiredPitch = 0;

      // 1. Highest salience: Flying Superhero streaking overhead!
      const list = ctx.nearEnemies;
      if (list) {
        for (let i = 0; i < list.length; i++) {
          const h = list[i];
          if (h && h.kind === 'hero' && !h.isDead && h.isFlying && h.flightAlt > 2.5 && h.rig) {
            const hp = h.rig.root.position;
            const hd = Math.hypot(hp.x - ePos.x, hp.z - ePos.z);
            if (hd < 28.0) {
              worldLookYaw = Math.atan2(hp.x - ePos.x, hp.z - ePos.z);
              desiredPitch = -clamp(Math.atan2(hp.y - (ePos.y + 1.6), Math.max(2.0, hd)), 0.12, 0.48);
              break;
            }
          }
        }
      }

      // 2. Side-by-side walking companion glance!
      const partner = npc.walkLeader || npc.walkCompanion;
      if (worldLookYaw === null && partner && !partner.isDead && partner.rig && Math.sin(nowMs * 0.0014 + idx) > -0.15) {
        const pp = partner.rig.root.position;
        worldLookYaw = Math.atan2(pp.x - ePos.x, pp.z - ePos.z);
        desiredPitch = 0.03;
      }

      // 3. Window-shopping slow-browse glance toward storefront facade!
      if (worldLookYaw === null && npc._microState === 'SLOW_BROWSE' && ctx.city && ctx.city.getSidewalkGuide) {
        const g = ctx.city.getSidewalkGuide(ePos.x, ePos.z);
        if (g && g.hasRoad) {
          worldLookYaw = Math.atan2(g.outX, g.outZ);
          desiredPitch = -0.05;
        }
      }

      // 4. Curious glance at the Player when passing within 6.2m!
      if (worldLookYaw === null && ctx.player && ctx.player.pos) {
        const pd = Math.hypot(ctx.player.pos.x - ePos.x, ctx.player.pos.z - ePos.z);
        if (pd < 6.2 && Math.sin(nowMs * 0.0011 + idx * 2.1) > 0.1) {
          worldLookYaw = Math.atan2(ctx.player.pos.x - ePos.x, ctx.player.pos.z - ePos.z);
          desiredPitch = -0.04;
        }
      }

      // 5. Subtle natural street awareness (glancing casually at signs / architecture / traffic)
      if (worldLookYaw !== null) {
        const relYaw = wrapAngle(worldLookYaw - bodyYaw);
        if (Math.abs(relYaw) < 1.35) {
          npc._gazeTargetYaw = clamp(relYaw, -1.02, 1.02);
          npc._gazeTargetPitch = desiredPitch;
        } else {
          npc._gazeTargetYaw = 0;
          npc._gazeTargetPitch = 0;
        }
      } else {
        const subtle = Math.sin(nowMs * 0.0009 + idx * 3.7);
        npc._gazeTargetYaw = Math.abs(subtle) > 0.65 ? (subtle * 0.36) : 0;
        npc._gazeTargetPitch = 0;
      }
    }

    const blend = 1.0 - Math.exp(-dt * 6.2);
    npc._gazeYaw = (npc._gazeYaw || 0) + ((npc._gazeTargetYaw || 0) - (npc._gazeYaw || 0)) * blend;
    npc._gazePitch = (npc._gazePitch || 0) + ((npc._gazeTargetPitch || 0) - (npc._gazePitch || 0)) * blend;
    npc.rig.headPivot.rotation.y = npc._gazeYaw;
    npc.rig.headPivot.rotation.x = npc._gazePitch;
  }

  // ==========================================================================
  // PUBLIC API 1: STEP CALM / FLEEING PEDESTRIANS ALONG WIDE CORRIDOR SPLINES
  // ==========================================================================
  function stepCorridorRoute(npc, ePos, baseSpd, dt, idx, nowMs, opts) {
    const allowRoad = !!(opts && opts.allowRoad);
    const isPanic = !!(opts && opts.isPanic);
    const enableHumanLife = !!(opts && opts.humanLife) && !isPanic;

    const v = ensureVehicle(npc, ePos, idx);
    const b = v._behaviors;
    disableGoalBehaviors(b);

    if (npc._pairCd > 0) npc._pairCd -= dt;

    // Break walking pair immediately if panicked or leader vanished
    if (isPanic && (npc.walkLeader || npc.walkCompanion)) {
      breakWalkingPair(npc);
    }

    // Safe-Distance Battle Spectator Curiosity (19m .. 32m from an active Hero/Player vs. Villain fight!)
    if (enableHumanLife && (idx % 3 !== 1)) {
      if (npc._spectateTimer > 0) {
        npc._spectateTimer -= dt;
        const fx = npc._spectateX, fz = npc._spectateZ;
        v.maxSpeed = 0.08;
        v.velocity.multiplyScalar(0.80);
        const faceFight = Math.atan2(fx - ePos.x, fz - ePos.z);
        const diff = wrapAngle(faceFight - (npc._yukaYaw || faceFight));
        npc._yukaYaw = wrapAngle((npc._yukaYaw || faceFight) + clamp(diff, -3.2 * dt, 3.2 * dt));
        return { arrived: false, waitingCrosswalk: false, microAction: 'SPECTATE_FIGHT', movedAng: npc._yukaYaw, speed: 0, yawRate: 0 };
      }
      if ((idx + Math.floor(nowMs * 0.002)) % 19 === 0 && ctx.nearEnemies) {
        for (let i = 0; i < ctx.nearEnemies.length; i++) {
          const e = ctx.nearEnemies[i];
          if (!e || e.isDead || (e.kind !== 'robot' && !(e.kind === 'snatcher' && e.unmasked))) continue;
          if (!e.combatTargetType || e.combatTargetType === 'none') continue;
          const ep = e.rig.root.position;
          const d = Math.hypot(ep.x - ePos.x, ep.z - ePos.z);
          // Far enough (>19.5m) not to panic, close enough (<32m) to stop on sidewalk and watch/film!
          if (d > 19.5 && d < 32.0 && !(ctx.city && ctx.city.isOnRoad && ctx.city.isOnRoad(ePos.x, ePos.z, 0.5))) {
            npc._spectateTimer = 3.5 + (idx % 5) * 0.9;
            npc._spectateX = ep.x;
            npc._spectateZ = ep.z;
            break;
          }
        }
      }
    }

    // Mode A: Bonded Side-by-Side Walking Companion (`YUKA.OffsetPursuitBehavior`)!
    if (enableHumanLife && npc.walkLeader) {
      const leader = npc.walkLeader;
      npc.walkPairTimer = (npc.walkPairTimer || 0) - dt;
      const lp = leader && !leader.isDead && leader.rig ? leader.rig.root.position : null;
      const lDist = lp ? Math.hypot(lp.x - ePos.x, lp.z - ePos.z) : 999;
      const la = leader ? leader.bdiAction : null;
      const leaderWalking = (la === 'WALK_ROUTE' || la === 'WALK_PAIR' || la === 'SLOW_BROWSE' || la === 'PAUSE_CHECK_PHONE' || la === 'WAIT_CROSSWALK');
      if (!lp || leader.ambientPanicTimer > 0 || leader.bdiSitting || !leaderWalking || lDist > 6.5 || npc.walkPairTimer <= 0) {
        breakWalkingPair(npc);
        npc._pairCd = 14.0;
      } else {
        // Dynamically narrow side-by-side offset if sidewalk ahead is pinched by a planter/bench!
        const side = npc.walkSideSign || 1;
        const lYaw = leader._yukaYaw || 0;
        const sideCheckX = lp.x + Math.cos(lYaw) * side * 0.95;
        const sideCheckZ = lp.z - Math.sin(lYaw) * side * 0.95;
        const wideOk = !ctx.city || (
          (!ctx.city.canMoveTo || ctx.city.canMoveTo(sideCheckX, sideCheckZ, 0.45, ePos.y)) &&
          (!ctx.city.isOnRoad || !ctx.city.isOnRoad(sideCheckX, sideCheckZ, 0.45))
        );
        b.offsetPursuit.leader = leader._yukaVehicle;
        if (wideOk) {
          b.offsetPursuit.offset.set(0.88 * side, 0, -0.16);
        } else {
          // Squeeze smoothly behind companion past narrow street furniture, then fan back side-by-side!
          b.offsetPursuit.offset.set(0.28 * side, 0, -0.98);
        }
        b.offsetPursuit.active = true;
        b.offsetPursuit.weight = 1.35;
        b.wander.active = true;
        b.wander.weight = 0.22;
        b.predictive.avoidRoad = !allowRoad;
        b.predictive.checkTraffic = true;
        v.maxTurnRate = 2.85;
        v.maxSpeed = baseSpd * 1.08;

        const res = integrateVehicleSafely(npc, v, ePos, dt, { avoidRoad: !allowRoad, checkTraffic: true });
        updateNaturalGaze(npc, ePos, res.yaw, dt, idx, nowMs);
        return {
          arrived: false,
          waitingCrosswalk: false,
          microAction: 'WALK_PAIR',
          movedAng: res.moved ? res.yaw : (npc._yukaYaw || lYaw),
          speed: res.speed,
          yawRate: res.yawRate
        };
      }
    }

    if (!npc.bdiRoute || npc.bdiRoute.length === 0) {
      return { arrived: true, waitingCrosswalk: false, microAction: null, movedAng: null, speed: 0, yawRate: 0 };
    }

    if (npc._yukaPathDirty || v._path._waypoints.length === 0) {
      buildCorridorPath(npc, npc.bdiRoute, ePos.x, ePos.z);
    }

    const path = v._path;
    if (path._waypoints.length === 0) {
      return { arrived: true, waitingCrosswalk: false, microAction: null, movedAng: null, speed: 0, yawRate: 0 };
    }

    const finalWp = path._waypoints[path._waypoints.length - 1];
    const distToFinal = Math.hypot(finalWp.x - ePos.x, finalWp.z - ePos.z);
    if (path.finished() && distToFinal <= 1.55) {
      return { arrived: true, waitingCrosswalk: false, microAction: null, movedAng: null, speed: 0, yawRate: 0 };
    }

    const curWp = path.current();
    const dx = curWp.x - ePos.x, dz = curWp.z - ePos.z;
    const isLastWp = path.finished();

    // Polite Crosswalk Check + Look-Both-Ways Head Scan!
    const isCrossSeg = !!(v._pathCrossFlags && v._pathCrossFlags[path._index]);
    if (isCrossSeg && !allowRoad && !isPanic && ctx.traffic && ctx.traffic.isVehicleApproaching) {
      const desiredAng = Math.atan2(dx, dz);
      const probeX = ePos.x + Math.sin(desiredAng) * 4.2;
      const probeZ = ePos.z + Math.cos(desiredAng) * 4.2;
      const onCurbNow = !(ctx.city && ctx.city.isOnRoad && ctx.city.isOnRoad(ePos.x, ePos.z, 0.3));
      if (onCurbNow && ctx.traffic.isVehicleApproaching(probeX, probeZ, 2.5, 2.5).danger) {
        v.velocity.multiplyScalar(0.75);
        return { arrived: false, waitingCrosswalk: true, microAction: 'WAIT_CROSSWALK', movedAng: desiredAng, speed: 0, yawRate: 0 };
      }
    }

    // En-route Spontaneous Human Micro-Behaviors (Window-Browse slowdown, Pocket/Phone check, Pair formation!)
    let speedMult = 1.0 + 0.11 * Math.sin(nowMs * 0.00055 + idx * 1.7) + 0.05 * Math.sin(nowMs * 0.0013 + idx * 3.1);
    let microAction = npc.walkCompanion ? 'WALK_PAIR_LEADER' : null;

    if (enableHumanLife) {
      npc._pairScanTimer = (npc._pairScanTimer || 1.5) - dt;
      if (!npc.walkCompanion && npc._pairScanTimer <= 0) {
        npc._pairScanTimer = 2.6 + (idx % 5) * 0.4;
        tryFormWalkingPair(npc, ePos, idx);
      }

      if (npc._microDur > 0) {
        npc._microDur -= dt;
        if (npc._microState === 'PAUSE_CHECK_PHONE') {
          speedMult = 0.06; // Smoothly decelerates via Yuka mass inertia rather than instant freeze!
          microAction = 'PAUSE_CHECK_PHONE';
        } else if (npc._microState === 'SLOW_BROWSE') {
          speedMult = 0.48;
          microAction = 'SLOW_BROWSE';
        }
        if (npc._microDur <= 0) npc._microState = null;
      } else {
        npc._microTimer = (npc._microTimer || 8.0) - dt;
        if (npc._microTimer <= 0 && !isCrossSeg && !(ctx.city && ctx.city.isOnRoad && ctx.city.isOnRoad(ePos.x, ePos.z, 0.6))) {
          npc._microTimer = 13.0 + ((idx * 29) % 14);
          if ((idx + Math.floor(nowMs * 0.001)) % 3 === 0 && !npc.walkCompanion) {
            npc._microState = 'PAUSE_CHECK_PHONE';
            npc._microDur = 2.1 + (idx % 4) * 0.45;
          } else {
            npc._microState = 'SLOW_BROWSE';
            npc._microDur = 2.8 + (idx % 4) * 0.55;
          }
        }
      }
    }

    const onRoadNow = !!(ctx.city && ctx.city.isOnRoad && ctx.city.isOnRoad(ePos.x, ePos.z, 0.35));
    const stepAllowRoad = allowRoad || isCrossSeg || onRoadNow || isPanic;

    // Activate Official YUKA Corridor + Reynolds Wander Behaviors!
    b.followPath.active = true;
    b.followPath.weight = 1.15;
    b.followPath.nextWaypointDistance = isLastWp ? 1.65 : 3.0;

    b.onPath.active = true;
    b.onPath.radius = isPanic ? 1.9 : 1.65; // Wide 3.3m corridor — zero 1D rail pull inside corridor!
    b.onPath.weight = 0.95;

    b.wander.active = true;
    b.wander.weight = isPanic ? 0.25 : (enableHumanLife ? 0.58 : 0.35);

    b.separation.weight = isPanic ? 1.15 : 0.85;
    b.predictive.avoidRoad = !stepAllowRoad;
    b.predictive.checkTraffic = !isPanic;

    v.maxTurnRate = isPanic ? 5.2 : 2.65;
    v.maxForce = isPanic ? 14.0 : 7.6;
    v.maxSpeed = Math.max(0.12, baseSpd * (isCrossSeg ? 1.22 : 1.0) * speedMult);

    const res = integrateVehicleSafely(npc, v, ePos, dt, {
      avoidRoad: !stepAllowRoad,
      checkTraffic: !isPanic
    });

    if (enableHumanLife && microAction !== 'PAUSE_CHECK_PHONE') {
      updateNaturalGaze(npc, ePos, res.yaw, dt, idx, nowMs);
    }

    return {
      arrived: false,
      waitingCrosswalk: false,
      microAction,
      movedAng: res.moved ? res.yaw : (microAction === 'PAUSE_CHECK_PHONE' ? (npc._yukaYaw || 0) : null),
      speed: res.speed,
      yawRate: res.yawRate
    };
  }

  // ==========================================================================
  // PUBLIC API 2: YUKA TACTICAL POINT / PURSUIT / INTERPOSE STEERING (HEROES & VILLAINS)
  // ==========================================================================
  function steerTacticalTarget(npc, ePos, targetX, targetZ, spd, dt, idx, opts) {
    const v = ensureVehicle(npc, ePos, idx);
    const b = v._behaviors;
    disableGoalBehaviors(b);

    const mode = (opts && opts.mode) || 'arrive';
    const forbidPeace = !!(opts && opts.forbidPeace);
    const avoidRoad = !!(opts && opts.avoidRoad);
    const checkTraffic = !!(opts && opts.checkTraffic);

    if (mode === 'interpose' && opts.entityA && opts.entityB && opts.entityA._yukaVehicle && opts.entityB._yukaVehicle) {
      // Craig Reynolds' Bodyguard Interpose: smoothly intercepts the predicted midpoint between Villain and Citizen!
      b.interpose.entity1 = opts.entityA._yukaVehicle;
      b.interpose.entity2 = opts.entityB._yukaVehicle;
      b.interpose.active = true;
      b.interpose.weight = 1.35;
    } else if (mode === 'pursuit_player') {
      b.pursuit.evader = playerEntity;
      b.pursuit.active = true;
      b.pursuit.weight = 1.25;
      b.wander.active = true;
      b.wander.weight = 0.25;
    } else {
      b.arrive.target.set(targetX, 0, targetZ);
      b.arrive.deceleration = (opts && opts.fast) ? 1 : 2;
      b.arrive.active = true;
      b.arrive.weight = 1.30;
      b.wander.active = true;
      b.wander.weight = (opts && opts.weave) ? 0.45 : 0.20;
    }

    b.separation.weight = 0.95;
    b.predictive.avoidRoad = avoidRoad;
    b.predictive.forbidPeace = forbidPeace;
    b.predictive.checkTraffic = checkTraffic;

    v.maxTurnRate = (opts && opts.turnRate) || 5.4;
    v.maxForce = 16.0;
    v.maxSpeed = Math.max(0.2, spd);

    return integrateVehicleSafely(npc, v, ePos, dt, {
      avoidRoad,
      forbidPeace,
      checkTraffic,
      radius: (opts && opts.radius) || 0.48
    });
  }

  function markRouteDirty(npc) {
    if (npc) {
      npc._yukaPathDirty = true;
    }
  }

  function resetNpcMotion(npc, ePos) {
    breakWalkingPair(npc);
    if (npc && npc._yukaVehicle) {
      npc._yukaVehicle.velocity.set(0, 0, 0);
      if (ePos) npc._yukaVehicle.position.set(ePos.x, 0, ePos.z);
      npc._yukaPathDirty = true;
    }
  }

  window.NPCLocomotion = {
    beginFrame,
    ensureVehicle,
    stepCorridorRoute,
    steerTacticalTarget,
    updateNaturalGaze,
    markRouteDirty,
    resetNpcMotion,
    breakWalkingPair
  };
})();
