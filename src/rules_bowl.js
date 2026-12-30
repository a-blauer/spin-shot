// (NOTES 578) The Bowl: what happens there. You are tonight's show. Under the stands first; then the padlock on the king's teeth, up they go, and out you walk through his mouth into the ring, with nine hundred goblins
// round it (stands.js) and a troll on a chain in the middle (tiny_ai.js). He hits whatever is nearest. The crowd throws things: rounds, grenades, and his dinner, and a leg of meat can be kicked: he goes after it, and
// whoever stands where it lands has had it. When enough of them are down he has had enough too: he sits, and there is the padlock on his collar. Shoot it. He knows who that was. He goes out by the king's gate
// without opening it, everybody leaves, and the rest of it, up at the king's chair, you do together. At the end he holds the last gate up for you.
import * as THREE from 'three';
import { addRules } from './rules.js';
import { Journey, V3, rnd, clamp } from './rules_journey.js';
import { Lock } from './locks.js';
import { Crowd } from './stands.js';
import { Tiny, ACTS, SZ } from './tiny_ai.js';
import { CHEST } from './tiny.js';
import { defOf, stance } from './kin.js';
import { toonMaterial, G as UNI } from './render.js';
import { flames } from './village_camp.js';
import * as P from './props_bowl.js';
import * as B from './props_gob.js';
import { MOUTH, KGATE, OUTG, HATCHES, FIRES, CAGES, TENTS, RING, FLOOR, HZ, STAIR, TERR, GONG, angOf, polar, gap } from './ch6_bowl.js';

