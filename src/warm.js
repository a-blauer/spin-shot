// (NOTES 534) What the graphics card has to make before it can draw a thing for the first time: a program for every sort of surface. Each takes it a good part of a second, and they were made when the thing first came into
// the picture: a level stood still for seconds as you went in, and again when the first of something came. Here they are made ahead: quietly, one at a time, while you walk about the town (the level that is picked first, then the
// others), and what is still missing behind the loading screen (curtain.js). The card makes them on the side, so the picture goes on.
import * as THREE from 'three';
import { fadeOf, toonMaterial } from './render.js';
import { SORTS } from './sorts.js';
import { SunShadow } from './shadow.js';
import { shadowsAhead } from './folk.js';
import { lootAhead } from './loot.js';
import { Affix } from './affix3d.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const done = (R, m) => { const p = R.properties.get(m).currentProgram; return !p || p.isReady(); };
// a stand-in: a thing of its own with the same shape and the same places. (NOTES 614: it was Object.create(o); whatever has a child made from it that way gets a layout of its own in the browser's memory and is slow from then on,
// and so is all of three.js, which then sees two hundred sorts of things where there were five)
function stand(o, m = o.material) {
  let t; if (o.isInstancedMesh) { t = new THREE.InstancedMesh(o.geometry, m, 0); t.instanceMatrix = o.instanceMatrix; t.instanceColor = o.instanceColor; t.count = o.count; t.boundingSphere = o.boundingSphere || null; } else if (o.isSprite) { t = new THREE.Sprite(m); t.center = o.center; } else if (o.isPoints) t = new THREE.Points(o.geometry, m); else if (o.isLineSegments) t = new THREE.LineSegments(o.geometry, m); else if (o.isLine) t = new THREE.Line(o.geometry, m); else t = new THREE.Mesh(o.geometry, m);
  t.userData = o.userData; t.renderOrder = o.renderOrder; return t;
}
// one thing for each sort of surface among these; and its twin, for what goes over from one step of detail to another (lod.js)
function sorts(list, seen = new Set()) {
  const out = []; const put = (o, m) => { const k = m.id + (o.isInstancedMesh ? 'i' : '') + (o.instanceColor ? 'c' : '') + (o.isSkinnedMesh ? 's' : ''); if (seen.has(k)) return; seen.add(k); out.push(m === o.material ? o : stand(o, m)); };
  for (const o of list) { if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite)) continue; for (const m of Array.isArray(o.material) ? o.material : [o.material]) { if (!m || !m.isMaterial) continue; put(o, m); if (o.geometry && o.geometry.userData.lod && m.isShaderMaterial && m.uniforms.uSurf && !m.uniforms.uFade) put(o, fadeOf(m)); } }
  return out;
}
// asks for them; what comes back is still being made
function ask(game, list, cam = game.camera, scene = game.scene) {
  const R = game.renderer, T = R.getRenderTarget(), B = game.bloom; if (B && B.on) { B.size(R); R.setRenderTarget(B.A); }   // (a program is made for where it draws to: the world and the hands are drawn into the glow's own picture first)
  try { return [...R.compile({ traverse: (f) => list.forEach(f), traverseVisible() {} }, cam, scene)]; } catch (e) { console.warn('ahead', e); return []; } finally { R.setRenderTarget(T); }
}
const inScene = (game, only) => { const L = [], other = new Set((game.world.chunkMeshes || []).filter((m) => Math.floor(m.userData.chunk) !== only)); game.scene.traverse((o) => { if (!other.has(o)) L.push(o); }); return L; };

