// (NOTES 579) Granny's Garden: what happens there. The cabbages first; then the padlock on the vat. Drink, and you are a giant (giant.js): a turnip fills the gate, too big for anybody else, and you pull it up like a weed and throw
// it at them. Among the pumpkins there is a second vat, open to everybody. Her house sits across the way into the yard, chained by the ankle (hut.js): shoot the padlock, and it gets up and leaves. Behind it is Granny Gulp
// (boss_granny_ai.js), and when she has reached for the wrong bottle once too often, she is under her own ladle.
import * as THREE from 'three';
import { addRules, ease } from './rules.js';
import { Journey, V3, rnd, clamp } from './rules_journey.js';
import { Lock } from './locks.js';
import { Veg } from './veg.js';
import { Giants, BIG, AGAIN } from './giant.js';
import { Hut, T_GO } from './hut.js';
import { stance, defOf, grow } from './kin.js';
import { Granny, SIZE } from './boss_granny.js';
import * as P from './props_granny.js';
import * as BW from './props_bowl.js';
import { BOT } from './boss_granny.js';
import { thing } from './pickup3d.js';
import { lodPick } from './lod.js';
import { PATCH, FIELD, YARD, GATE1, HUT, WAY, VATS, STUMP, CROW, VEG, land, inYard } from './ch6_granny.js';