const DG = 57.2958, AT = [0.24, 0.70], WOOD = [[0.54, 0.38, 0.25], [0.44, 0.30, 0.20], [0.80, 0.68, 0.48]], lerp = (a, b, t) => a + (b - a) * t, ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const SEATS = (() => { const L = []; let sd = 7; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; for (let i = 0; i < 30; i++) { if (gap(i)) continue; for (let q = 0; q < P.ROWS; q++) { const R = P.rowR(q) + 95, n = Math.floor(R * P.SEG / DG / 104); for (let j = 0; j < n; j++) { if (r() > 0.86) continue; const a = angOf(i) + ((j + 0.5) / n - 0.5) * P.SEG / DG + (r() - 0.5) * 0.008, d = R + (r() - 0.4) * 110; L.push([Math.cos(a) * d, Math.sin(a) * d, P.rowZ(q) + 9, q]); } } } return L; })();
// what a digit is made of: which of its seven bones, top, upper left, upper right, middle, lower left, lower right, bottom
const SEVEN = ['1110111', '0010010', '1011101', '1011011', '0111010', '1101011', '1101111', '1010010', '1111111', '1111011'];
const DB = [[0, 92, 0], [54, 46, 1], [-54, 46, 1], [0, 0, 0], [54, -46, 1], [-54, -46, 1], [0, -92, 0]];
export class Bowl extends Journey {
  build() {
    const g = this.g; this.off = this.off || []; this.credit = true; this.k = 0; this.go1 = 0; this.fires = []; this.moon0 = UNI.moon.value.clone(); this.off.push(() => { UNI.moon.value.copy(this.moon0); }); UNI.moon.value.set(-0.42, 0.50, 0.76, 1);
    // ---- the teeth; the king's gate; the last gate
    { const G = (this.tg = this.group(MOUTH[0], MOUTH[1], 0, 180)); G.position.y = this.abs(0, 0, -4).y; this.piece(P.teeth(), G); this.ty = 0; this.tv = 0; this.shutM = this.wall(0, MOUTH[1] - 40, 940, 90, 700); }
    { const y = KGATE[1] + 10; this.leaf = [-1, 1].map((e) => { const G = this.group(e * (P.KG.w + 2), y, 0, 0); G.position.y = this.abs(0, 0, -4).y; this.piece(P.leaf_(-e), G); return { G, e, st: 0, v: V3(), w: V3(), t: 0 }; }); this.stub = [-1, 1].map((e) => { const G = this.group(e * (P.KG.w + 2), y, 0, 0); G.position.y = this.abs(0, 0, -4).y; this.piece(P.splinter(-e), G); G.visible = false; return G; }); this.shutK = this.wall(0, y, 1540, 110, 1800); }
    { const G = (this.og = this.group(OUTG[0], OUTG[1], 0, 0)); this.og0 = G.position.y; this.piece(P.grate(), G); this.lift = 0; this.shutO = this.wall(0, OUTG[1], 1000, 90, 1500); }
    // ---- the board: how many of them there were
    { const G = (this.bd = this.group(KGATE[0], KGATE[1] - 6, 0, 0)); G.position.y = this.abs(0, 0, P.KG.h + 330).y; this.piece(P.board(), G); this.dig = new THREE.InstancedMesh(this.geo(P.digitBone()), toonMaterial({ vcol: true, instanced: true, glow: 0.12 }), 28); this.dig.frustumCulled = false; this.dig.userData.noShadow = true; G.add(this.dig); this.own.push(this.dig.material); this.score_ = -1; }
    // ---- who has come to see it
    this.stands = new Crowd(this, SEATS, this.A.c[0], this.A.c[1]); this.off.push(() => this.stands.off()); this.stands.base = 0.30;
    // ---- Tiny; what hangs on his collar
    this.tiny = new Tiny(this, 0, 560); this.tiny.yaw = Math.PI; g.actorDraw = (b) => this.tiny.draw(b); this.off.push(() => { g.actorDraw = null; this.tiny.off(); }); this.neck = new THREE.Group(); this.root.add(this.neck);
    // ---- his dinner, and what else they throw
    this.meats = []; this.meatN = 0; this.meatT = 4; this.gifts = []; this.giftK = 0; this.nearM = null; this.use = { type: 'Quest', pos: V3(), useRadius: 250, enabled: true, near: null, isUsable: () => !!this.pickMeat(), prompt: () => '[F] Kick the meat', q: { usable: () => !!this.pickMeat(), prompt: () => '', use: (Q) => this.kick(Q) } }; g.mech.objs.push(this.use); this.off.push(() => { const L = g.mech.objs, i = L.indexOf(this.use); if (i >= 0) L.splice(i, 1); if (g.player.focus === this.use) g.player.focus = null; });
    // ---- the steps
    this.bud({ at: AT[0], as: Lock, s: 1.9, chains: 3, n: V3(0, 0, -1), p: this.abs(0, -3000, 258), stand: this.w(0, -4050, 90), where: 'on the gate', then: 'Then shoot the padlock on the gate.', done: () => this.cue('open') });
    this.bud({ at: AT[1], as: Lock, s: 1.45, chains: 4, n: V3(0, 0, 1), p: V3(0, 0, 0), on: this.neck, ready: () => this.k >= 1 && this.sat > 0.8, wait: () => ({ text: 'The troll is tired', how: 'He’s sitting down.' }), where: 'on the troll’s collar', then: 'Then free the troll.', done: () => this.cue('free') });
    this.after = 'Kill the rest of the enemies.'; this.sat = 0;
  }
  geo(pair) { return this.piece(pair, new THREE.Group()).geometry; }
  // ================================================================ where people are: 0 under the stands, 1 the ring, 2 the steps and what is at the top of them
  place(p) { const y = this.loc(p)[1]; return y > KGATE[1] + 60 ? 2 : y > MOUTH[1] - 60 ? 1 : 0; }
  crossed() { return this.players().some((p) => this.place(p) >= this.k); }
  afar() { return !this.crossed() || (this.fr_ && this.fr_.t < 9); }
  spawnD() { return 2300; }
  endReady() { return this.k === 2 && this.players().some((p) => this.loc(p)[1] > STAIR[2] - 200); }
  behind() { return this.place(this.g.player.pos) < this.k; }
  holdOpen() { return this.lift < 0.95 ? 'The troll will open the gate for you.' : ''; }
  bot() { const k = this.k, p = this.g.player.pos, w = this.place(p); if (w < k) return k === 1 ? this.w(0, -1700, 90) : this.w(0, w === 0 ? -1700 : 4900, 90); const t = this.t * 0.16; return k === 1 ? this.w(Math.cos(t) * 1900, Math.sin(t) * 1900, 90) : this.w(...[[0, -5400], [0, 0], [0, 6300]][k], 90); }
  mark() {
    const P0 = this.g.player, w = this.place(P0.pos); if (w < this.k) { if (w === 0) return { pos: this.w(0, MOUTH[1], 560), at: this.w(0, MOUTH[1] + 300, 90), text: 'Into the ring' }; return { pos: this.w(0, KGATE[1], 700), at: this.w(0, KGATE[1] + 500, 90), text: this.fr_ && this.fr_.t < 12 ? 'Follow the troll' : 'Up the stairs' }; }
    return this.budMark();
  }
  panel() {
    const w = this.place(this.g.player.pos); if (w < this.k) return { title: 'GOAL', text: w === 0 ? 'Go into the ring' : 'Go up the stairs', prog: '', frac: 0, how: w === 0 ? '' : 'The troll is on your side now.' }; if (this.fr_ && this.k < 2) return { title: 'GOAL', text: 'The troll is free', prog: '', frac: 1, how: '' };
    const Q = this.budPanel(); if (Q && Q.text === 'Kill all enemies' && this.k === 1) Q.how = this.t - this.go1 < 14 ? 'The troll hits anyone who gets close. Goblins too.' : this.t - this.go1 < 34 ? 'Kick the meat at goblins and the troll goes after it.' : Q.how; if (Q && Q.text === 'Kill all enemies' && this.k === 2 && this.t - this.go1 < 16) Q.how = 'The troll fights on your side now.'; return Q;
  }
  // what a blow of his does to you: as much as one of the ordinary ones, and more (tiny_ai.js says how much more)
  blow() { if (this.t - (this.blT || -9) > 2) { this.blT = this.t; for (const E of this.g.enemies) if (!E.dead && !E.isBoss && !E.elite && !E.champion && E.attackDamage > 0 && ['Basher', 'Nipper', 'Slicer'].includes(E.def.model)) { this.blV = E.attackDamage; break; } } return this.blV || 24; }
  his(p) { return this.loc(p)[1] > KGATE[1]; }
  // (he is let go where he likes now, but for the edges of the place)
  within(p, mode) { const [x, y] = this.loc(p); if (y < KGATE[1] - 260) { const l = Math.hypot(x, y), R = FLOOR - 190; if (l > R && !(Math.abs(x) < 420 && y > 0)) { p.x = this.A.c[0] + x / l * R; p.z = this.A.c[1] + y / l * R; } } else if (y < STAIR[2] + 60) p.x = this.A.c[0] + clamp(x, -470, 470); else { p.x = this.A.c[0] + clamp(x, TERR[0] + 260, mode === 'gate' ? 900 : 860); p.z = this.A.c[1] + clamp(y, mode === 'friend' ? STAIR[2] + 200 : -9e3, OUTG[1] - (mode === 'gate' ? 60 : 420)); } }