// what comes only once things happen (splinters, shells, what a creature breaks into): one small stand-in for each sort, kept, so that its program is too (tests/review/late.py says which)
const spare = []; let nth = 0; const first = () => { const g = new THREE.BufferGeometry(), F = (n) => new THREE.BufferAttribute(new Float32Array(9).fill(n), 3); g.setAttribute('position', F(0)); g.setAttribute('normal', F(0.57)); g.setAttribute('color', F(0.5)); g.userData.keep = true; return [[{ vcol: true, surface: true, double: true }, 1], [{ vcol: true, cut: 0, hewn: 0 }, 1], [{ vcol: true }, 1], [{ vcol: true, double: true }, 1], [{ vcol: true, metal: 0.42, double: true }, 0]].map(([o, many]) => (many ? new THREE.InstancedMesh(g, toonMaterial(o), 1) : new THREE.Mesh(g, toonMaterial(o)))); };
const all = (L) => { const O = []; for (const o of L) o.traverse((q) => { if (q.material) O.push(q); }); return O; };
const more = () => { const f = nth ? SORTS[nth - 1] : first; if (!f) return false; nth++; try { spare.push(...all(f())); } catch (e) { console.warn('sorts', e); } return true; };
const spares = () => { while (more()); return spare; };
// (NOTES 543) a program is thrown away when the last thing that used it goes, and had to be made again for the next (the mark under the next blow, the next pool of fire). They are few: each is kept for good
let kept = 0; export function keepPrograms(R) { const L = R.info.programs; if (L.length < kept) kept = 0; for (; kept < L.length; kept++) if (!L[kept].kept) { L[kept].kept = true; L[kept].usedTimes++; } }
// and three.js gives a shader's text a new number once nothing uses it any more, so that it does not know its own program again: of each pair of shaders, the first surface that is thrown away stays
// (NOTES 561) for each of the renderers (the pages of the menu have some of their own); and it stays for good, also when it is thrown away a second time: that freed it after all, and five programs were made again each time a level was gone into
const HELD = new Map(), STAY = new WeakSet(), drop = THREE.Material.prototype.dispose;
THREE.ShaderMaterial.prototype.dispose = function () {
  if (STAY.has(this)) return; const who = (this._listeners && this._listeners.dispose) || []; let stay = false;
  for (const w of who) { let V = HELD.get(w); if (!V) HELD.set(w, V = new Map()); let F = V.get(this.vertexShader); if (!F) V.set(this.vertexShader, F = new Set()); if (!F.has(this.fragmentShader)) { F.add(this.fragmentShader); stay = true; } }
  if (stay) STAY.add(this); else drop.call(this);
};

// ---- behind the loading screen: everything that stands in this level, seen or not
// (NOTES 553) Made is not yet drawn. On Windows the card finishes a program only when something is first drawn with it, and a thing's corners and pictures are sent to it only then: the first of every sort of creature, mark and
// flash held the game up in the middle of a fight, two programs in three. So one of every sort is drawn once behind the loading screen, small, into a corner of the picture's own target, for nobody to see
const STAGE = new THREE.Scene(), nop = () => {}, fw = new THREE.Vector3(); STAGE.matrixAutoUpdate = STAGE.matrixWorldAutoUpdate = false; STAGE.updateMatrixWorld = nop;
function drawOnce(game, list, cam = game.camera, scene = game.scene) {
  const R = game.renderer, B = game.bloom; if (!list.length || !(B && B.on)) return 0; const back = [], T = R.getRenderTarget(), ac = R.autoClear, C = cam.clone(); C.matrixAutoUpdate = false; C.matrixWorld.copy(cam.matrixWorld); C.matrixWorldInverse.copy(cam.matrixWorldInverse); C.matrixWorldAutoUpdate = false; C.layers.enableAll(); fw.setFromMatrixColumn(cam.matrixWorld, 2).multiplyScalar(-400).add(new THREE.Vector3().setFromMatrixPosition(cam.matrixWorld));
  const own = (o) => { const g = o.geometry, P = g && g.attributes && g.attributes.position; if (!P || !P.count || (o.isInstancedMesh && !(o.instanceMatrix && o.instanceMatrix.count)) || o.isBatchedMesh) return null;
    if (g.isInstancedBufferGeometry && !g.instanceCount) { g.instanceCount = 1; back.push(() => { g.instanceCount = 0; }); } if (!g.drawRange.count) { const a = g.drawRange.start; g.setDrawRange(0, Infinity); back.push(() => g.setDrawRange(a, 0)); }
    if (!g.boundingSphere) g.computeBoundingSphere(); const r = g.boundingSphere ? g.boundingSphere.radius : 0, k = r > 0 && isFinite(r) ? 90 / r : 1, m = new THREE.Matrix4().makeScale(k, k, k).setPosition(fw);
    const t = stand(o); t.frustumCulled = false; t.matrixAutoUpdate = t.matrixWorldAutoUpdate = false; t.matrixWorld.copy(m); if (o.isInstancedMesh) t.count = 1; return t; };
  STAGE.fog = scene.fog; STAGE.environment = scene.environment; STAGE.children = list.map(own).filter(Boolean); const n = STAGE.children.length;
  B.size(R); const A = B.A, vp = A.viewport.clone(), sc = A.scissor.clone(), st = A.scissorTest; A.viewport.set(0, 0, 48, 48); A.scissor.set(0, 0, 48, 48); A.scissorTest = true; R.setRenderTarget(A); R.autoClear = false;
  try { R.clearDepth(); R.render(STAGE, C); } catch (e) { console.warn('once', e); } finally { for (const f of back) f(); STAGE.children = []; A.viewport.copy(vp); A.scissor.copy(sc); A.scissorTest = st; R.setRenderTarget(T); R.autoClear = ac; }
  return n;
}
// until the card has done all it was told
export const told = async (R, most = 12000) => { const gl = R.getContext(), f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), t = performance.now(); gl.flush(); while (f && performance.now() - t < most) { const s = gl.clientWaitSync(f, 0, 0); if (s !== gl.TIMEOUT_EXPIRED) break; await wait(12); } if (f) gl.deleteSync(f); };

