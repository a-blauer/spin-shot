// (NOTES 339) co-op: the things an ability puts in the world (the dragon, owls, saws, totems, turrets, bubbles, storms,
// mines, thrown bombs...) are drawn for partners too. A factory that builds one is registered here by name (`mkReg`), and
// what it builds is tagged with that name and the arguments it was built with (userData.mk). The owner sends, ten times a
// second, every tagged thing in the scene: what it is, how it was built, and where it is (its own transform and its
// children's, for the parts that spin or grow). A partner builds the same thing from the same factory, eases it toward
// each update, and takes it away when it is no longer listed.
import * as THREE from 'three';

export const MK = {};
const okArg = (a) => a === null || typeof a === 'number' || typeof a === 'string' || typeof a === 'boolean';
export function mkTag(o, name, args) { if (o && o.userData && args.every(okArg)) o.userData.mk = [name, args.map((a) => (typeof a === 'number' ? Math.round(a * 100) / 100 : a))]; return o; }
export function mkReg(name, fn) { MK[name] = fn; return (...a) => mkTag(fn(...a), name, a); }
export function mkWrap(prefix, obj) { for (const k of Object.keys(obj)) { const f = obj[k]; if (typeof f !== 'function') continue; MK[prefix + k] = f; obj[k] = (...a) => mkTag(f(...a), prefix + k, a); } }

const r1 = (n) => Math.round(n), r3 = (n) => Math.round(n * 1000) / 1000;
const pack = (o) => [r1(o.position.x), r1(o.position.y), r1(o.position.z), r3(o.quaternion.x), r3(o.quaternion.y), r3(o.quaternion.z), r3(o.quaternion.w), r3(o.scale.x), r3(o.scale.y), r3(o.scale.z), o.visible ? 1 : 0];

// the owner: every tagged thing directly under the scene or under one of `roots`, and any extras ([name, args, object])
export function mkCollect(scene, roots, extras) {
  const out = [], seen = new Set();
  const take = (o, name, args, base) => {
    if (out.length >= 60 || seen.has(o.id)) return; seen.add(o.id);
    let T = pack(o);
    if (base) { o.updateMatrixWorld(true); const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); o.matrixWorld.decompose(p, q, s); T = [r1(p.x), r1(p.y), r1(p.z), r3(q.x), r3(q.y), r3(q.z), r3(q.w), r3(s.x), r3(s.y), r3(s.z), o.visible ? 1 : 0]; }
    const ch = !o.userData.mkNoCh && o.children.length <= 10 ? o.children.map(pack) : [];
    out.push([o.id, name, args, T, ch]);
  };
  for (const par of [scene, ...roots]) { if (!par) continue; for (const o of par.children) { const m = o.userData && o.userData.mk; if (m && !o.userData.mirror) take(o, m[0], m[1], par !== scene); } }
  for (const [name, args, o] of extras || []) if (o) take(o, name, args, false);
  return out;
}

// a partner: one of these per player it mirrors
export class MkMirror {
  constructor(scene) { this.scene = scene; this.map = new Map(); this.last = performance.now(); }
  apply(list) {
    this.last = performance.now(); const keep = new Set();
    for (const r of (Array.isArray(list) ? list.slice(0, 60) : [])) {
      if (!Array.isArray(r) || !Array.isArray(r[3]) || r[3].length < 11) continue;
      const [id, name, args, T, ch] = r, key = `${id}:${name}`; keep.add(key);
      let E = this.map.get(key);
      if (!E) { const f = MK[name]; if (!f) continue; let o; try { o = f(...(Array.isArray(args) ? args : [])); } catch (e) { continue; } if (!o || !o.isObject3D) continue;
        o.userData.mirror = true; o.traverse((c) => { c.userData.mirror = true; }); this.scene.add(o); E = { o, T: null, ch: null }; this.map.set(key, E); set(o, T); }
      E.T = T; E.ch = Array.isArray(ch) ? ch : null;
      if (E.ch) E.o.children.forEach((c, i) => { if (E.ch[i] && E.ch[i].length >= 11) set(c, E.ch[i]); });
    }
    for (const [k, E] of this.map) if (!keep.has(k)) { this.scene.remove(E.o); this.map.delete(k); }
  }
  tick(dt) { const k = 1 - Math.exp(-dt * 14); this.t = (this.t || 0) + dt; for (const E of this.map.values()) if (E.T) { ease(E.o, E.T, k); if (E.o.userData.idle) E.o.userData.idle(dt, this.t + (E.o.id % 7)); } }   // (NOTES 499) idle: a thing's own small movements, so an owl flaps on every screen
  clear() { for (const E of this.map.values()) this.scene.remove(E.o); this.map.clear(); }
}
const tq = new THREE.Quaternion();
function set(o, T) { o.position.set(T[0], T[1], T[2]); o.quaternion.set(T[3], T[4], T[5], T[6]).normalize(); o.scale.set(T[7], T[8], T[9]); o.visible = !!T[10]; }
function ease(o, T, k) {
  const dx = T[0] - o.position.x, dy = T[1] - o.position.y, dz = T[2] - o.position.z;
  if (dx * dx + dy * dy + dz * dz > 600 * 600) o.position.set(T[0], T[1], T[2]); else o.position.set(o.position.x + dx * k, o.position.y + dy * k, o.position.z + dz * k);
  tq.set(T[3], T[4], T[5], T[6]).normalize(); o.quaternion.slerp(tq, k); o.scale.lerp(new THREE.Vector3(T[7], T[8], T[9]), k); o.visible = !!T[10];
}
