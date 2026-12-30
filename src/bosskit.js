// (NOTES 453) What the chapters' bosses (bossact.js, boss_king.js) share: how a blow is laid on the ground, a step into it, who is near.
import * as THREE from 'three';
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
export const flat = (v) => { const d = Math.hypot(v.x, v.z) || 1; return V3(v.x / d, 0, v.z / d); };
export const ground = (E, at) => { const G = E.game, z = G.zoneZ(at.x, at.z); return V3(at.x, z, at.z); };
export const facing = (E) => { const y = E.puppet && E.puppet.yaw3 !== undefined ? E.puppet.yaw3 : E.yaw; return V3(Math.sin(y), 0, Math.cos(y)); };
export const say = (E, text, col = [1, 0.85, 0.4]) => E.game.hud.floater(E.pos.clone().add(V3(0, E.half * 0.7, 0)), text, col, 1.5);
// who is there, the nearest first (NOTES 516: it was the host first, whoever stood nearer, and most of what the bosses do is meant for the first)
export const near = (E) => { const L = [E.game.player, ...E.game.net.ghosts.values()].filter((T) => !T.dead); return L.length > 1 ? L.sort((a, b) => a.pos.distanceToSquared(E.pos) - b.pos.distanceToSquared(E.pos)) : L; };
export const AMBER = [1, 0.62, 0.22];
let GID = 7e5; export const nextGid = () => ++GID;
// a place where a blow is going to land. look: 1 stone and dust, 2 iron up through the floor, 3 thorns, 4 a chandelier (entities.js)
export const blow = (E, at, r, delay, k, col, gid = 0, look = 1) => { const H = E.game.hazards.marker(ground(E, at), E.attackDamage * k, r, delay, col, look); if (H) { H.label = E.boss.name; if (gid) H.gid = gid; } return H; };
// a step into a blow: along d at v
export const stride = (E, d, v) => { E.moveToward(d, 1); E.bossMoveOverride = v; E.vel.x = d.x * v; E.vel.z = d.z * v; };
// iron spikes up through the floor
export const spikes = (E, at, r, delay, k, g) => { const H = E.game.hazards.marker(ground(E, at), E.attackDamage * k, r, delay, AMBER, 2); if (H) { H.label = E.boss.name; H.gid = 6e5 + (E.id || 0) * 10 + g; } };

// ---- (NOTES 547) What made the Gatekeeper's blows hard to walk away from (NOTES 533), for the others as well: he turns with you while he
// draws back and leads you; he may hold it there a moment longer; and only then is the place marked, about half a second before it lands.
export const foe = (E) => { const T = E.game.net.targetOf(E); return T && T.pos ? T : near(E)[0] || E.game.player; };
// where somebody will be t seconds from now if he goes on as he does, k how much of that is reckoned with, never more than max off
export const ahead = (E, P, t, k = 0.75, max = 720) => { const v = P.vel || V3(), q = Math.hypot(v.x, v.z), m = q > 1 ? 0.88 * Math.min(max, q * Math.max(0, t) * k) / q : 0; return V3(P.pos.x + v.x * m, P.pos.y, P.pos.z + v.z * m); };
export const toward = (E, P, t, k) => flat(ahead(E, P, t, k).sub(E.pos));
export const turnBy = (d, a) => { const b = Math.atan2(d.x, d.z) + a; return V3(Math.sin(b), 0, Math.cos(b)); };
export const yawOf = (d) => Math.atan2(d.z, d.x);
// (NOTES 555) a direction turned toward another, by m at most: he comes round after you with something in his hands
export const veer = (d, w, m) => { const a = Math.atan2(d.x, d.z), q = Math.atan2(w.x, w.z) - a, b = a + clamp(Math.atan2(Math.sin(q), Math.cos(q)), -m, m); return V3(Math.sin(b), 0, Math.cos(b)); };
export const face = (E, d, r = 1600) => { E.aimAt = E.pos.clone().addScaledVector(d, r); };
// a marked place of any shape (floorlooks.js inside(): kind 1 a lane, 2 a wedge)
export const mark = (E, at, r, delay, k, gid = 0, look = 1, sh = null, col = AMBER) => { const H = E.game.hazards.marker(ground(E, at), E.attackDamage * k, r, Math.max(0.05, delay), col, look, sh); if (H) { H.label = E.boss.name; if (gid) H.gid = gid; } return H; };
// how far along d he can step, up to l, and still stand somewhere
export const room = (E, d, l) => { const D = E.game.descent; for (const k of [1, 0.7, 0.4]) { const p = E.pos.clone().addScaledVector(d, l * k); if (!(D && D.openAt) || D.openAt(p.x, p.z)) return l * k; } return 0; };
// a blow drawn back. q: the move's own clock; a: where in its pose the strike begins, h: where it lands; warn: how long before that its place is marked; hold: how much he likes to wait.
// Gives the pose's time. S.th when it lands, S.tm when to mark it (both on the clock q). Set S.th to undefined for the next one
export function drawn(S, q, a, h, warn, hold = 1) {
  if (S.th === undefined) { const r = Math.random(); let w = hold * (r < 0.45 ? 0 : r < 0.8 ? 0.16 + 0.18 * Math.random() : 0.36 + 0.2 * Math.random()); w = Math.max(w, warn + 0.03 - (h - q)); S.th = h + w; S.tm = S.th - warn; S.tr = S.th - (h - a); S.dr = S.tr - w; }
  return q < S.dr ? q : q < S.tr ? a - 0.012 + 0.012 * Math.sin(q * 38) : a + q - S.tr;
}
export const drawRate = (S, q) => (q >= S.dr && q < S.tr ? 0 : 1);
// is this a new move for the body to go over into, or the same one from its start?
export const fresh = (A, act) => (act ? act.n : '') !== A.n || (!!act && act.t < A.t - 0.2);
