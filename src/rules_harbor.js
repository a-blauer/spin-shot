// (NOTES 584) Gull Harbor: what happens there. The seafolk come over the water, by boat (boats.js) and by themselves out of it, and the harbor's guns are yours to use (harborguns.js). The market first; then the pearl that
// jams the wheel of the great crane, and the ship that hangs on its hook comes down into the canal, and that is how one gets over to the docks. There the bridge at the harbor mouth stands open, a pearl on the end of it;
// it swings round, and over it one is on the breakwater, where their warship comes (warship.js). When that has gone down, the light in the lighthouse goes on again.
// In the second part somebody drifts by who was last seen at the end of level 30.
import * as THREE from 'three';
import { addRules, ease } from './rules.js';
import { Journey, V3, rnd, clamp } from './rules_journey.js';
import { Boats } from './boats.js';
import { HarborGuns } from './harborguns.js';
import { Warship } from './warship.js';
import { Pearl } from './pearls.js';
import { Sea } from './sea.js';
import { Body3D } from './body3d.js';
import { isFolk, loadFolk } from './folk.js';
import { stance } from './kin.js';
import { splash } from './kin_sea.js';
import { PRIM, shapeId, geoLook } from './world.js';
import * as H from './props_harbor.js';
import * as S from './props_sea.js';
import { crown } from './props_throne.js';
import { SEAZ, CANAL, MOUTH, BASIN, HOOKAT, CRANE, LIGHT, OUT, LANES, GUNS, WARLANE, edge, inside, land } from './ch7_harbor.js';

const DG = 57.2958, AT = [0.34, 0.68], CM = (CANAL.y0 + CANAL.y1) / 2, CH = (CANAL.y1 - CANAL.y0) / 2, MM = (MOUTH.y0 + MOUTH.y1) / 2, MH = (MOUTH.y1 - MOUTH.y0) / 2, HANG = 700, OPEN = 90, lerp = (a, b, t) => a + (b - a) * t, WOOD = [[0.72, 0.55, 0.36], [0.62, 0.46, 0.30], [0.80, 0.62, 0.42]], FOAM = [0.93, 0.98, 0.97];
const turnAt = (x, y, a, u, v) => { const c = Math.cos(a / DG), s = Math.sin(a / DG); return [x + u * c - v * s, y + u * s + v * c]; }, wv = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
// where they come up out of the water: along every edge of the quays, so many units apart, with the way in from it
const RIM = (() => { const L = [], put = (x0, y0, x1, y1, part) => { const l = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(l / 260)), nx = -(y1 - y0) / l, ny = (x1 - x0) / l; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; L.push({ x: lerp(x0, x1, t), y: lerp(y0, y1, t), nx, ny, part }); } };
  const side = (e, y0, y1, part) => { for (let y = y0; y < y1 - 10; y += 260) { const y2 = Math.min(y1, y + 260); if (e < 0) put(-edge(y2, -1), y2, -edge(y, -1), y, part); else put(edge(y, 1), y, edge(y2, 1), y2, part); } };
  side(-1, -10700, CANAL.y0, 0); side(-1, CANAL.y1, MOUTH.y0, 1); side(-1, MOUTH.y1, 10500, 2); side(1, MOUTH.y1, 10500, 2); put(2300, CANAL.y0, 700, CANAL.y0, 0); put(-700, CANAL.y0, -2300, CANAL.y0, 0); put(-2300, CANAL.y1, -700, CANAL.y1, 1); put(700, CANAL.y1, 2300, CANAL.y1, 1); put(2200, MOUTH.y0, 560, MOUTH.y0, 1); put(-560, MOUTH.y0, -2200, MOUTH.y0, 1);
  const [a, b, c, d] = BASIN; put(c, b, a, b, 1); put(a, d, c, d, 1); put(a, b, a, d, 1); put(c, d, c, b, 1); return L.filter((q) => land(q.x + q.nx * 210, q.y + q.ny * 210)).map((q) => ({ ...q, gun: GUNS.some((G) => Math.hypot(q.x + q.nx * 260 - G[0], q.y + q.ny * 260 - G[1]) < 430) })); })();      /* (not where a cannon stands) */
