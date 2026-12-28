// (NOTES 534) What the graphics card has to make before it can draw a thing for the first time: a program for every sort of surface. Each takes it a good part of a second, and they were made when the thing first came into
// the picture: a level stood still for seconds as you went in, and again when the first of something came. Here they are made ahead: quietly, one at a time, while you walk about the town (the level that is picked first, then the
// others), and what is still missing behind the loading screen (curtain.js). The card makes them on the side, so the picture goes on.
import * as THREE from 'three';
import { fadeOf, toonMaterial } from './render.js';
import { SORTS } from './sorts.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const done = (R, m) => { const p = R.properties.get(m).currentProgram; return !p || p.isReady(); };
// one thing for each sort of surface among these; and its twin, for what goes over from one step of detail to another (lod.js)
function sorts(list, seen = new Set()) {
  const out = []; const put = (o, m) => { const k = m.id + (o.isInstancedMesh ? 'i' : '') + (o.instanceColor ? 'c' : '') + (o.isSkinnedMesh ? 's' : ''); if (seen.has(k)) return; seen.add(k); out.push(m === o.material ? o : Object.create(o, { material: { value: m } })); };
  for (const o of list) { if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite)) continue; for (const m of Array.isArray(o.material) ? o.material : [o.material]) { if (!m || !m.isMaterial) continue; put(o, m); if (o.geometry && o.geometry.userData.lod && m.isShaderMaterial && m.uniforms.uSurf && !m.uniforms.uFade) put(o, fadeOf(m)); } }
  return out;
}
// asks for them; what comes back is still being made
function ask(game, list, cam = game.camera, scene = game.scene) {
  const R = game.renderer, T = R.getRenderTarget(), B = game.bloom; if (B && B.on) { B.size(R); R.setRenderTarget(B.A); }   // (a program is made for where it draws to: the world and the hands are drawn into the glow's own picture first)
  try { return [...R.compile({ traverse: (f) => list.forEach(f), traverseVisible() {} }, cam, scene)]; } catch (e) { console.warn('ahead', e); return []; } finally { R.setRenderTarget(T); }
}
const inScene = (game, only) => { const L = [], other = new Set((game.world.chunkMeshes || []).filter((m) => m.userData.chunk !== only)); game.scene.traverse((o) => { if (!other.has(o)) L.push(o); }); return L; };

// what comes only once things happen (splinters, shells, what a creature breaks into): one small stand-in for each sort, kept, so that its program is too (tests/review/late.py says which)
const spare = []; let nth = 0; const first = () => { const g = new THREE.BufferGeometry(), F = (n) => new THREE.BufferAttribute(new Float32Array(9).fill(n), 3); g.setAttribute('position', F(0)); g.setAttribute('normal', F(0.57)); g.setAttribute('color', F(0.5)); g.userData.keep = true; return [[{ vcol: true, surface: true, double: true }, 1], [{ vcol: true, cut: 0, hewn: 0 }, 1], [{ vcol: true }, 1], [{ vcol: true, metal: 0.42, double: true }, 0]].map(([o, many]) => (many ? new THREE.InstancedMesh(g, toonMaterial(o), 1) : new THREE.Mesh(g, toonMaterial(o)))); };
const all = (L) => { const O = []; for (const o of L) o.traverse((q) => { if (q.material) O.push(q); }); return O; };
const more = () => { const f = nth ? SORTS[nth - 1] : first; if (!f) return false; nth++; try { spare.push(...all(f())); } catch (e) { console.warn('sorts', e); } return true; };
const spares = () => { while (more()); return spare; };
// (NOTES 543) a program is thrown away when the last thing that used it goes, and had to be made again for the next (the mark under the next blow, the next pool of fire). They are few: each is kept for good
let kept = 0; export function keepPrograms(R) { const L = R.info.programs; if (L.length < kept) kept = 0; for (; kept < L.length; kept++) if (!L[kept].kept) { L[kept].kept = true; L[kept].usedTimes++; } }
// and three.js gives a shader's text a new number once nothing uses it any more, so that it does not know its own program again: of each pair of shaders, the first surface that is thrown away stays
const HELD = new Map(), drop = THREE.Material.prototype.dispose;
THREE.ShaderMaterial.prototype.dispose = function () {
  const used = this._listeners && this._listeners.dispose && this._listeners.dispose.length; if (used) { let F = HELD.get(this.vertexShader); if (!F) HELD.set(this.vertexShader, F = new Set()); if (!F.has(this.fragmentShader)) { F.add(this.fragmentShader); return; } }
  drop.call(this);
};

// ---- behind the loading screen: everything that stands in this level, seen or not
export async function warmLevel(game, tell = () => {}) {
  const R = game.renderer, t0 = performance.now(), M = ask(game, sorts([...inScene(game, game.descent.arena), ...spares()])), V = game.vm; if (V && V.scene) M.push(...ask(game, sorts((() => { const L = []; V.scene.traverse((o) => L.push(o)); return L; })()), V.camera, V.scene));
  const all = M.length || 1; let left = M; while (left.length && performance.now() - t0 < 25000) { left = left.filter((m) => !done(R, m)); tell(1 - left.length / all); if (left.length) await wait(30); }
  return { n: all, ms: performance.now() - t0 };
}

// ---- in the town: one at a time, the picked level first
let busy = [], rest = 3, queue = null, for_ = -1, had = 0; const seen = new Set();
export function warmIdle(game, dt, arena) {
  const R = game.renderer; if ((rest -= dt) > 0 || !R.extensions.has('KHR_parallel_shader_compile')) return;
  if (busy.length) { busy = busy.filter((m) => !done(R, m)); if (busy.length) { rest = 0.1; return; } }
  const A = game.world.chunkMeshes || []; if (!queue || for_ !== arena || A.length !== had) { for_ = arena; had = A.length; const o = (m) => (m.userData.chunk === arena ? -1 : m.userData.chunk); queue = sorts([...A.slice().sort((a, b) => o(a) - o(b)), ...spare], new Set()).filter((q) => !seen.has(q.material.id + (q.isInstancedMesh ? 'i' : '') + (q.instanceColor ? 'c' : ''))); }
  const q = queue.shift(); if (!q) { const n = spare.length; if (more()) { queue = sorts(spare.slice(n)); rest = 0.05; return; } rest = 4; return; } seen.add(q.material.id + (q.isInstancedMesh ? 'i' : '') + (q.instanceColor ? 'c' : '')); busy = ask(game, [q]); rest = 0.14;
}
if (typeof window !== 'undefined') window.__fadeOf = fadeOf;   // (for tests/review/late_use.py)