// (NOTES 614) what your class casts, and the classes of those who play with you: their programs were made ahead but not drawn with, and the first use of each ability held the picture up
function spellParts(game) {
  const L = []; try { game.warmSpells(game.renderer, game.camera); const ids = new Set(Object.values((game.net && game.net.ghosts && [...game.net.ghosts.values()]) || []).map((q) => q && (q.cls || (q.look && q.look.cls))).filter(Boolean)); for (const id of ids) game.spellsOf(id); for (const k in game.spellKits || {}) { const q = game.spellKits[k]; if (q && q.traverse) L.push(...all([q])); } const F = game.fx; for (const w of F.waves.L.slice(0, 1)) L.push(...all([w.w, w.f])); L.push(...all([F.waves.R[0].M, F.bolts.L[0].M])); } catch (e) { console.warn('spells', e); } return L;
}
export async function warmLevel(game, tell = () => {}, town = false, per = 60) {   // town: only what stands there; nothing breaks, burns or is shot at in it. per: how many at a time; few while a film is playing in front of it
  if (!town) Affix.ahead();
  const R = game.renderer, t0 = performance.now(), D = game.descent, W = sorts([...inScene(game, D.arena), ...(town ? [] : [...spares(), ...spellParts(game)]), ...all([...((D.rule && D.rule.spare) || []), ...((D.raid && D.raid.spare) || [])])]), M = ask(game, W), V = town ? null : game.vm, H = []; if (V && V.scene) { V.scene.traverse((o) => H.push(o)); M.push(...ask(game, sorts(H), V.camera, V.scene)); }
  const total = M.length || 1; let left = M; while (left.length && performance.now() - t0 < 25000) { left = left.filter((m) => !done(R, m)); tell(1 - left.length / total); if (left.length) await wait(30); }
  const t1 = performance.now(); let once = 0; for (let i = 0; i < W.length; i += per) { once += drawOnce(game, W.slice(i, i + per)); await wait(per < 60 ? 30 : 0); } if (V && V.scene) once += drawOnce(game, sorts(H), V.camera, V.scene); 
  // (NOTES 606) and the creatures that come here, every one of them at each of its four steps of detail: their shapes used to be sent to the card when the first of each came round a corner, and again as it came nearer
  { const B = []; game.scene.traverse((o) => { if (o.userData.book) B.push(o); }); for (let i = 0; i < B.length; i += 8) { once += drawOnce(game, B.slice(i, i + 8)); await wait(0); } }
  for (const o of W) if (o.userData.maps) for (const t of o.userData.maps) if (t.image) R.initTexture(t);      // (what shows several pictures in turn)
  if (!town) await lootAhead(R).catch(() => { /* they come when they are wanted */ });
  const trees = game.guard ? await game.guard.ahead() : null;
  SunShadow.first(R); shadowsAhead(R); await told(R);
  return { n: total, once, trees, ms: performance.now() - t0, draw: performance.now() - t1 };
}

// ---- in the town: one at a time, the picked level first
let busy = [], made = null, rest = 3, queue = null, for_ = -1, had = 0; const seen = new Set();
export function warmIdle(game, dt, arena) {
  const R = game.renderer; if ((rest -= dt) > 0 || !R.extensions.has('KHR_parallel_shader_compile')) return;
  if (busy.length) { busy = busy.filter((m) => !done(R, m)); if (busy.length) { rest = 0.1; return; } if (made) drawOnce(game, [made]); made = null; rest = 0.05; return; }   // (NOTES 553) and drawn with, here, where nothing is going on: most of it need not be waited for behind the first loading screen
  const A = game.world.chunkMeshes || []; if (!queue || for_ !== arena || A.length !== had) { for_ = arena; had = A.length; const o = (m) => (m.userData.chunk === arena ? -1 : m.userData.chunk); queue = sorts([...A.filter((m) => !m.userData.off).sort((a, b) => o(a) - o(b)), ...spare], new Set()).filter((q) => !seen.has(q.material.id + (q.isInstancedMesh ? 'i' : '') + (q.instanceColor ? 'c' : ''))); }
  const q = queue.shift(); if (!q) { const n = spare.length; if (more()) { queue = sorts(spare.slice(n)); rest = 0.05; return; } rest = 4; return; } seen.add(q.material.id + (q.isInstancedMesh ? 'i' : '') + (q.instanceColor ? 'c' : '')); busy = ask(game, [q]); made = q; rest = 0.14;
}
if (typeof window !== 'undefined') window.__fadeOf = fadeOf;   // (for tests/review/late_use.py)
