// Playtest bot: plays a level like a decent player. Installed into the page; driven with __sim(n, __bot.input).
(() => {
  const D2 = 180 / Math.PI;
  const B = window.__bot = {
    t: 0, tgt: null, tgtT: 0, losC: new Map(), strafe: 1, strafeT: 0, spellI: 0, abilT: 0, qT: 0, nadeT: 0, mutT: 0,
    menuT: 0, stuckT: 0, lastPos: null, noSeeT: 0, firePh: 0, aimErr: [0, 0], errT: 0, jumpT: 0,
    st: null,
    reset() { this.t = 0; this.tgt = null; this.noSeeT = 0; this.losC.clear(); this.menuT = 0; this.st = { dmgIn: 0, hits: 0, lowHp: 0, minHp: 1, menus: 0, picks: 0, casts: 0, abil: 0, nades: 0, noTarget: 0 }; },
    skill: { turn: 900, noise: 0.6, react: 0.18 },   // deg/s flick, deg of aim noise, seconds to settle on a new target
  };
  B.reset();
  // between fights a player goes where the marker on the screen says (NOTES 464)
  B.follow = (g, P, f) => { const Ru = g.descent && g.descent.rule; if (window.__noFollow || !Ru || !Ru.mark || !B.pathTo) return false; if ((B.mkT = (B.mkT || 0) - 1) <= 0) { B.mkT = 20; let M = null; try { M = Ru.mark(); } catch (e) { M = null; } B.mk = M && M.pos ? (B.pathTo(g, M.at || M.pos, P.pos) || null) : null; } if (!B.mk) return false; const dx = B.mk.x - P.pos.x, dz = B.mk.z - P.pos.z, d = Math.hypot(dx, dz) || 1;
    // something stands in the way that the walking grid does not know of (a ram): back off and round it, now one way, now the other
    if ((B.uT = (B.uT || 0) + 1 / 60) > 1) { B.uT = 0; const q = B.uP; if (q && d > 150 && Math.hypot(P.pos.x - q.x, P.pos.z - q.z) < 70) { B.uS = 1.5; B.uA = (B.uA || 0) + 1; } B.uP = { x: P.pos.x, z: P.pos.z }; } if (B.uS > 0) { B.uS -= 1 / 60; const e = (B.uA >> 1) % 2 ? 1 : -1, c = -0.55, k = 0.83 * e; f((dx * c - dz * k) / d, (dx * k + dz * c) / d); return true; }
    f(dx / d, dz / d); return true; };
  const wrapDeg = (a) => { while (a > 180) a -= 360; while (a < -180) a += 360; return a; };
  B.aimPt = (E) => { if (E.__spot) return E.pos; const g_raid = () => window.__dmh.descent && window.__dmh.descent.raid, F0 = g_raid(); if (window.__mouth && F0 && F0.maw_ && E.weakK && F0.jw > 0.45 && Math.random() < window.__mouth) { const p = F0.head.localToWorld(E.pos.clone().set(0, -60, 545)); return { x: p.x, y: p.y, z: p.z }; } if (F0 && F0.brainAt && E.weakK && F0.inv) { const e = window.__dmh.player.eye(), T = (q) => { const d = q.clone().sub(e), l = d.length(); d.divideScalar(l); E.rayRole = null; F0.shape(e, d, l + 900, 0); return E.rayRole === 'Head'; }, b = F0.brainAt(), m = F0.mp(0, -4040, 1990 + 595 * Math.sin(F0.jw * 0.52)); if (T(b)) return { x: b.x, y: b.y, z: b.z }; if (F0.jw > 0.3 && T(m)) return { x: m.x, y: m.y, z: m.z }; return { x: b.x, y: b.y - 1300, z: b.z }; } const f = E.pos.y - (E.feetOffset || 0), h = E.headY ? E.headY() : E.pos.y + 40; return { x: E.pos.x, y: f + (h - f) * (E.isBoss ? 0.6 : 0.78), z: E.pos.z }; };
  B.sees = (g, eye, E) => { const k = E.id || E; const c = B.losC.get(k); if (c && B.t - c[1] < 0.15) return c[0];
    const T = window.__THREE, p = E.los || B.aimPt(E); let v = true; try { v = g.phys.lineOfSight(new T.Vector3(eye.x, eye.y, eye.z), new T.Vector3(p.x, p.y, p.z)); } catch (e) { v = true; }
    B.losC.set(k, [v, B.t]); return v; };
  B.input = (i) => {
    const g = window.__dmh, P = g.player, dt = 1 / 60; B.t += dt;
    if (window.__botDmgK && P.__dmgK !== window.__botDmgK) { const f = P.__rd0 || P.receiveDamage; P.__rd0 = f; P.receiveDamage = function (a, ...r) { return f.call(this, a * window.__botDmgK, ...r); }; P.__dmgK = window.__botDmgK; }
    if (!B.wrapped && g.enemies.length) { const pr = Object.getPrototypeOf(g.enemies[0]); if (!pr.__botWrap) { const f = pr.fireAt; pr.fireAt = function (...a) { this.__shotT = window.__dmh.time; return f.apply(this, a); }; pr.__botWrap = true; } B.wrapped = true; }
    const In = {};
    if (!P || P.dead || g.victory) return In;
    // track damage taken and close calls
    const hf = P.health / Math.max(1, P.maxHealth); if (hf < B.st.minHp) B.st.minHp = hf;
    if (hf < 0.3 && !B.lowWas) B.st.lowHp++; B.lowWas = hf < 0.3;
    // menus (mutations, offers): take one after a beat
    if (P.menu) { B.menuT += dt; if (B.menuT > 0.4) { const n = (P.menu.offers && P.menu.offers.length) || (P.menu.choices && P.menu.choices.length) || 3; const c = [0, 0, 0, 0]; c[Math.floor(Math.random() * Math.min(3, Math.max(1, n)))] = 1; In.choice = c; B.st.picks++; B.menuT = 0; if (B.menuT2 > 3) { In.back = 1; } }
      B.menuT2 = (B.menuT2 || 0) + dt; return In; }
    B.menuT2 = 0;
    const eye = P.eye(), live = g.enemies.filter((E) => !E.dead && !E.decoy && E.health > 0);
    // target: the nearest one we can see (a boss counts as nearer)
    let best = null, bs = Infinity, near = 0, close = 0, thr = { x: 0, z: 0 }, nearD = Infinity;
    for (const E of live) { const dx = E.pos.x - P.pos.x, dz = E.pos.z - P.pos.z, d = Math.hypot(dx, dz);
      const big = E.isBoss || E.ai === 'Brute' || E.ai === 'Shield' || E.ai === 'Bloater' || E.champion ? 1.6 : 1, dE = d / big;
      if (d < 900 * big) { near++; const w = big / Math.max(80, d) ** 2; thr.x -= dx * w; thr.z -= dz * w; }
      if (dE < 420) close++; if (dE < nearD) nearD = dE;
      if (d > 6000) continue; let sc = d * (E.isBoss ? 0.6 : 1) * (E.carrier ? 0.3 : E.squad ? 0.7 : 1) * (E.ai === 'Spitter' || E.ai === 'Screamer' || E.ai === 'Priest' || (E.__shotT && g.time - E.__shotT < 6) ? 0.55 : 1) * (B.tgt === E ? 0.7 : 1); if (sc >= bs) continue; if (!B.sees(g, eye, E)) continue; bs = sc; best = E; }
    { const F = g.descent && g.descent.raid; if (F && F.sacs) { const S = F.sacs.filter((q) => q.alive && q.open && q.E && B.sees(g, eye, q.E)); if (S.length) best = S[0].E; else if (F.open && F.open() && g.boss && B.sees(g, eye, g.boss)) best = g.boss; else if ((F.maw_ || (F.brainAt && !F.away)) && g.boss && !g.boss.dead && bs > 900) best = g.boss; } }
    // (NOTES 468) the thing the marker says to shoot, as soon as nothing is right on top of us
    { const Ru = g.descent && g.descent.rule; let M = null; if (Ru && Ru.mark) try { M = Ru.mark(); } catch (e) { M = null; } if (M && M.kind === 'shoot' && (nearD > 300 || (nearD > 130 && B.t % 4 < 2.2)) && Math.hypot(M.pos.x - P.pos.x, M.pos.z - P.pos.z) < 1900) { const Q = B.spotQ || (B.spotQ = { __spot: true, id: 'spot', radius: 60 }); Q.pos = M.pos; { const x = eye.x - M.pos.x, y = eye.y - M.pos.y, z = eye.z - M.pos.z, l = Math.hypot(x, y, z) || 1, k = Math.min(0.9, 190 / l); Q.los = { x: M.pos.x + x * k, y: M.pos.y + y * k, z: M.pos.z + z * k }; } if (B.sees(g, eye, Q)) best = Q; } }
    if (B.forceT && !B.forceT.dead && B.sees(g, eye, B.forceT)) best = B.forceT; B.forceT = null;
    if (best !== B.tgt) { B.tgt = best; B.tgtT = 0; B.errT = 0; } B.tgtT += dt;
    // aim
    let aligned = false;
    if (best) { B.noSeeT = 0; const p = B.aimPt(best), dx = p.x - eye.x, dy = p.y - eye.y, dz = p.z - eye.z, hd = Math.hypot(dx, dz);
      if ((B.errT -= dt) <= 0) { B.errT = 0.25 + Math.random() * 0.3; B.aimErr = [(Math.random() - 0.5) * 2 * B.skill.noise, (Math.random() - 0.5) * 2 * B.skill.noise]; }
      const wantYaw = Math.atan2(-dx, -dz) * D2 + B.aimErr[0], wantPitch = Math.atan2(dy, hd) * D2 + B.aimErr[1];
      const ey = wrapDeg(wantYaw - P.yaw * D2), ep = wantPitch - P.pitch * D2, k = P.aiming ? 0.6 : 1, mx = B.skill.turn * dt * (B.tgtT < B.skill.react ? 0.35 : 1);
      const sy = Math.max(-mx, Math.min(mx, ey * 0.55)), sp = Math.max(-mx, Math.min(mx, ep * 0.55));
      In.lookX = -sy / k; In.lookY = -sp / k;
      const tol = Math.atan2((best.radius || 30) * 0.9, Math.max(1, hd)) * D2 + 0.8; aligned = Math.abs(ey) < tol && Math.abs(ep) < tol * 1.3;
      In.aim = hd > 1100 && close === 0;
    } else { B.noSeeT += dt; B.st.noTarget += dt; }
    // fire: held for automatics, pressed about 7 times a second for the rest
    const S = P.slot;
    if (aligned && S && S.def >= 0) { In.fire = true; B.firePh = (B.firePh + 1) % 8; if (B.firePh === 0) In.firePressed = 1; }
    if (S && S.def >= 0 && S.ammo === 0 && !P.reloading) In.reload = 1;
    if (!best && S && S.def >= 0 && S.ammo < (P.magSize ? P.magSize(S) : 999) * 0.5 && !P.reloading && B.noSeeT > 1) In.reload = 1;
    if (S && S.def >= 0 && S.ammo === 0 && (S.reserve === 0) && (B.swT = (B.swT || 0) - dt) <= 0) { const j = P.weapons.findIndex((W) => W !== S && W.def >= 0 && (W.ammo + W.reserve) > 0); if (j >= 0) { if (j < P.active) In.prev = 1; else In.next = 1; B.swT = 0.6; } }
    // spells, the ability, the hold-Q, grenades, mutations
    if (near >= 3 || (best && best.isBoss)) {
      if ((B.spT = (B.spT || 0) - dt) <= 0) { B.spT = 0.5; const c = [0, 0, 0, 0]; c[B.spellI++ % 4] = 1; In.choice = c; B.st.casts++; }
      if ((B.abilT -= dt) <= 0 && nearD < 800) { B.abilT = 3 + Math.random() * 2; In.grapple = 1; B.st.abil++; }
      if ((B.qT -= dt) <= 0 && (close >= 4 || (best && best.isBoss && nearD < 900))) { B.qT = 4; In.melee = 1; }
      if ((B.nadeT -= dt) <= 0 && near >= 5) { B.nadeT = 6; In.grenade = 1; B.st.nades++; }
    }
    if ((B.mutT -= dt) <= 0) { B.mutT = 2.5; In.mutate = 1; }
    // move: back off from what is close, strafe otherwise; go and find them when nothing is in sight
    let mx = 0, mz = 0; const fw = P.forward(), rt = P.right();
    const tl = Math.hypot(thr.x, thr.z);
    const holdAt = B.hold(g, P), inHold = holdAt && hf > 0.35;
    if (inHold) { const at = holdAt, d = Math.hypot(at.x - P.pos.x, at.z - P.pos.z); B.st.holdT = (B.st.holdT || 0) + dt;
      if (d > 260) { const w = B.pathTo(g, at, P.pos) || at, dd = Math.hypot(w.x - P.pos.x, w.z - P.pos.z) || 1; mx = (w.x - P.pos.x) / dd; mz = (w.z - P.pos.z) / dd; }
      else { if ((B.strafeT -= dt) <= 0) { B.strafeT = 1 + Math.random(); B.strafe = -B.strafe; } mx = rt.x * B.strafe * 0.7 + (at.x - P.pos.x) / 300; mz = rt.z * B.strafe * 0.7 + (at.z - P.pos.z) / 300; if (nearD < 200 && (B.dashT = (B.dashT || 0) - dt) <= 0) { In.dash = 1; B.dashT = 1.5; } } }
    else if (hf > 0.3 && B.raidGoal(g, P)) { const at = B.raidGoal(g, P), w = B.pathTo(g, at, P.pos) || at, dd = Math.hypot(w.x - P.pos.x, w.z - P.pos.z) || 1; mx = (w.x - P.pos.x) / dd; mz = (w.z - P.pos.z) / dd; B.st.raidRun = (B.st.raidRun || 0) + dt; }
    else if (nearD < 480 && tl > 0) { mx = thr.x / tl; mz = thr.z / tl; { const Ru = g.descent && g.descent.rule; let M = null; if (Ru && Ru.mark) try { M = Ru.mark(); } catch (e) { M = null; } if (M && hf > 0.45 && (M.kind !== 'shoot' || Math.hypot(M.pos.x - P.pos.x, M.pos.z - P.pos.z) > 1000)) B.follow(g, P, (x, z) => { mx = mx * 0.6 + x; mz = mz * 0.6 + z; }); } if ((nearD < 200 || (nearD < 330 && hf < 0.45)) && (B.dashT = (B.dashT || 0) - dt) <= 0) { In.dash = 1; B.dashT = 1.2; } }
    else if (B.crate(g, P)) { const C = B.crate(g, P), d = Math.hypot(C.pos.x - P.pos.x, C.pos.z - P.pos.z); B.st.crateRuns = (B.st.crateRuns || 0) + dt;
      if (d < (C.useRadius || 150) * 0.8) { if ((B.intT = (B.intT || 0) - dt) <= 0) { In.interact = 1; B.intT = 0.5; } }
      const w = B.pathTo(g, C.pos, P.pos) || C.pos, dd = Math.hypot(w.x - P.pos.x, w.z - P.pos.z) || 1; mx = (w.x - P.pos.x) / dd; mz = (w.z - P.pos.z) / dd; }
    else if (best && B.ammoRun(g, P)) { const K = B.ammoRun(g, P), d = Math.hypot(K.pos.x - P.pos.x, K.pos.z - P.pos.z); mx = (K.pos.x - P.pos.x) / d; mz = (K.pos.z - P.pos.z) / d; }
    else if (best) { if ((B.strafeT -= dt) <= 0) { B.strafeT = 1.2 + Math.random() * 2; B.strafe = -B.strafe; } mx = rt.x * B.strafe; mz = rt.z * B.strafe;
      const d = Math.hypot(best.pos.x - P.pos.x, best.pos.z - P.pos.z); if (d > 1500) { mx += (best.pos.x - P.pos.x) / d; mz += (best.pos.z - P.pos.z) / d; }
      B.follow(g, P, (x, z) => { mx = mx * 0.55 + x; mz = mz * 0.55 + z; }); }
    else if (B.follow(g, P, (x, z) => { mx = x; mz = z; })) { /* on to where the marker says */ }
    else { // pick-ups first, then the nearest enemy by the flow field (its path to us, walked backwards)
      const pk = (g.pickups && g.pickups.list || []).filter((K) => K.type !== 'Loot').map((K) => [K, Math.hypot(K.pos.x - P.pos.x, K.pos.z - P.pos.z)]).filter((a) => a[1] < 1500).sort((a, b) => a[1] - b[1])[0];
      let goal = pk ? pk[0].pos : null;
      if (!goal && live.length) { let e = null, ed = Infinity; for (const E of live) { const d = Math.hypot(E.pos.x - P.pos.x, E.pos.z - P.pos.z); if (d < ed) { ed = d; e = E; } } goal = B.wayTo(g, e.pos, P.pos) || e.pos; }
      if (!goal && g.descent && (g.descent.portal || g.descent.homeDoor)) { const q = g.descent.portal || g.descent.homeDoor; goal = q.pos || q; }
      if (goal) { const d = Math.hypot(goal.x - P.pos.x, goal.z - P.pos.z); if (d > 40) { mx = (goal.x - P.pos.x) / d; mz = (goal.z - P.pos.z) / d; } }
    }
    // hazards come first: out of a telegraphed circle or ground fire, over a shockwave ring
    { let ex = 0, ez = 0, urgent = 0; for (const H of (g.hazards && g.hazards.list) || []) { if (H.dead || !H.pos) continue; const dx = P.pos.x - H.pos.x, dz = P.pos.z - H.pos.z, d = Math.hypot(dx, dz) || 1;
        if (H.kind === 'Marker' || H.kind === 'Fire') { const r = (H.radius || 100) + 70; if (d < r) { const w = (r - d) / r + (H.kind === 'Marker' ? 1 : 0.4); ex += dx / d * w; ez += dz / d * w; if (H.kind === 'Marker' && (H.life - (H.age || 0)) < 0.45) urgent = 1; } }
        else if (H.kind === 'Ring' && !H.hitPlayer) { const gap = d - (H.radius || 0); if (gap > 0 && gap < (H.speed || 600) * 0.2 + 30 && P.grounded) In.jump = 1; } }
      const F = g.descent && g.descent.raid; if (F && F.marks) { if (F.bar < 0.26 && P.grounded) In.jump = 1;   // (NOTES 379) the Behemoths' marks: out of the red
        if (F.has && F.has('m_walls')) { const M = F.mv.find((q) => q.k === 'm_walls'), [px, py] = F.loc(P.pos), dir = M.p[1]; for (let k = 0; k < M.p.length - 2; k++) { const wx = -dir * 4100 + dir * 1050 * (M.t - 1.6 - k * 2.6); if ((px - wx) * dir > -100) { const d = M.p[2 + k] - py; if (Math.abs(d) > 250) { ez += Math.sign(d) * 4; if (Math.abs(px - wx) < 900) urgent = 1; } break; } } }
        if (F.has && F.has('m_shock') && F.tr) { const [px, py] = F.loc(P.pos); let bd = 1e9, b = null; for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3, x = Math.cos(a) * 2400, y = Math.sin(a) * 2400, d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; b = [x - px, y - py]; } } if (bd > 400) { ex += b[0] / bd * 5; ez += b[1] / bd * 5; if (bd > 1000) urgent = 1; } }
        for (const M of F.marks) { if (M.age > M.life + 0.1) continue; const u = M.u, z = u.sz.value, y = -M.G.rotation.y, dx = P.pos.x - M.G.position.x, dz = P.pos.z - M.G.position.z, lx = dx * Math.cos(y) + dz * Math.sin(y), lz = -dx * Math.sin(y) + dz * Math.cos(y), out = (ax, az, w) => { ex += (ax * Math.cos(y) - az * Math.sin(y)) * w; ez += (ax * Math.sin(y) + az * Math.cos(y)) * w; }; if (u.col.value.g > 0.5) continue; const left = M.life - M.age;
          if (u.kind.value === 1) { if (Math.abs(lx) < z.x + 60 && Math.abs(lz) < z.y + 90) { out(0, lz >= 0 ? 1 : -1, 2); if (left < 0.5) urgent = 1; } }
          else { const r = Math.hypot(lx, lz) || 1, an = Math.atan2(lz, lx); if (r < z.x + 80 && r > z.z - 80 && (u.kind.value !== 2 || Math.abs(an) < z.w + 90 / r)) { if (u.kind.value === 2 || z.x > 1500) { const s = lz >= 0 ? 1 : -1; if (u.kind.value === 2) out(-Math.sin(an) * s, Math.cos(an) * s, 2); else out(lx / r, lz / r, 2); } else out(lx / r, lz / r, 2); if (left < 0.45) urgent = 1; } } }
      }
      if (window.__dodge && window.__dodge !== 'own') { ex = ez = 0; urgent = 0; const V = window.__way(); B.wT = V ? (B.wT || 0) + dt : 0; if (window.__dodge === 'none') In.jump = 0; else if (V && B.wT > 0.27) { if (V.jump) { if (V.left < 0.3 && P.grounded) In.jump = 1; } else { ex = V.x; ez = V.z; urgent = V.left < 0.45 && V.left > 0 ? 1 : 0; } } }
      const el = Math.hypot(ex, ez); if (el > 0) { mx = ex / el; mz = ez / el; B.st.dodge = (B.st.dodge || 0) + dt; if (urgent && (B.dashT = (B.dashT || 0) - dt) <= 0) { In.dash = 1; B.dashT = 0.9; } } }
    // walls: turn the move until the way ahead is open
    if (mx || mz) { const ok = (ax, az) => { try { const [cx, cy] = g.cellOf(P.pos.x + ax * 160, P.pos.z + az * 160); return g.navFree(cx, cy); } catch (e) { return true; } };
      if (!ok(mx, mz)) { for (const a of [0.6, -0.6, 1.2, -1.2, 1.8, -1.8, 2.6]) { const c = Math.cos(a), s = Math.sin(a), nx = mx * c - mz * s, nz = mx * s + mz * c; if (ok(nx, nz)) { mx = nx; mz = nz; break; } } } }
    In.fwd = mx * fw.x + mz * fw.z; In.right = mx * rt.x + mz * rt.z;
    // stuck: jump
    if (B.lastPos && (mx || mz) && Math.hypot(P.pos.x - B.lastPos.x, P.pos.z - B.lastPos.z) < 1) B.stuckT += dt; else B.stuckT = 0;
    B.lastPos = { x: P.pos.x, z: P.pos.z }; if (B.stuckT > 0.5 && (B.jumpT -= dt) <= 0) { In.jump = 1; B.jumpT = 0.8; }
    return In;
  };
  // short of ammo: an ammo box or a power-up within reach is worth the walk even mid-fight
  B.ammoRun = (g, P) => { const S = P.slot; if (!S || S.def < 0) return null; const tot = P.weapons.reduce((a, W) => a + (W.def >= 0 ? (W.reserve || 0) : 0), 0); if (tot > 60) return null;
    let best = null, bd = 900; for (const K of (g.pickups && g.pickups.list) || []) { if (K.type === 'Loot') continue; const d = Math.hypot(K.pos.x - P.pos.x, K.pos.z - P.pos.z); if (d < bd) { bd = d; best = K; } } return best; };
  // the Mother Mold: a cinder you carry goes to an unlit pyre; a cinder on the floor is picked up
  B.raidGoal = (g, P) => { const R = g.descent && g.descent.raid; if (!R) return null; const near = (L) => { let best = null, bd = Infinity; for (const q of L) { if (!q) continue; const d = Math.hypot(q.x - P.pos.x, q.z - P.pos.z); if (d < bd) { bd = d; best = q; } } return best; };
    if (R.cinders && R.lit) { const me = R.me ? R.me() : 'me', RP = [[-1900, 500], [1900, 500], [0, 3800]];   // the Mother Mold: cinders to the pyres
      const mine = R.cinders.find((C) => C.by === me); if (mine) return near(RP.map(([x, y], i) => (R.lit[i] ? null : R.w(x, y))));
      return near(R.cinders.filter((C) => !C.by).map((C) => R.w(C.x, C.y))); }
    if (R.nodes && R.cut) { const L = R.nodes.filter((N) => N && !N.dead); if (L.length && L.length < 5 || (L.length === 5)) { const n = near(L.map((N) => N.pos)); B.forceT = L.find((N) => N.pos === n) || null; return n; } return null; }   // the Hive Mind: the Nodes
    if (R.valve && R.w) { const PL = [0, 1, 2, 3, 4, 5].map((k) => { const a = Math.PI / 6 + (k * Math.PI * 2) / 6; return [Math.cos(a) * 2400, Math.sin(a) * 2400]; });   // the Drowned Bell: the valves
      const L = [0, 2, 4].map((k, i) => (R.valve[i] < 1 && k !== R.broken ? R.w(PL[k][0], PL[k][1]) : null)); return near(L); }
    if (R.sis && R.w) { const Bl = R.sis(0), Wi = R.sis(1); if (!Bl && !Wi) return null; const open = R.ph === 5 || (Bl && Wi && Bl.open && Wi.open);   // the Graft Sisters: stand in one grove to shoot the twin in the other
      let T = null; if (Bl && !Bl.dead && !Bl.raidImmune && !Bl.shielded) T = Bl; if (Wi && !Wi.dead && !Wi.raidImmune && !Wi.shielded && (!T || Wi.health > T.health)) T = Wi; if (!T) T = (Bl && !Bl.dead) ? Bl : Wi;
      if (!T) return null; B.forceT = T; const side = T === Bl ? 1 : -1, [lx] = R.loc ? R.loc(P.pos) : [0]; if (lx * side > 400) return null; return R.w(side * 1500, 0); }
    return null; };
  // Hold the ground: the ring, while the event runs
  B.hold = (g, P) => { const T = g.descent && g.descent.beats; return T && T.kind === 'hold' && !T.done && T.at ? T.at : null; };
  // the ammo box: when the guns are nearly dry and it is ready
  B.crate = (g, P) => { if (g.time < (P.ammoReady || 0)) return null; let have = 0, cap = 0; for (const W of P.weapons) if (W.def >= 0) { have += (W.reserve || 0) + (W.ammo || 0); cap += P.reserveSize(W) + P.magSize(W); }
    if (cap <= 0 || have > cap * 0.22) return null; if (g.time - (B.crT || -9) < 3 && g.time >= (B.crT || 0) && g.interactables.includes(B.crI)) return B.crI; if (g.time - (B.crT || -9) < 3 && g.time >= (B.crT || 0) && !B.crI) return null; B.crT = g.time; B.crI = null;
    // (NOTES 473) the nearest one there is a way to: a box behind a shut gate is no use
    const L = []; for (const I of g.interactables) if (I.type === 'AmmoCrate') L.push([Math.hypot(I.pos.x - P.pos.x, I.pos.z - P.pos.z), I]); L.sort((x, y) => x[0] - y[0]); for (const [, I] of L.slice(0, 4)) if (B.pathTo(g, I.pos, P.pos)) return (B.crI = I); return null; };
  // a way to any point: a flood fill out from the goal over the nav grid, kept while the goal stays put
  B.pathTo = (g, goal, me) => { const W = g.navW, H = g.navH; let [gx, gy] = g.cellOf(goal.x, goal.z); if (!g.navFree(gx, gy)) { let b = null, bd = 1e9; for (let r = 1; r < 14 && !b; r++) for (let a = -r; a <= r; a++) for (let e = -r; e <= r; e++) { if (Math.max(Math.abs(a), Math.abs(e)) !== r || !g.navFree(gx + a, gy + e)) continue; const d = a * a + e * e; if (d < bd) { bd = d; b = [gx + a, gy + e]; } } if (b) [gx, gy] = b; } const key = gx + ',' + gy;
    if (B.pk !== key) { B.pk = key; if (!B.pd_ || B.pd_.length !== W * H) { B.pd_ = new Int32Array(W * H); B.pq_ = new Int32Array(W * H); } const D = B.pd = B.pd_.fill(1e9); const q = B.pq_; let h = 0, t = 0; if (gx < 0 || gy < 0 || gx >= W || gy >= H) return null; D[gy * W + gx] = 0; q[t++] = gy * W + gx;
      while (h < t) { const c = q[h++], cx = c % W, cy = (c / W) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + a, ny = cy + b; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const n = ny * W + nx; if (D[n] <= D[c] + 1) continue; if (!g.navFree(nx, ny) && !(Math.abs(nx - gx) <= 1 && Math.abs(ny - gy) <= 1)) continue; D[n] = D[c] + 1; q[t++] = n; } } }
    const D = B.pd; let [cx, cy] = g.cellOf(me.x, me.z);
    // off the walking grid (in a cleft of the rock): to the nearest of it that has a way there
    if (!(D[cy * W + cx] < 1e9)) { let b = null, bd = 1e9; for (let r = 1; r < 14 && !b; r++) for (let a = -r; a <= r; a++) for (let e = -r; e <= r; e++) { if (Math.max(Math.abs(a), Math.abs(e)) !== r) continue; const nx = cx + a, ny = cy + e; if (nx < 0 || ny < 0 || nx >= W || ny >= H || !(D[ny * W + nx] < 1e9)) continue; const d = a * a + e * e; if (d < bd) { bd = d; b = [nx, ny]; } } if (!b) return null; return { x: g.navOX + (b[0] + 0.5) * g.navCell, z: g.navOY + (b[1] + 0.5) * g.navCell }; }
    for (let k = 0; k < 3; k++) { let bx = cx, by = cy, bd = D[cy * W + cx]; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const nx = cx + a, ny = cy + b; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; if (a && b && (!g.navFree(cx + a, cy) || !g.navFree(cx, cy + b))) continue; const d = D[ny * W + nx]; if (d < bd) { bd = d; bx = nx; by = ny; } } if (bx === cx && by === cy) break; cx = bx; cy = by; }
    return { x: g.navOX + (cx + 0.5) * g.navCell, z: g.navOY + (cy + 0.5) * g.navCell }; };
  // the flow field leads from anywhere to the player: walk it from the enemy and take a point a few cells out from us
  B.wayTo = (g, from, me) => { if (!g.navDist) return null; let [cx, cy] = g.cellOf(from.x, from.z); const W = g.navW, path = [];
    for (let k = 0; k < 400; k++) { const d0 = g.navDist[cy * W + cx]; if (!(d0 < 1e8) || d0 <= 0) break; let bx = cx, by = cy, bd = d0;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const nx = cx + a, ny = cy + b; if (!g.navValid || !g.navValid(nx, ny)) continue; const d = g.navDist[ny * W + nx]; if (d < bd) { bd = d; bx = nx; by = ny; } }
      if (bx === cx && by === cy) break; cx = bx; cy = by; path.push([cx, cy]); }
    if (path.length < 2) return null; const q = path[Math.max(0, path.length - 4)]; return { x: g.navOX + (q[0] + 0.5) * g.navCell, z: g.navOY + (q[1] + 0.5) * g.navCell }; };
})();