// the seafolk's ship lets its boats down on the side that looks at the breakwater
const WLANES = [[-1960, 5250, 6300], [-2230, 6900, 7350], [-2230, 8500, 8400]].map(([x, y, y0]) => { const l = Math.hypot(x + 4350, y - y0), ux = (x + 4350) / l, uy = (y - y0) / l; return { part: 3, from: [-4350, y0], to: [x - ux * 430, y - uy * 430], on: [x + ux * 330, y + uy * 330] }; });
export class GullHarbor extends Journey {
  build() {
    const g = this.g, c = this.A.c, W = (x, y) => [c[0] + x, c[1] + y]; this.off = this.off || []; this.credit = true; this.k = 0; this.leg = 0; this.go1 = 0; this.cross = [false, false];
    // ---- the sea: it breaks on the stacks and along the quays, and round whatever boat there is
    const rocks = [[-6300, -10900, 330], [-7600, -9700, 300], [-10800, -5600, 420], [-12500, -800, 420], [-10900, 3000, 400], [-12800, 6900, 460], [5600, 12600, 380], [8300, 9000, 420], [9900, 5400, 400]].map(([x, y, r]) => [...W(x, y), r]), sh = [[-2700, -10000, -2480, -4560], [-2500, -3540, -2900, -200], [-2900, -200, -2380, 3060], [-1850, 4560, -2230, 10300], [1850, 4560, 2210, 10300], [-2230, 10300, 2210, 10300]].map(([a, b, d, e]) => [...W(a, b), ...W(d, e)]);
    this.sea = new Sea(this.root, { y: this.abs(0, 0, SEAZ).y, amp: 0.55, run: [1, 0.22], rocks, shore: sh, deep: 0x1b4a63, mid: 0x2f7688, shallow: 0x5fb0a8, foam: 0xf0f6ee }); this.off.push(() => this.sea.off());
    // ---- the ship on the hook: the hook is what it swings from
    { const P = (this.hook = new THREE.Group()); P.position.copy(this.abs(HOOKAT[0], HOOKAT[1], H.HOOK[2])); this.root.add(P); const Q = (this.ship = new THREE.Group()); Q.position.copy(this.abs(HOOKAT[0], HOOKAT[1], HANG)); Q.rotation.order = 'YXZ'; this.root.add(Q); const hull = new THREE.Group(); hull.rotation.y = -90 / DG; Q.add(hull); this.piece(H.coaster(), hull); this.rope = this.piece(H.slings(H.HOOK[2] - HANG), hull); this.sz = HANG; this.sv = 0; this.ss = 0; this.st = 0; }
    { const [wx, wy] = turnAt(CRANE[0], CRANE[1], CRANE[2], H.WHEEL[0], H.WHEEL[1]), G = this.group(wx, wy, 0, CRANE[2]); G.position.y = this.abs(0, 0, H.WHEEL[2]).y; const Q = (this.wheel = new THREE.Group()); G.add(Q); this.piece(H.craneWheel(), Q); this.wv = 0; }
    // what is in the way on its deck, once it can be walked on
    this.deckS = [[-330, -210, 84, 114, 46], [420, 230, 94, 124, 46], [-40, 0, 52, 52, 330], [-720, 0, 130, 220, 200], [690, 0, 60, 120, 130]].map(([x, y, hx, hy, h]) => { const s = this.solid(x, CM + y, hx, hy, h, 0); s.box.min.y = this.abs(0, 0, -20).y; s.box.max.y = this.abs(0, 0, h).y; s.enabled = false; return s; });
    this.shutA = [this.wall(0, CANAL.y0 + 30, CANAL.w * 2 + 60, 60, 1500, 0, 0, true), this.wall(0, CANAL.y1 - 30, CANAL.w * 2 + 60, 60, 1500, 0, 0, true), this.shut(0, CM, CANAL.w, CH + 30)];
    // ---- the bridge that swings, on its pier
    { const G = (this.bridge = new THREE.Group()); G.position.copy(this.abs(0, MOUTH.pin, 0)); G.rotation.y = -OPEN / DG; this.root.add(G); this.piece(H.swing(), G, 0, H.SWING.tail, 0); this.piece(H.cog(), G, 0, 0, -118); this.ba = OPEN; this.bt = -1; const P = new THREE.Group(); P.position.copy(this.abs(0, MOUTH.pin, 0)); this.root.add(P); this.piece(H.swingPier(), P); }
    this.shutM = [this.wall(0, MOUTH.y0 + 30, MOUTH.w * 2 + 60, 60, 1500, 0, 0, true), this.wall(0, MOUTH.y1 - 30, MOUTH.w * 2 + 60, 60, 1500, 0, 0, true), this.shut(0, MM, MOUTH.w, MH + 30)];
    // ---- boats and guns, and the ship that comes at the end
    this.war = new Warship(this, { sea: this.sea, lane: WARLANE, targets: () => this.aims(), lands: (x, y) => land(x, y) && y > MOUTH.y1 }); this.nl = LANES.length;
    this.boats = new Boats(this, { lanes: [...LANES, ...WLANES], sea: this.sea, rock0: 9, most: () => (this.war.up ? 3 : 2 + Math.min(2, Math.floor((this.D.more || 0) + (this.share() > 0.2 ? 1 : 0)))), may: (l) => (l.part === 3 ? this.war.here : l.part <= this.k && !(this.war.up && l.part === 2 && l.on[0] < 0)) }); this.off.push(() => this.boats.off());
    this.guns = new HarborGuns(this, { guns: GUNS, sea: this.sea, boats: this.boats, ship: () => (this.war.up ? this.war : null), on: (i) => Math.floor(i / 3) <= this.k, splash: (at) => this.near2(at) }); this.off.push(() => this.guns.off());
    // ---- the light, and who drifts by
    { const G = (this.lens = new THREE.Group()); G.position.copy(this.abs(LIGHT[0], LIGHT[1], this.gh(...LIGHT) + H.TOWER.lamp)); this.root.add(G); this.lensM = this.piece(H.lightLens(), G, 0, 0, 0, 0, 1, 0.12); this.beams = [0, 180].map((a) => { const m = new THREE.Mesh(BEAM(), beamMat()); m.rotation.y = a / DG; m.userData.noShadow = true; m.renderOrder = 4; m.frustumCulled = false; G.add(m); this.own.push(m.material); return m; }); this.lit = 0; for (const b of this.beams) b.visible = false; }
    this.kg = { t: -1, B: null, v: V3(), sp: 0 }; g.actorDraw = (b) => this.draw(b); this.off.push(() => { g.actorDraw = null; });
    this.flock();
    // ---- the storm: it breaks up when their ship is gone, and the sea takes the colour of the sky
    { const env = (this.env_ = g.env || (g.sky && g.sky.env)), sky = new THREE.Color(0x58a6d6), fog = new THREE.Color(0xe6dcc0), lit = new THREE.Vector4(1.20, 1.07, 0.88, 1.05), sh = new THREE.Vector4(0.46, 0.52, 0.66, 0.88); this.day = 0; if (env) { env.mood = (M) => { const k = this.day; if (k <= 0) return; M.storm = (M.storm || 0) * (1 - k); M.sky.lerp(sky, k); M.fog.lerp(fog, k); M.lit.lerp(lit, k); M.shadow.lerp(sh, k); }; this.off.push(() => { env.mood = null; }); } const u = this.sea.u, C = (q) => new THREE.Color().setHex(q, THREE.NoColorSpace); this.hue = [[u.deep, u.deep.value.clone(), C(0x1c6a92)], [u.mid, u.mid.value.clone(), C(0x329ab4)], [u.shallow, u.shallow.value.clone(), C(0x70d2c2)]]; }
    // ---- the steps
    const wp = turnAt(CRANE[0], CRANE[1], CRANE[2], H.WHEEL[0] + 118, H.WHEEL[1]), wn = turnAt(0, 0, CRANE[2], 1, 0);
    this.bud({ at: AT[0], as: Pearl, s: 1.35, k: 0, hp: 9, p: this.w(wp[0], wp[1], H.WHEEL[2] - 6), n: V3(wn[0], 0, wn[1]), where: 'on the crane', then: 'Then shoot the pearl on the crane.', done: () => this.cue('fall') });
    this.bud({ at: AT[1], as: Pearl, s: 1.7, k: 1, hp: 11, on: this.bridge, p: V3(-300, 96, -(H.SWING.L - H.SWING.tail) + 150), n: V3(-1, 0, 0), ready: () => this.k >= 1, where: 'on the bridge', then: 'Then shoot the pearl on the bridge.', done: () => this.cue('swing') });
    this.war.pearl = this.bud({ at: 1, last: true, as: Pearl, s: 2.7, k: 2, hp: 24, on: this.war.mount, p: V3(0, 0, 0), n: V3(1, 0, 0), stand: this.w(-1560, 7450, 90), ready: () => this.war.here, wait: () => ({ text: 'The warship is coming', how: 'Get to a cannon.' }), where: 'on the warship', then: 'Then sink the warship with the cannons.', done: () => this.cue('ws', ['sunk']) });
    this.after = 'Kill the rest of the enemies.';
  }
  // ================================================================ where people are: 0 the market, 1 the docks, 2 the breakwater (from the middle of the bridge on)
  place(p) { const y = this.loc(p)[1]; return y > MM ? 2 : y > CM ? 1 : 0; }
  crossed() { return this.players().some((p) => this.place(p) >= this.k); }
  afar() { return !this.crossed(); }
  endReady() { return this.k === 2 && this.players().some((p) => this.place(p) === 2); }
  behind() { return this.place(this.g.player.pos) < this.k; }
  spawnD() { return 1700; }
  // those who are still out on the water don't fill the place of anybody on the quay
  // (the quays are wide open: one keeps one's distance easily, so there are more of them than in a garden; measured with who.py against level 29)
  capK() { return 1.5 * (1 + Math.min(0.55, this.boats.seated() / 40)); }
  fillK() { return 1.15; }
  crowdK() { return 1.3; }
  // who the warship may shoot at: whoever is on the breakwater
  aims() { const g = this.g, P = g.player, L = P.dead || P.downed ? [] : [{ pos: P.pos, vel: P.vel }]; if (g.net.ghosts) for (const Q of g.net.ghosts.values()) if (Q && !Q.dead && Q.fresh !== false && Q.pos.y > -9e3) L.push({ pos: Q.pos, vel: Q.vel }); return L.filter((q) => this.place(q.pos) === 2); }
  holdOpen() { return this.won && this.war.st === 'break' && this.war.t < 5 ? 'The portal home opens in a moment.' : ''; }
  bot() { const k = this.k, w = this.place(this.g.player.pos); if (w < k) return k === 1 && w === 0 ? this.w(0, CANAL.y1 + 500, 90) : w === 0 ? this.w(0, CANAL.y1 + 500, 90) : this.w(0, MOUTH.y1 + 500, 90); return this.w(...[[-300, -7400], [-300, -2200], [-200, 7300]][k], 90); }
  mark() {
    const w = this.place(this.g.player.pos); if (w < this.k && w === 0 && this.cross[0]) return { pos: this.w(0, CANAL.y0, 330), at: this.w(0, CANAL.y0 + 200, 90), text: 'Cross the ship' }; if (w < this.k && w === 1 && this.cross[1]) return { pos: this.w(0, MOUTH.y0, 330), at: this.w(0, MOUTH.y0 + 200, 90), text: 'Cross the bridge' }; return this.budMark();
  }
  panel() {
    const w = this.place(this.g.player.pos); if (this.won) return null; if (w < this.k && w === 0) return { title: 'GOAL', text: this.cross[0] ? 'Cross the ship' : 'The ship is coming down', prog: '', frac: 0, how: '' }; if (w < this.k && w === 1) return { title: 'GOAL', text: this.cross[1] ? 'Cross the bridge' : 'The bridge is turning', prog: '', frac: 0, how: '' };
    const Q = this.budPanel(); if (Q && Q.text === 'Kill all enemies' && this.t - this.go1 < 32) Q.how = ['Press F at a cannon to use it. Sink the boats before they land.', 'Sink the boats before they land.', this.war.up ? 'Hit the warship with a cannon to stop its shots.' : Q.how][this.k] || Q.how; return Q;
  }