  // ================================================================ the horde: out of the cages, out of the holes in the wall, over the wall
  spawnAt(fly) {
    if (fly || this.won) return null; const Ps = this.players(); if (!Ps.length) return null; const p = Ps[Math.floor(Math.random() * Ps.length)], [px, py] = this.loc(p), w = Math.min(this.place(p), this.k), far = (x, y, d) => Ps.every((q) => { const [a, b] = this.loc(q); return Math.hypot(a - x, b - y) > d; }), ok = (L, d) => { const Q = L.filter(([x, y]) => far(x, y, d)); if (!Q.length) return null; const q = Q[Math.floor(Math.random() * Q.length)], z = this.w(q[0] + rnd(-40, 40), q[1] + rnd(-40, 40)); return this.D.openAt(z.x, z.z) ? z : null; };
    if (w === 0) return Math.random() < 0.7 ? ok(CAGES.map(([x, y, a]) => [x + (a < 0 ? -330 : 330), y]).filter(([, y]) => Math.abs(y - py) < 3000), 700) : null;
    if (w === 1) { const r = Math.random(); if (r < 0.34 && this.t > (this.jpT || 0)) { const i = Math.floor(Math.random() * 30), a = angOf(i) + rnd(-0.08, 0.08); if (!gap(i)) { const q = this.w(Math.cos(a) * rnd(1900, 2280), Math.sin(a) * rnd(1900, 2280)); if (far(...this.loc(q), 620) && this.D.openAt(q.x, q.z)) { this.jpT = this.t + rnd(0.5, 1.2); this.pend = { at: q, a, T: rnd(0.85, 1.15) }; return q; } } } return r < 0.9 ? ok(HATCHES.map((i) => polar(i, FLOOR - 90)), 850) : null; }
    return Math.random() < 0.6 ? ok([...TENTS.map(([x, y, a]) => [x + Math.sin(a / DG) * 330, y - Math.cos(a / DG) * 330]), [-1650, 7650], [1600, 7700], [-1700, 4850], [1700, 4850]], 700) : null;
  }
  // somebody in the front row cannot stay in his seat
  born(E) {
    const b = this.pend; this.pend = null; if (!b || E.ai === 'Flyer' || E.anchored || E.isBoss || E.radius > 80 || (E.def && ['Lump', 'Doorman', 'TallFella'].includes(E.def.model))) return; const g = this.g, a = this.abs(Math.cos(b.a) * (RING + 40), Math.sin(b.a) * (RING + 40), P.WH + 90), gr = b.at.clone(); gr.y = g.zoneZ(gr.x, gr.z); E.emerge = 0; E.pos.copy(a); E.heldT = g.time + b.T + 0.05; E.collides = false; E.flung = { t: 0, T: b.T, a, b: gr.add(V3(0, E.half + 4, 0)), H: null }; stance(E, 'toss'); (this.outs = this.outs || []).push(E);
  }
  roared(p, k) { if (this.stands) this.stands.cheer(0.35 * k); if (!this.host) return; let n = 0; for (const E of this.g.enemies) if (!E.dead && !E.isBoss && !E.elite && E.radius < 70 && n < 9 && Math.random() < 0.55 && E.pos.distanceTo(p) < 1000 * k && !E.stance) { E.fleeT = rnd(1.1, 1.9); n++; } }
  laugh() { if (this.k !== 1 || this.fr_) return; this.stands.cheer(0.5); this.clap('S_CrowdLaugh', 0.9); }
  clap(n, v = 1) { if (this.t < (this.clT || 0) || this.place(this.g.player.pos) === 2) return; this.clT = this.t + 1.6; this.g.audio.play(n, v * (this.place(this.g.player.pos) === 0 ? 0.5 : 1), rnd(0.97, 1.03)); }
  // whom he throws: into the stands, or among the others
  thrown(E, from, f) {
    const g = this.g, L = g.enemies.filter((Q) => Q !== E && !Q.dead && !Q.isBoss && Q.ai !== 'Flyer' && Q.pos.distanceTo(this.tiny.p) > 700 && Q.pos.distanceTo(this.tiny.p) < 2200 && V3(Q.pos.x - this.tiny.p.x, 0, Q.pos.z - this.tiny.p.z).normalize().dot(f) > 0.5), Q = this.k < 2 && !this.fr_ && Math.random() < 0.5 ? null : L[Math.floor(Math.random() * L.length)]; let to, T, up = false;
    if (Q) { to = Q.pos.clone(); T = 0.9; } else if (this.k < 2) { const a = Math.atan2(f.z, f.x), i = Math.round((a * DG - 90) / P.SEG), b = gap(i) ? a + 0.5 : a, r = P.rowR(2) + 80; to = this.abs(Math.cos(b) * r, Math.sin(b) * r, P.rowZ(2) + 60); T = 1.25; up = true; } else { to = this.tiny.p.clone().addScaledVector(f, 1500); to.y = this.T_.H(to.x, to.z) + 60; T = 1.0; }
    E.heldT = g.time + T + 0.1; E.collides = false; if (up) { const [x, y] = this.loc(to), l = Math.hypot(x, y); E.dropAt = this.w(x / l * (FLOOR - 300), y / l * (FLOOR - 300), 60); } E.flung = { t: 0, T, a: from.clone(), b: to, H: null }; stance(E, 'toss'); g.audio.playAt('S_GobPanic', from, 1.1, 1.2); (this.late = this.late || []).push({ t: this.t + T, f: () => { if (!E.dead) this.smash(E, 3, f.clone()); if (up) this.cue('land', [Math.round(to.x - this.A.c[0]), Math.round(to.z - this.A.c[1])]); else this.each(to, 210, (O) => { if (O !== E && !O.isBoss) this.smash(O, O.radius > 70 ? 0.3 : 0.9, f.clone()); }); } });
  }
  // ================================================================ his dinner. It lies about; whoever looks at the goblins and kicks it does him a favour
  meatFor(T) { let b = null, bd = 1e9; for (const M of this.meats) { if (M.st !== 1 || Math.hypot(M.x - T.post.x, M.z - T.post.z) > 780 + 560 || this.t - M.at < 0.05 || (!M.kicked && this.t - M.at < 7)) continue; const d = Math.hypot(M.x - T.p.x, M.z - T.p.z) - (M.kicked ? 900 : 0); if (d < bd) { bd = d; b = M; } } return b; }
  eaten(i, c) { this.cue('ate', [i, Math.round(c.x - this.A.c[0]), Math.round(c.z - this.A.c[1])]); }
  pickMeat() { const Q = this.g.player; let b = null, bd = 230; if (!Q.dead && !Q.downed && this.k === 1 && !this.fr_) for (const M of this.meats) { if (M.st !== 1) continue; const d = Math.hypot(M.x - Q.pos.x, M.z - Q.pos.z); if (d < bd) { bd = d; b = M; } } this.nearM = b; if (b) this.use.pos.set(b.x, b.y + 60, b.z); return b; }
  aim(Q) { const d = V3(-Math.sin(Q.yaw), 0, -Math.cos(Q.yaw)), pt = Q.pitch || 0, l = pt < -0.03 ? clamp(145 / Math.tan(-pt), 420, 1650) : 1650; const [x, y] = this.loc(Q.pos); for (let r = l; r > 300; r -= 60) { const X = x + d.x * r, Y = y + d.z * r; if (Math.hypot(X, Y) < FLOOR - 60) return [X, Y]; } return null; }
  kick(Q) { const M = this.nearM; if (!M || M.st !== 1) return; const a = this.aim(Q); if (!a) return; const m = ['kick', M.i, Math.round(a[0]), Math.round(a[1])]; Q.addShake(0.10); this.g.audio.play('S_MeatKick', 1, rnd(0.95, 1.05)); if (this.host) this.cue('kick', m.slice(1)); else { this.ask(m); M.st = 3; } }
  fly(M, to, T, h, live = true) { M.st = 0; M.t = 0; M.T = T; M.h = h; M.a = V3(M.x, M.y, M.z); M.b = to.clone(); M.live = live; }
  // ================================================================ what everyone is told
  extra() { return [this.fin ? 3 : this.k, this.fr_ ? 1 : 0]; }
  extraSync(a) { if (!Array.isArray(a) || this.synced) return; this.synced = true; const k = a[0] | 0; if (k > 0) this.open1(false); if (a[1] | 0 || k > 1) { this.fr_ = { t: 99 }; this.stands.flee(false); this.burst_(false); this.tiny.unchain(); this.tiny.mode = 'friend'; } if (k > 2) this.end(false); }
  asked(a) { if (!Array.isArray(a)) return; if (a[0] === 'kick') { const M = this.meats.find((q) => q.i === (a[1] | 0)); if (M && M.st === 1) this.cue('kick', [M.i, clamp(+a[2] || 0, -3e3, 3e3), clamp(+a[3] || 0, -3e3, 3e3)]); } }
  cued(kind, a) {
    if (kind === 'tp') { if (Array.isArray(a)) this.tiny.tellAt(a); return; } if (kind === 'ta') { if (Array.isArray(a)) this.tiny.start(a); return; }
    if (kind === 'open') { this.open1(true); return; } if (kind === 'ring') { this.ring(); return; } if (kind === 'free') { this.free(); return; } if (kind === 'crash') { this.burst_(true); return; } if (kind === 'end') { this.end(true); return; }
    if (kind === 'meat') { const [i, sx, sy, x, y] = a, M = { i, x: this.A.c[0] + sx, y: P.WH + 380 + this.abs(0, 0, 0).y, z: this.A.c[1] + sy, st: 0, G: new THREE.Group(), at: 0, r: rnd(0, 6) }; this.piece(P.ham(), M.G, 0, 0, 0, 0, 1.15); this.root.add(M.G); this.meats.push(M); this.fly(M, this.w(x, y, 34), 1.25, 420); this.clap('S_CrowdOoh', 0.7); return; }
    if (kind === 'kick') { const M = this.meats.find((q) => q.i === (a[0] | 0)); if (!M) return; M.kicked = true; const to = this.w(+a[1] || 0, +a[2] || 0, 34), d = Math.hypot(to.x - M.x, to.z - M.z); this.fly(M, to, clamp(d / 1500, 0.4, 1.05), 90 + d * 0.16); this.loud('S_MeatKick', V3(M.x, M.y, M.z), 1, rnd(0.95, 1.05)); return; }
    if (kind === 'ate') { const M = this.meats.find((q) => q.i === (a[0] | 0)); if (M) { this.root.remove(M.G); this.meats = this.meats.filter((q) => q !== M); const at = this.w(+a[1] || 0, +a[2] || 0, 40); this.chips(at, 9, [[0.68, 0.30, 0.18], [0.58, 0.24, 0.14], [0.92, 0.86, 0.72]], 420, 20); this.loud('S_TinyEat', at, 1.3, 1); this.stands.cheer(0.5); this.clap('S_CrowdCheer', 0.9); } return; }
    if (kind === 'gift') { const [n, sx, sy, x, y] = a, G = new THREE.Group(); this.piece(P.gift(), G); this.root.add(G); this.gifts.push({ n, G, t: 0, T: 1.2, a: this.abs(sx, sy, P.WH + 420), b: this.w(x, y, 40) }); return; }
    if (kind === 'land') { const p = this.w(+a[0] || 0, +a[1] || 0); p.y = this.abs(0, 0, P.rowZ(2) + 40).y; this.g.fx.dust(p, [0.6, 0.46, 0.36], 200); this.loud('S_SeatCrash', p, 1.3, 1); this.stands.cheer(0.7); this.stands.wave(Math.atan2(a[1], a[0]), Math.random() < 0.5 ? 1 : -1); this.clap('S_CrowdLaugh', 1); return; }
    super.cued(kind, a);
  }
  open1(live) { if (this.tup) return; this.tup = true; this.shutM(); if (!live) { this.ty = 1; if (this.k < 1) { this.k = 1; this.go1 = this.t; } this.tiny.mode = 'fight'; return; } this.loud('S_TeethUp', this.tg.position, 1.6, 1); this.g.shakeAt(this.tg.position, 420); this.loud('S_CrowdCheer', this.w(0, -1500), 1.4, 1); this.stands.cheer(0.5); this.k = 1; }
  // out of the mouth and there they all are
  ring() { if (this.inR) return; this.inR = true; this.go1 = this.t; this.stands.e = 1.25; this.stands.wave(-1.57, 1); this.stands.wave(-1.57, -1); this.g.audio.play('S_CrowdRoar', 1, 1); this.loud('S_BowlHorn', this.w(0, 2400, 900), 1.6, 1); this.tiny.mode = 'fight'; if (this.host) { this.reached(''); this.tiny.begin('roar'); this.meatT = 9; } }

