// (NOTES 475) The Cinderworks: what happens in it. The Blight is building an engine, and this is the shed where engines are built. You go round it, and
// every time you look it is further on: the foreman, who has grown into the crane, brings the wheels, and the boiler, and the cab, over your head, and
// hammers them home. You come through the casting floor, where iron runs into the sand (pour.js); over the river of it, once that has skinned over;
// through the smithy, where the bellows blows everything into the forge (blast.js); and through the forge, when the fire is out, to the paint shop
// (slick.js). Then he takes the wall of plate away himself, and it is him and you, all the way round (boss_gaffer.js). He loses; and he finishes the job.
import * as THREE from 'three';
import { addRules, ease } from './rules.js';
import { Journey, V3, rnd, clamp } from './rules_journey.js';
import { gnome } from './rules_ch1.js';
import { animateCharacter } from './character.js';
import { Pour } from './pour.js';
import { Blast } from './blast.js';
import { Slick } from './slick.js';
import { Crane } from './crane.js';
import { Gaffer } from './boss_gaffer.js';
import { V, R as R_ } from './mapkit.js';
import * as C from './props_cinder.js';
import * as S from './props_smith.js';
import * as A_ from './props_paint.js';
import * as N from './props_engine.js';
import { RIV, RIVW, FORGE, BELL, PLX, LOOP } from './ch3_cinder.js';