  // ================================================================ the horde: by boat, and out of the water
  spawnAt(fly) {
    if (this.won) return null; const Ps = this.players(); if (!Ps.length) return null; const p = Ps[Math.floor(Math.random() * Ps.length)], q = Math.random();
    if (!fly && q < 0.42) { const b = this.boats.want(p); if (b) { this.pend = { b }; return this.boats.seat(b, 0).clone(); } }
    if (q < 0.74 || fly) { const e = this.rim(p, Ps); if (e) { this.pend = { e }; return e.to.clone(); } } return null;
  }
  // a place on the edge of the quay to come up by: not under anybody's nose, and not far off
  rim(p, Ps) {
    const [px, py] = this.loc(p), w = this.place(p), far = (x, y, d) => Ps.every((q) => { const [a, b] = this.loc(q); return Math.hypot(a - x, b - y) > d; }), f = this.g.player, yw = f.yaw || 0, dx = -Math.sin(yw), dz = -Math.cos(yw); let best = null, bs = -1e9;
    for (let i = 0; i < 26; i++) { const e = RIM[Math.floor(Math.random() * RIM.length)]; if (e.part > this.k || Math.abs(e.part - w) > 1 || e.gun) continue; const d = Math.hypot(e.x - px, e.y - py); if (d > 3300 || !far(e.x, e.y, 820)) continue; const beh = ((e.x - px) * dx + (e.y - py) * dz) / d < -0.35; if (beh && d < 1700) continue; const s = -Math.abs(d - 1150) + rnd(0, 600) - (e.part !== w ? 900 : 0); if (s > bs) { bs = s; best = e; } } if (!best) return null;
    for (let i = 0; i < 5; i++) { const u = rnd(190, 330), v = rnd(-110, 110), x = best.x + best.nx * u - best.ny * v, y = best.y + best.ny * u + best.nx * v, to = this.w(x, y); if (this.D.openAt(to.x, to.z)) return { e: best, to }; } return null;
  }
  born(E) {
    const b = this.pend; this.pend = null; if (!b || E.isBoss || E.anchored) return; if (b.b) { if (this.boats.take(b.b, E)) return; const Ps = this.players(), q = Ps.length ? this.rim(Ps[0], Ps) : null; if (!q) { const p = this.g.pickSpawn(false); if (p) E.pos.copy(p).setY(p.y + E.half); return; } this.leap(E, q); return; } if (b.e) this.leap(E, b.e);
  }
  // it shoots up out of the water and comes down on the quay
  leap(E, q) {
    const e = q.e, a = this.abs(e.x - e.nx * 170, e.y - e.ny * 170, SEAZ - 70), b = q.to.clone(); b.y = this.g.zoneZ(b.x, b.z) + E.half + (E.ai === 'Flyer' ? 240 : 4); E.emerge = 0; E.collides = false; E.pos.copy(a); E.heldT = this.g.time + 1.6; E.grounded = false; E.flung = { t: -0.5, T: 0.74 + Math.min(0.2, E.radius / 600), a, b, H: null }; stance(E, 'leap'); (this.up_ = this.up_ || []).push(E); this.cue('foam', [Math.round(e.x - e.nx * 170), Math.round(e.y - e.ny * 170), E.radius > 70 ? 2 : 1]);
  }