  // ================================================================ he is let go
  free() { if (this.fr_) return; this.fr_ = { t: 0 }; this.tiny.act = null; this.tiny.mode = 'script'; this.tiny.go = null; this.tiny.unchain(); this.tiny.drop(); this.loud('S_ChainDrop', this.tiny.p, 1.6, 1); this.stands.base = 0; for (const M of this.meats) this.root.remove(M.G); this.meats = []; this.nearM = null; }
  script(dt) {
    const F = this.fr_, T = this.tiny; if (!F || F.t > 40) return; const t0 = F.t, t = (F.t += dt), past = (x) => t0 < x && t >= x; if (past(0.9)) this.g.audio.play('S_CrowdHush', 0.9, 1); if (past(5.2)) { this.stands.flee(true); this.g.audio.play('S_CrowdPanic', 1, 1); } if (!this.host) { if (t > 13) T.mode = 'friend'; return; }
    if (past(0.35)) T.begin('feel', 1); if (past(2.6)) { const Ps = this.players(); if (Ps[0]) T.look2 = Ps[0]; T.begin('ask', 1); } if (t > 2.4 && t < 4.4 && T.look2) { const q = wrap(Math.atan2(T.look2.x - T.p.x, T.look2.z - T.p.z) - T.yaw); T.yaw += clamp(q, -2.2 * dt, 2.2 * dt); T.to = T.look2; } if (past(4.5)) { T.act = null; T.begin('beat', 1); }
    if (t > 7.1 && !F.up) { const [x, y] = this.loc(T.p); T.act = T.act && T.act.n === 'ram' ? T.act : null; T.to = null; const way = y < 900 && Math.abs(x) > 260 ? [0, 1500] : y < 3000 ? [0, 3400] : y < 4700 ? [0, 5000] : [0, 6000], p = this.w(...way), w = Math.atan2(p.x - T.p.x, p.z - T.p.z), q = wrap(w - T.yaw); T.yaw = wrap(T.yaw + clamp(q, -3.4 * dt, 3.4 * dt)); const v = Math.abs(q) > 1.2 ? 120 : 1320; T.drive = true; T.sp += clamp(v - T.sp, -2600 * dt, 1500 * dt); T.p.x += Math.sin(T.yaw) * T.sp * dt; T.p.z += Math.cos(T.yaw) * T.sp * dt; F.run = true;
      if (y > 1500 && y < 2800 && !F.ram) { F.ram = true; T.begin('ram', 1); } if (y > KGATE[1] - 210 && !F.crash) { F.crash = true; this.cue('crash'); } if (F.ram && y > 3500 && T.act && T.act.n === 'ram') T.act = null; this.each(T.p, 330, (E) => { if (!E.isBoss) this.smash(E, 1.3, V3(Math.sin(T.yaw), 0.4, Math.cos(T.yaw))); }); if (y > 5900) { F.up = true; T.mode = 'friend'; T.act = null; T.begin('beat', 1); } }
  }
  burst_(live) {
    if (this.kb) return; this.kb = true; this.shutK(); for (const G of this.stub) G.visible = true; this.k = 2; this.go1 = this.t; this.steps2 = true; const g = this.g, c = this.w(0, KGATE[1], 420); for (const L of this.leaf) { if (!live) { L.G.visible = false; L.st = 2; continue; } L.st = 1; L.v.set(L.e * rnd(260, 420), rnd(620, 820), rnd(900, 1250)); L.w.set(rnd(-1.6, -2.6), L.e * rnd(1.2, 2.2), L.e * rnd(0.6, 1.4)); } if (!live) return; this.loud('S_GateBurst', c, 2, 1); this.g.audio.play('S_GateBurst', 0.7, 1); g.shakeAt(c, 1700); g.fx.dust(c, DUSTY, 760); g.fx.dust(this.w(-420, KGATE[1], 200), DUSTY, 480); g.fx.dust(this.w(420, KGATE[1], 200), DUSTY, 480); for (const x of [-500, 0, 500]) this.chips(this.w(x, KGATE[1] + 40, 420), 14, WOOD, 940, 40); if (this.host) this.reached('');
  }
  end(live) { if (this.fin) return; this.fin = { t: live ? 0 : 99 }; if (!live) { this.lift = 1; if (this.shutO) { this.shutO(); this.shutO = null; } this.tiny.mode = 'gate'; return; } this.tiny.act = null; }

