// (NOTES 492) The way of the light, in Glimmer Caves. Seven great crystals stand in rings of brass, each looking at the next; what one has it passes on.
// Most of them are in the grip of the Blight's roots, and come free one after another as the horde goes down. One that is free fills with light by
// itself, and faster for everything that falls in its cave. Shoot it when it is full: its ring goes once round, and the light goes round the cave with
// it, a sheet of it standing on the ground, and burns whatever of the Blight it goes over. It does a gnome no harm.
//
// The host says when a crystal is free, when it is full and when it goes round (cues 'key', 'full', 'ray'); everyone plays it by the same clock.
import * as THREE from 'three';
import { V3, rnd, clamp, TAU } from './rules_journey.js';
import { ease } from './rules.js';
import { TERR, TU } from './fxmat.js';
import * as X from './props_glim.js';
import { KEYS, G1, G2, HALL } from './ch4_glim.js';

const { HZ, LENS } = X, GOLD = [1, 0.84, 0.46], BARK = [[0.42, 0.27, 0.19], [0.33, 0.21, 0.15], [0.5, 0.33, 0.25]], GLASSY = [[0.36, 0.32, 0.5], [0.58, 0.52, 0.76], [1, 0.86, 0.5]];
export const TURN = 2.5, REACH = 2500, FILL = 24, PER = 46;   // how long it takes to go round, how far the light burns, how long to fill, or how many falls
// a beam of it: a tube along +z, one long and one across, brightest down the middle
const TUBE = new THREE.CylinderGeometry(1, 1, 1, 14, 1, true); TUBE.rotateX(Math.PI / 2); TUBE.translate(0, 0, 0.5); TUBE.userData.keep = true;
const beamMat = (c = GOLD, a = 0.6) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Vector3(...c) }, a: { value: a }, t: { value: 0 }, l: { value: 1000 } },
  vertexShader: 'varying float z; varying float f; void main() { z = position.z; vec4 w = modelMatrix * vec4(position, 1.0); vec3 ax = normalize((modelMatrix * vec4(0.0, 0.0, 1.0, 0.0)).xyz), n = normalize(mat3(modelMatrix) * vec3(position.xy, 0.0)), e = normalize(cameraPosition - w.xyz); e = normalize(e - ax * dot(e, ax)); f = abs(dot(n, e)); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'uniform vec3 c; uniform float a; uniform float t; uniform float l; varying float z; varying float f; void main() { float s = z * l, w = 0.86 + 0.14 * sin(s * 0.004 - t * 5.0) * sin(s * 0.0113 - t * 7.3); float k = pow(f, 2.2) * 0.55 + pow(f, 14.0) * 0.9; gl_FragColor = vec4(mix(c, vec3(1.0), pow(f, 10.0) * 0.6) * a * w * k * smoothstep(0.0, 0.012, z), 1.0); }' });
export const tube = (r, c, a) => { const m = new THREE.Mesh(TUBE, beamMat(c, a)); m.scale.set(r, r, 1); m.userData.noShadow = true; m.frustumCulled = false; m.renderOrder = 5; return m; };
// the sheet that goes round: along +z from the crystal, u out and v up; under the slanting ray it is full of light
const SHEET = (() => { const g = new THREE.PlaneGeometry(1, 1, 24, 6); g.translate(0.5, 0.5, 0); g.userData.keep = true; return g; })();
const sheetMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { a: { value: 0 }, t: { value: 0 }, R: { value: REACH }, top: { value: HZ }, c: { value: new THREE.Vector3(1, 0.8, 0.42) } },
  vertexShader: 'uniform float R; uniform float top; varying float u; varying float y; void main() { u = position.x; y = -190.0 + position.y * (top + 330.0); vec4 w = modelMatrix * vec4(0.0, y, 60.0 + u * (R - 60.0), 1.0); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'uniform float a; uniform float t; uniform float R; uniform float top; uniform vec3 c; varying float u; varying float y; void main() { float ray = mix(top, 46.0, smoothstep(0.0, 1.0, u)), d = y - ray, w = mix(26.0, 74.0, u); float core = exp(-d * d / (w * w)), under = step(d, 0.0) * mix(0.30, 0.42, u) * (0.72 + 0.28 * sin(u * R * 0.017 - t * 11.0) * sin(u * R * 0.006 + y * 0.02 + t * 6.0)); float e = smoothstep(1.0, 0.82, u) * smoothstep(0.0, 0.02, u); gl_FragColor = vec4(mix(c, vec3(1.0, 0.97, 0.86), core) * (core * 1.1 + under) * a * e, 1.0); }' });