  // ================================================================ a boat can be shot at as well: its side (boats.js)
  changed(T, old, arg, live) { if (T.boat !== undefined) { if (T.st === 1 && old === 0) this.boats.broke(T.boat, live); return; } super.changed(T, old, arg, live); }
  shot(from, dir, maxT, dmg = 0) { const b = this.boats.ray(from, dir, maxT + 60), T = super.shot(from, dir, b ? Math.min(maxT, b.t - 60) : maxT, dmg); if (T || !b) return T; this.took(b.T, 1, dir, from.clone().addScaledVector(dir, b.t), dmg); return b.T; }
  blast(at, r) { super.blast(at, r); for (const b of this.boats.near(at, r * 0.8)) if (this.ready(b.tgt)) this.took(b.tgt, 4, b.p.clone().sub(at).setY(0).normalize(), b.p, 0); }

  // ================================================================ what everyone is told
  extra() { return [this.won ? 3 : this.k, this.leg, this.war.state(), this.boats.state(), this.kg.t >= 0 ? 1 : 0]; }
  extraSync(a) { if (!Array.isArray(a) || this.synced) return; this.synced = true; const k = a[0] | 0; if (k > 0) this.fall(false); if (k > 1) this.swing(false); if (a[4]) this.kg.t = 60; this.war.restore(a[2]); this.boats.restore(a[3]); if (k > 2) this.end(false); }
  asked(a) { if (Array.isArray(a)) this.guns.asked(a); }
  cued(kind, a) {
    if (this.boats.cued(kind, a) || this.guns.cued(kind, a)) return; if (kind === 'ws') { this.war.cued(kind, a); if (a && a[0] === 'sunk') this.end(true); return; }
    if (kind === 'foam') { this.foam(a); return; } if (kind === 'fall') { this.fall(true); if (this.host) this.reached(''); return; } if (kind === 'swing') { this.swing(true); if (this.host) this.reached(''); return; } if (kind === 'king') { this.kg.t = 0; loadFolk('gobking'); return; } super.cued(kind, a);
  }
  // it is seen before it is there: the water boils where one of them will come up
  foam(a) { if (!Array.isArray(a)) return; const p = this.w(clamp(+a[0] || 0, -6e3, 6e3), clamp(+a[1] || 0, -12e3, 12e3)); if (p.distanceToSquared(this.g.camera.position) > 3e7) return; (this.boil = this.boil || []).push({ p, t: 0, s: (a[2] | 0) === 2 ? 1.7 : 1 }); }
  // ---- the ship on the hook
  fall(live) { if (this.k > 0) return; this.k = 1; this.go1 = this.t; if (!live) { this.ss = 3; this.sz = 3; this.rope.visible = false; this.over(0); return; } this.ss = 1; this.st = 0; this.sv = 0; this.wv = -1; this.loud('S_WinchRun', this.w(CRANE[0], CRANE[1], 400), 1.6, 1); }
  swing(live) { if (this.k > 1) return; this.k = 2; this.go1 = this.t; if (!live) { this.bt = 99; this.ba = 0; this.bridge.rotation.y = 0; this.over(1); return; } this.bt = 0; this.loud('S_BridgeTurn', this.bridge.position, 1.6, 1); }
  over(i) { if (this.cross[i]) return; this.cross[i] = true; for (const f of i ? this.shutM : this.shutA) f(); this.T_.slabs[i].on = true; this.T_.relay(); if (!i) for (const s of this.deckS) s.enabled = true; this.g.narrowDirty = true; this.g.flowTimer = 0; }
  shipTick(dt) {
    const Q = this.ship, t = this.t; if (this.ss === 0) { const a = 0.020 * Math.sin(t * 0.62), b = 0.016 * Math.sin(t * 0.47 + 1), h = H.HOOK[2] - HANG; Q.position.copy(this.abs(HOOKAT[0] + a * h, HOOKAT[1] + b * h, HANG)); Q.rotation.set(b, 0.03 * Math.sin(t * 0.21), -a); return; }
    this.st += dt; if (this.ss === 1) {      // the winch lets go: a jerk, and down it comes
      if (this.st < 0.42) { Q.position.y = this.abs(0, 0, HANG - 26 * Math.sin(this.st / 0.42 * Math.PI * 1.5)).y; this.wv = -3; return; } this.wv = Math.max(-26, this.wv - 60 * dt); this.sv -= 1750 * dt; this.sz += this.sv * dt; const f = this.sz < 90 ? 1 : 0.4; Q.rotation.z += (0.05 * f - Q.rotation.z) * Math.min(1, dt * 3); if (this.sz <= -60) { this.ss = 2; this.sv *= 0.34; this.t2 = 0; this.plunge(); } Q.position.y = this.abs(0, 0, this.sz).y; return;
    }
    // it goes under to the rail, comes up again and rocks till it lies still
    if (this.ss === 2) { this.t2 += dt; this.wv *= Math.exp(-dt * 1.6); this.sv += ((3 - this.sz) * 26 - this.sv * 2.5) * dt; this.sz += this.sv * dt; const k = Math.exp(-this.t2 * 0.85); Q.rotation.set(0.10 * k * Math.sin(this.t2 * 3.4), 0, 0.045 * k * Math.sin(this.t2 * 2.6 + 0.6)); Q.position.set(this.A.c[0] + HOOKAT[0], this.abs(0, 0, this.sz).y, this.A.c[1] + lerp(HOOKAT[1], CM, ease(this.t2 / 2))); if (this.t2 > 2.5 && Math.abs(this.sz - 3) < 7) this.over(0); if (this.t2 > 7) this.ss = 3; return; }
    Q.position.set(this.A.c[0] + HOOKAT[0], this.abs(0, 0, 2 + 0.8 * Math.sin(t * 0.8)).y, this.A.c[1] + CM); Q.rotation.set(0.0022 * Math.sin(t * 0.7), 0, 0.0016 * Math.sin(t * 0.53)); this.wv = 0;
  }
  plunge() {
    const g = this.g, at = this.abs(0, CM, SEAZ + 30); this.rope.visible = false; this.loud('S_ShipSplash', at, 2, 1); g.shakeAt(at, 1500); for (let i = 0; i < 46; i++) { const e = i % 2 ? 1 : -1, x = (i - 22.5) * 42, p = this.abs(x, CM + e * 470, SEAZ + 60); if (i % 3 === 0) for (let j = 0; j < 4; j++) g.fx.add({ pos: p.clone(), vel: V3(rnd(-240, 240), rnd(700, 1900), e * rnd(60, 620)), gravity: 1700, life: rnd(1.0, 1.7), mode: 'streak', size0: 12, size1: 7, stretch: 20, c0: [...FOAM, 0.95], c1: [...FOAM, 0.4], tex: 'FX_Disc', kind: 'sprite' }); g.fx.add({ pos: p, vel: V3(rnd(-110, 110), rnd(560, 1500) * (1.15 - Math.abs(i - 22.5) / 60), e * rnd(60, 330)), gravity: 1300, drag: 0.15, life: rnd(1.2, 2.1), size0: rnd(170, 280), size1: rnd(360, 560), rot: rnd(0, 360), rotVel: rnd(-60, 60), c0: [...FOAM, 0.9], c1: [...FOAM, 0], fadeOut: 0.7, tex: 'FX_Puff', mist: true }); } this.chips(this.abs(0, CM, 60), 10, WOOD, 620, 30);
    if (this.host) this.each(at, 1150, (E) => { if (!E.isBoss && !E.boat && Math.abs(E.pos.x - at.x) < 900) { const n = V3(0, 0, Math.sign(E.pos.z - at.z) || 1); E.launch && E.radius < 100 && E.launch(n.multiplyScalar(420).add(V3(0, 420, 0))); E.staggerT = Math.max(E.staggerT || 0, 1.4); } });
  }
  bridgeTick(dt) {
    if (this.bt < 0) { this.bridge.rotation.y = -(OPEN + 0.7 * Math.sin(this.t * 0.4)) / DG; return; } if (this.bt > 20) return; const t0 = this.bt, T = 5.2, t = (this.bt += dt), u = clamp((t - 0.6) / T, 0, 1), k = u < 1 ? u * u * (3 - 2 * u) : 1, past = (x) => t0 < x && t >= x; this.ba = OPEN * (1 - k); const j = t > T + 0.6 ? 0.8 * Math.exp(-(t - T - 0.6) * 4) * Math.sin((t - T - 0.6) * 16) : 0; this.bridge.rotation.y = -(this.ba + j) / DG; if (this.bt < T && Math.random() < dt * 9) { const p = this.abs(rnd(-330, 330), MOUTH.pin + rnd(-330, 330), SEAZ + 20); splash(this.g, p, 0.7); }
    if (past(T + 0.6)) { const p = this.w(0, MOUTH.y0 - 20, 20); this.loud('S_BridgeLock', p, 1.8, 1); this.g.shakeAt(p, 700); this.g.fx.dust(p, [0.72, 0.62, 0.5], 420); this.g.fx.dust(this.w(0, MOUTH.y1 + 20, 20), [0.7, 0.7, 0.66], 420); this.over(1); }
  }
  end(live) { if (this.won) return; this.won = true; this.wonT = this.t; this.war.sink(live); this.g.toSpawn = Math.min(this.g.toSpawn, this.g.spawned); if (live) { this.g.hazards.list.forEach((q) => { if (q.kind === 'Marker') q.age = q.life + 1; }); this.g.audio.play('S_Win', 0.8); } else this.lit = 1; }