  // ================================================================ the host
  run(dt) {
    const T = this.tiny, g = this.g; if (this.late) { for (const q of this.late.filter((r) => this.t >= r.t)) q.f(); this.late = this.late.filter((r) => this.t < r.t); } if (this.outs) this.outs = this.outs.filter((E) => { if (E.dead || E.remove) return false; if (E.flung) return true; stance(E, ''); return false; });
    if (this.k === 1 && !this.inR && this.players().some((p) => this.loc(p)[1] > -2300)) this.cue('ring');
    // his dinner, twice a minute or so; a present for every so many of them
    if (this.inR && !this.fr_ && !this.tired) {
      if ((this.meatT -= dt) <= 0) { this.meatT = rnd(10, 14); if (this.meats.length < 3) { const Ps = this.players(), p = Ps.length ? this.loc(Ps[Math.floor(Math.random() * Ps.length)]) : [0, 0]; for (let q = 0; q < 24; q++) { const a = Math.random() * 6.283, r = rnd(1450, 2250), x = Math.cos(a) * r, y = Math.sin(a) * r, d = Math.hypot(x - p[0], y - p[1]), w = this.w(x, y); if (d < 420 || d > 1500 || !this.D.openAt(w.x, w.z)) continue; const b = a + rnd(-0.2, 0.2), i = Math.round((b * DG - 90) / P.SEG); if (gap(i)) continue; this.cue('meat', [this.meatN++, Math.round(Math.cos(b) * P.rowR(1)), Math.round(Math.sin(b) * P.rowR(1)), Math.round(x), Math.round(y)]); break; } } }
      const n = Math.floor(((g.hordeK || 0) - (this.k0 ??= g.hordeK || 0)) / 34); if (n > this.giftK) { this.giftK = n; const Ps = this.players(), p = Ps.length ? this.loc(Ps[n % Ps.length]) : [0, 0]; for (let q = 0; q < 20; q++) { const a = Math.random() * 6.283, r = rnd(380, 800), x = p[0] + Math.cos(a) * r, y = p[1] + Math.sin(a) * r, l = Math.hypot(x, y), w = this.w(x, y); if (l > FLOOR - 160 || !this.D.openAt(w.x, w.z)) continue; const i = Math.round((Math.atan2(y, x) * DG - 90) / P.SEG); if (gap(i)) continue; this.cue('gift', [n % 3 === 2 ? 1 : 0, Math.round(x / l * P.rowR(1)), Math.round(y / l * P.rowR(1)), Math.round(x), Math.round(y)]); break; } }
    }
    // enough of them are down: he sits
    { const K = this.budNow; if (this.inR && !this.fr_ && K && K.i === 1) { const all = this.budLeft() <= 0; if (all && !this.tired) { this.tired = true; T.drop(); T.act = null; T.mode = 'script'; T.go = null; } if (this.tired) { const Ps = this.players(), p = Ps.length ? Ps.reduce((a, b) => (a.distanceTo(T.p) < b.distanceTo(T.p) ? a : b)) : null, home = (this.seat_ ||= (() => { const [x, y] = p ? this.loc(p) : [0, -900], l = Math.hypot(x, y) || 1; return this.w(x / l * 490, y / l * 490); })()); if (this.sat === 0) { const d = Math.hypot(home.x - T.p.x, home.z - T.p.z); if (!T.act) { T.drive = true; const to = d > 110 ? home : p; const w = to ? Math.atan2(to.x - T.p.x, to.z - T.p.z) : 0, q = wrap(w - T.yaw); T.yaw = wrap(T.yaw + clamp(q, -2.2 * dt, 2.2 * dt)); T.sp += clamp((d > 110 ? 340 * clamp(1.1 - Math.abs(q), 0.1, 1) : 0) - T.sp, -1800 * dt, 900 * dt); const nx = T.p.x + Math.sin(T.yaw) * T.sp * dt, nz = T.p.z + Math.cos(T.yaw) * T.sp * dt, l = Math.hypot(nx - T.post.x, nz - T.post.z); if (l > 250) { T.p.x = nx; T.p.z = nz; } else { T.p.x = T.post.x + (nx - T.post.x) / l * 252; T.p.z = T.post.z + (nz - T.post.z) / l * 252; } if (d <= 110 && Math.abs(q) < 0.25) { T.begin('sit', 1); this.sat = 0.01; } } } else this.sat += dt; T.to = p; } } }
    if (this.fr_) this.script(dt);
    // those who stayed behind when everybody else had gone on
    if (this.k > 0 && (this.sw = (this.sw || 0) - dt) <= 0) { this.sw = 0.5; const low = Math.min(...this.players().map((p) => this.place(p))); if (low > 0) for (const Q of g.enemies) { if (Q.dead || Q.isBoss || Q.flung || this.place(Q.pos) >= low) { Q.backT_ = 0; continue; } Q.backT_ = (Q.backT_ || 0) + 0.5; if (Q.backT_ > 4) g.recycle(Q); } }
  }
  // the last gate: he goes to it, gets his hands under it, and up it goes
  finRun(dt) { const F = this.fin, T = this.tiny; if (F.t > 60 && this.lift >= 1) return; const p = this.w(-275, OUTG[1] - 150), d = Math.hypot(p.x - T.p.x, p.z - T.p.z); if (T.mode !== 'gate') { T.mode = 'gate'; T.act = null; T.go = null; } { const Ps = this.players(); if (Ps.length) T.to = Ps.reduce((a, b) => (a.distanceTo(T.p) < b.distanceTo(T.p) ? a : b)); } if (!F.at) { const w = d > 70 ? Math.atan2(p.x - T.p.x, p.z - T.p.z) : 0, q = wrap(w - T.yaw); T.go = null; T.drive = true; T.yaw = wrap(T.yaw + clamp(q, -3 * dt, 3 * dt)); T.sp += clamp((d > 70 ? 760 * clamp(1.15 - Math.abs(q), 0.1, 1) * clamp(d / 300, 0.3, 1) : 0) - T.sp, -2400 * dt, 1500 * dt); T.p.x += Math.sin(T.yaw) * T.sp * dt; T.p.z += Math.cos(T.yaw) * T.sp * dt; if ((d <= 70 && Math.abs(q) < 0.12) || F.t > 9) { F.at = F.t; T.sp = 0; T.yaw = 0; T.begin('hold', 1); this.g.net.active && this.cue('tp', [Math.round(T.p.x - this.A.c[0]), Math.round(T.p.z - this.A.c[1]), 0, 0]); } } }

