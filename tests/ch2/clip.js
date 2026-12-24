// where can the camera be pushed into something that is drawn? (clip.py) From open places all over the map a player's capsule is walked
// into whatever is near, in many directions, with the game's own collision; where it ends up, is anything drawn nearer to the eye than the
// near plane's corner, or is the eye inside it (the first thing seen that way is its back)?
([key, STEP, DIRS, GUARD]) => {
  window.__dmhHold = true; __metaOff(); const g = __dmh, D = g.descent, P = g.player; g.godMode = true;
  const L = __levels().find((q) => q.key === key); D.setLevel(L.n); D.enter(1); g.tip = () => {}; g.pickSpawn = () => null; g.toSpawn = 1e6; __sim(20, {});
  for (const E of g.enemies) E.dead = E.remove = true; __sim(3, {});
  const A = D.A(), T = A.terrain, c = A.c, V3 = P.pos.constructor, BVH = g.phys.solid.constructor, Geo = g.phys.solid.geometry.constructor, BA = g.phys.solid.geometry.attributes.position.constructor;
  const EXT = (window.__clipExt || 500), YT = 2200, y0 = A.H0 || 0; void y0;
  // ---- everything that is drawn and stands still
  const pos = [], from = [], lab = [], skip = {}; let n = 0; const v = new V3(), va = new V3(), vb = new V3(), vc = new V3(), box = { x0: c[0] - A.hx - EXT, x1: c[0] + A.hx + EXT, z0: c[1] - A.hy - EXT, z1: c[1] + A.hy + EXT };
  let cap = 3e6, buf = new Float32Array(cap * 3); const push = (x, y, z) => { if (n * 3 + 3 > buf.length) { const b = new Float32Array(buf.length * 2); b.set(buf); buf = b; } buf[n * 3] = x; buf[n * 3 + 1] = y; buf[n * 3 + 2] = z; n++; };
  const own = new Set(); for (const E of g.enemies) if (E.puppet && E.puppet.root) own.add(E.puppet.root);
  const label = (o, geo, i) => { let q = geo.userData && geo.userData.shape; if (!q) { let p = o; while (p && !p.name) p = p.parent; q = (p && p.name) || geo.type; } return String(q).slice(0, 60); };
  const M4 = g.camera.matrixWorld.constructor, m = new M4();
  const put = (o, geo, mat, name) => {
    const p = geo.attributes.position; if (!p) return; const ix = geo.index, cnt = ix ? ix.count : p.count; if (!geo.boundingBox) geo.computeBoundingBox(); const b = geo.boundingBox.clone().applyMatrix4(mat);
    if (b.max.x < box.x0 || b.min.x > box.x1 || b.max.z < box.z0 || b.min.z > box.z1) return; const n0 = n, big = b.max.x - b.min.x > 3000 || b.max.z - b.min.z > 3000;
    const T3 = [va, vb, vc]; const r0 = geo.drawRange && geo.drawRange.start || 0, r1 = Math.min(cnt, r0 + (geo.drawRange && isFinite(geo.drawRange.count) ? geo.drawRange.count : cnt));
    for (let i = r0; i + 2 < r1; i += 3) { for (let k = 0; k < 3; k++) { const j = ix ? ix.getX(i + k) : i + k; T3[k].fromBufferAttribute(p, j).applyMatrix4(mat); }
      const mx = Math.min(va.x, vb.x, vc.x), MX = Math.max(va.x, vb.x, vc.x), mz = Math.min(va.z, vb.z, vc.z), MZ = Math.max(va.z, vb.z, vc.z), my = Math.min(va.y, vb.y, vc.y); if (MX < box.x0 || mx > box.x1 || MZ < box.z0 || mz > box.z1 || my > YT) continue; void big;
      push(va.x, va.y, va.z); push(vb.x, vb.y, vb.z); push(vc.x, vc.y, vc.z); }
    if (n > n0) { from.push(n0 / 3); lab.push([name, Math.round((b.min.x + b.max.x) / 2 - c[0]), Math.round((b.min.z + b.max.z) / 2 - c[1]), Math.round(b.max.x - b.min.x), Math.round(b.max.z - b.min.z), Math.round(b.min.y), Math.round(b.max.y)]); }
  };
  g.scene.updateMatrixWorld(true);
  const walk = (o, hid) => { if (own.has(o) || o === g.camera || (o.name && /^(fx|sky|grass|pickup)/i.test(o.name))) return; const mt = o.material && (Array.isArray(o.material) ? o.material[0] : o.material);
    if (o.isMesh && !o.isSkinnedMesh && o.visible && !hid) { const geo = o.geometry, nm = label(o, geo), leaf = geo.userData && geo.userData.leaf;
      if (leaf || (mt && (mt.transparent && (mt.opacity === undefined || mt.opacity < 0.9 || mt.depthWrite === false))) || (geo.isInstancedBufferGeometry)) { skip[nm] = (skip[nm] || 0) + 1; }
      else if (o.isInstancedMesh) { const I = new M4(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, I); m.multiplyMatrices(o.matrixWorld, I); put(o, geo, m, nm); } }
      else if (geo.attributes.position && geo.attributes.position.count < 400000) put(o, geo, o.matrixWorld, nm); }
    for (const q of o.children) walk(q, hid || !o.visible); };
  walk(g.scene, false);
  const G = new Geo(); G.setAttribute('position', new BA(buf.slice(0, n * 3), 3)); const t0 = performance.now(), B = new BVH(G, { maxLeafTris: 10 }), tb = Math.round(performance.now() - t0);
  const idx = G.index, who = (f) => { const tri = Math.floor((idx ? idx.getX(f * 3) : f * 3) / 3); let lo = 0, hi = from.length - 1; while (lo < hi) { const k = (lo + hi + 1) >> 1; if (from[k] <= tri) lo = k; else hi = k - 1; } return lo; };
  // ---- walk into things
  const Gd = g.guard; let blocked = 0, gms = 0, gn = 0; const FP = { pos: null, vel: null, eyeZ: 66, dead: false, chop: null, grounded: true, inFwd: 1, inRight: 0 }; if (Gd && GUARD) { if (Gd.ch !== D.arena) Gd.enter(D.arena, A); const t1 = performance.now(); let nt = 0; const all = new Set(Gd.L.map((q) => q.geo)); window.__gall = all.size; Gd.sweep(); for (const d of Gd.dyn) all.add(d.geo); let tr = 0; for (const q of all) { Gd.want.length = 0; Gd.want.push(q); Gd.start = 0; Gd.warmT = 1e9; Gd.warm({ pos: P.pos }); nt++; tr += (q.index ? q.index.count : q.attributes.position.count) / 3; } window.__gbuild = [nt, Math.round(tr), Math.round(performance.now() - t1), Gd.L.length]; }
  const guard = (q, v2, gr) => { if (!Gd || !GUARD) return; FP.pos = q; FP.vel = v2; FP.grounded = gr; Gd.warmT = 1e9; Gd.dynT = 1e9; Gd.want.length = 0; const t2 = performance.now(); Gd.step(FP, 0.022); gms += performance.now() - t2; gn++; Gd.free = 0; Gd.held = 0; };
  const R = 38, H = 90, hit = {}, tot = {}; let places = 0, tests = 0, bad = 0, soft = 0; const sphere = { c: new V3() }, tmp = new V3(), Tri = null; void Tri; void sphere;
  const nrm = new V3(); const near = (e, r) => { let best = -1, bd = r; B.shapecast({ intersectsBounds: (b) => b.distanceToPoint(e) < bd, intersectsTriangle: (tri, i) => { tri.closestPointToPoint(e, tmp); const d = tmp.distanceTo(e); if (d < bd) { bd = d; best = i; nrm.subVectors(e, tmp).normalize(); } } }); return best >= 0 ? [best, bd] : null; };
  const ray = { origin: new V3(), direction: new V3() }; const RayT = (() => { try { return new (g.camera.constructor)(); } catch (e) { return null; } })(); void RayT; void ray;
  const note = (w, e, d, a) => { const l = lab[w], k = l[0]; (hit[k] = hit[k] || { n: 0, inst: {}, at: [] }).n++; hit[k].inst[w] = (hit[k].inst[w] || 0) + 1; if (hit[k].at.length < 400) hit[k].at.push([Math.round(e.x - c[0]), Math.round(e.z - c[1]), Math.round(e.y), +d.toFixed(0), +a.toFixed(2), w, +nrm.x.toFixed(2), +nrm.y.toFixed(2), +nrm.z.toFixed(2)]); };
  const seen = new Set();
  for (let x = -A.hx + 100; x < A.hx - 100; x += STEP) for (let y = -A.hy + 100; y < A.hy - 100; y += STEP) { const q = g.cellOf(c[0] + x, c[1] + y); if (!g.navFree(q[0], q[1])) continue;
    const p0 = new V3(c[0] + x, (T ? T.H(c[0] + x, c[1] + y) : (() => { const h = g.phys.raycastDown(new V3(c[0] + x, 260, c[1] + y), 900, true); return h ? h.point.y : 0; })()) + H + 4, c[1] + y); if (g.phys.overlapsCapsule(p0, R - 4, H - 4)) continue; if (!near(p0.clone().add(new V3(0, 30, 0)), STEP * 1.6)) continue; places++;
    for (let k = 0; k < DIRS; k++) { const a = k / DIRS * Math.PI * 2, d = new V3(Math.sin(a), 0, Math.cos(a)), p = p0.clone(), vel = new V3(); let gr = true; if (Gd && GUARD) { Gd.has = false; guard(p, vel, true); }
      for (let s = 0; s < 16; s++) { vel.set(d.x * 600, gr ? -120 : Math.min(-120, vel.y - 60), d.z * 600); const o = g.phys.moveCapsule(p, vel, 0.022, R, H, { stepHeight: 64, wasGrounded: gr }); gr = o.grounded; guard(p, vel, gr); }
      const kk = Math.round(p.x / 14) + ',' + Math.round(p.z / 14) + ',' + Math.round(p.y / 30); if (seen.has(kk)) continue; seen.add(kk);
      for (const up of [0, 130]) { const e = p.clone(); if (up) { for (let s = 0; s < 8; s++) { vel.set(0, 800, 0); g.phys.moveCapsule(e, vel, 0.021, R, H, {}); guard(e, vel, false); } for (let s = 0; s < 6; s++) { vel.set(d.x * 600, 0, d.z * 600); g.phys.moveCapsule(e, vel, 0.022, R, H, {}); guard(e, vel, false); } } e.y += 66 - (Gd && GUARD ? Gd.dip : 0); tests++;
        const N = near(e, 17); if (N && GUARD && window.__soft && window.__soft(lab[who(N[0])][0])) { soft++; continue; } if (N) { bad++; const w = who(N[0]); note(w, e, N[1], a); tot[up] = (tot[up] || 0) + 1; } } } }
  const list = Object.entries(hit).map(([k, h]) => ({ k, n: h.n, inst: Object.keys(h.inst).length, top: Object.entries(h.inst).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([w, m2]) => [m2, ...lab[w].slice(1)]), at: h.at.filter((_, i) => i % Math.max(1, Math.floor(h.at.length / 3)) === 0).slice(0, 3) })).sort((a, b) => b.n - a.n);
  return { key, tris: n / 3, bvhMs: tb, guard: window.__gbuild, perStep: gn ? +(gms / gn * 1000).toFixed(0) + ' us' : 0, places, tests, bad, soft, up: tot, hist: (() => { const h2 = [0, 0, 0, 0]; for (const q of Object.values(hit)) for (const a2 of q.at) h2[a2[3] < 4 ? 0 : a2[3] < 8 ? 1 : a2[3] < 12 ? 2 : 3]++; return h2; })(), list };
}