  // ================================================================ who drifts by: a crown, and somebody in it who has seen you
  near2(at) { const K = this.kg; if (K.t < 0 || !K.p) return; const d = Math.hypot(K.p.x - at.x, K.p.z - at.z); if (d < 620) { const n = V3(K.p.x - at.x, 0, K.p.z - at.z).normalize(); K.v.addScaledVector(n, 620 * (1.2 - d / 620)); K.sp = 9; this.loud('S_KingWhee', K.p, 1.4, 1.1); } }
  kingTick(dt) {
    const K = this.kg, g = this.g; if (K.t < 0 || K.t > 58) { if (K.m) K.m.visible = false; if (K.B) K.B.visible = false; return; } if (!K.m) { const m = (K.m = this.piece(crown(), this.root)); m.rotation.order = 'YXZ'; m.scale.setScalar(1.35); K.o = V3(); K.p = V3(); } K.t += dt; if (!K.B && isFolk('King')) { K.B = new Body3D('King', 1.0, [1, 1, 1], null, 0); K.B.visible = true; }
    K.o.addScaledVector(K.v, dt); K.v.multiplyScalar(Math.exp(-dt * 0.9)); K.sp *= Math.exp(-dt * 0.8); K.a = (K.a || 0) + K.sp * dt; const u = K.t / 58, x = lerp(-5300, -4060, Math.sin(u * Math.PI)), y = lerp(4600, -4300, u), p = this.abs(x, y, 0); K.p.set(p.x + K.o.x, 0, p.z + K.o.z); const w = this.sea.h(K.p.x, K.p.z); K.p.y = w; K.m.visible = true; K.m.position.set(K.p.x, w - 40, K.p.z); K.m.rotation.set(0.10 * Math.sin(this.t * 1.7), K.a + 0.2 * Math.sin(this.t), 0.10 * Math.sin(this.t * 1.3 + 1));
    if (K.B) { const c = g.player.pos, to = Math.atan2(c.x - K.p.x, c.z - K.p.z) + (K.sp > 0.6 ? K.a : 0); K.B.yaw3 = to; K.f = K.f || V3(); K.f.set(K.p.x, w + 34, K.p.z); K.B.tick(dt, K.f, { vel: V3(), grounded: true, stagger: false, flying: false, crawler: false, faceToward: null, windup: 0, lunge: 0, sink: 0, digging: 0, frenzy: 0, speedRef: 600, look: c, stance: { n: K.sp > 1 ? 'held' : 'cheer', t: K.t } }); K.B.yaw3 = to; } if ((K.s = (K.s ?? 3) - dt) <= 0) { K.s = rnd(5, 8); if (g.player.pos.distanceToSquared(K.p) < 4.2e7) this.loud('S_KingSqueak', K.p, 1.3, rnd(0.95, 1.05)); }
  }
  draw(b) { const K = this.kg; if (K.t >= 0 && K.B && K.B.visible && K.p) K.B.draw(b.batch || b, b.fx || b, b.add || b, true); }

