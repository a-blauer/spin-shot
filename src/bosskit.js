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