// and what it leaves on the ground behind it for a moment: a slice of a circle, laid over the lie of the land
const SLICE = (() => { const nr = 26, na = 9, pos = [], idx = []; for (let j = 0; j <= na; j++) for (let i = 0; i <= nr; i++) pos.push(i / nr, j / na, 0); for (let j = 0; j < na; j++) for (let i = 0; i < nr; i++) { const a = j * (nr + 1) + i, b = a + 1, c = a + nr + 1, d = c + 1; idx.push(a, c, b, b, c, d); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.userData.keep = true; return g; })();
const sliceMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { ...TU, a: { value: 0 }, R: { value: REACH }, w: { value: 0.8 }, s: { value: 1 } },
  vertexShader: TERR + 'uniform float R; uniform float w; uniform float s; varying vec2 q; void main() { q = position.xy; float r = 90.0 + q.x * (R - 90.0), an = -s * q.y * w; vec4 p = modelMatrix * vec4(sin(an) * r, 7.0, cos(an) * r, 1.0); p.y += lay(p.xz); gl_Position = projectionMatrix * viewMatrix * p; }',
  fragmentShader: 'uniform float a; varying vec2 q; void main() { float k = pow(1.0 - q.y, 2.4) * 0.42 + smoothstep(0.05, 0.0, q.y) * 0.5; gl_FragColor = vec4(vec3(1.0, 0.76, 0.36) * k * a * smoothstep(1.0, 0.86, q.x) * smoothstep(0.0, 0.05, q.x), 1.0); }' });