const { HX, HY, CUP } = C, { EN, CHIM } = N, { BEL } = S, lerp = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => ease(clamp((x - a) / (b - a), 0, 1)), AT = [0.34, 0.67], TAU = Math.PI * 2, S3 = 3;
const C3 = (h) => new THREE.Color(h), V4 = (a, b, c, d) => new THREE.Vector4(a, b, c, d);
// the light: over the sand, in the smithy, in the paint shop, and with the foreman after you
const MOOD = [{ sky: C3(0x10141f), fog: C3(0x5a3020), lit: V4(1.07, 0.94, 0.8, 1.03), shadow: V4(0.46, 0.41, 0.47, 0.88) }, { sky: C3(0x10141f), fog: C3(0x3a3644), lit: V4(1.08, 0.94, 0.84, 1.03), shadow: V4(0.43, 0.46, 0.58, 0.88) }, { sky: C3(0x141c2c), fog: C3(0x5a5a5c), lit: V4(1.08, 1.03, 0.95, 1.04), shadow: V4(0.52, 0.52, 0.58, 0.88) }, { sky: C3(0x0e101a), fog: C3(0x5a2c1c), lit: V4(1.1, 0.84, 0.64, 1.03), shadow: V4(0.46, 0.36, 0.46, 0.88) }];
const WHEELS = [[1, 0], [-1, 1], [1, 2], [-1, 0], [1, 1], [-1, 2]], SHARE = [0.035, 0.085, 0.135, 0.185, 0.235, 0.285], JT = { w: 9.6, boiler: 14, cab: 12.5, chim: 9 }, WOOD = [[0.36, 0.28, 0.22], [0.5, 0.4, 0.3], [0.28, 0.22, 0.2]], IRON = [[0.42, 0.44, 0.48], [0.62, 0.66, 0.7], [0.5, 0.26, 0.18]], STAYS = 17;
export class Cinderworks extends Journey {
  build() {
    const g = this.g; this.off = this.off || []; this.fr = 0; this.credit = true; this.k = 0; this.ck = 0; this.mix = [1, 0, 0, 0]; this.dieT = 13; const env = g.env || (g.sky && g.sky.env);
    if (env) env.mood = (M) => { MOOD.forEach((Q, i) => { const q = this.mix[i]; if (q > 0.004) { M.sky.lerp(Q.sky, q); M.fog.lerp(Q.fog, q); M.lit.lerp(Q.lit, q); M.shadow.lerp(Q.shadow, q); } }); }; this.off.push(() => { if (env) env.mood = null; });
    const grp = (x, y, z = 0, P = this.root) => { const G = new THREE.Group(); G.position.copy(P === this.root ? this.abs(x, y, z) : V3(x, z, y)); P.add(G); return G; }, two = (P, H, gl = 0.9) => { const a = this.piece(P[0], H), b = this.piece(P[1], H, 0, 0, 0, 0, 1, gl); return [a, b]; };
    // ---- the engine, all of it; what has not come yet is not to be seen
    { const E = grp(0, 0); this.eng = { E, x: 0, v: 0, t: -1, w: [], got: 0 }; this.piece(N.frames(), E); this.eng.st = this.piece(N.stocks(), E); for (const [e, i] of WHEELS) { const H = grp(e * EN.wx, EN.wy[i], EN.axle, E); if (e < 0) H.rotation.y = Math.PI; const T = new THREE.Group(); H.add(T); this.piece(N.drv(), T); H.visible = false; this.eng.w.push({ H, T, e, i }); }
      const part = (P, gl) => { const H = grp(0, 0, 0, E); two(P, H, gl); H.visible = false; return H; }; this.eng.boiler = part(N.boiler(), 0.9); this.eng.cab = part(N.cab(), 0.9); { const H = grp(0, CHIM[0], CHIM[1], E); this.piece(N.chimney(), H); H.visible = false; this.eng.chim = H; } this.eng.rods = [1, -1].map((e) => { const s = this.piece(N.sideRod(), E), m = this.piece(N.mainRod(), E); s.visible = m.visible = false; return { e, s, m }; });
      { const H = grp(0, 0, 0, E), [a, b] = two(N.lamps(), H, 1.2); H.visible = false; b.visible = false; this.eng.eyes = [H, a, b]; } { const H = grp(0, EN.dome, EN.seat, E); two(N.brain(), H, 0.8); const m = new THREE.Mesh(this.piece(N.glassDome(), H).geometry, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec3 n; varying vec3 v; void main() { vec4 w = modelMatrix * vec4(position, 1.0); n = normalize(mat3(modelMatrix) * normal); v = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'varying vec3 n; varying vec3 v; void main() { vec3 m = normalize(n); float f = 1.0 - abs(dot(m, v)), s = smoothstep(0.93, 0.955, dot(m, normalize(vec3(-0.4, 0.75, 0.35) + v * 0.8))); vec3 c = mix(vec3(1.0, 0.72, 0.4), vec3(0.7, 0.9, 0.86), f); gl_FragColor = vec4(c + s, 0.10 + 0.5 * smoothstep(0.45, 1.0, f) + s * 0.8); }' })); H.children[2].visible = false; m.renderOrder = 4; H.add(m); this.off.push(() => m.material.dispose()); H.visible = false; this.eng.dome = H; }
      this.eng.d = this.solid(0, -100, 1370, 4460, 1420); this.eng.d.soft = true; this.eng.d2 = this.solid(0, -100, 800, 4300, 2700); this.eng.d2.soft = true; this.eng.d2.enabled = false; this.eng.free = this.shut(0, -100, 1370, 4430); }
    // ---- the doors at the end you came in by; the wall of plate
    this.gates = { L: [-1, 1].map((s) => { const H = grp(s * C.DOOR[0], -HY - 60); this.piece(C.greatDoor(-s), H, 0, 0, 0, 180); H.scale.x = -1; return { H, s }; }), t: -1, open: this.wall(0, -HY - 60, 2 * C.DOOR[0], 120, C.DOOR[1], 0, 3) }; this.planks = [0, 1, 2, 3, 4, 5].map((i) => { const m = this.piece(C.greatPlank(i), this.root); m.visible = false; return { m, v: V3(), t: -1, w: V3(rnd(-6, 6), rnd(-6, 6), rnd(-6, 6)) }; });
    { const L = -EN.front; void L; const y0 = (-HY - 4640) / 2; this.pl = { t: -1, L: [0, 1, 2, 3].map((i) => { const H = grp(PLX, y0 + (i - 1.5) * 1046); this.piece(A_.plate(i), H, 0, 0, 0, 90); return { H, y: y0 + (i - 1.5) * 1046, w: rnd(-1, 1) }; }), open: this.wall(PLX, y0, 4180, 130, 2700, 90, 4) }; }
    // ---- the works
    this.pour = new Pour(this); this.wind = new Blast(this); this.slick = new Slick(this); this.crane = new Crane(this); this.off.push(() => { this.pour.off(); this.wind.off(); this.slick.off(); this.crane.off(); });
    // ---- him, at work over your head
    this.lb = { time: rnd(0, 9), walk: 0, stride: 0, hurtT: 0, baseScale: S3, feet: V3(), yaw3: Math.PI }; this.him = new Gaffer(this.lb); this.hp = { x: 0, y: 1400, z: 4650, vx: 0, vy: 0, vz: 0 }; this.hSt = this.D.endless ? 'away' : 'work'; this.sm = new THREE.Matrix4(); this.jobs = []; this.job = null; this.ld = { m: null }; this.sent = 0; this.off.push(() => this.him.undress());
    this.chains = []; this.parts = []; this.partQ = []; this.folk = []; this.folkQ = []; this.made = []; for (let i = 0; i < 6; i++) this.soon(() => { const c = gnome(i + 5, true), H = new THREE.Group(); H.visible = false; H.add(c); this.root.add(H); this.made[i] = { c, H }; });   /* (NOTES 542) who cheers at the end stands ready, out of sight */ this.fqT = 0; g.fence = (Q) => this.rails(Q); this.off.push(() => { g.fence = null; for (const E of g.enemies) if (E.chn) { E.chn = null; E.heldT = 0; } });
    // ---- the steps
    { const H = grp(CUP[0] + 830, RIV, 0); this.bud({ at: AT[0], on: H, p: V3(0, 1210, 0), n: V3(1, 0.1, -0.35), s: 2, stand: this.abs(-3900, 190, 90), where: 'on the furnace', then: 'Then shoot the knot on the furnace to stop the molten iron.', done: () => this.cue('dam') }); }
    this.bud({ at: AT[1], on: this.wind.B, p: V3(150, 740, 0), n: V3(0.8, 0.6, 0), s: 2, stand: this.abs(-2700, 6650, 90), where: 'on the bellows', then: 'Then shoot the knot on the bellows to put out the fire.', done: () => this.cue('burst') }); this.after = 'The foreman is next.';
  }
  // ---- where people are: 0 the casting floor, 1 the smithy, 2 the paint shop
  place(p) { const [x, y] = this.loc(p); return x > 1300 && y > -4640 && y < 4480 ? 2 : y <= RIV && x < PLX ? 0 : y > RIV && x < FORGE[0] - 200 ? 1 : 2; }
  crossed() { return this.players().some((p) => this.place(p) >= this.k); }
  afar() { return !this.crossed(); }
  capK() { return 1.08; } fillK() { return 0.93; } crowdK() { return 1.02; } spawnD() { return 2300; }
  hasteK() { return this.slick && this.slick.on ? 0.34 : 0; }
  bars(D) { return (D.ai === 'Bloater' && Math.random() < 0.45) || (D.ai === 'Shield' && Math.random() < 0.65); }
  endReady() { return this.k === 2 && this.crossed(); }
  bot() {
    const k = this.k, p = this.players()[0], B = this.g.boss; if (B && !B.dead) { const b = this.loc(B.pos), q = p ? this.loc(p) : [0, 0], a = Math.atan2(q[1], q[0] || 1) + 0.22; void b; return this.abs(Math.cos(a) * 3600 * 1.0, Math.sin(a) * 6500, 90); }
    const w = p ? this.place(p) : 0; if (w < k) return w ? this.abs(4200, 6650, 90) : this.abs(-3300, 2800, 90); return this.abs(...[[-3500, -4000], [-2500, 7000], [4400, 900]][k], 90);
  }
  mark() { const w = this.place(this.g.player.pos); if (w < this.k && !this.pl.gone) return w ? { pos: this.abs(FORGE[0], FORGE[1], 1200), at: this.abs(FORGE[0] + 900, FORGE[1], 90), text: 'Through the forge' } : { pos: this.abs(-3200, RIV, 400), at: this.abs(-3200, RIV + 900, 90), text: 'Over the iron' }; return this.budMark(); }
  panel() {
    const w = this.place(this.g.player.pos), E = this.g.boss; if (E && !E.dead && E.boss && E.boss.art === 'Gaffer') return { title: 'GOAL', text: 'The Gaffer', prog: '', frac: 1 - clamp(E.health / E.maxHealth, 0, 1), how: this.hT > 16 ? '' : 'Shoot the window in his chest. His iron hat blocks shots.' }; if (this.eng.t >= 0 && this.eng.x > -13000) return { title: 'GOAL', text: 'Stay away from the engine', prog: '', frac: 1, how: 'It is on its way out.' };
    if (w < this.k && !this.pl.gone) return { title: 'GOAL', text: w ? 'Go through the forge to the paint shop' : 'Cross the iron to the smithy', prog: '', frac: 0, how: w ? 'The fire is out.' : 'It’s solid now, so you can walk on it.' }; return this.budPanel();
  }
  // ---- what you cannot walk through: the river, while it runs; the engine
  rails(Q) {
    const [x, y] = this.loc(Q.pos), P = Q; if (this.pour.dead < 0.9 && Math.abs(y - RIV) < RIVW + 70 && x < -1200) { const s = y < RIV ? -1 : 1; P.pos.z = this.A.c[1] + RIV + s * (RIVW + 72); if (P.vel.z * s < 0) P.vel.z = s * 260; if (this.pour.dead < 0 && (this.rvT || 0) < this.t && !P.dead) { this.rvT = this.t + 0.55; P.receiveDamage(this.dmg(0.6), null, false, 0, 0, false, 'Molten iron'); P.applyKnockback(V3(0, 240, s * 620)); this.loud('S_IronHiss', P.pos, 0.8, 1); } }
    if (this.eng.t < 0 && Math.abs(x) < 1420 && y > -4640 && y < 4440 && P.pos.y > 1300) { const s = Math.sign(x) || 1; P.pos.x = this.A.c[0] + s * 1424; if (P.vel.x * s < 0) P.vel.x = 0; }
  }

  // ================================================================ the horde: some of them come down chains out of the roof
  spawnAt(fly) {
    if (fly || !this.crossed()) return null; const Ps = this.players(), L = this.chains.filter((c) => c.t < 3.2 && c.n < 5); if (L.length && Math.random() < 0.55) { this.pend = L[Math.floor(Math.random() * L.length)]; return this.pend.p.clone(); } if (this.chains.length > 3 || Math.random() > 0.16) return null; const p = this.g.pickSpawn(false); if (!p || Ps.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 700)) return null; const [x, y] = this.loc(p); if (Math.abs(x) < 2100 && Math.abs(y) < 5100) return null; this.pend = this.lower(x, y); return this.pend.p.clone();
  }
  lower(x, y) { this.cue('chain', [Math.round(x), Math.round(y)]); return this.chains[this.chains.length - 1]; }
  born(E) { const c = this.pend; this.pend = null; if (E.ai === 'Flyer' || E.anchored || E.isBoss || E.burrowed) return; if (c) this.slide(E, c); if (this.k >= 2 && !this.D.endless && E.ai !== 'Burrower' && E.bodyScale < 1.5 && Math.random() < (this.pl.gone ? 0.14 : 0.24)) this.slick.give(E); }
  slide(E, c) { E.emerge = 0; E.chn = { c, y: 4500 + 260 * c.n + rnd(0, 120), v: rnd(1500, 1800), a: rnd(0, 6.28) }; c.n++; E.pos.set(c.p.x, c.p.y + E.chn.y, c.p.z); E.heldT = this.g.time + 0.3; }
  // so many of them at once, by the ones and twos, round wherever you are
  shift(n) { const D = this.D, Ps = this.players(); if (!Ps.length) return; const L = []; for (let i = 0; i < 24 && L.length < 4; i++) { const p = Ps[i % Ps.length], a = Math.random() * TAU, r = rnd(800, 1700), q = V3(p.x + Math.cos(a) * r, 0, p.z + Math.sin(a) * r); if (D.openAt(q.x, q.z) && L.every((o) => Math.hypot(o.x - q.x, o.z - q.z) > 700)) L.push(q); } if (!L.length) return; const cs = L.map((q) => this.lower(...this.loc(q))); let i = 0; this.burst(this.size(n), L[0], { rate: 9, emerge: 0.01, where: () => { this.cq = cs[i++ % cs.length]; return this.cq.p.clone(); }, each: (E) => { if (this.cq && !E.anchored && E.ai !== 'Flyer') this.slide(E, this.cq); E.frenzyT = 5; } }); }
  // it is a long way round this hall: whoever has been left far behind goes up into the roof, and comes down a chain where people are
  haul(dt) {
    if ((this.hlT = (this.hlT ?? 3) - dt) > 0 || this.afar()) return; this.hlT = 1.3; const g = this.g, D = this.D, Ps = this.players(), F = []; if (!Ps.length || !g.navDist) return;
    for (const E of g.enemies) { if (E.dead || E.isBoss || E.remote || E.chn || E.slip || E.anchored || E.burrowed || E.raidHeart || E.emerge > 0 || E.ai === 'Flyer' || E.ai === 'Burrower' || g.time < (E.heldT || 0)) continue; const [cx, cy] = g.cellOf(E.pos.x, E.pos.z); if (!(g.navDist[cy * g.navW + cx] > 820) || Ps.some((p) => Math.hypot(E.pos.x - p.x, E.pos.z - p.z) < 3600)) continue; F.push(E); if (F.length > 4) break; }
    if (!F.length) return; for (let i = 0; i < 14; i++) { const p = Ps[i % Ps.length], a = Math.random() * TAU, r = rnd(1500, 2700), x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; if (!D.openAt(x, z) || Ps.some((q) => Math.hypot(q.x - x, q.z - z) < 1300)) continue; const [cx, cy] = g.cellOf(x, z); if (!(g.navDist[cy * g.navW + cx] < 420)) continue; const c = this.lower(...this.loc(V3(x, 0, z))); for (const E of F) this.slide(E, c); return; }
  }
  smash(E, k, dir, by) { E.tame = true; super.smash(E, k, dir, by); if (!E.dead) E.tame = false; }   // what the works burst does not go off at you
  fell(E) { if (this.slick) this.slick.fell(E); }

  // ================================================================ what he asks for (boss_gaffer.js, the host)
  // the hook goes along the floor from here, that way; whoever of his own is in the road of it goes too
  bowl(from, d, len, w) { const t0 = this.t; for (const E of this.g.enemies) { if (E.dead || E.remote || E.isBoss || E.ai === 'Flyer' || E.burrowed) continue; const dx = E.pos.x - from.x, dz = E.pos.z - from.z, a = dx * d.x + dz * d.z, s = dx * d.z - dz * d.x; if (a < 200 || a > len || Math.abs(s) > w + E.radius) continue; this.smash(E, 0.8, V3(d.x, 0.5, d.z)); if (!E.dead) E.applyKnock(V3(d.x * 900 + d.z * Math.sign(s) * 200, 480, d.z * 900 - d.x * Math.sign(s) * 200)); } void t0; }
  squash(at, r) { for (const E of this.g.enemies) { if (E.dead || E.remote || E.isBoss || E.ai === 'Flyer' || E.burrowed) continue; const dx = E.pos.x - at.x, dz = E.pos.z - at.z, d = Math.hypot(dx, dz); if (d > r + E.radius * 0.6) continue; this.smash(E, 1.3, V3(0, -1, 0)); if (!E.dead) E.applyKnock(V3(dx / (d || 1) * 600, 420, dz / (d || 1) * 600)); } }
  // n things out of the roof, some on you and the rest round about. The wheels and gears of them stand where they fall, for a while
  // on: over whom, V3; l0, l1: how far off it may come down. (NOTES 555: he shakes them loose one after another, over where you are by then; they were all settled as he put his hands up)
  drop(E, n, on = null, l0 = 0, l1 = 0) {
    const Ps = on ? [on] : this.players(), L = []; let up = this.parts.filter((q) => q.st === 'stand').length; for (let i = 0; i < n * 3 && L.length < n; i++) { const P = Ps[i % Math.max(1, Ps.length)]; if (!P) break; const a = Math.random() * TAU, l = on ? rnd(l0, l1) : L.length < Ps.length ? 0 : rnd(420, 1500), x = P.x + Math.cos(a) * l, z = P.z + Math.sin(a) * l, [u, v] = this.loc(V3(x, 0, z)); if (Math.abs(u) > HX - 260 || Math.abs(v) > HY - 260 || (Math.abs(u) < 1650 && Math.abs(v) < 4800)) continue; if (L.some((q) => Math.hypot(q[0] - u, q[1] - v) < 520)) continue; const big = (on ? l0 > 250 : L.length > 0) && up < 5 && this.D.openAt(x, z) && Math.random() < 0.55; if (big) up++; L.push([Math.round(u), Math.round(v), big ? Math.floor(rnd(0, 2)) : 2 + Math.floor(rnd(0, 3)), Math.round((1.0 + L.length * 0.14) * 100) / 100, Math.round(rnd(0, 6.28) * 100) / 100]); }
    if (!L.length) return; this.cue('drop', L); for (const [x, y, k, d] of L) { const H = this.g.hazards.marker(this.abs(x, y, 2), E.attackDamage * 1.0, k < 2 ? 330 : 230, d, [1, 0.62, 0.22], 1); if (H) H.label = 'The Gaffer'; }
  }
  // the way he is to go from h to (x, z): round the forge and clear of the hammer, and how high to be over whatever is under him
  hang(H, x, z) {
    const [hx, hy] = [H.x - this.A.c[0], H.z - this.A.c[1]]; let [gx, gy] = [x - this.A.c[0], z - this.A.c[1]]; gx = clamp(gx, -4300, 5900); gy = clamp(gy, -7800, 7800); const fx0 = FORGE[0] - 1050, fx1 = FORGE[0] + 1050; if (gy > 3900 && gx > fx0 && gx < fx1) gx = gx < FORGE[0] ? fx0 : fx1; if ((hy > 3900 || gy > 3900) && (hx < FORGE[0]) !== (gx < FORGE[0]) && (hy > 3700 || Math.abs(hx - FORGE[0]) < 900)) { if (hy > 3650) { gx = clamp(hx, hx < FORGE[0] ? -4300 : fx1, hx < FORGE[0] ? fx0 : 5900); gy = 3300; } else gy = Math.min(gy, 3500); }
    let y = 950; const over = (a, b, c, d, h) => { const m = 620, u = Math.max(a - hx, hx - b, 0), v = Math.max(c - hy, hy - d, 0), q = Math.hypot(u, v); if (q < m + 500) y = Math.max(y, lerp(h, 950, clamp((q - m) / 500, 0, 1))); }; over(-1400, 1400, -4600, 4450, 4700); over(5480, 6440, 1380, 3740, 2050); over(3080, 4040, -2700, -300, 2050); over(4400, 6200, -4300, -3100, 2250); over(1350, 2430, 4150, 4790, 2400); over(5550, 6250, -8400, -7700, 1850); over(5800, 6700, 5000, 5950, 1850); over(-2520, -1400, -240, 900, 1750); return [gx + this.A.c[0], gy + this.A.c[1], y];
  }
  // how he comes in: he takes the plates up out of the way, and lets himself down in front of you
  lead(E, t) { const P = this.g.net.targetOf(E) || this.g.player, [px, py] = this.loc(P.pos), a = Math.atan2(PLX - px, -6700 - py), x = px + Math.sin(a) * 1250, y = py + Math.cos(a) * 1250; if (t < 0.62) return { x: this.A.c[0] + PLX, z: this.A.c[1] - 6690, y: 3330, hard: true, snap: true }; if (t < 1.75) return { x: this.A.c[0] + PLX, z: this.A.c[1] - 6690, y: 4750, sp: 1 }; return { x: this.A.c[0] + clamp(x, -4000, 5600), z: this.A.c[1] + clamp(y, -7600, 7600), sp: 2 }; }
  bossIn() { this.cue('plates'); return this.w(PLX, -6690); }

  // ================================================================ what everyone is told
  changed(T, old, arg, live) { if (T.pail) this.slick.tipped(T, live); else super.changed(T, old, arg, live); }
  struck(T, dir, at, dmg) { if (T.pail) this.slick.hit(T); else super.struck(T, dir, at, dmg); }
  cued(kind, a) {
    const g = this.g; if (kind === 'burn') { this.pour.burnt(a); return; } if (kind === 'forge') { this.wind.fed(a); return; } if (kind === 'pot') { this.slick.pots.set(a[0], { c: a[1] | 0 }); return; } if (kind === 'slip') { const E = g.enemies.find((q) => q.id === a[0]); if (E && E.remote) this.slick.who.set(E.id, { E, c: a[1] | 0, t: 0 }); return; }
    if (kind === 'chain') { const p = this.abs(+a[0] || 0, +a[1] || 0, 0); this.chains.push({ p, t: 0, n: 0 }); this.loud('S_ChainUp', p, 0.8, rnd(1, 1.2)); return; }
    if (kind === 'job') { this.jobs.push(String(a)); if (String(a)[0] === 'w') this.sent = Math.max(this.sent, (+String(a).slice(1) || 0) + 1); return; }
    if (kind === 'dam') { if (this.pour.dead >= 0) return; this.k = Math.max(this.k, 1); this.pour.dam(); this.pour.halt(); this.loud('S_IronHiss', this.abs(-3400, RIV, 100), 1.5, 0.5); this.loud('S_Groan1', this.abs(...CUP.slice(0, 2), 900), 1, 0.6); this.jobs.push('boiler'); if (this.host) this.reached(''); return; }
    if (kind === 'burst') { if (this.wind.stop !== null) return; this.k = Math.max(this.k, 2); this.wind.halt(); this.loud('S_BellowsDie', this.abs(...BELL, 600), 1.5, 1); this.chips(this.abs(BELL[0] + 300, BELL[1], 700), 14, WOOD, 620, 40); this.jobs.push('cab', 'chim'); if (this.host) this.reached(''); return; }
    if (kind === 'plates') { if (this.pl.t < 0) { this.pl.t = 0; this.hT = 0; this.slick.up = 0; } return; }
    if (kind === 'drop' && Array.isArray(a)) { for (const q of a) if (Array.isArray(q)) this.partQ.push({ x: +q[0] || 0, y: +q[1] || 0, k: q[2] | 0, t: -(+q[3] || 1), yaw: +q[4] || 0 }); return; }
    if (kind === 'fell') { this.fell_(a); return; }
    super.cued(kind, a);
  }
  extra() { return [Math.round(this.ck * 100) / 100, this.k, this.pour.stop === null ? -1 : Math.round(this.pour.stop * 100) / 100, this.wind.stop === null ? -1 : Math.round(this.wind.stop * 100) / 100, this.sent, this.pl.t >= 0 ? 1 : 0]; }
  // (someone who comes in late finds the engine as far on as it is, and the plates gone if they have gone)
  extraSync(a) {
    if (!Array.isArray(a)) return; const c = +a[0], E = this.eng, n = clamp(a[4] | 0, 0, 6); if (Number.isFinite(c)) { const d = c - this.ck; this.ck += Math.abs(d) > 0.6 ? d : d * 0.2; } if ((a[1] | 0) > this.k) this.k = Math.min(2, a[1] | 0);
    if (+a[2] >= 0 && this.pour.stop === null) { this.pour.stop = +a[2]; if (this.pour.dead < 0) this.pour.dead = 5; E.boiler.visible = E.d2.enabled = true; } if (+a[3] >= 0 && this.wind.stop === null) { this.wind.stop = +a[3]; E.cab.visible = E.eyes[0].visible = true; E.chim.visible = true; }
    while (this.sent < n) E.w[this.sent++].H.visible = true; if ((a[5] | 0) > 0 && this.pl.t < 0) { this.pl.t = 3.9; this.pl.a = true; this.slick.up = 8.9; }
  }

  // ================================================================ the host
  run(dt) {
    this.pour.run_(dt); this.wind.run(dt); this.slick.run(dt); this.haul(dt); const g = this.g; while (this.sent < 6 && this.fr >= SHARE[this.sent] && this.k === 0) this.cue('job', 'w' + this.sent++);
    for (const E of g.enemies) { const c = E.chn; if (!c) continue; if (E.dead) { E.chn = null; continue; } c.y -= c.v * dt; const gy = c.c.p.y + E.half; E.heldT = g.time + 0.2; E.grounded = false; E.vel.set(0, 0, 0); E.pos.set(c.c.p.x + Math.cos(c.a + c.y * 0.004) * 34, gy + Math.max(0, c.y), c.c.p.z + Math.sin(c.a + c.y * 0.004) * 34); E.yaw = c.a + c.y * 0.004; if (c.y <= 0) { E.chn = null; E.heldT = 0; E.launch(V3(rnd(-300, 300), 260, rnd(-300, 300))); } }
    if (this.foe && this.hSt === 'fight' && (this.foe.dead || this.foe.remove)) { const F = this.foe, p = F.puppet && F.puppet.feet ? F.puppet.feet : F.pos; this.cue('fell', [Math.round(p.x - this.A.c[0]), Math.round(p.z - this.A.c[1]), Math.round(p.y + 300), Math.round((F.puppet ? F.puppet.yaw3 : 0) * 100) / 100]); }
    if (this.eng.t > 0) for (const E of g.enemies) { if (E.dead || E.isBoss || E.remote) continue; const [x, y] = this.loc(E.pos); if (Math.abs(x) < 1500 && y > this.eng.x + EN.front - 200 && y < this.eng.x + EN.back) this.smash(E, 2, V3(Math.sign(x), 0.6, -0.4)); else if (this.eng.t > 2) { if (E.goT === undefined) E.goT = this.t + rnd(0, 2.4); else if (this.t > E.goT) { E.goT = this.t + 1; this.smash(E, 1.2, V3(0, 1, 0)); } } }
  }

  // ================================================================ everyone
  frame(dt) {
    super.frame && super.frame(dt); this.ck += dt; const g = this.g, [px, py] = this.loc(g.player.pos), k = this.place(g.player.pos); this.pour.tick(dt); this.wind.tick(dt); this.slick.tick(dt); void px; void py;
    { const want = this.pl.t >= 0 ? 3 : k; for (let i = 0; i < 4; i++) this.mix[i] += clamp((i === want ? 1 : 0) - this.mix[i], -dt * 0.8, dt * 0.8); }
    this.himTick(dt); this.plates(dt); this.partTick(dt); this.engine(dt); this.doors(dt); this.folkTick(dt);
  }
  // ---- him. At work: a list of jobs, done one after another; between them he hangs over the engine and looks at you
  put(p, yaw) { const B = this.lb, a = this.A.c; B.feet.set(a[0] + p.x, p.z - 300, a[1] + p.y); B.yaw3 = yaw; this.sm.compose(B.feet, new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), yaw), V3(S3, S3, S3)); this.him.gy = -(p.z - 300) / S3; }
  himTick(dt) {
    const g = this.g, Q = this.him, B = this.lb, K = this.crane, E = g.boss && g.boss.boss && g.boss.boss.art === 'Gaffer' ? g.boss : null; B.time += dt; K.begin();
    for (const c of this.chains) { c.t += dt; const u = c.t < 0.4 ? 1 - ease(c.t / 0.4) : c.t > 4.6 ? ease(clamp((c.t - 4.6) / 0.7, 0, 1)) : 0; if (u < 1) K.chain(c.p.clone().setY(c.p.y + 90 + 5600 * u), c.p.clone().setY(c.p.y + 6900), 1); } this.chains = this.chains.filter((c) => c.t < 5.4);
    if (E && !E.dead && E.puppet && E.puppet.actor && E.puppet.feet) { if (this.hSt !== 'fight') { this.hSt = 'fight'; this.foe = E; this.hT = 0; Q.show(false); this.job = null; this.jobs.length = 0; this.finish(); } this.hT += dt; const t = E.act && E.act.n === 'enter' ? E.act.t : 9, D = (this.wk = this.wk || {}); if (t > 2.6 && t < 3 && !D.a) { D.a = true; this.loud('S_GafferRoar', E.pos, 1.5, 1); g.shakeAt(E.pos, 900); } const A = E.puppet.actor.rig(E.puppet.rootMatrix()); for (const [a, b, s] of A.lines) K.chain(a, b, s * S3 * 0.5); if (this.pl.t >= 0 && this.pl.t < 2.4) for (const [i, w] of A.wr.entries()) for (const q of [i * 2, i * 2 + 1]) { const p = this.pl.L[3 - q].H.position; K.chain(p.clone().setY(p.y + 2540), w.clone().applyMatrix4(E.puppet.rootMatrix()), 0.7); } K.follow(E.puppet.feet.x, E.puppet.feet.z, dt, A.lugs); K.end(); return; }
    if (this.hSt === 'end') { this.endTick(dt); K.end(); return; } if (this.hSt !== 'work') { K.follow(this.A.c[0], this.A.c[1] + 7000, dt, null); K.end(); return; }
    const p = this.hp, J = this.job || (this.jobs.length ? (this.job = this.begin(this.jobs.shift())) : null), pl = this.loc(g.player.pos); let gx, gy, gz, yaw, act = null, sp = 1500;
    if (J) { J.t += dt; const q = this.work(J, dt); [gx, gy, gz] = q; yaw = q[3]; act = q[4]; sp = q[5] || 1700; } else { const T = B.time; gx = 700 * Math.sin(T * 0.21); gy = 1300 + 2300 * Math.sin(T * 0.13); gz = 4700; yaw = Math.atan2(pl[0] - p.x, pl[1] - p.y); this.idle = (this.idle || 0) + dt; const c = this.idle % 9; act = c > 5 && c < 6.9 ? { n: 'shoo', t: c - 5 } : null; }
    const go = (v, w, k2, m) => clamp((w - v) * k2, -m, m); for (const [c, w, m] of [['x', gx, sp], ['y', gy, sp], ['z', gz, 1500]]) { const v = 'v' + c, a = go(p[c], w, 3, m); p[v] += clamp(a - p[v], -4200 * dt, 4200 * dt); p[c] += p[v] * dt; } const d = Math.atan2(Math.sin(yaw - B.yaw3), Math.cos(yaw - B.yaw3)); this.put(p, B.yaw3 + clamp(d, -dt * 2.4, dt * 2.4)); Q.set(act); Q.tick(dt); Q.wear(this.root, this.sm); Q.show(true); Q.rig(this.sm); for (const [a, b, s] of Q.lines) K.chain(a, b, s * S3 * 0.5);
    if (J && J.m && J.m.visible) { const L = J.hold || [[-1, 0, 0], [1, 0, 0]]; L.forEach(([x, y, z], i) => { const a = J.m.localToWorld(V3(x, z, y)); K.chain(a, Q.at(i ? 'hok' : 'grb', 0, i ? -128 : -60, 0, this.sm), 0.8); }); } K.follow(B.feet.x, B.feet.z, dt, Q.lugs); K.end();
  }
  // a job: what he has on his hooks. The thing itself goes where it belongs when he has put it down
  begin(name) {
    const J = { name, t: 0, hits: 0 }, H = this.eng; if (name[0] === 'w') { const W = H.w[+name.slice(1)]; if (!W || W.H.visible) return null; J.W = W; J.T = JT.w; J.m = new THREE.Group(); const q = this.piece(N.drv(), J.m); q.quaternion.identity(); if (W.e < 0) J.m.rotation.y = Math.PI; J.hold = [[0, -300, EN.r * 0.86], [0, 300, EN.r * 0.86]]; } else { const P = H[name]; if (!P || P.visible) return null; J.P = P; J.T = JT[name]; J.m = P; J.hold = name === 'boiler' ? [[0, -2300, 2760], [0, 1900, 2840]] : name === 'cab' ? [[-900, 3200, 3300], [900, 3200, 3300]] : [[-200, 0, 940], [200, 0, 940]]; }
    if (J.W) { J.m.visible = false; this.root.add(J.m); } return J;
  }
  work(J, dt) {
    const g = this.g, t = J.t, a = this.A.c, m = J.m, bang = (p, big) => { this.loud(big ? 'S_BigClang' : 'S_Clank', p, big ? 1.5 : 0.8, big ? 1 : rnd(0.9, 1.1)); g.fx.sparks(p, V3(0, 1, 0), [1, 0.75, 0.35], big ? 30 : 8); if (big) { g.shakeAt(p, 900); g.fx.dust(p, [0.5, 0.44, 0.4], 420); } }, end = () => { this.job = null; if (J.W) m.removeFromParent(); }; void dt;
    const knock = (t0, at) => { const u = t - t0; for (const [i, q] of [0.46, 1.26, 2.06].entries()) if (u > q && J.hits === i) { J.hits++; bang(at); } return { n: 'hammer', t: Math.min(2.4, u) }; };
    if (J.W) {
      const { e, i } = J.W, wy = EN.wy[i], X = e * EN.wx, Y = e > 0 ? Math.PI / 2 : -Math.PI / 2; void Y; if (t > J.T) { end(); return [0, 1400, 4700, Math.PI, null]; } if (t < 0.9) return [e * 900, wy, 4850, Math.PI, { n: 'parts', t: Math.min(1.1, t) }];
      // out from the engine's side, down, in and on
      const k = t < 3 ? 0 : ease(clamp((t - 3) / 2, 0, 1)), s = ease(clamp((t - 5) / 0.7, 0, 1)), out = 1500 * (1 - s), z = lerp(3600, EN.axle, k); if (!J.on) { J.on = true; m.visible = true; bang(this.abs(e * 900, wy, 4000)); } if (t < 5.75) { const hx = X + e * out * ease(clamp((t - 0.9) / 1.6, 0, 1)); m.position.set(this.hp.x + a[0] + (X + e * 1500 * (1 - s) - this.hp.x) * clamp((t - 1.4) / 1.6, 0, 1), z, a[1] + this.hp.y + (wy - this.hp.y) * clamp((t - 1.4) / 1.6, 0, 1)); return [hx + e * 40, wy, z + 1230, e > 0 ? -Math.PI / 2 : Math.PI / 2, { n: 'carry', t: 0 }, 1900]; }
      if (!J.done) { J.done = true; m.visible = false; J.W.H.visible = true; this.eng.got++; bang(this.abs(X + e * 60, wy, EN.axle), true); } if (t < 8.2) return [X + e * 900, wy, 1500, e > 0 ? -Math.PI / 2 : Math.PI / 2, knock(5.8, this.abs(X + e * 120, wy, EN.axle)), 1500]; return [e * 1500, wy, 4700, Math.PI, null, 1500];
    }
    // the big pieces come over from the far side
    const B = J.name === 'boiler', cb = J.name === 'cab', top = B ? 2830 : cb ? 3440 : 3740, py = B ? -200 : cb ? 3300 : CHIM[0], up = B ? 1000 : cb ? 560 : 170, base = J.name === 'chim' ? CHIM[1] : 0, x0 = 4500, hz = (d) => d + top + 960; if (t > J.T) { end(); return [0, 1400, 4700, Math.PI, null]; }
    if (t < 2) return [x0, py, hz(-900), Math.PI, t > 1.4 ? { n: 'carry', t: 0 } : null, 2600]; if (!J.on) { J.on = true; m.visible = true; bang(this.abs(x0, py, 1500)); }
    const r = ease(clamp((t - 2) / 1.9, 0, 1)), f = ease(clamp((t - 3.9) / (B ? 3.6 : 3.2), 0, 1)), t2 = B ? 7.5 : 7.1, dn = ease(clamp((t - t2) / 1.6, 0, 1)), d = lerp(-900, up, r) * (1 - dn), x = x0 * (1 - f); m.position.set(x, base + d, J.name === 'chim' ? CHIM[0] : 0); m.rotation.z = -0.02 * Math.sin(t * 2.3) * (1 - dn);
    if (dn >= 1 && !J.done) { J.done = true; m.position.set(0, base, J.name === 'chim' ? CHIM[0] : 0); m.rotation.z = 0; const p = this.abs(0, py, B ? 1300 : cb ? 1300 : 2800); bang(p, true); if (B) { for (let i = 0; i < 7; i++) g.fx.dust(this.abs(rnd(-1400, 1400), -3800 + i * 1100, 1300), [0.5, 0.44, 0.4], 420); this.eng.d2.enabled = true; } if (cb) this.eng.eyes[0].visible = true; } if (t < t2 + 1.7) return [x, py, hz(d), Math.PI, { n: 'carry', t: 0 }, 2200]; return [B ? 0 : 0, py + (B ? 900 * Math.sin((t - t2) * 0.9) : 0), hz(60), Math.PI, knock(t2 + 1.8, this.abs(0, py, top)), 900];
  }
  // whatever has not been brought by the time it matters is there
  finish() { if (this.job && this.job.W) this.job.m.removeFromParent(); this.job = null; for (const W of this.eng.w) W.H.visible = true; for (const k of ['boiler', 'cab', 'chim']) { const P = this.eng[k]; P.visible = true; P.position.set(0, k === 'chim' ? CHIM[1] : 0, k === 'chim' ? CHIM[0] : 0); P.rotation.z = 0; } this.eng.eyes[0].visible = true; this.eng.d2.enabled = true; }
  // ---- the plates: up he goes with them
  plates(dt) {
    const Q = this.pl; if (Q.t < 0 || Q.gone > 1) return; Q.t += dt; const t = Q.t, u = Math.max(0, t - 0.62), z = Math.min(6200, 1500 * u * u + 160 * u); for (const [i, q] of Q.L.entries()) { q.H.position.y = this.A.c ? (this.T_.h(PLX, q.y) + (t > 0.4 && t < 0.62 ? 8 * Math.sin(t * 90) : 0) + z) : 0; q.H.rotation.x = 0.05 * Math.sin(t * 5 + i) * Math.min(1, u); q.H.visible = z < 5200; }
    if (t > 0.1 && !Q.a) { Q.a = true; this.loud('S_ChainUp', this.abs(PLX, -6700, 2000), 1.4, 0.7); this.loud('S_Groan1', this.abs(PLX, -6700, 1500), 1.2, 0.5); } if (t > 0.95 && !Q.gone) { Q.gone = 1; Q.open(); this.g.guard.has = false; for (let i = 0; i < 5; i++) this.g.fx.dust(this.abs(PLX, -8400 + i * 850, 20), [0.5, 0.42, 0.36], 320); } if (t > 4) Q.gone = 2;
    // and the paint line comes down to make room: every pail on it goes over
    const L = this.slick; if (L.up !== null && L.up < 9) { const was = L.up; L.up += dt; if (was < 1.1 && L.up >= 1.1) { this.loud('S_Clank', this.abs(LOOP.x, -3000, 1800), 1.4, 0.6); for (const q of L.P) if (q.T.st === 0) { q.tip = 0; q.at = 1e9; } } L.rail.position.y = this.T_.h(0, 0) + 4400 * ease(clamp((L.up - 1.9) / 2.2, 0, 1)) ** 1.4; L.rail.visible = L.up < 4.2; }
  }
  // ---- what comes down out of the roof
  partTick(dt) {
    const g = this.g, P = g.player; for (const q of this.partQ) { q.t += dt; if (q.t > -0.62 && !q.m) this.partMake(q); if (!q.m) continue; if (q.st === 'fall') { const h = 5200 * (q.t / 0.62) ** 2; q.m.position.y = q.by + (q.t < 0 ? h : 0); if (q.t >= 0) this.partLand(q); } else if (q.st === 'stand') { q.s += dt; const j = Math.exp(-q.s * 7) * 0.07 * Math.sin(q.s * 44); q.m.rotation.z = j; if (!q.d.enabled && q.s < STAYS) { const dx = P.pos.x - q.p.x, dz = P.pos.z - q.p.z; if (Math.abs(dx) > q.hx + 60 || Math.abs(dz) > q.hz + 60) q.d.enabled = true; } if (q.s > STAYS) { const u = q.s - STAYS; if (q.un) { q.un(); q.un = null; q.d.enabled = false; this.loud('S_Clank', q.p, 0.8, 0.6); this.chips(q.p.clone().setY(q.p.y + 300), 14, IRON, 420, 40); } q.m.position.y = q.by - 900 * u * u; if (u > 1.1) q.st = 'gone'; } } if (q.st === 'gone' && q.m) { q.m.removeFromParent(); q.m = null; } }
    this.partQ = this.partQ.filter((q) => q.st !== 'gone');
  }
  partMake(q) { const H = new THREE.Group(), I = new THREE.Group(); H.add(I); q.p = this.abs(q.x, q.y, 0); H.position.copy(q.p); H.rotation.y = q.yaw; this.root.add(H); q.m = I; const add = (pair, x, y, z, yaw = 0, s = 1) => this.piece(pair, I, x, y, z, yaw, s); if (q.k === 0) { const w = add(N.drv(), 0, 0, EN.r * 0.8); w.quaternion.setFromEuler(new THREE.Euler(0, 0, 0.12)); q.r = EN.r; } else if (q.k === 1) { const w = add(C.patGear(1, 560), 0, 0, -150, 90); w.material.uniforms.uColor.value.setRGB(0.55, 0.5, 0.5); q.r = 540; } else if (q.k === 2) add(S.coil(2), 0, 0, 0, 0, 1.7); else if (q.k === 3) add(S.leafSpring(0), 0, 0, 0, 0, 0.8); else add(A_.pail(Math.floor(q.yaw * 3) % 5, 1), 0, 0, 0, 0, 1); q.H = H; q.by = 0; q.st = 'fall'; I.position.y = 5200; }
  partLand(q) {
    const g = this.g; q.m.position.y = q.by; q.p.y = 20; g.shakeAt(q.p, q.k < 2 ? 620 : 320); this.loud(q.k < 2 ? 'S_BigClang' : 'S_Clank', q.p, q.k < 2 ? 1.1 : 0.9, rnd(0.8, 1.05)); if (this.host) this.squash(q.p, q.k < 2 ? 330 : 230); if (q.k >= 2) { this.chips(q.p.clone().setY(q.p.y + 60), 10, IRON, 560, 34); if (q.k === 4) this.slick.splat(q.p, 460, Math.floor(q.yaw * 3) % 5); q.st = 'gone'; return; }
    q.st = 'stand'; q.s = 0; const c = Math.abs(Math.cos(q.yaw)), s = Math.abs(Math.sin(q.yaw)), t = 110, w = q.r * 0.92; q.hx = c * t + s * w; q.hz = s * t + c * w; if (Math.min(c, s) > 0.35) { q.hx = Math.min(q.hx, w * 0.7); q.hz = Math.min(q.hz, w * 0.7); } q.d = g.phys.addDoor(new THREE.Box3(V3(q.p.x - q.hx, -40, q.p.z - q.hz), V3(q.p.x + q.hx, q.r * 1.5, q.p.z + q.hz))); q.d.enabled = false; this.solids.push(q.d); q.un = this.shut(q.x, q.y, q.hx, q.hz); this.parts = this.parts.filter((o) => o.st === 'stand'); this.parts.push(q);
  }
  // ================================================================ the end of it
  fell_(a) {
    if (this.hSt === 'end') return; this.hSt = 'end'; this.hT = 0; this.won = true; this.ed = {}; const p = this.hp, F = this.foe, Q = this.him; if (F && F.puppet) { if (F.puppet.actor && F.puppet.actor.cur) for (const c in Q.cur) Q.cur[c] = F.puppet.actor.cur[c].slice(); F.puppet.visible = false; if (F.puppet.actor && F.puppet.actor.show) F.puppet.actor.show(false); F.remove = true; } Q.from = null; Q.n = ''; Q.sw.on = false; Q.set({ n: 'die', t: 0 }); p.x = +a[0] || 0; p.y = +a[1] || 0; p.z = +a[2] || 950; p.x0 = p.x; p.y0 = p.y; p.z0 = p.z; this.lb.yaw3 = +a[3] || 0; this.lb.time = 0; this.finish(); this.loud('S_GafferRoar', this.abs(p.x, p.y, p.z), 1.4, 0.86); this.g.toSpawn = Math.min(this.g.toSpawn, this.g.spawned);
  }
  endTick(dt) {
    const g = this.g, D = this.ed, Q = this.him, B = this.lb, p = this.hp, K = this.crane, E = this.eng; this.hT += dt; const t = this.hT, seat = [0, EN.dome + 390], k = ease(clamp((t - 0.9) / 1.75, 0, 1)), dn = ease(clamp((t - 2.75) / 0.9, 0, 1)), zUp = 4650, zS = 3500;
    // over the engine; down with it; and when the chains have gone, over the side
    if (t < 4.45) { p.x = lerp(p.x0, seat[0], k); p.y = lerp(p.y0, seat[1], k); p.z = t < 2.75 ? lerp(p.z0, zUp, ease(clamp((t - 0.55) / 1.0, 0, 1))) : t < 3.95 ? lerp(zUp, zS, dn) : lerp(zS, zS + 420, ease(clamp((t - 3.95) / 0.5, 0, 1))); } else if (!D.down) { D.vx = D.vx === undefined ? -520 : D.vx - 900 * dt; D.vz = (D.vz || 0) - 2100 * dt; p.x += D.vx * dt; p.z += D.vz * dt; if (p.x > -2350 && p.z < 3500 && p.x > -1500) p.z = Math.max(p.z, 3300 - (1500 + p.x < 0 ? 0 : 0)); if (p.z < 420) { p.z = 420; D.down = true; const q = this.abs(p.x, p.y, 20); this.loud('S_GafferDown', q, 1.6, 0.8); this.loud('S_Explosion', q, 1, 0.6); g.shakeAt(q, 1500); g.fx.dust(q, [0.5, 0.44, 0.4], 700); this.chips(this.abs(p.x, p.y, 500), 20, IRON, 900, 50); if (this.host) this.squash(q, 700); } }
    const want = t < 4.45 ? (k < 1 ? lerp(B.yaw3, Math.PI, Math.min(1, dt * 4)) : Math.PI) : B.yaw3; let d = Math.atan2(Math.sin(want - B.yaw3), Math.cos(want - B.yaw3)); if (t < 4.45) d = Math.atan2(Math.sin(Math.PI - B.yaw3), Math.cos(Math.PI - B.yaw3)); this.put(p, B.yaw3 + clamp(d, -dt * 3, dt * 3)); Q.set({ n: 'die', t }); Q.core = t < 2.5 ? 1 : 0; Q.out = t > 4.4 ? clamp((t - 4.4) / 1.4, 0, 1) : 0; Q.tick(dt); Q.wear(this.root, this.sm); Q.show(true); Q.rig(this.sm); if (t < 4.5) { for (const [a, b, s] of Q.lines) K.chain(a, b, s * S3 * 0.5); } const L = t < 4.2 ? 4 : t < 4.32 ? 3 : t < 4.42 ? 2 : t < 4.5 ? 1 : 0; const at = Q.lugs.map((q, i) => (i < L ? q : V3(K.x + (i % 2 ? -1 : 1) * 130, 5200, K.z))); K.follow(t < 4.45 ? B.feet.x : K.px, t < 4.45 ? B.feet.z : K.pz, dt, at); for (const [i, s] of [[0, 4.2], [1, 4.32], [2, 4.42], [3, 4.5]]) if (t > s && !D['c' + i]) { D['c' + i] = true; this.loud('S_ChainSnap', B.feet, 1.2, 0.9 + 0.1 * i); g.fx.sparks(Q.lugs[3 - i], V3(0, 1, 0), [1, 0.8, 0.4], 14); }
    // the dome: out of his chest, in his hands, and into its place
    const H = E.dome; if (t > 2.45) { H.visible = true; const f = ease(clamp((t - 2.45) / 0.5, 0, 1)); if (t < 3.7) { const w = Q.at('bod', 0, lerp(10, -88, f) - 28 * f, lerp(96, 150, f), this.sm); E.E.worldToLocal(w); H.position.copy(w); H.scale.setScalar(lerp(0.4, 1, f)); if (t > 3.35) H.position.lerp(V3(0, EN.seat, EN.dome), ease((t - 3.35) / 0.35)); } else { H.position.set(0, EN.seat, EN.dome); H.scale.setScalar(1); if (!D.set) { D.set = true; const w = this.abs(0, EN.dome, EN.seat); this.loud('S_BigClang', w, 1.4, 1.15); this.loud('S_EngineWake', w, 1.6, 1); g.fx.flash(w, [1, 0.6, 0.25], 1400, 0.5, true); g.shakeAt(w, 900); E.eyes[2].visible = true; E.wake = 0; } } }
    if (D.set) { const u = t - 3.7; E.wake = u; if (u > 1.7 && !D.go) { D.go = true; E.t = 0; this.loud('S_Whistle', this.abs(0, -2000, 3000), 1.5, 0.72); E.free(); E.st.visible = false; this.chips(this.abs(0, -3000, 300), 18, WOOD, 700, 60); } }
    if (t > 12 && !D.c) { D.c = true; g.audio.play('S_Win', 0.6, 0.9); }
  }
  // ---- the engine: it shivers, and blows, and goes out the way you came in
  engine(dt) {
    const E = this.eng, g = this.g, P = g.player; if (E.wake === undefined) return; const T = this.t; E.eyes[2].material.uniforms.uGlow.value = Math.min(1.3, E.wake * 2) * (0.92 + 0.08 * Math.sin(T * 21)); if (E.t < 0) { const j = Math.min(1, E.wake) * 7; E.E.position.set(this.A.c[0] + rnd(-j, j), rnd(0, j), this.A.c[1] + rnd(-j, j)); this.steam(dt, 0.6 + E.wake); return; }
    E.t += dt; if (E.gone) return; E.v = Math.min(5200, E.v + 1050 * dt); E.x -= E.v * dt; const slip = E.t < 0.9 ? 12 : 0, a = (E.a = (E.a || 0) + (E.v / EN.r + slip) * dt); E.E.position.set(this.A.c[0], 5 * Math.abs(Math.sin(a * 2)), this.A.c[1] + E.x); for (const W of E.w) W.T.rotation.x = -a * W.e; for (const q of E.rods) { q.s.visible = q.m.visible = true; const b = a + (q.e > 0 ? 0 : Math.PI / 2), cy = -Math.sin(b) * EN.crank, cz = -Math.cos(b) * EN.crank; q.s.position.set(q.e * (EN.wx + 190), EN.axle + cz, EN.wy[1] + cy); q.m.position.set(q.e * (EN.wx + 240), EN.axle + cz, EN.wy[1] + cy); q.m.rotation.x = -Math.asin(clamp((EN.axle + cz - 760) / 2420, -0.3, 0.3)); }
    const f = E.x + EN.front, b = E.x + EN.back; E.d.box.min.z = this.A.c[1] + f - 200; E.d.box.max.z = this.A.c[1] + b; E.d2.box.min.z = this.A.c[1] + f + 200; E.d2.box.max.z = this.A.c[1] + b - 200; this.steam(dt, 2); if ((E.ch = (E.ch || 0) - dt) <= 0) { E.ch = clamp(0.62 - E.v / 9000, 0.1, 0.6); const p = this.abs(0, E.x - 3350, 3900); this.loud('S_Chuff', p, 1.4, 0.8 + E.v / 9000); g.shakeAt(this.abs(0, E.x, 0), 260); for (let i = 0; i < 4; i++) g.fx.add({ pos: p.clone().add(V3(rnd(-80, 80), 0, rnd(-80, 80))), vel: V3(rnd(-160, 160), rnd(520, 900), rnd(-60, 200)), drag: 0.8, life: rnd(1.2, 2), size0: 220, size1: 760, c0: [0.36, 0.33, 0.34, 0.7], c1: [0.44, 0.42, 0.42, 0], tex: 'FX_Smoke' }); }
    if (f < -HY + 60 && this.gates.t < 0) this.burstDoors(); if (!P.dead && (E.me || 0) < T) { const [x, y] = this.loc(P.pos); if (Math.abs(x) < 1450 && y > f - 320 && y < b && P.pos.y < 3000) { E.me = T + 1; const s = Math.sign(x) || 1; P.receiveDamage(this.dmg(1.6), null, false, 0, 0, false, 'The engine'); P.pos.x = this.A.c[0] + s * 1470; P.applyKnockback(V3(s * 1100, 480, -300)); } } if (E.x < -20000) { E.gone = true; E.E.visible = false; E.d.enabled = E.d2.enabled = false; }
  }
  steam(dt, k) { const g = this.g; if (Math.random() < dt * 34 * k) { const e = Math.random() < 0.5 ? -1 : 1, p = this.abs(e * 1400, this.eng.x - 2700 + rnd(-300, 300), 620); g.fx.add({ pos: p, vel: V3(e * rnd(300, 720), rnd(40, 260), rnd(-160, 160)), drag: 1, life: rnd(0.7, 1.3), size0: 120, size1: 520, c0: [0.9, 0.9, 0.92, 0.55], c1: [0.95, 0.95, 0.96, 0], tex: 'FX_Smoke' }); } }
  burstDoors() {
    const g = this.g, L = this.gates, at = this.abs(0, -HY, 1600); L.t = 0; L.open(); this.loud('S_Explosion', at, 1.5, 0.55); this.loud('S_HitWood', at, 1.6, 0.45); g.shakeAt(at, 1800); this.chips(at, 30, WOOD, 1300, 60); for (let i = -2; i <= 2; i++) g.fx.dust(this.abs(i * 800, -HY + 60, 200), [0.5, 0.42, 0.36], 520); this.planks.forEach((q, i) => { q.t = 0; q.m.visible = true; q.m.position.copy(this.abs(-1400 + i * 560, -HY + 100, 900 + 420 * (i % 3))); q.v.set(rnd(-620, 620), rnd(520, 1100), rnd(-300, 900)); });
    for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1; this.folkQ.push([this.abs(-3165 + s * (110 + 150 * Math.floor(i / 2)), -7900 + 60 * (i % 3), 0), Math.PI / 2 - 0.4, i]); } this.fqT = 2.6;
  }
  doors(dt) { const L = this.gates; if (L.t < 0) return; L.t += dt; const u = clamp(L.t / 0.3, 0, 1), b = L.t > 0.3 ? 0.18 * Math.exp(-(L.t - 0.3) * 3) * Math.abs(Math.sin((L.t - 0.3) * 8)) : 0; for (const q of L.L) q.H.rotation.y = q.s * (2.05 * u - b); for (const q of this.planks) { if (q.t < 0) continue; q.t += dt; q.v.y -= 1500 * dt; q.m.position.addScaledVector(q.v, dt); q.m.rotation.x += q.w.x * dt; q.m.rotation.y += q.w.y * dt; q.m.rotation.z += q.w.z * dt; if (q.m.position.y < 30 && q.v.y < 0) { q.m.position.y = 30; q.v.y *= -0.3; q.v.x *= 0.6; q.v.z *= 0.6; q.w.multiplyScalar(0.4); if (Math.abs(q.v.y) < 90) { q.t = -1; q.m.rotation.set(0, q.m.rotation.y, 0); } } } }
  folkTick(dt) {
    const g = this.g; if (this.folkQ.length && (this.fqT -= dt) <= 0) { this.fqT = 0.2; const [p, yaw, i] = this.folkQ.shift(), { c, H } = this.made[i] || (() => { const c = gnome(i + 5, true), H = new THREE.Group(); H.add(c); this.root.add(H); return { c, H }; })(); H.visible = true; H.position.copy(p); H.rotation.y = yaw; this.folk.push({ c, H, t: i * 1.7, up: 0 }); g.fx.dust(p, [0.6, 0.52, 0.42], 60); }
    if (!this.folk.length || g.player.pos.distanceTo(this.abs(-3000, -8000, 0)) > 9000) return; for (const F of this.folk) { F.t += dt; F.up = Math.min(1, F.up + dt * 3); F.H.scale.setScalar(ease(F.up)); animateCharacter(F.c, F.t, 0, { preview: true, rest: true }); const r = F.c.userData.rig, k = sst(0.1, 0.5, Math.sin(F.t * 0.9)), j = k * Math.max(0, Math.sin(F.t * 7)); F.c.position.y = j * 20; if (r) { r.armR.rotation.x = lerp(r.armR.rotation.x, -2.9 + 0.25 * Math.sin(F.t * 9), k); r.armL.rotation.x = lerp(r.armL.rotation.x, -2.7 + 0.25 * Math.sin(F.t * 9 + 1), k); } }
  }
  holdOpen() { return this.eng.t >= 0 && !this.eng.gone ? 'The portal home opens when the engine is gone.' : ''; }
}
void V; void R_; void BEL;
addRules({ iron: { rule: Cinderworks, name: 'The Cinderworks', line: 'They’re building an engine in here. Stop them before it’s finished.', goal: null, piece: ['The Gaffer', 'The foreman is here. Shoot the window in his chest.'] } });