const AT = [0.32, 0.66], lerp = (a, b, t) => a + (b - a) * t, POT = [YARD[0] + Math.cos(62 / 57.2958) * 1500, YARD[1] + Math.sin(62 / 57.2958) * 1500];
// where they come over the fences, and which way in: [x, y, dx, dy, which garden]
const HOPS = (() => { const L = []; for (const [e, Y] of [[1, [-6640, -5330, -7850]], [-1, [-7700, -6120, -4500]]]) for (const y of Y) L.push([e * (PATCH[2] - 60), y, -e, 0, 0]); for (const x of [-1300, 1300]) L.push([x, PATCH[1] + 60, 0, 1, 0]); for (const [e, Y] of [[1, [-2550, -2150, -380]], [-1, [-2700, -1900, -330]]]) for (const y of Y) L.push([e * (FIELD[2] - 60), y, -e, 0, 1]); for (const x of [-1700, 1700]) L.push([x, FIELD[3] - 60, 0, -1, 1]); for (let i = 0; i < 10; i++) { const a = -0.9 + i * 0.55, c = Math.cos(a), s = Math.sin(a); L.push([YARD[0] + c * (YARD[2] - 60), YARD[1] + s * (YARD[2] - 60), -c, -s, 2]); } return L; })();
export class Garden extends Journey {
  build() {
    const g = this.g; this.off = this.off || []; this.credit = true; g.actorDraw = (B) => this.actorDraw(B); this.off.push(() => { g.actorDraw = null; if (this.her) this.her.undress(); }); this.k = 0; this.leg = 0; this.go1 = 0; this.veg = new Veg(this, VEG);
    this.gi = new Giants(this, { vats: VATS.map(([x, y], i) => [x, y, false, i]), veg: this.veg, land: (x, y, m) => this.may(x, y, m), posts: () => this.posts(), again: () => (this.leg === 1 ? 6 : AGAIN), pull: { at: () => (this.leg === 1 && !this.tn.go ? this.tn.at : null), go: () => this.gi.tell('pull', [this.gi.id()]) } }); this.off.push(() => this.gi.off());
    for (const [x, y] of VATS) { this.solid(x, y, 178, 178, 560, -40); this.nogo(x, y, 260); this.solid(x - P.VAT.r - 220, y + 12, 178, 18, 460, -20); }
    // ---- the turnip in the gate
    { const G = (this.tn = { G: this.group(GATE1[0], GATE1[1], 0, 0), t: 0, go: null, w: 0, wv: 0, at: this.w(...GATE1) }); G.G.position.y = this.gh(...GATE1) + 40; this.piece(P.turnip(), G.G); G.top = new THREE.Group(); G.top.position.y = 735; G.G.add(G.top); this.piece(P.turnipTop(), G.top).onBeforeRender = lodPick; this.mo = this.group(GATE1[0], GATE1[1], 0, 0); this.piece(P.mound(500), this.mo); this.shutT = [this.wall(GATE1[0], GATE1[1], 1240, 420, 1700)]; const o = this.shut(GATE1[0], GATE1[1], 620, 260); this.shutT.push(o); }
    // ---- the house, its feet out in front of it, and the chain on one of them
    this.hut = new Hut(this, { at: HUT, hop: [3950, 1000], sit: [2960, 4180], face: 1.36 }); { const G = (this.chain = new THREE.Group()); this.root.add(G); const a = this.hut.ankle.clone().add(V3(40, 100, -100)), b = this.w(STUMP[0] - 100, STUMP[1] + 60, 120), n = 10; this.links = []; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, p = a.clone().lerp(b, t); p.y = Math.max(this.T_.H(p.x, p.z) + 16, p.y - 150 * Math.sin(Math.PI * t)); const Q = new THREE.Group(); Q.position.copy(p); Q.rotation.set(i % 2 ? Math.PI / 2 : 0, Math.atan2(-(b.z - a.z), b.x - a.x), 0, 'YXZ'); this.piece(BW.link(), Q, 0, 0, 0, 0, 0.62); G.add(Q); this.links.push({ Q, v: V3(), w: rnd(-6, 6) }); } }
    this.shutH = [this.wall(HUT[0], HUT[1], WAY * 2 + 60, 1160, 2400), this.wall(-340, HUT[1] - 760, 210, 560, 220), this.wall(340, HUT[1] - 760, 210, 560, 220)]; { const o = this.shut(HUT[0], HUT[1], WAY + 40, 620); this.shutH.push(o); const q = this.shut(HUT[0], HUT[1] - 760, 520, 300); this.shutH.push(q); }
    // ---- the steps
    this.bud({ at: AT[0], as: Lock, s: 1.5, chains: 4, n: V3(0, 0, -1), p: this.w(VATS[0][0], VATS[0][1] - P.VAT.r - 34, 230), stand: this.w(VATS[0][0] + 150, VATS[0][1] - 580, 90), where: 'on the vat', then: 'Then shoot the padlock on the vat.', done: () => this.cue('open') });
    this.bud({ at: AT[1], as: Lock, s: 1.5, chains: 0, n: V3(0.25, 0, -1).normalize(), p: this.hut.ankle.clone().add(V3(30, 118, -150)), stand: this.w(560, HUT[1] - 1900, 90), ready: () => this.k >= 1, where: 'on the house', then: 'Then shoot the padlock on the house’s foot.', done: () => this.cue('hut') });
    this.after = 'Kill the rest of the enemies.';
  }
  nogo(x, y, r) { this.shut(x, y, r * 0.8, r * 0.8); }
  posts() { const L = [...VATS.map(([x, y]) => [x, y, 250]), [CROW[0], CROW[1], 60], [STUMP[0], STUMP[1], 110]]; if (!this.tn.go || this.tn.t < 0.9) L.push([GATE1[0], GATE1[1], 560]); return L; }
  // where a giant may go: the gardens that are open, not over the fences
  may(x, y, m) { if (!land(x, y, m)) { if (!(this.tn.open && Math.abs(x) < 430 && y > GATE1[1] - 700 && y < GATE1[1] + 700)) return false; } if (!this.tn.open && y > GATE1[1] - 380) return false; if (!this.hut.gone && y > HUT[1] - 1250) return false; return true; }

  // ================================================================ where people are: 0 the cabbages, 1 the pumpkins, 2 the yard
  place(p) { const [x, y] = this.loc(p); return y > HUT[1] + 420 ? 2 : y > GATE1[1] + 40 ? 1 : 0; void x; }
  crossed() { return this.players().some((p) => this.place(p) >= this.k); }
  // how far in they are wanted by now: past the gate once the turnip is out, in the yard once the house has left
  get wantK() { return this.leg === 1 && this.tn.open ? 1 : this.k === 1 && this.cross ? 2 : this.k; }
  afar() { return !this.crossed() || this.leg === 1; }
  spawnD() { return 2100; }
  endReady() { return this.k === 2 && this.players().some((p) => this.place(p) === 2); }
  behind() { return this.place(this.g.player.pos) < this.k; }
  holdOpen() { return this.fin && this.fin.t < 7.5 ? 'The portal home opens in a moment.' : ''; }
  get foe() { const Q = this.g.boss; return Q && !Q.dead && !Q.remove && Q.boss && Q.boss.art === 'Granny' ? Q : null; }
  get yard() { return [YARD[0] - YARD[2], YARD[1] - YARD[2], YARD[0] + YARD[2], YARD[1] + YARD[2]]; }
  bossIn() { return this.w(YARD[0], YARD[1] + 500); }
  round_() { const p = this.w(YARD[0], YARD[1]); return [p.x, p.z, YARD[2] - 90]; }
  perch() { return this.w(YARD[0] + 1700, YARD[1] + 2500, 1150); }        // where she comes from: over the maize
  // whoever she calls comes over the fence; big: he has had some of the brew
  hopIn(p, big) {
    const g = this.g, [px, py] = this.loc(p), L = HOPS.filter((q) => q[4] === 2 && Math.hypot(q[0] - px, q[1] - py) > 700).sort((a, b) => Math.hypot(a[0] - px, a[1] - py) - Math.hypot(b[0] - px, b[1] - py)).slice(0, 5), h = L[Math.floor(Math.random() * L.length)]; if (!h) return; const u = rnd(-240, 240), at = this.w(h[0] + h[2] * 210 - h[3] * u, h[1] + h[3] * 210 + h[2] * u);
    const E = g.spawnEnemy(defOf(big ? 'Basher' : Math.random() < 0.7 ? 'Nipper' : 'Slinger'), at.clone().add(V3(0, 130, 0)), false, -1, 1, 0.8, 0, false); if (!E) return; this.pend = { at, h, T: rnd(0.66, 0.82) }; this.born(E); if (big) grow(E);
  }
  bot() {
    const k = this.k, Q = this.g.player, p = Q.pos, w = this.place(p), M = this.gi.me; if (this.leg === 1 && !this.tn.open) { if (M && M.s > BIG * 0.9) { const q = this.w(0, GATE1[1] - 760); M.p.x = q.x; M.p.z = q.z; if (this.gi.pick() && this.gi.what === 'pull') this.gi.used(Q); return this.w(0, GATE1[1] - 760, 700); } if (!M && this.gi.pick()) this.gi.used(Q); return this.w(VATS[0][0], VATS[0][1] - 330, 90); }
    if (M && M.has && M.hasT > 0.8) this.gi.used(Q); if (w < this.wantK) return w === 0 ? this.w(0, GATE1[1] + 500, 90) : this.w(0, HUT[1] + 900, 90); return this.w(...[[200, -6500], [0, -2300], [0, 3300]][k], 90);
  }
  mark() {
    const w = this.place(this.g.player.pos), M = this.gi.me; if (this.leg === 1 && !this.tn.open) { if (M) return M.has ? null : { pos: this.w(0, GATE1[1], 1250), at: this.w(0, GATE1[1] - 760, 90), text: 'Pull up the turnip' }; return this.gi.cd > 0 && this.gi.them.size ? null : { pos: this.gi.V[0].at.clone().add(V3(0, 420, 0)), at: this.gi.V[0].at, text: 'Drink the brew' }; }
    if (w < this.wantK) return w === 0 ? { pos: this.w(0, GATE1[1], 420), at: this.w(0, GATE1[1] + 300, 90), text: 'Go through the gate' } : { pos: this.w(0, HUT[1], 420), at: this.w(0, HUT[1] + 700, 90), text: 'Go into the yard' }; return this.budMark();
  }
  panel() {
    const w = this.place(this.g.player.pos), E = this.foe, M = this.gi.me; if (this.leg === 1 && !this.tn.open) { if (M) return { title: 'GOAL', text: 'Pull up the turnip', prog: '', frac: 0, how: 'Go up to it and press F. Then throw it at them.' }; return this.gi.them.size ? { title: 'GOAL', text: 'The giant pulls up the turnip', prog: '', frac: 0, how: '' } : { title: 'GOAL', text: 'Drink the brew in the vat', prog: '', frac: 0, how: 'It makes you a giant for 16 seconds.' }; }
    if (w < this.wantK) return { title: 'GOAL', text: w === 0 ? 'Go through the gate' : 'Go into the yard', prog: '', frac: 0, how: w === 0 && M && M.has ? 'Press F to throw the turnip.' : '' }; if (E) return { title: 'GOAL', text: 'Granny Gulp', prog: '', frac: 1 - clamp(E.health / E.maxHealth, 0, 1), how: this.tipFor(E) }; if (this.fin) return null;
    const Q = this.budPanel(); if (Q && Q.text === 'Kill all enemies' && this.t - this.go1 < 30) Q.how = [Q.how, 'Anyone can drink from this vat. A giant can throw pumpkins.', Q.how][this.k] || Q.how; return Q;
  }
  tipFor(E) { const n = E.act ? E.act.n : '', q = { burp: 'Stay out of the green cloud.', bounce: 'She lands on the marks. Keep moving.', hic: 'The flames go where she looks. Step aside.', stilts: 'Watch the marks on the ground, not her.' }[n] || ''; if (q) { this.tip = q; this.tipAt = this.t; } return this.foeT > 90 ? '' : this.tip && this.t - this.tipAt < 4 ? this.tip : this.foeT < 14 ? 'The color of the bottle shows what comes next.' : ''; }

  // ================================================================ the horde: over the fences, and out of the ground
  spawnAt(fly) {
    if (fly || this.won) return null; const Ps = this.players(); if (!Ps.length) return null; const p = Ps[Math.floor(Math.random() * Ps.length)], [px, py] = this.loc(p), w = Math.min(this.place(p), this.k), far = (x, y, d) => Ps.every((q) => { const [a, b] = this.loc(q); return Math.hypot(a - x, b - y) > d; });
    if (Math.random() < 0.62) { const L = HOPS.filter(([x, y, , , k]) => k === w && Math.hypot(x - px, y - py) < 3300 && far(x, y, 760)); if (L.length) { const h = L[Math.floor(Math.random() * L.length)], u = rnd(-260, 260), x = h[0] + h[2] * 190 - h[3] * u, y = h[1] + h[3] * 190 + h[2] * u, q = this.w(x, y); if (this.D.openAt(q.x, q.z)) { if (this.t > (this.hpT || 0)) { this.hpT = this.t + rnd(0.15, 0.5); this.pend = { at: q, h, T: rnd(0.62, 0.82) }; } return q; } } }
    return null;
  }
  // over the fence with a hand on it, out of the maize
  born(E) {
    const b = this.pend; this.pend = null; if (!b || E.ai === 'Flyer' || E.anchored || E.isBoss || E.radius > 80 || (E.def && ['Lump', 'Doorman', 'TallFella', 'Digger'].includes(E.def.model))) return; const g = this.g, h = b.h, a = this.w(...this.loc(b.at)), gr = b.at.clone(); a.x -= h[2] * 470; a.z -= h[3] * 470; a.y += 150; gr.y = g.zoneZ(gr.x, gr.z); E.emerge = 0; E.pos.copy(a); E.heldT = g.time + b.T + 0.05; E.collides = false; E.flung = { t: 0, T: b.T, a, b: gr.add(V3(0, E.half + 4, 0)), H: null }; stance(E, 'toss');
    const q = a.clone(); if (g.camera.position.distanceTo(q) < 4200) { this.loud('S_MaizeRustle', q, 0.7, rnd(0.9, 1.12)); for (let i = 0; i < 4; i++) g.fx.add({ pos: q.clone().add(V3(rnd(-60, 60), rnd(120, 420), rnd(-60, 60))), vel: V3(rnd(-160, 160), rnd(40, 260), rnd(-160, 160)), gravity: 420, drag: 0.8, life: rnd(0.7, 1.3), size0: rnd(18, 34), size1: rnd(12, 20), c0: [0.52, 0.74, 0.30, 1], c1: [0.44, 0.62, 0.24, 0], tex: 'FX_Shard' }); }
  }

  // ================================================================ what everyone is told
  extra() { return [this.fin ? 3 : this.k, this.leg]; }
  extraSync(a) { if (!Array.isArray(a) || this.synced) return; this.synced = true; const k = a[0] | 0; if ((a[1] | 0) === 1 || k > 0) this.open1(false); if (k > 0) { this.pulled('', false); this.over(false); } if (k > 1) this.hutGo(false); if (k > 2) this.end(null, false); }
  asked(a) { if (!Array.isArray(a)) return; if (a[0] === 'pull') { if (!this.tn.go) this.cue('pull', a.slice(1)); return; } this.gi.asked(a); }
  cued(kind, a) {
    if (this.gi && this.gi.cued(kind, a)) return; if (kind === 'open') { this.open1(true); return; } if (kind === 'pull') { this.pulled(String((a || [])[0] || ''), true); return; } if (kind === 'over') { this.over(true); if (this.host) this.reached(''); return; } if (kind === 'hut') { this.hutGo(true); return; } if (kind === 'yard') { if (this.k < 2) { this.k = 2; this.go1 = this.t; if (this.host) this.reached(''); } return; } if (kind === 'end') { this.end(a, true); return; } super.cued(kind, a);
  }
  open1(live) { if (this.leg || this.k) return; this.leg = 1; this.gi.open(0, live); }
  // the turnip: it gives, it comes, and he has it
  pulled(id, live) { const T = this.tn; if (T.go) return; T.go = id || 'x'; T.t = live ? 0 : 99; if (live) this.loud('S_TurnipStrain', T.at, 1.6, 1); else { T.open = true; T.G.visible = false; for (const f of this.shutT) f(); this.shutT = []; } }
  over() { if (this.k > 0) return; this.k = 1; this.leg = 0; this.go1 = this.t; this.gi.open(1, true); }
  hutGo(live) { if (this.hut.st !== 'sit') return; this.hut.go(live); if (!live) { this.k = 2; this.crossH(); this.chain.visible = false; } }
  crossH() { if (this.cross) return; this.cross = true; for (const f of this.shutH) f(); this.shutH = []; }
  turnipTick(dt) {
    const T = this.tn, g = this.g; if (!T.go) { const p = g.player.pos, d = Math.hypot(p.x - T.at.x, p.z - T.at.z); T.top.rotation.z = 0.02 * Math.sin(this.t * 1.1); T.top.rotation.x = 0.02 * Math.sin(this.t * 0.9 + 1); void d; return; } if (T.t > 20) return; const t0 = T.t, t = (T.t += dt), past = (x) => t0 < x && t >= x, own = T.go === this.gi.id() || (T.go === 'me' && !g.net.active), M = own ? this.gi.me : this.gi.them.get(T.go), base = this.gh(...GATE1) + 40;
    if (t < 0.55) { const k = t / 0.55; T.G.position.y = base + 60 * k; T.G.rotation.z = 0.06 * Math.sin(t * 34) * k; T.G.rotation.x = 0.05 * Math.sin(t * 27) * k; if (Math.random() < dt * 40) this.chips(T.at.clone().add(V3(rnd(-460, 460), 60, rnd(-300, 300))), 1, [[0.40, 0.26, 0.17], [0.30, 0.19, 0.12]], 420, 34); return; }
    if (past(0.55)) { this.loud('S_TurnipPop', T.at, 1.9, 1); g.shakeAt(T.at, 1300); g.fx.dust(T.at.clone().add(V3(0, 60, 0)), [0.44, 0.30, 0.19], 820); this.chips(T.at.clone().add(V3(0, 80, 0)), 30, [[0.40, 0.26, 0.17], [0.30, 0.19, 0.12], [0.46, 0.62, 0.26]], 900, 46); T.open = true; for (const f of this.shutT) f(); this.shutT = []; this.mo.scale.setScalar(1.04); T.rx = T.G.rotation.x; }
    // up out of the ground to whoever pulls it, over his head, and into his hands
    const u = clamp((t - 0.55) / 0.55, 0, 1), P0 = M && M.p ? M.p : null; if (!P0 || t > 1.2) { if (!T.has) { T.has = true; T.G.visible = false; if (M) { M.has = { k: 9 }; M.hasT = 0.4; } } T.t = 21; return; }
    const f = V3(P0.x - T.at.x, 0, P0.z - T.at.z), l = f.length() || 1; f.divideScalar(l); T.G.position.set(lerp(T.at.x, P0.x - f.x * 560, ease(u)), lerp(base + 60, P0.y + 330, ease(u)) + 420 * Math.sin(Math.PI * u), lerp(T.at.z, P0.z - f.z * 560, ease(u))); T.G.rotation.set(0.5 * Math.sin(Math.PI * u), 0.6 * u, 0.7 * Math.sin(Math.PI * u * 0.8)); void T.rx;
  }
  chainTick(dt) { if (!this.chain.visible || this.hut.st === 'sit') return; const t = this.hut.t; if (this.hut.st !== 'go' || t > 3) { this.chain.visible = false; return; } if (!this.chF && t > T_GO.up) { this.chF = true; this.loud('S_HutChain', this.links[4].Q.position, 1.2, 1); for (const [i, q] of this.links.entries()) q.v.set(rnd(-160, 160), rnd(260, 620) * (1 - i / 14), rnd(-160, 160)); } if (this.chF) for (const q of this.links) { q.v.y -= 1500 * dt; q.Q.position.addScaledVector(q.v, dt); const y = this.T_.H(q.Q.position.x, q.Q.position.z) + 14; if (q.Q.position.y < y) { q.Q.position.y = y; q.v.multiplyScalar(0.3); q.v.y = 0; } q.Q.rotation.z += q.w * dt * Math.min(1, q.v.length() / 90); } }

  // ================================================================ the host's part
  run(dt) {
    void dt; const E = this.foe; if (this.boss0 && (this.boss0.dead || this.boss0.remove) && !this.fin) { const b = this.boss0, [x, y] = this.loc(b.pos); this.cue('end', [Math.round(x), Math.round(y), Math.round((b.puppet && b.puppet.yaw3 !== undefined ? b.puppet.yaw3 : b.yaw) * 100) / 100]); } if (E) this.boss0 = E;
    if (this.k === 0 && this.tn.open && this.players().some((p) => this.place(p) === 1)) this.cue('over'); if (this.k === 1 && this.cross && this.players().some((p) => this.place(p) === 2)) this.cue('yard');
  }
  end(a, live) { if (this.fin) return; this.fin = { t: live ? 0 : 99, a }; if (!live) return; this.won = true; this.g.toSpawn = Math.min(this.g.toSpawn, this.g.spawned); this.g.hazards.list.forEach((H) => { if (H.kind === 'Marker') H.age = H.life + 1; });
    const E = this.boss0 || (this.g.boss && this.g.boss.boss && this.g.boss.boss.art === 'Granny' ? this.g.boss : null), F = this.fin; a = a || [0, YARD[1], 0]; const p = this.w(+a[0] || 0, +a[1] || 0), [cx, cz, r] = this.round_(), x = p.x - cx, z = p.z - cz, l = Math.hypot(x, z); if (l > r - 260) { p.x = cx + x / l * (r - 260); p.z = cz + z / l * (r - 260); p.y = this.T_.H(p.x, p.z); }
    this.lb = { time: 0, hurtT: 0, feet: p, yaw3: +a[2] || 0, baseScale: SIZE }; this.her = new Granny(this.lb); this.her.floor = (X_, Z_) => this.T_.H(X_, Z_); if (E && E.puppet) { const q = E.puppet.actor; if (q && q.show) q.show(false); if (q) q.quiet = true; E.puppet.visible = false; E.remove = true; this.lb.up = clamp((E.puppet.feet ? E.puppet.feet.y : p.y) - p.y, 0, 700); } this.lb.vy = 0; this.loud('S_GraYell', p, 1.4, 1.1); void F; }
  // one more bottle will put her right. It is not the one she thinks it is
  finTick(dt) {
    const F = this.fin; if (!F || F.t > 40) return; const h = this.her, b = this.lb, g = this.g, t0 = F.t, t = (F.t += dt), past = (x) => t0 < x && t >= x; if (!h) return; b.time += dt; b.hurtT = Math.max(0, b.hurtT - dt * 3); if (past(0.02)) b.hurtT = 1; const gy = this.T_.H(b.feet.x, b.feet.z), Ps = this.players(), n = Ps.length ? Ps.reduce((q, w) => (q.distanceTo(b.feet) < w.distanceTo(b.feet) ? q : w)) : null;
    if (b.up > 0) { b.vy -= 2600 * dt; b.up = Math.max(0, b.up + b.vy * dt); if (b.up === 0) { this.loud('S_GraLand', b.feet, 1.2, 1); g.fx.dust(b.feet, [0.62, 0.46, 0.30], 260); } } b.feet.y = gy + b.up; if (n && t < 5.2) { const w = Math.atan2(n.x - b.feet.x, n.z - b.feet.z), q = Math.atan2(Math.sin(w - b.yaw3), Math.cos(w - b.yaw3)); b.yaw3 += clamp(q, -2.4 * dt, 2.4 * dt); } h.look = n; h.gaze = undefined;
    // 0 struck; 0.55 the pink one; 1.6 down it goes; 2.0 she looks at the bottle; 3.0 at you; 3.3 pop, and pop, and pop
    const T1 = 0.55, T2 = 1.62, T3 = 3.35, T4 = 5.0; h.own = t < T1 ? ['flinch', t] : t < T2 ? ['gulp', (t - T1) * 1.02, 0, 0, 'W'] : t < T3 + 0.5 ? ['oops', t - T2, 0, 0, 'W'] : t < T4 ? ['peer', (t - T3 - 0.5) * 1.3] : null; if (past(T1 + 0.25)) this.loud('S_GraGulp', b.feet, 1.2, 1.1); if (past(T2 + 0.55)) this.loud('S_GraTummy', b.feet, 1.2, 1.3); if (past(T2 + 1.1)) this.loud('S_GraOops', b.feet, 1.4, 1);
    const POPS = [[T3, 1.0], [T3 + 0.28, 0.62], [T3 + 0.52, 0.34], [T3 + 0.72, 0.17]]; { let s = SIZE; for (const [i, [x, k]] of POPS.entries()) { const from = i ? POPS[i - 1][1] : 1, u = clamp((t - x) / 0.12, 0, 1), to = [0.62, 0.34, 0.17, 0.115][i]; if (u > 0) s = SIZE * (from + (to - from) * u * (2 - u)) * (1 + 0.12 * Math.sin(Math.PI * u)); if (i === 0 && u > 0) s = SIZE * (1 + (to - 1) * u * (2 - u)); if (past(x)) { this.loud('S_GraShrink', b.feet, 1.3, 1 + 0.22 * i); const c = b.feet.clone().add(V3(0, 150 * k, 0)); for (let j = 0; j < 9; j++) { const a = j * 0.7; g.fx.add({ pos: c.clone(), vel: V3(Math.cos(a) * 300 * k, rnd(20, 220) * k, Math.sin(a) * 300 * k), drag: 3, life: rnd(0.4, 0.7), size0: 90 * k, size1: 230 * k, c0: [1, 0.78, 0.88, 0.7], c1: [1, 0.86, 0.94, 0], tex: 'FX_Puff', mist: true }); } } void k; } b.baseScale = s; }
    if (past(T3)) { const o = thing('brewW'); o.scale.setScalar(BOT * SIZE); o.position.copy(h.spot('hand')); this.root.add(o); F.bot = { o, v: 0, w: 0 }; } if (t >= T3) h.own = h.own && h.own[4] ? [h.own[0], h.own[1]] : h.own; if (F.bot) { const q = F.bot, y = this.T_.H(q.o.position.x, q.o.position.z) + 20; q.v -= 1700 * dt; q.o.position.y += q.v * dt; if (q.o.position.y < y) { q.o.position.y = y; if (q.v < -200) this.loud('S_BottleClink', q.o.position, 0.9, 1); q.v *= -0.3; q.w = Math.min(1.5708, q.w + 0.5); } q.o.rotation.z += (q.w - q.o.rotation.z) * Math.min(1, dt * 9); }
    if (past(T4 - 0.55)) this.loud('S_GraSqueak', b.feet, 1.3, 1);
    // and off she goes, as fast as shoes that size will take her, under the fence
    if (t >= T4) { if (!F.go) { const c = this.w(YARD[0], YARD[1]), a = n ? Math.atan2(b.feet.x - n.x, b.feet.z - n.z) : 0; let best = null, bd = 1e18; for (let i = 0; i < 24; i++) { const g_ = i * 0.2618, x = c.x + Math.sin(g_) * (YARD[2] + 420), z = c.z + Math.cos(g_) * (YARD[2] + 420), d = Math.hypot(x - b.feet.x, z - b.feet.z) + 900 * Math.abs(Math.atan2(Math.sin(g_ - a), Math.cos(g_ - a))); if (d < bd && Math.abs(Math.sin(g_)) + Math.max(0, Math.cos(g_)) > 0.35) { bd = d; best = V3(x, 0, z); } } F.go = best || V3(c.x, 0, c.z + YARD[2] + 420); } h.gaze = null; const dx = F.go.x - b.feet.x, dz = F.go.z - b.feet.z, d = Math.hypot(dx, dz); if (d > 40) { const v = Math.min(760, 200 + (t - T4) * 900), w = Math.atan2(dx, dz) + 0.35 * Math.sin(t * 6); const q = Math.atan2(Math.sin(w - b.yaw3), Math.cos(w - b.yaw3)); b.yaw3 += clamp(q, -9 * dt, 9 * dt); b.feet.x += Math.sin(b.yaw3) * v * dt; b.feet.z += Math.cos(b.yaw3) * v * dt; if ((F.pf = (F.pf || 0) - dt) <= 0) { F.pf = 0.09; g.fx.add({ pos: b.feet.clone().add(V3(0, 10, 0)), vel: V3(rnd(-20, 20), 40, rnd(-20, 20)), drag: 1, life: 0.5, size0: 16, size1: 44, c0: [0.72, 0.56, 0.38, 0.5], c1: [0.72, 0.56, 0.38, 0], tex: 'FX_Puff', mist: true }); } if ((F.sq = (F.sq || 0) - dt) <= 0) { F.sq = 0.9; this.loud('S_GraSqueak', b.feet, 0.9, rnd(0.95, 1.15)); } } else F.off = true; }
    h.tick(dt); if (h.K) h.K.visible = true;
  }
  actorDraw() { const F = this.fin, h = this.her; if (!F || !h || F.off || F.t > 30) { if (h) h.show(false); return; } h.wear(this.g.scene, null, { lod: 0, flash: this.lb.hurtT > 0.7 ? 0.5 : 0 }); }

  // ================================================================ every frame
  frame(dt) {
    if (this.host) this.count(); this.foeT = this.foe ? (this.foeT || 0) + dt : 0; this.veg.tick(dt); this.gi.frame(dt); this.turnipTick(dt); this.hut.tick(dt); this.chainTick(dt); if (this.hut.gone) this.crossH(); if (this.fin && this.finTick) this.finTick(dt);
  }
}
void inYard;
addRules({ granny: { rule: Garden, name: 'Granny\u2019s Garden', line: 'Kill all enemies, then shoot the padlock.', goal: null, piece: ['Granny Gulp', 'The goblins\u2019 witch. Everything she drinks makes some of her bigger.'] } });