export class LightRoad {
  constructor(Ru) {
    this.R = Ru; this.n = 0; const grp = (p, P = Ru.root) => { const G = new THREE.Group(); G.position.copy(p); P.add(G); return G; };
    this.K = KEYS.map((q, i) => {
      const H = grp(Ru.w(q.x, q.y, 0)), M = new THREE.Group(); H.add(M); Ru.piece(X.dais(), H); Ru.piece(X.mount(), M); const gd = Ru.piece(X.glass(0), M), gl = Ru.piece(X.glass(1), M, 0, 0, 0, 0, 1, 0.5), hd = Ru.piece(X.heart(0), H), hl = Ru.piece(X.heart(1), H, 0, 0, 0, 0, 1, 0.3); let G = null; if (i) { G = grp(V3(), H); G.rotation.y = i * 1.1; const Q = X.grip(i % 2); Ru.piece(Q[0], G); Ru.piece(Q[1], G, 0, 0, 0, 0, 1, 0.9); }
      const T = Ru.target({ x: q.x, y: q.y, z0: HZ - 330, r: 215, h: 660, hp: 0.5, col: GOLD }); T.key = i; T.shut = true; const free = Ru.block(q.x, q.y, 250, 250, 900);
      const c = { i, q, H, M, gd, gl, hd, hl, G, T, free, st: i ? 0 : 2, t: 9, ch: i ? 0 : 1, sw: -1, a0: 0, ang: 0, link: i ? 0 : 1, at: H.position.clone().add(V3(0, HZ, 0)), seen: 0 }; return c;
    });
    // what each looks at: the next, by way of the gates; the last at the door
    this.K.forEach((c, i) => { const to = i < 6 ? this.K[i + 1].at.clone() : Ru.abs(0, 12700, HALL[2].z + 1000); c.to = to; c.aim = Math.atan2(to.x - c.at.x, to.z - c.at.z); c.ang = i ? c.aim + (i % 2 ? 1.9 : -2.3) : c.aim; c.beam = tube(26, GOLD, 0); Ru.root.add(c.beam); c.beam.position.copy(c.at); c.beam.lookAt(to); c.len = to.distanceTo(c.at); });
    // the gates: bars of it gone dark, from the floor and from the roof
    this.G = [G1, G2].map((g, k) => { const z = Ru.gh(0, g.y), H = grp(Ru.abs(0, g.y, 0)), n = 9, L = []; for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) / ((n - 1) / 2), x = u * (g.w - 70), top = g.h * Math.sqrt(Math.max(0.16, 1 - u * u * 0.8)) + 150, dn = i % 2, h = (dn ? 0.86 : 0.78) * top, r = 104 + 26 * ((i * 7) % 3) / 2, y = 50 * ((i % 3) - 1), z0 = dn ? z + top : z - 70; const m = Ru.piece(X.bar(i + k * 9, h + (dn ? 0 : 70), r, dn), H, x, y, z0), l = Ru.piece(X.bar(i + k * 9, h + (dn ? 0 : 70), r, dn, 1), H, x, y, z0, 0, 1, 0.35); l.visible = false; L.push({ m, l, x, y, z0, h, r, dn, w: 0.5 + 0.42 * Math.abs(u) + 0.1 * ((i * 5) % 3) }); } return { ...g, k, z, H, L, t: -1, open: Ru.wall(0, g.y, 2 * g.w + 60, 260, g.h, 0, 5) }; });
  }
  off() { for (const c of this.K) { c.beam.material.dispose(); if (c.sheet) { c.sheet.material.dispose(); c.slice.material.dispose(); } } }
  hall(p) { return this.R.place(p); }
  get last() { return this.K[6]; }

  // ================================================================ what everyone is told
  // its roots let go
  freed(i, live = true) { const c = this.K[i], Ru = this.R; if (!c || c.st) return; c.st = live ? 1 : 2; c.t = 0; if (!live) { if (c.G) c.G.visible = false; c.ang = c.aim; return; } Ru.loud('S_RootLetGo', c.at, 1.2, rnd(0.95, 1.05)); Ru.chips(c.at, 18, BARK, 620, 44); Ru.g.fx.dust(c.at.clone().setY(c.H.position.y + 60), [0.4, 0.36, 0.38], 340); }
  full(i) { const c = this.K[i]; if (!c) return; c.ch = 1; this.R.loud('S_GemFull', c.at, 0.9, 1); }
  // once round
  go([i, a]) { const c = this.K[i | 0], Ru = this.R; if (!c || c.st < 2) return; c.sw = 0; c.ch = 0; c.a0 = (+a || 0) / 100; c.cur = c.a0; c.id = ++this.n; c.T.shut = true; Ru.loud('S_GemRound', c.at, 1.4, 1); Ru.g.fx.flash(c.at, [1, 0.86, 0.5], 1500, 0.22, true);
    if (!c.sheet) { c.sheet = new THREE.Mesh(SHEET, sheetMat()); c.slice = new THREE.Mesh(SLICE, sliceMat()); for (const m of [c.sheet, c.slice]) { m.frustumCulled = false; m.userData.noShadow = true; m.renderOrder = 6; Ru.root.add(m); m.position.copy(c.H.position); } } }
  // the light on a gate: it rings, and goes to pieces
  gate(k, live = true) { const G = this.G[k]; if (!G || G.t >= 0) return; if (!live) { G.t = 99; G.H.visible = false; G.open(); return; } G.t = 0; }

  // ================================================================ the host
  struck(T, at) { const c = this.K[T.key]; this.R.g.fx.sparks(at, V3(0, 1, 0), [1, 0.9, 0.6], 6); c.jolt = 1; }
  broke(T, dir) { const c = this.K[T.key], Ru = this.R; Ru.set(T, 0); if (c.st === 2 && c.ch >= 1 && c.sw < 0) Ru.cue('ray', [c.i, Math.round(Math.atan2(dir.x, dir.z) * 100)]); }
  // one more has gone down, in this cave
  fed(h) { for (const c of this.K) if (c.q.hall === h && c.st === 2 && c.sw < 0 && c.ch < 1) c.ch += 1 / PER; }
  run(dt) {
    const Ru = this.R; for (const c of this.K) {
      if (c.st === 2 && c.sw < 0 && !c.busy) { const w = c.ch; c.ch = Math.min(1, c.ch + dt / FILL); if (c.ch >= 1 && !c.told) { c.told = true; if (w < 1 || c.i) Ru.cue('full', c.i); } } else c.told = false;
      if (c.sw >= 0 && c.lit) this.burn(c);
    }
  }
  // whoever it went over since the last frame
  burn(c) { const Ru = this.R, [a, b] = c.lit, s = b - a; if (s <= 0) return; const o = c.H.position; for (const E of Ru.g.enemies) { if (E.dead || E.remote || E.lrId === c.id || E.isBoss) continue; const dx = E.pos.x - o.x, dz = E.pos.z - o.z, d = Math.hypot(dx, dz); if (d > REACH + E.radius || Math.abs(E.pos.y - o.y) > 1100) continue; let u = Math.atan2(dx, dz) - a; u -= TAU * Math.floor(u / TAU); if (u > s + 0.02 && u < TAU - Math.asin(Math.min(1, (E.radius + 30) / Math.max(d, 60)))) continue; E.lrId = c.id; Ru.lightOn(E, d); } if (Ru.lightOnBoss) Ru.lightOnBoss(c, a, b); }

  // ================================================================ everyone
  frame(dt) {
    const Ru = this.R, g = Ru.g, fx = g.fx, me = g.player.pos;
    for (const c of this.K) {
      c.t += dt; const near = me.distanceTo(c.at) < 8200; c.jolt = Math.max(0, (c.jolt || 0) - dt * 5);
      if (c.st === 1) { const k = clamp(c.t / 1.0, 0, 1), e = ease(k); if (c.G) { c.G.scale.set(1 + 0.22 * e, Math.max(0.02, 1 - e), 1 + 0.22 * e); c.G.position.y = -70 * e; } if (Math.random() < dt * 30) Ru.chips(c.at.clone().add(V3(rnd(-200, 200), rnd(-420, 200) * (1 - k), rnd(-200, 200))), 2, BARK, 300, 30); if (k >= 1) { if (c.G) c.G.visible = false; if (c.t > 1.0) { c.st = 2; c.t = 0; c.ch = Math.max(c.ch, 0.35); Ru.loud('S_GemWake', c.at, 1.2, 1); fx.flash(c.at, GOLD, 1300, 0.3, true); } } }
      // it turns to look at the next one when it has nothing else to do
      let want = c.aim; if (c.on) { /* it looks at something of its own choosing (the end of the worm: rules_glim.js) */ let d = Math.atan2(c.on.x - c.at.x, c.on.z - c.at.z) - c.ang; d = Math.atan2(Math.sin(d), Math.cos(d)); c.ang += clamp(d, -3.6 * dt, 3.6 * dt); c.home = Math.abs(d) < 0.05; c.sw = -1; if (c.sheet) c.sheet.visible = c.slice.visible = false; } else if (c.sw >= 0) {
        c.sw += dt; const k = clamp(c.sw / TURN, 0, 1), e = k < 0.1 ? k * k / 0.2 : k > 0.92 ? 0.9 - (1 - k) ** 2 / 0.16 + 0 : (k - 0.05), was = c.cur; c.cur = c.a0 + e / 0.9 * TAU * 1.02; c.lit = [was, c.cur]; c.ang = c.cur; const on = Math.min(1, k * 14, (1 - k) * 9);
        for (const m of [c.sheet, c.slice]) { m.visible = near; m.rotation.y = c.cur; m.material.uniforms.a.value = on; } c.sheet.material.uniforms.t.value = Ru.t; c.slice.material.uniforms.w.value = Math.min(0.9, (c.cur - c.a0) * 0.9 + 0.02);
        if (near) for (let i = 0; i < 3; i++) if (Math.random() < dt * 40) { const r = rnd(200, REACH * 0.92), p = V3(c.H.position.x + Math.sin(c.cur) * r, 0, c.H.position.z + Math.cos(c.cur) * r); p.y = g.zoneZ(p.x, p.z) + rnd(10, 160); fx.add({ pos: p, vel: V3(rnd(-60, 60), rnd(80, 320), rnd(-60, 60)), life: rnd(0.4, 0.8), size0: rnd(10, 22), size1: 3, c0: [1, 0.9, 0.6, 1], c1: [1, 0.7, 0.3, 0], glow: 1.6, tex: 'FX_Spark', kind: 'add' }); }
        if (k >= 1) { c.sw = -1; c.lit = null; c.sheet.visible = c.slice.visible = false; c.ch = 0; c.ang = Math.atan2(Math.sin(c.ang), Math.cos(c.ang)); }
      } else if (c.st) { let d = c.aim - c.ang; d = Math.atan2(Math.sin(d), Math.cos(d)); c.ang += clamp(d, -1.7 * dt, 1.7 * dt); c.home = Math.abs(d) < 0.03; }
      void want; c.M.rotation.y = c.ang + Math.PI + 0.02 * c.jolt * Math.sin(Ru.t * 60); if (!Ru.host && c.st === 2 && c.sw < 0 && c.ch < 0.97) c.ch = Math.min(0.96, c.ch + dt / FILL);
      // how much light there is in it
      const lit = c.st === 2, b = lit ? (c.sw >= 0 ? 1.25 : 0.25 + 0.75 * c.ch) : 0, pu = c.ch >= 1 && c.sw < 0 ? 0.1 * Math.sin(Ru.t * 4.4) : 0; c.hd.visible = !lit; c.hl.visible = lit; c.gd.visible = !lit; c.gl.visible = lit; if (lit) { c.hl.material.uniforms.uGlow.value = 0.05 + 0.42 * b + pu; c.hl.material.uniforms.uColor.value.setScalar(0.62 + 0.38 * Math.min(1, b)); c.gl.material.uniforms.uGlow.value = 0.1 + 0.6 * b + pu; }
      c.T.shut = !(lit && c.ch >= 1 && c.sw < 0) || (c.i === 6 && Ru.noRay);
      if (near && lit && c.ch >= 1 && c.sw < 0 && Math.random() < dt * 9) { const a = rnd(0, TAU), r = rnd(120, 300); fx.add({ pos: c.at.clone().add(V3(Math.cos(a) * r, rnd(-260, 260), Math.sin(a) * r)), vel: V3(-Math.cos(a) * 60, rnd(20, 90), -Math.sin(a) * 60), life: rnd(0.7, 1.3), size0: rnd(12, 26), size1: 2, c0: [1, 0.92, 0.66, 0.9], c1: [1, 0.78, 0.4, 0], glow: 1.6, tex: 'FX_Star', kind: 'add' }); }
      // the ray it sends on: when it is looking the right way, as far as there is nothing shut in front of it
      const stop = c.i === 2 ? this.G[0] : c.i === 5 ? this.G[1] : null, far = c.i === 6 ? (Ru.doorLit ? 1 : 0) : stop && stop.t < 1.5 ? Math.abs(stop.y - c.q.y) / Math.abs(KEYS[c.i + 1].y - c.q.y) : 1; if (c.on) { c.link += clamp((c.home ? 1 : 0) - c.link, -dt * 6, dt * 5); c.beam.visible = c.link > 0.01; const l = c.on.distanceTo(c.at) * c.link; c.beam.lookAt(c.on); c.beam.scale.set(40, 40, Math.max(1, l)); const u = c.beam.material.uniforms; u.t.value = Ru.t; u.l.value = l; u.a.value = 1; continue; } if (c.was) { c.was = false; c.beam.lookAt(c.to); } const go = lit && c.home && c.sw < 0 && (c.i !== 6 || Ru.doorLit) && !(c.i === 2 && this.G[0].t < 0 && !c.open) && !(c.i === 5 && this.G[1].t < 0 && !c.open); c.link += clamp((go ? far : 0) - c.link, -dt * 5, dt * 2.2); c.beam.visible = c.link > 0.01; if (c.beam.visible) { c.beam.scale.set(24, 24, c.len * c.link); const u = c.beam.material.uniforms; u.t.value = Ru.t; u.l.value = c.len * c.link; u.a.value = 0.34 + 0.24 * c.ch + (stop && stop.t >= 0 && stop.t < 2 ? 0.5 : 0); if (near && c.link < 0.999 && c.link > 0.05 && Math.random() < dt * 30) { const p = c.at.clone().lerp(c.to, c.link); fx.glowAt(p, [1, 0.8, 0.45], 260, 0.12); } }
    }
    for (const G of this.G) {
      if (G.t < 0 || G.t > 20) continue; const w = G.t; G.t += dt; const at = Ru.abs(0, G.y, G.z + 620);
      if (w < 0.35 && G.t >= 0.35) Ru.loud('S_GemRing', at, 1.7, 1); let left = 0;
      for (const b of G.L) { if (b.gone) continue; left++; if (!b.on && G.t > 0.35 + b.w) { b.on = true; b.m.visible = false; b.l.visible = true; fx.flash(Ru.abs(b.x, G.y, b.z0 + (b.dn ? -1 : 1) * b.h * 0.5), GOLD, 420, 0.16, true); } if (b.on) b.l.position.x = b.x + 5 * Math.sin(Ru.t * 90 + b.x) * clamp((G.t - 0.8) / 0.9, 0, 1); if (G.t > 1.55 + 0.35 * (b.w - 0.5)) { b.gone = true; b.l.visible = false; for (let j = 0; j < 4; j++) { const p = Ru.abs(b.x + rnd(-50, 50), G.y + rnd(-50, 50), b.z0 + (b.dn ? -1 : 1) * b.h * (0.1 + 0.26 * j)); Ru.shards(p, 7, V3(rnd(-0.3, 0.3), 0.3, rnd(-1, 1)), 700); } } }
      if (w < 1.55 && G.t >= 1.55) { G.open(); Ru.loud('S_GemBreak', at, 1.8, 0.8); g.shakeAt(at, 2600); fx.flash(at, [1, 0.88, 0.56], 2600, 0.35, true); }
    }
  }
  extra() { return [this.K.map((c) => c.st).join(''), this.G.map((q) => (q.t >= 0 ? 1 : 0)).join('')]; }
  put(a) { if (!Array.isArray(a)) return; String(a[1] || '').split('').forEach((q, i) => { if (q === '1') this.gate(i, false); }); String(a[0] || '').split('').forEach((q, i) => { if (+q) { const c = this.K[i]; this.freed(i, false); if (c) { c.st = 2; c.open = true; if (c.G) c.G.visible = false; } } }); }
}
void LENS; void GLASSY;