  // ================================================================ every frame
  frame(dt) {
    const g = this.g, c = g.camera.position, T = this.tiny; if (this.host) this.count(); if (!this.host && this.fr_) this.script(dt); if (this.host && this.D.cleared && !this.fin) { this.won = true; this.cue('end'); } if (this.host && this.fin) this.finRun(dt); if (this.fin) { this.fin.t += dt; const A = T.act; if (A && A.n === 'hold') { const u = ease((A.t - 0.55) / 1.1); if (this.lift === 0 && u > 0) { this.loud('S_GrateLift', this.og.position, 1.7, 1); this.g.shakeAt(this.og.position, 300); } this.lift = Math.max(this.lift, u); if (this.lift > 0.6 && this.shutO) { this.shutO(); this.shutO = null; } } T.lift = this.lift; } if (dt > 0) T.frame(dt);
    // the grate goes with his hands
    this.og.position.y = this.og0 + this.lift * 545; if (this.tup) { this.tv = Math.min(1.1, this.tv + dt * 1.6); this.ty = Math.min(1, this.ty + this.tv * dt * 0.72); } this.tg.position.y = this.abs(0, 0, -4 + 430 * ease(this.ty) + (this.tup && this.ty < 1 ? 5 * Math.sin(this.t * 41) : 0)).y;
    for (const L of this.leaf) if (L.st === 1) { L.t += dt; L.v.y -= 1500 * dt; L.G.position.addScaledVector(L.v, dt); L.G.rotation.x += L.w.x * dt; L.G.rotation.y += L.w.y * dt; L.G.rotation.z += L.w.z * dt; const y = this.T_.H(L.G.position.x, L.G.position.z) + 30; if (L.G.position.y < y && L.v.y < 0) { if (L.v.y < -300) { this.loud('S_PlankFall', L.G.position, 1.2, rnd(0.9, 1.1)); g.fx.dust(L.G.position.clone(), DUSTY, 260); } L.G.position.y = y; L.v.y *= -0.24; L.v.x *= 0.55; L.v.z *= 0.55; L.w.multiplyScalar(0.4); } if (L.t > 3.2) L.G.position.y -= 220 * (L.t - 3.2) * dt * 4; if (L.t > 6) { L.st = 2; L.G.visible = false; } }
    this.neckAt(); this.stands.frame(dt); this.talk(dt); this.meatTick(dt); this.scoreTick(); for (const [n, i] of FIRES.entries()) { const [x, y] = polar(i, RING + 1990); this.flame(x, y, P.rowZ(5) + P.BOWLZ - 10, 3.1, c, dt, n); }
    for (const [n, [x, y]] of [[760, 5000], [-780, 5000], [900, 7560], [-900, 7560]].entries()) this.flame(x, y, this.gh(x, y) + 34, 1, c, dt, n + 6);
  }
  // the padlock hangs on his chest from the collar, and goes where he goes
  neckAt() { const T = this.tiny, K = this.buds && this.buds[1]; if (!K || !T.B) return; const p = T.on(2, NECK_), f = T.f, q = 178; this.neck.position.set(p.x + f.x * 40, Math.max(p.y - q, T.p.y + 120), p.z + f.z * 40); this.neck.rotation.y = T.yaw; if (K.deadT < 0 && !(T.vis && T.B.visible)) K.G.visible = false; }
  // how loud they are where you are
  talk(dt) { if (this.stands.out >= 0) return; this.tkT = (this.tkT || 3) - dt; if (this.tkT <= 0 && this.inR) { this.tkT = rnd(5, 10); const r = Math.random(); if (r < 0.45) { this.stands.wave(Math.random() * 6.283, Math.random() < 0.5 ? 1 : -1); this.clap('S_CrowdOoh', 0.6); } else if (r < 0.75) { this.stands.cheer(0.35); this.clap('S_CrowdCheer', 0.6); } else { this.stands.cheer(0.3); this.clap('S_CrowdStamp', 0.8); } } else if (this.tkT <= 0) { this.tkT = rnd(5, 8); if (this.place(this.g.player.pos) === 0) { this.g.audio.play(Math.random() < 0.6 ? 'S_CrowdStamp' : 'S_CrowdCheer', 0.42, 0.9); if (Math.random() < 0.7) this.shed(); } } }
  // under them, when they stamp: it comes down between the boards
  shed() { const c = this.g.camera.position; for (let i = 0; i < 26; i++) { const x = c.x + rnd(-1100, 1100), z = c.z + rnd(-1100, 1100), [a, b] = [x - this.A.c[0], z - this.A.c[1]]; if (Math.abs(a) > 1800 || b < -7900 || b > -3000) continue; this.g.fx.add({ pos: V3(x, HZ + 1000 + this.abs(0, 0, 0).y, z), vel: V3(rnd(-10, 10), rnd(-320, -140), rnd(-10, 10)), drag: 0.1, life: rnd(1.4, 2.6), size0: rnd(8, 16), size1: rnd(40, 90), c0: [0.92, 0.76, 0.54, 0.6], c1: [0.8, 0.66, 0.5, 0], fadeOut: 1.0, tex: 'FX_Smoke', mist: true }); } }
  meatTick(dt) {
    const g = this.g; for (const M of this.meats) { if (M.st === 0) { M.t += dt; const u = clamp(M.t / M.T, 0, 1); M.x = lerp(M.a.x, M.b.x, u); M.y = lerp(M.a.y, M.b.y, u) + 4 * u * (1 - u) * M.h; M.z = lerp(M.a.z, M.b.z, u); M.r += dt * 9; if (u >= 1) { M.st = 1; M.at = this.t; const p = V3(M.x, M.y, M.z); this.loud('S_MeatSplat', p, 1, rnd(0.95, 1.05)); g.fx.dust(p, [0.78, 0.56, 0.42], 130); } } M.G.position.set(M.x, M.y + (M.st === 1 ? 6 + 5 * Math.sin(this.t * 2 + M.i) : 0), M.z); M.G.rotation.set(M.st === 0 ? M.r : 0, M.r * 0.3, M.st === 0 ? M.r * 0.6 : 0.12); if (M.st === 1 && g.player.pos.distanceToSquared(M.G.position) < 2.6e7) g.fx.halo(M.G.position, [1, 0.70, 0.30], 210, 0.42, 0.2); }
    for (const q of this.gifts) { q.t += dt; const u = clamp(q.t / q.T, 0, 1); q.G.position.set(lerp(q.a.x, q.b.x, u), lerp(q.a.y, q.b.y, u) + 4 * u * (1 - u) * 360, lerp(q.a.z, q.b.z, u)); q.G.rotation.set(u * 9, u * 5, 0); if (u >= 1) { q.done = true; this.root.remove(q.G); const at = q.b.clone(); g.fx.dust(at, [0.8, 0.6, 0.46], 120); if (q.n) g.pickups.spawn('Grenade', at, Math.floor(Math.random() * 3)); else g.pickups.spawn('Ammo', at); this.loud('S_GiftLand', at, 0.9, 1); } } if (this.gifts.length) this.gifts = this.gifts.filter((q) => !q.done);
    // where it would go: a ring on the sand
    const M = this.pickMeat(), a = M ? this.aim(g.player) : null; if (!this.ringM) { const m = new THREE.Mesh(new THREE.RingGeometry(150, 176, 40), toonMaterial({ color: 0xffc25a, glow: 1.1, double: true })), d = new THREE.Mesh(new THREE.RingGeometry(0, 30, 16), m.material); m.rotation.x = d.rotation.x = -Math.PI / 2; this.ringM = new THREE.Group(); this.ringM.add(m, d); this.root.add(this.ringM); this.own.push(m.geometry, d.geometry, m.material); m.userData.noShadow = d.userData.noShadow = true; } this.ringM.visible = !!a; if (a) { this.ringM.position.copy(this.w(a[0], a[1], 9)); const s = 1 + 0.05 * Math.sin(this.t * 6); this.ringM.scale.set(s, 1, s); }
  }
  scoreTick() { const n = Math.min(9999, this.host ? this.g.hordeK || 0 : Math.round(this.share() * (this.g.toSpawn || 0))); if (n === this.score_ || !this.dig) return; this.score_ = n; const s = String(n).padStart(4, ' '), m = new THREE.Matrix4(), q = new THREE.Quaternion(), D = this.dig; let k = 0; for (let i = 0; i < 4; i++) { const d = s[i] === ' ' ? null : SEVEN[+s[i]], x0 = P.BD.x[i]; if (!d) continue; for (let j = 0; j < 7; j++) { if (d[j] !== '1') continue; const [x, z, v] = DB[j]; q.setFromAxisAngle(V3(0, 0, 1), v ? Math.PI / 2 : 0); m.compose(V3(x0 + x, z, -26), q, V3(0.98, 1.25, 1.25)); D.setMatrixAt(k++, m); } } D.count = k; D.instanceMatrix.needsUpdate = true; }
  flame(x, y, z, s, c, dt, i) {
    const p = this.abs(x, y, z), d = p.distanceToSquared(c), F = this.fires; let f = F[i]; if (!f) { f = F[i] = { G: new THREE.Group() }; this.root.add(f.G); f.L = [[46, 104, 1, 0], [34, 78, 2, 2.2], [26, 60, 3, 4.1]].map(([r, h, k, a]) => { const [kk, b] = flames(r, h, k), m = this.piece([kk, b], f.G, 0, 0, 0, a * 57, s, 1.15); m.userData.noShadow = true; return { m, a }; }); f.G.position.copy(p); }
    f.G.visible = d < 9e7; if (d > (s > 2 ? 6e7 : 2.6e7)) return; const T = this.t, fx = this.g.fx; f.L.forEach((q, k) => { const u = T * (5.2 + k * 1.3) / Math.sqrt(s) + i * 2.1 + k * 1.7; q.m.scale.set(s * (1 + 0.10 * Math.sin(u * 1.3)), s * (1 + 0.20 * Math.sin(u) + 0.08 * Math.sin(u * 2.7)), s * (1 + 0.10 * Math.cos(u * 1.1))); q.m.rotation.y = q.a + 0.35 * Math.sin(u * 0.6); q.m.rotation.z = 0.10 * Math.sin(u * 0.9); });
    if (Math.random() < dt * (s > 2 ? 7 : 5)) fx.add({ pos: p.clone().add(V3(rnd(-26, 26) * s, 50 * s, rnd(-26, 26) * s)), vel: V3(rnd(-10, 60), rnd(140, 320), rnd(-30, 30)), drag: 0.2, life: rnd(0.9, 1.9), size0: rnd(4, 8) * Math.sqrt(s), size1: 2, c0: [1, 0.72, 0.3, 1], c1: [1, 0.35, 0.1, 0], tex: 'FX_Disc', kind: 'fx', glow: 1 });
  }
  // shots at him: he feels them, and that is all
  struck(T, dir, at, dmg) { if (!T.tiny) { super.struck(T, dir, at, dmg); return; } const g = this.g; g.fx.sparks(at, dir.clone().negate(), [0.8, 0.76, 0.70], 3); if (this.t > (this.ouT || 0)) { this.ouT = this.t + rnd(1.2, 2.4); this.loud('S_TinyGrunt', at, 0.8, rnd(1.0, 1.15)); if (this.tiny.B && this.tiny.B.gait) this.tiny.B.hurtT = 0.7; } }
  hurt(T, n, dir) { if (T.tiny) return; super.hurt(T, n, dir); }
}
const DUSTY = [0.78, 0.58, 0.44], NECK_ = CHEST.clone().set(0, 206, 104);
void B; void GONG; void HZ; void ACTS; void SZ; void defOf;
addRules({ bowl: { rule: Bowl, name: 'The Bowl', line: 'Kill all enemies, then shoot the padlock.', goal: null, piece: ['Final wave', 'Kill them all. The troll is on your side.'] } });
