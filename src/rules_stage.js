// (NOTES 599) The Shell Theatre: what happens there. The guests on the stairs, then the audience, then what comes over the edge of the stage; the conches (conches.js) blow them off their feet.
// The first pearl holds the doors. When you come in the singing stops and every head goes round (audience.js). The second pearl holds the scallop shut: its front half comes down over the pit, and that is the stage. There the Siren is.
import * as THREE from 'three';
import { addRules, ease } from './rules.js';
import { Journey, V3, rnd, clamp } from './rules_journey.js';
import { Pearl } from './pearls.js';
import { Sea } from './sea.js';
import { Conches } from './conches.js';
import { Audience } from './audience.js';
import { DATA } from './data.js';
import { stance } from './kin.js';
import { splash } from './kin_sea.js';
import { Showtime, EN } from './showtime.js';
import * as P from './props_stage.js';
import { SEAZ, HINGE, FLOOR, FRONT, GATEW, CLAMS, SEATS, OUT, MID, HALFW, CURTAIN, edge, inside, land, stageLand, onShell, pitY, rimZ, place } from './ch7_stage.js';

const DG = 57.2958, AT = [0.30, 0.66], lerp = (a, b, t) => a + (b - a) * t, HUSH = 1.25, FROM = 1.66;
// the scallop: it creaks for this long, falls for this long
const CREAK = 1.35, FALL = 2.0, LANDS = CREAK + FALL, BACK = 750, FOAM = [0.86, 0.96, 0.97];
// where they climb out of the water: [x, y, the way in, which part]
const RIM = (() => { const L = []; for (let y = -9800; y < FRONT - 500; y += 260) for (const e of [-1, 1]) L.push([e * edge(y), y, -e, 0, 0]); for (let x = -2300; x <= 2300; x += 230) L.push([x, pitY(x), 0, -1, 1]); for (let i = 0; i < 12; i++) for (const e of [-1, 1]) { const a = 0.66 + i * 0.042, r = P.rimAt(a), x = e * Math.sin(a) * r * P.VW / 2760, y = HINGE[1] - Math.cos(a) * r, l = Math.hypot(x, 5000 - y); if (y < CURTAIN - 400) L.push([x, y, -x / l, (5000 - y) / l, 2]); } return L; })();
export class ShellTheatre extends Journey {
  build() {
    const g = this.g; this.off = this.off || []; this.credit = true; this.k = 0; this.go1 = 0; this.foams = []; this.landed = false;
    this.sea = new Sea(this.root, { y: this.abs(0, 0, SEAZ).y, amp: 0.12, run: [0.2, 1], rocks: [], shore: [], deep: 0x0a1626, mid: 0x12304a, shallow: 0x2a6a78, foam: 0x9fd8d4 }); this.off.push(() => this.sea.off());
    if (g.audio.preload) g.audio.preload(['S_StageHush', 'S_StageDoor', 'S_ShellCreak', 'S_ShellWind', 'S_ShellFall', 'S_ConchIn', 'S_Conch', 'S_ConchReady', 'S_FinHop']);
    this.con = new Conches(this, { on: (i) => this.on && !this.won && (i < 4 || this.k >= 1), land: (x, y) => Math.max(inside(x, y), this.landed && stageLand(x, y) ? 100 : -99), wet: (x, y) => (y < FRONT - 190 ? inside(x, y) < 0 : y > pitY(x) - 40 && Math.abs(x) < 2500 && !(this.landed && onShell(x, y))), sea: SEAZ, boss: (E, d) => this.blown(E, d) });
    this.aud = new Audience(this, SEATS, { on: (part) => (part === 0 ? this.t > HUSH + 0.6 : this.aud.hushed[1] !== undefined) }); this.off.push(() => { this.aud.off(); g.actorDraw = null; }); g.actorDraw = () => this.actorDraw();
    // ---- the doors: two leaves in the arch, they open into the house and lie against its wall
    this.leaves = [-1, 1].map((e) => { const G = this.group(e * GATEW, FRONT + 176, 0, 0); const Q = new THREE.Group(); G.add(Q); const m = this.piece(P.leaf(), Q, 0, 0, 0, e < 0 ? 0 : 180); void m; return { G: Q, e, a: 0 }; }); this.doorT = -1; this.shutA = this.wall(0, FRONT + 176, GATEW * 2 + 60, 60, 1300, 0);
    // ---- the scallop: its front half on its hinge, the frame that stands on it, the curtain in the frame; what is painted behind
    { const G = (this.valve = new THREE.Group()); G.position.copy(this.abs(...HINGE)); this.root.add(G); this.piece(P.valve(), G); this.piece(P.footlights(), G); this.foot = this.piece(P.footGlow(), G, 0, 0, 0, 0, 1, 1); this.foot.userData.noShadow = true; this.footK = 0; }
    { const G = (this.frm = new THREE.Group()); this.root.add(G); this.piece(P.frame(), G); this.cur = Array.from({ length: 14 }, (_, i) => { const m = this.piece(P.fold(i % 3), G, 0, 30 + (i % 2) * 26, P.FRAME[1] - 20); m.userData.i = i; return m; }); this.curK = 0; this.curTo = 0; this.curtain(0); }
    { const G = (this.pic = new THREE.Group()); G.position.copy(this.abs(0, HINGE[1] + 100, FLOOR)); this.root.add(G); this.cloth = this.piece(P.picture(0), G); this.cave = this.piece(P.picture(1), G); }
    this.shellT = -1; this.lay(0); this.shutB = this.shutStage(); this.pen = []; for (let x = -2500; x < 2500; x += 125) this.pen.push(this.bar(x + 62, pitY(x + 62) + 60, 70, 46, BEDZ, 2300));
    // what one stands on when it lies there: strips from its rim to the curtain. (What walks by the terrain's own height has it from Terrain.slabs)
    this.boards = []; for (let x = -2700; x < 2700; x += 100) { let a = 1e9, b = -1e9; for (const u of [x + 2, x + 50, x + 98]) for (let y = 2900; y < CURTAIN + 60; y += 20) if (onShell(u, y, -84)) { a = Math.min(a, y); b = Math.max(b, y); } if (b > a) { const d = this.g.phys.addDoor(new THREE.Box3(this.abs(x, a, FLOOR - 70), this.abs(x + 100, b, FLOOR)), false); d.enabled = false; this.solids.push(d); this.boards.push(d); } }
    { const G = this.group(0, 0, 0, 0); G.position.copy(this.abs(0, HINGE[1] + 330, HINGE[2])); this.lamps = this.piece(P.backGlow(), G, 0, 0, 0, 0, 1, 1); this.lamps.userData.noShadow = true; }
    this.show = new Showtime(this, { cave: this.cave, curtain: (k) => { this.curTo = k; }, lights: (w) => { this.lightK = w; } }); this.off.push(() => this.show.off());
    // ---- the steps
    CLAMS.forEach(([x, y], i) => this.bud({ at: AT[i], as: Pearl, s: 1.7, k: i, hp: [10, 12][i], p: this.w(x, y, 96), n: V3(0, 0, -1), stand: this.w(x, y - 780, 90), ready: () => this.k >= i, where: i ? 'before the stage' : 'on the stairs', then: i ? 'Then shoot the pearl. It holds the big shell shut.' : 'Then shoot the pearl. It holds the doors shut.', done: () => this.cue(i ? 'shell' : 'door') })); this.after = 'Kill the rest of the enemies.';
  }
  // a thing in the way of people but not of shots
  bar(x, y, hx, hy, z0, z1) { const d = this.g.phys.addDoor(new THREE.Box3(this.abs(x - hx, y - hy, z0), this.abs(x + hx, y + hy, z1)), true); this.solids.push(d); return d; }
  // the walking grid over the pit, shut till there is something to walk on
  shutStage() { const g = this.g, L = [], [ax, ay] = g.cellOf(this.A.c[0] - HALFW, this.A.c[1] + 2900), [bx, by] = g.cellOf(this.A.c[0] + HALFW, this.A.c[1] + CURTAIN); for (let j = ay; j <= by; j++) for (let i = ax; i <= bx; i++) { if (!g.navValid(i, j)) continue; const [wx, wz] = g.cellCenter(i, j), x = wx - this.A.c[0], y = wz - this.A.c[1]; if (y > pitY(x) - 60 && !land(x, y)) { const k = j * g.navW + i; g.navBlock[k] = Math.min(250, g.navBlock[k] + 1); L.push(k); } } g.narrowDirty = true; g.flowTimer = 0; let on = true; const f = () => { if (!on) return; on = false; for (const k of L) g.navBlock[k] = Math.max(0, g.navBlock[k] - 1); g.narrowDirty = true; g.flowTimer = 0; }; this.off.push(f); return f; }
  // where the edge of the pit was, the grid takes the ground for too steep to walk on: now there are boards over it
  openStage() { const g = this.g, L = [], [ax, ay] = g.cellOf(this.A.c[0] - HALFW, this.A.c[1] + 2700), [bx, by] = g.cellOf(this.A.c[0] + HALFW, this.A.c[1] + CURTAIN); for (let j = ay; j <= by; j++) for (let i = ax; i <= bx; i++) { if (!g.navValid(i, j)) continue; const [wx, wz] = g.cellCenter(i, j), k = j * g.navW + i; if (g.navBlock[k] && stageLand(wx - this.A.c[0], wz - this.A.c[1])) { L.push([k, g.navBlock[k]]); g.navBlock[k] = 0; } } g.narrowDirty = true; g.flowTimer = 0; this.off.push(() => { for (const [k, n] of L) g.navBlock[k] = n; g.narrowDirty = true; }); }
  // how far the front half has come down: 0 shut, 1 it lies there
  lay(u) {
    this.lie = u; const a = FROM * (1 - u), c = Math.cos(a), s = Math.sin(a), on = u > 0.012; this.valve.rotation.x = a - Math.PI / 2; this.frm.position.copy(this.abs(0, HINGE[1] - BACK * c, HINGE[2] + 40 + BACK * s)); this.frm.visible = on; this.pic.visible = on; this.pic.position.y = this.abs(0, 0, FLOOR - 2150 * (1 - Math.min(1, u * 1.7))).y;
  }
  // 0 shut, 1 open: the folds go off to both sides and lie close together there
  curtain(k) { this.curK = k; const n = this.cur.length; for (const m of this.cur) { const i = m.userData.i, e = i < n / 2 ? -1 : 1, j = e < 0 ? i : n - 1 - i, x0 = (i - (n - 1) / 2) * 276, x1 = e * (P.FRAME[0] - 60 - j * 58), q = ease(k); m.position.x = lerp(x0, x1, q) + 7 * Math.sin(this.t * 1.3 + i) * (1 - q); m.scale.x = lerp(1.0, 0.34, q); m.position.z = 30 + (i % 2) * 26; } }
  // ================================================================ where people are: 0 before the house, 1 in it, 2 on the stage
  place(p) { const [x, y] = this.loc(p); return this.landed && y > pitY(x) - 60 && Math.abs(x) < HALFW ? 2 : y > FRONT - 40 ? 1 : 0; }
  crossed() { return this.players().some((p) => this.place(p) >= this.k); }
  afar() { return !this.crossed(); }
  endReady() { return this.k === 2 && this.players().some((p) => this.place(p) === 2); }
  behind() { return this.place(this.g.player.pos) < this.k; }
  spawnD() { return 1700; }
  capK() { return 1.35; } fillK() { return 1.05; } crowdK() { return 1.2; }
  bossIn() { return this.w(0, 5700); }
  // ================================================================ the Siren, and what she asks of the stage (boss_siren_ai.js, showtime.js)
  get enterL() { return 3.3; }
  get foe() { const Q = this.g.boss; return Q && !Q.dead && !Q.remove && Q.boss && Q.boss.art === 'Siren' ? Q : null; }
  onStage(p, m) { return this.show.onStage(p, m); } onFloor(p) { const [x, y] = this.loc(p); return y > FRONT && inside(x, y) > 80 && y < pitY(x) ? p : this.show.onStage(p, 60); } boxAt(e, i) { return this.show.boxAt(e, i); } callWaves() { this.show.callWaves(); } callMoon(p, i) { this.show.callMoon(p, i); } scene(ph, n, t, dt) { this.show.scene(ph, n, t, dt); }
  fishWay() { return this.way_ || (this.way_ = { from: this.abs(0, HINGE[1] + 520, FLOOR), to: this.abs(0, 5900, FLOOR) }); }
  cordTop() { return this.top_ || (this.top_ = this.abs(110, 7000, FLOOR + 2060)); }
  sirEnter(E, D, t, dt) { this.show.enter(E, D, t, dt); } sirEntered(E, D) { this.show.entered(E, D); }
  holdOpen() { return this.show.fin && this.show.fin.t < EN.end ? 'Wait for the show to end.' : ''; }
  // a conch blown at her, or into the fish's mouth: a piece out of it, and it stops breathing in (the host)
  blown(E, d) { if (!this.host || E.dead) return; E.apHit = true; E.lastHitExplosive = true; E.takeHit(E.maxHealth * 0.035, E.pos, d, false); E.apHit = false; if (E.act && E.act.n === 'gulp') { E.gulpOff = true; this.cue('gag', [Math.round(E.pos.x - this.A.c[0]), Math.round(E.pos.z - this.A.c[1])]); } }
  tipFor(E) { const n = E.act ? E.act.n : '', q = { breath: 'Step off the gold lane before she sings.', call: 'Jump over the waves.', dark: 'Her light follows you. When it goes out, run.', whip: 'Jump when it swings her past you.', gulp: 'Run away from the mouth. A conch blown at it makes it stop.' }[n]; if (q) { this.tip = q; this.tipAt = this.t; } return this.tip && this.t - this.tipAt < 4 ? this.tip : ''; }
  bot() { const k = this.k, w = this.place(this.g.player.pos); if (w < k) return w ? this.abs(0, 3600, FLOOR + 90) : this.w(0, FRONT + 700, 90); return k > 1 ? this.abs(0, 5000, FLOOR + 90) : this.w(...[[-300, -5600], [0, 900]][k], 90); }
  mark() { const w = this.place(this.g.player.pos); if (w < this.k && !this.won) { if (w === 0 && this.doorT >= 0) return { pos: this.w(0, FRONT, 420), at: this.w(0, FRONT + 500, 90), text: 'Go inside' }; if (this.landed) return { pos: this.abs(0, 3300, FLOOR + 330), at: this.abs(0, 4000, FLOOR + 90), text: 'Go on the stage' }; } return this.budMark(); }
  panel() {
    { const E = this.foe; if (E) return { title: 'GOAL', text: 'The Siren', prog: '', frac: 1 - clamp(E.health / E.maxHealth, 0, 1), how: this.tipFor(E) }; if (this.show.fin) return null; }
    const w = this.place(this.g.player.pos); if (this.won) return null; if (w < this.k && w === 0) return { title: 'GOAL', text: 'Go into the theater', prog: '', frac: 0, how: '' }; if (w < this.k) return { title: 'GOAL', text: this.landed ? 'Go on the stage' : 'The shell is opening', prog: '', frac: 0, how: '' };
    const Q = this.budPanel(); if (Q && Q.text === 'Kill all enemies' && this.t - this.go1 < 34 && this.con.ready.length) Q.how = 'Shoot a glowing conch. It blows enemies away.'; return Q;
  }
  // ================================================================ things to shoot
  ready(T) { return T.conch !== undefined ? super.ready(T) && this.con.open(T) : super.ready(T); }
  broke(T, dir) { if (T.conch !== undefined) { T.hp = T.hp0; this.con.fire(T.conch); return; } super.broke(T, dir); }
  shot(from, dir, maxT, dmg = 0) { const T = super.shot(from, dir, maxT, dmg); if (T) return T; const q = this.aud.struck(from, dir, maxT + 40); if (!q) return null; this.g.fx.sparks(from.clone().addScaledVector(dir, q.t), dir.clone().negate(), [0.6, 0.95, 0.9], 4); if (this.host) this.aud.force(q.s); else this.ask(['up', q.s.i]); return null; }
  asked(a) { if (Array.isArray(a) && a[0] === 'up') { const s = this.aud.L[a[1] | 0]; if (s && this.aud.o.on(s.part)) this.aud.force(s); } }
  // ================================================================ where they come from: out of their seats while there is somebody in them, out of the water, out of the boxes
  spawnAt(fly, type) {
    this.pend = null; if (this.won) return null; const Ps = this.players(); if (!Ps.length || type === undefined) return null; const p = Ps[Math.floor(Math.random() * Ps.length)], w = Math.min(this.k, this.place(p)); if (w === 0 && this.t < HUSH + 0.7) return null; if (w === 1 && this.aud.hushed[1] === undefined) return null;
    if (!fly && w < 2) { const s = this.aud.pick(DATA.enemies[type].model, Ps, w); if (s) { this.pend = { s }; return this.abs(s.x, s.y, s.z + 60); } } if (Math.random() < 0.72) { const e = this.rim(p, Ps, w); if (e) { this.pend = e; return e.to.clone(); } } return null;
  }
  rim(p, Ps, w) {
    const [px, py] = this.loc(p), f = this.g.player, yw = f.yaw || 0, dx = -Math.sin(yw), dz = -Math.cos(yw); let best = null, bs = -1e9; if (w === 1 && this.landed) w = Math.random() < 0.5 ? 2 : 9; for (let i = 0; i < 22; i++) { const e = RIM[Math.floor(Math.random() * RIM.length)], [x, y] = e; if (e[4] !== w || (w === 1 && this.landed)) continue; const d = Math.hypot(x - px, y - py); if (d > 3600 || !Ps.every((q) => { const [a, b] = this.loc(q); return Math.hypot(a - x, b - y) > 780; })) continue; if (((x - px) * dx + (y - py) * dz) / d < -0.35 && d < 1700) continue; const s = -Math.abs(d - 1250) + rnd(0, 800); if (s > bs) { bs = s; best = e; } } if (!best) return null;
    const [x0, y0, nx, ny] = best; for (let i = 0; i < 6; i++) { const u = rnd(330, 620), v = rnd(-110, 110), x = x0 + nx * u - ny * v, y = y0 + ny * u + nx * v, to = this.w(x, y); to.y = this.g.zoneZ(to.x, to.z); if (this.D.openAt(to.x, to.z)) return { e: best, to }; } return null;
  }
  born(E) {
    const b = this.pend; this.pend = null; if (!b || E.isBoss || E.anchored) return; if (b.s) { if (b.s.box) this.fromBox(E, b.s); else this.aud.rise(E, b.s); return; } if (E.ai === 'Flyer' || E.ai === 'Brute') return; const [x, y, nx, ny] = b.e, a = this.abs(x - nx * 210, y - ny * 210, SEAZ - 130), t = b.to.clone(); t.y += E.half + 4; E.emerge = 0; E.collides = false; E.pos.copy(a); E.heldT = this.g.time + 1.3; E.grounded = false; stance(E, 'leap'); this.con.fly.push({ E, a, b: t, t: -0.4, T: 0.86, h: 430, end: 'land', u: V3(nx, 0, ny) }); this.cue('foam', [Math.round(x - nx * 210), Math.round(y - ny * 210)]);
  }
  // out of a box, over the rail of it and down among the benches
  fromBox(E, s) { const g = this.g, e = s.box; s.up = 1; this.cue('up', [s.i, E.id]); this.aud.dye(E, s); E.emerge = 0; E.collides = false; E.pos.set(s.X, s.Y + E.half, s.Z); let to = null; for (let i = 0; i < 12 && !to; i++) { const q = this.w(s.x - e * rnd(480, 1000), s.y + rnd(-420, 420)); if (this.D.openAt(q.x, q.z)) to = q; } if (!to) to = this.w(s.x - e * 520, s.y); to.y += E.half + 4; E.heldT = g.time + 1.4; stance(E, 'leap'); this.con.fly.push({ E, a: E.pos.clone(), b: to, t: -0.12, T: 0.95, h: 190, end: 'land', u: V3(-e, 0, 0) }); }
  foam(a) { if (!Array.isArray(a)) return; const p = this.abs(clamp(+a[0] || 0, -5e3, 5e3), clamp(+a[1] || 0, -12e3, 12e3), SEAZ); if (p.distanceToSquared(this.g.camera.position) < 2e7) this.foams.push({ p, t: 0 }); }
  foamTick(dt) { if (this.foams.length) this.foams = this.foams.filter((b) => { const t0 = b.t; b.t += dt; if (b.t < 0.4) { if (Math.random() < dt * 46) this.g.fx.add({ pos: V3(b.p.x + rnd(-60, 60), b.p.y + 8, b.p.z + rnd(-60, 60)), vel: V3(rnd(-30, 30), rnd(40, 170), rnd(-30, 30)), drag: 0.8, life: rnd(0.4, 0.8), size0: rnd(24, 48), size1: rnd(60, 110), c0: [...FOAM, 0.8], c1: [...FOAM, 0], tex: 'FX_Puff', mist: true }); } else if (t0 < 0.4) { splash(this.g, b.p, 1.3); this.loud('S_SeaLeap', b.p, 0.9, rnd(0.92, 1.1)); return false; } return true; }); }
  // ================================================================ what everyone is told
  extra() { return [this.won ? 3 : this.k, this.con.bits, this.aud.bits(), this.aud.hushed[1] !== undefined ? 1 : 0, this.show.open ? 1 : 0, this.show.fin ? 1 : 0]; }
  extraSync(a) { if (!Array.isArray(a)) return; this.con.sync(a[1] | 0); if (this.synced) return; this.synced = true; const k = a[0] | 0; this.aud.sync(a[2]); this.aud.hush(0, false); if (a[3]) this.aud.hush(1, false); if (k > 0) this.doors(false); if (k > 1) this.shell(false); if (a[4]) { this.show.burst(false); this.curTo = 1; } if (a[5]) { this.won = true; this.show.end(null, false); } }
  cued(kind, a) {
    if (this.con.cued(kind, a) || this.aud.cued(kind, a) || this.show.cued(kind, a)) return; if (kind === 'end') { this.won = true; const g = this.g; g.toSpawn = Math.min(g.toSpawn, g.spawned); this.show.end(a, true); return; } if (kind === 'gag') { if (Array.isArray(a)) { const p = this.w(+a[0] || 0, +a[1] || 0, 200); this.loud('S_MawHic', p, 1.8, 0.8); this.show.puff(p, 12, true); } return; } if (kind === 'cs') { if (Array.isArray(a)) this.con.sea(a); return; } if (kind === 'foam') { this.foam(a); return; } if (kind === 'hush') { this.hush(); return; }
    if (kind === 'door') { this.doors(true); if (this.host) this.reached(''); return; } if (kind === 'shell') { this.shell(true); if (this.host) this.reached(''); return; } super.cued(kind, a);
  }
  hush() { this.aud.hush(1); this.g.audio.play('S_StageHush', 1, 1); this.hushT = this.t; }
  doors(live) { if (this.k >= 1 || this.doorT >= 0) return; this.k = 1; this.go1 = this.t; this.doorT = live ? 0 : 9; this.shutA(); if (live) this.loud('S_StageDoor', this.w(0, FRONT, 300), 1.7, 1); }
  shell(live) { if (this.k >= 2 || this.shellT >= 0) return; if (this.g.audio.preload) this.g.audio.preload(['S_CurtainUp', 'S_SirAria', 'S_SirNote', 'S_SirBreath', 'S_SirFan', 'S_SirSpin', 'S_SirHa', 'S_SirCall', 'S_SirRise', 'S_WaveGo', 'S_WaveRoll', 'S_MoonRope', 'S_MoonSwing', 'S_LampOut', 'S_CaveBurst', 'S_MawRoar', 'S_MawSnap', 'S_MawOpen', 'S_MawSuck', 'S_MawStep', 'S_MawFlop', 'S_MawWhip', 'S_MawDrop', 'S_SirWail', 'S_SirHum']); this.k = 2; this.go1 = this.t; this.shellT = live ? 0 : 99; if (live) this.loud('S_ShellCreak', this.abs(0, HINGE[1], 1500), 2.2, 1); else { this.lay(1); this.down(false); this.footK = 1; } }
  // it lies: one can walk on it, and the edges of it hold
  down(live) {
    if (this.landed) return; this.landed = true; const g = this.g; for (const S of this.T_.slabs) S.on = true; this.T_.relay(); this.shutB(); this.openStage(); for (const d of this.boards) d.enabled = true; for (const d of this.pen) d.enabled = false; for (const e of [-1, 1]) { const add = (x, y) => { if (y > 4330) this.bar(x, y, 62, 62, BEDZ, 2300); }; for (let a = 0.60; a < 1.17; a += 0.026) { const r = P.rimAt(a) - 6; add(e * Math.sin(a) * r * P.VW / 2760, HINGE[1] - Math.cos(a) * r); } for (let r = P.rimAt(1.165); r > 700; r -= 95) add(e * Math.sin(1.165) * r * P.VW / 2760, HINGE[1] - Math.cos(1.165) * r); } for (let x = -2000; x < 2000; x += 200) this.bar(x + 100, CURTAIN, 104, 40, 0, 2300);
    if (!live) return; const at = this.abs(0, 4600, FLOOR); this.loud('S_ShellFall', at, 2.4, 1); g.shakeAt(this.w(0, 3300, 60), 620); for (let i = 0; i < 26; i++) { const e = i % 2 ? 1 : -1, a = 0.62 + (i >> 1) * 0.042, r = P.rimAt(a) + 130, p = this.abs(e * Math.sin(a) * r * P.VW / 2760, HINGE[1] - Math.cos(a) * r, SEAZ); splash(g, p, 3.2 + rnd(0, 1.2)); } for (let i = 0; i < 12; i++) { const x = -2300 + i * 418; g.fx.dust(this.w(x, pitY(x) - 100, 20), [0.80, 0.80, 0.84], 420); }
  }
  // ================================================================ every frame
  actorDraw() { this.aud.draw(); this.show.draw(); }
  run() { const E = this.foe; if (this.boss0 && (this.boss0.dead || this.boss0.remove) && !this.show.fin) { const b = this.boss0, [x, y] = this.loc(b.pos); this.cue('end', [Math.round(x), Math.round(y), Math.round((b.puppet && b.puppet.yaw3 !== undefined ? b.puppet.yaw3 : b.yaw) * 100) / 100]); } if (E) this.boss0 = E; }
  fallen() { const Q = this.g.player; if (Q.pos.y > this.abs(0, 0, SEAZ - 30).y || this.g.carry || Q.dead || Q.downed) return; const q = Q.safeAt, p = V3(Q.pos.x, this.abs(0, 0, SEAZ).y, Q.pos.z); splash(this.g, p, 1.6); this.g.audio.play('S_SeaSplash', 1, 1); if (q && this.place(q) <= this.k && (inside(...this.loc(q)) > 100 || (this.landed && stageLand(...this.loc(q))))) Q.pos.copy(q); else Q.pos.copy(this.w(...[[0, -7400], [0, 700], [0, 700]][Math.min(this.k, this.place(Q.pos))], 91)); Q.pos.y += 30; Q.vel.set(0, 0, 0); Q.grounded = false; }
  frame(dt) {
    const g = this.g, T = this.t, c = g.camera.position; if (this.host) this.count(); this.sea.tick(T, g.camera); if (this.aud.hushed[0] === undefined && T > HUSH) this.aud.hush(0); if (this.host && this.k >= 1 && this.aud.hushed[1] === undefined && this.players().some((p) => this.loc(p)[1] > FRONT + 260)) this.cue('hush'); this.con.frame(dt); this.aud.frame(dt); this.show.frame(dt); this.foamTick(dt); this.fallen();
    // she sings, behind the shell, till you are in the house
    { const on = this.aud.hushed[1] === undefined && !this.won, d = c.distanceTo(this.abs(0, 6000, 600)); g.audio.loop('S_SirenFar', on ? clamp(1.15 - d / 15500, 0.10, 1) * (this.doorT >= 0 ? 0.62 : 0.40) : 0); }
    if (this.doorT >= 0 && this.doorT < 4) { this.doorT += dt; const t = this.doorT - 0.25, k = clamp(t / 1.5, 0, 1), q = 1 - (1 - k) ** 2.4, b = t > 1.5 ? 0.05 * Math.exp(-(t - 1.5) * 4) * Math.sin((t - 1.5) * 15) : 0; for (const L of this.leaves) L.G.rotation.y = L.e * (2.98 * q - b) * 1; }
    if (this.shellT >= 0 && this.shellT < 60) { const t = (this.shellT += dt), u = clamp((t - CREAK) / FALL, 0, 1); if (t < CREAK) { const k = t / CREAK; this.lay(0.016 * k * k + 0.0022 * Math.sin(t * 38) * Math.sin(Math.PI * k)); } else if (u < 1) { this.lay(0.016 + 0.984 * (0.12 * u + 0.88 * u ** 3.1)); if (!this.fallS) { this.fallS = true; this.loud('S_ShellWind', this.abs(0, 5200, 1500), 1.9, 1); } } else { const q = t - LANDS; this.lay(1 - 0.006 * Math.exp(-q * 5) * Math.abs(Math.sin(q * 11))); if (!this.landed) this.down(true); if (t > LANDS + 1.2) { this.lay(1); this.shellT = 99; } } if (t > LANDS + 0.3) this.footTo = 1; }
    this.footK += ((this.landed ? 1 : 0) - this.footK) * Math.min(1, dt * 1.6); { const w = this.lightK ?? 1; this.foot.material.uniforms.uGlow.value = 0.04 + w * this.footK * (0.72 + 0.05 * Math.sin(T * 1.7)); this.lamps.material.uniforms.uGlow.value = 0.05 + w * (0.80 + 0.04 * Math.sin(T * 1.3)); } if (this.curK !== this.curTo) { const d = clamp(this.curTo - this.curK, -dt * 0.62, dt * 0.62); this.curtain(this.curK + d); } else if (this.curK < 0.5 && this.frm.visible) this.curtain(this.curK);
  }
}
const BEDZ = -700;
void OUT; void MID; void rimZ; void place; void DG;
addRules({ stage: { rule: ShellTheatre, name: 'The Shell Theater', line: 'Kill all enemies, then shoot the pearl.', goal: null, piece: ['The Siren', 'Step off the gold lane before she sings.'] } });