  // ================================================================ gulls: a dozen of them over the harbor, drawn in three goes
  flock() {
    const n = 14, mk = (p) => { const q = PRIM.GEOS[shapeId(p[0], p[1])], m = new THREE.InstancedMesh(q, this.mat(0, geoLook(q, true)), n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.userData.noShadow = true; this.root.add(m); this.off.push(() => m.dispose()); return m; }; this.gb = mk(S.gullBody()); this.gw = [-1, 1].map((e) => mk(S.gullWing(e)));
    this.gulls = Array.from({ length: n }, (_, i) => ({ x: lerp(-2600, 1800, wv(i * 3 + 1)), y: lerp(-10200, 9800, (i + 0.5) / n), z: 620 + 900 * wv(i * 7), r: 500 + 900 * wv(i * 5), w: (i % 2 ? 1 : -1) * (0.20 + 0.16 * wv(i * 9)), f: wv(i) * 6.3, s: 1.2 + 0.5 * wv(i * 4) }));
  }
  gullTick() {
    const T = this.t, c = this.A.c, y0 = this.abs(0, 0, 0).y; this.gulls.forEach((q, i) => { const a = q.f + T * q.w, x = c[0] + q.x + Math.cos(a) * q.r, z = c[1] + q.y + Math.sin(a) * q.r * 0.7, y = y0 + q.z + 70 * Math.sin(T * 0.4 + q.f), hd = Math.atan2(-(-Math.sin(a) * q.w), -(Math.cos(a) * 0.7 * q.w)), gl = Math.max(0, Math.sin(T * 0.33 + q.f * 2)), fl = gl > 0.35 ? 0.10 * Math.sin(T * 1.3 + i) + 0.10 : 0.62 * Math.sin(T * 8.5 + i * 2);
      _e.set(0, hd, -Math.sign(q.w) * 0.34, 'YXZ'); _q.setFromEuler(_e); _m.compose(_p.set(x, y + (gl > 0.35 ? 0 : 6 * Math.cos(T * 8.5 + i * 2)), z), _q, _s.setScalar(q.s)); this.gb.setMatrixAt(i, _m); this.gw.forEach((m, k) => { const e = k ? 1 : -1; _n.copy(_m).multiply(_o.makeTranslation(e * 11, 3, 0)).multiply(_r.makeRotationZ(e * fl)); m.setMatrixAt(i, _n); }); }); for (const m of [this.gb, ...this.gw]) m.instanceMatrix.needsUpdate = true;
    if ((this.gc = (this.gc ?? 4) - 0) < T) { this.gc = T + rnd(4, 11); const q = this.gulls[Math.floor(Math.random() * this.gulls.length)], a = q.f + T * q.w, p = V3(c[0] + q.x + Math.cos(a) * q.r, y0 + q.z, c[1] + q.y + Math.sin(a) * q.r * 0.7); if (p.distanceToSquared(this.g.player.pos) < 3.6e7) this.loud('S_SeaGull', p, 0.8, rnd(0.92, 1.1)); }
  }

  // ================================================================ the set piece
  cxStart() { if (this.host && this.war.st === 'off') this.cue('ws', ['come']); }
  cxTick() { if (this.won) return; if (this.every('in', 2.9)) this.burst(this.size(8), this.players()[0] || this.w(0, 7000), { rate: 9, emerge: 0.5, where: () => this.spawnAt(false) || this.g.pickSpawn(false), each: (E) => { if (E.flung || E.boat) E.emerge = 0; else E.frenzyT = 5; } }); }
  cxRun(dt) { const r = super.cxRun(dt); return r === 'won' && !(this.war.st === 'gone' || (this.war.st === 'break' && this.war.t > 4.2)) ? '' : r; }
  run(dt) {
    this.war.run(dt); if (this.k === 1 && this.kg.t < 0 && this.share() > 0.46 && this.crossed()) this.cue('king');
    if (this.up_ && this.up_.length) this.up_ = this.up_.filter((E) => { if (E.dead || E.remove) return false; if (E.flung) return true; stance(E, ''); return false; });
  }
  // whoever goes over the edge is put back where he stood last
  fallen() { const P = this.g.player; if (P.pos.y > this.abs(0, 0, SEAZ - 60).y || this.g.carry || P.dead || P.downed) return; const q = P.safeAt, k = this.k, p = V3(P.pos.x, this.sea.h(P.pos.x, P.pos.z), P.pos.z); splash(this.g, p, 1.6); this.g.audio.play('S_SeaSplash', 1, 1); if (q && this.place(q) <= k && inside(...this.loc(q)) > 80) P.pos.copy(q); else P.pos.copy(this.w(...[[0, -7000], [0, -2600], [0, 6000]][k], 91)); P.pos.y += 30; P.vel.set(0, 0, 0); P.grounded = false; }
  frame(dt) {
    const g = this.g, P = this.wheel; if (this.host) this.count(); this.sea.tick(this.t, g.camera); this.fallen(); this.shipTick(dt); this.bridgeTick(dt); this.boats.frame(dt); this.war.frame(dt); this.guns.frame(dt); this.kingTick(dt); this.gullTick(); if (this.wv) P.rotation.x += this.wv * dt;
    // where one of them comes up
    if (this.boil && this.boil.length) this.boil = this.boil.filter((b) => { const t0 = b.t; b.t += dt; const y = this.sea.h(b.p.x, b.p.z); if (b.t < 0.5) { if (Math.random() < dt * 46) g.fx.add({ pos: V3(b.p.x + rnd(-60, 60) * b.s, y + 8, b.p.z + rnd(-60, 60) * b.s), vel: V3(rnd(-30, 30), rnd(40, 170), rnd(-30, 30)), drag: 0.8, life: rnd(0.4, 0.8), size0: rnd(24, 48) * b.s, size1: rnd(60, 110) * b.s, c0: [...FOAM, 0.8], c1: [...FOAM, 0], tex: 'FX_Puff', mist: true }); } else if (t0 < 0.5) { splash(g, V3(b.p.x, y, b.p.z), 1.5 * b.s); this.loud('S_SeaLeap', b.p.clone().setY(y), 0.9, rnd(0.92, 1.1)); return false; } return true; });
    if (this.won && this.day < 1) { this.day = clamp((this.t - (this.wonT || 0) - 2.2) / 6, 0, 1); for (const [q, a, b] of this.hue) q.value.lerpColors(a, b, this.day); }
    // the light: out, until there is somebody to light it
    const on = this.won ? clamp((this.t - (this.wonT || 0) - 1.4) / 1.6, 0, 1) : 0; if (this.won && !this.litS && on > 0) { this.litS = true; this.loud('S_LightOn', this.lens.position, 1.6, 1); } this.lit += (on - this.lit) * Math.min(1, dt * 3); this.lensM.material.uniforms.uGlow.value = 0.12 + 1.1 * this.lit; if (this.lit > 0.02) { this.lens.rotation.y = this.t * 0.42; g.fx.halo(this.lens.position, [1, 0.9, 0.6], 1500, 0.5 * this.lit, 0.3); } for (const b of this.beams) { b.visible = this.lit > 0.02; b.material.uniforms.a.value = 0.34 * this.lit; }
  }
}
const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _n = new THREE.Matrix4(), _o = new THREE.Matrix4(), _r = new THREE.Matrix4(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
// a beam of light: a long cone, bright by the lamp and nothing at its end, softer to its edges
let beamG = null; const BEAM = () => { if (!beamG) { beamG = new THREE.CylinderGeometry(560, 70, 9000, 20, 1, true); beamG.rotateX(-Math.PI / 2); beamG.translate(0, 0, -4560); beamG.userData.keep = true; } return beamG; };
const beamMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { a: { value: 0 } }, vertexShader: 'varying vec3 n; varying vec3 v; varying float k; void main() { vec4 w = modelMatrix * vec4(position, 1.0); k = clamp(-position.z / 9000.0, 0.0, 1.0); n = normalize(mat3(modelMatrix) * normal); v = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'uniform float a; varying vec3 n; varying vec3 v; varying float k; void main() { float e = abs(dot(normalize(n), normalize(v))); gl_FragColor = vec4(vec3(1.0, 0.90, 0.62) * a * pow(e, 1.6) * pow(1.0 - k, 1.7), 1.0); }' });
addRules({ harbor: { rule: GullHarbor, name: 'Gull Harbor', line: 'Kill all enemies, then shoot the pearl.', goal: null, piece: ['The warship', 'Kill them all, then sink the warship with the cannons.'] } });
void OUT;
