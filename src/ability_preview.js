// (NOTES 417) The Training Yard's moving picture: the ability you are looking at, played in the real game. While the page is
// open your gnome stands on the Firing Range (nobody sees it: the page covers the whole screen), a pack of ordinary creatures
// comes at it, and the ability goes off in the form you point at. What the game draws is copied into the page. Everything is put back when the page
// closes: where you stood, your class, your guns, and nothing done here counts toward anything.
import * as THREE from 'three';
import { Meta } from './meta.js';
import { CLASS_SPELLS, SPELL } from './spells.js';
import { VSPOTS } from './map_village.js';

// how each ability is shown. near: it goes off when the pack is this close; d: how far off the pack starts; n: how many;
// run: seconds shown after it goes off; shoot: the trigger is held after it (2: before it as well); more: they keep coming; hold: how
// close they come (the picture is no use with a cap in its face); hp: how tough, in hits of your spell power; gh: or in hits of the gun
const D0 = { near: 640, d: 1150, n: 9, run: 4, hp: 1.1, hold: 270 };
const SC = {
  'gunner:q': { near: 340, run: 2.4, hp: 3 }, 'gunner:1': { near: 800, n: 12, run: 4.2, shoot: 1, gh: 4 }, 'gunner:2': { near: 850, run: 7, more: 1, hp: 0.9 }, 'gunner:3': { near: 850, n: 12, run: 4.6, shoot: 1, gh: 5 }, 'gunner:4': { near: 850, n: 12, run: 6, shoot: 1, more: 1, gh: 5 },
  'mage:q': { near: 340, run: 2.6, hp: 3 }, 'mage:1': { near: 700, run: 3.4 }, 'mage:2': { near: 330, n: 6, run: 5.5, hold: 215, hp: 2 }, 'mage:3': { near: 700, run: 6.5, more: 1, hp: 1.6 }, 'mage:4': { near: 800, n: 12, run: 6.5, more: 1, hp: 1.3 },
  'gunslinger:q': { near: 330, run: 2.6, hp: 3 }, 'gunslinger:1': { near: 560, run: 2.6, gh: 0.9 }, 'gunslinger:2': { near: 800, n: 12, run: 6, shoot: 1, more: 1, gh: 1.6 }, 'gunslinger:3': { near: 560, n: 12, run: 3.6, shoot: 2, gh: 1.6 }, 'gunslinger:4': { near: 640, n: 10, run: 3 },
  'brawler:f': { near: 640, run: 2.4 }, 'brawler:1': { near: 430, run: 2.6, hp: 1.8 }, 'brawler:2': { near: 270, run: 4.4, more: 1, hold: 190, hp: 2 }, 'brawler:3': { near: 330, run: 3.4, hp: 3 }, 'brawler:4': { near: 420, n: 12, run: 6.5, shoot: 1, more: 1, hold: 170, hp: 1.6 },
  'engineer:f': { near: 850, run: 7, more: 1, hp: 0.9 }, 'engineer:1': { near: 420, run: 6, more: 1, hp: 1.6 }, 'engineer:2': { near: 900, run: 6, hp: 0.6 }, 'engineer:3': { near: 800, run: 5, hurt: 0.35, shoot: 1, gh: 5 }, 'engineer:4': { near: 700, run: 4.4 },
  'sniper:f': { near: 330, run: 3, hp: 3, fwd: 900, d: 900 }, 'sniper:1': { near: 1000, d: 1400, run: 1.5, hook: 1, n: 5, hp: 3 }, 'sniper:2': { near: 700, run: 5, hp: 0.6, low: 1 }, 'sniper:3': { near: 800, run: 7, more: 1, hp: 0.9 }, 'sniper:4': { near: 900, n: 14, run: 9, shoot: 1, more: 1, chop: 1 },
  'bomber:f': { near: 560, run: 3 }, 'bomber:1': { near: 640, run: 5 }, 'bomber:2': { near: 640, run: 3.6 }, 'bomber:3': { near: 760, run: 5.5, more: 1 }, 'bomber:4': { near: 760, n: 12, run: 5.5, more: 1 },
};
const GUN = { gunner: 'Rustler', mage: 'Copperhead', gunslinger: 'Saloon Six', brawler: 'Sawbuck', engineer: 'Lawman', sniper: 'Intervention', bomber: 'Homesteader' };   // when nothing you carry will do
const IDLE = { fwd: 0, right: 0, sprint: false, slideHeld: false, fire: false, aim: false, lookX: 0, lookY: 0, jump: 0, slide: 0, slideUp: 0, dash: 0, grapple: 0, reload: 0, interact: 0, back: 0, next: 0, prev: 0, gun1: 0, gun2: 0, firePressed: 0, ping: 0, melee: 0, wield: 0, grenade: 0, barricade: 0, quick: 0, choice: [0, 0, 0, 0] };

export function makeAbilityPreview({ game, audio, renderer, gl, resize }) {
  const box = document.createElement('div'); box.className = 'yp-scr'; box.innerHTML = '<canvas></canvas><i class="yp-key"></i>';
  const cv = box.firstChild, key = box.lastChild, cx = cv.getContext('2d');
  let on = false, G = null, P = null, want = null, S = null, saved = null, t = 0, cast = -1, foes = [], fade = 1, shotT = 0, second = false;
  const w3 = (x, y, z) => { const [a, b] = G.villageRT.w(x, y); return new THREE.Vector3(a, z, b); };
  function start() {
    G = game(); P = G.player; const V = G.villageRT;
    V.rangeOut(); saved = { pos: P.pos.clone(), yaw: P.yaw, pitch: P.pitch, hp: P.health, w: P.weapons.map((q) => Object.assign({}, q)), active: P.active, vm: G.vm.hidden, gr: (P.grenades || []).slice() };
    on = true; G.abPrev = { at: saved };   /* (what it plays counts for nothing: main.js sees to that, step by step) */
    // it is quiet about it: no messages, no tips, and no walls to path round
    for (const k of ['toast', 'banner', 'tip']) G.hud[k] = () => {};
    G.tip = () => {}; G.flowDirection = (from, flee) => { const d = new THREE.Vector3(P.pos.x - from.x, 0, P.pos.z - from.z); if (d.lengthSq() > 1) d.normalize(); return flee ? d.negate() : d; };
    G.vm.hidden = false;
  }
  function clean() {   // the end of one showing: whatever the ability left behind is taken away
    for (const E of foes) { E.dead = true; E.remove = true; if (E.puppet) E.puppet.visible = false; } foes = []; G.enemies = G.enemies.filter((E) => !E.remove);
    try { if (P.grappling) P.endGrapple(false); P.spells.room(); for (let i = 0; i < 4; i++) P.spells.drop(i); } catch (e) { console.warn(e); }
    P.spells.bf = {}; P.spells.st = P.spells.st || {}; P.imbue = null; P.imbueNext = null; P.fallCloud = null; P.rushT = 0; P.rollT = 0; P.deadeyeT = 0; P.abilityCd = 0; P.mcd = 0; P.grappleCd = 0; P.reloading = false; P.shake = 0; P.sprinting = false;
    if (P.shoulder) { P.shoulder.t = 0; P.shoulder.out = 0; try { P.shoulder.update(0.001, P); } catch (e) { /* put away */ } }
    if (P.wield) P.setWield(false); if (G.vm.dualOff) G.vm.dualOff(true); if (G.vm.gold) G.vm.gold.hide(); G.hazards.clear(); G.projectiles.clear(); G.pickups.clear(); G.hitstop = 0; G.fx.parts = []; G.fx.decals = [];
  }
  function stop() {
    if (!on) return; on = false; const V = G.villageRT;
    try { clean(); } catch (e) { console.warn(e); }
    P.pv = null; delete G.abPrev; for (const k of ['toast', 'banner', 'tip']) delete G.hud[k]; delete G.tip; delete G.flowDirection;
    saved.w.forEach((o, i) => { if (P.weapons[i]) Object.assign(P.weapons[i], o); }); P.active = saved.active; P.setClass(Meta.cls()); P.grenades = saved.gr; P.recompute(); P.health = P.maxHealth;
    P.pos.copy(saved.pos); P.vel.set(0, 0, 0); P.yaw = saved.yaw; P.pitch = saved.pitch; if (V && V.on) G.vm.hidden = saved.vm; if (G.updateCamera) G.updateCamera(); P.updateCamera(0.016); audio.hush = false; want = null; S = null; resize();
  }
  // which class, ability (key q, f, 1 to 4), form ('' for the standard one) and additions to play
  function set(cls, k, form, adds) {
    const id = [cls, k, form, adds.join()].join('|'); if (want && want.id === id) return; want = { id, cls, k, form, adds }; { const q = SPELL[((CLASS_SPELLS[cls] || [])[+k - 1] || [])[0]], on1 = q && q.kind === 'passive' ? q.on : ''; key.textContent = on1 === 'reload' ? 'R' : on1 === 'grenade' ? 'G' : k === 'f' ? 'Q' : k.toUpperCase(); key.style.display = on1 === 'timer' ? 'none' : ''; }   // the ones that work by themselves show what sets them off
    if (on) S = null;
  }
  function pack(n, d) {
    const L = (G.map && G.map.enemies) || [0], kinds = [L[0], L[0], L[1] ?? L[0]], GW = G.data.weapons[P.slot.def], gd = GW ? GW.dmg * Math.max(1, GW.pellets || 1) : 30; const f = new THREE.Vector3(-1, 0, 0);
    for (let i = 0; i < n; i++) { const row = Math.floor(i / 5), a = ((i % 5) - 2) * 0.115 + (Math.random() - 0.5) * 0.07, r = d + row * 130 + Math.random() * 90, at = new THREE.Vector3(S.at.x + f.x * Math.cos(a) * r, 120, S.at.z + Math.sin(a) * r);
      const E = G.spawnEnemy(kinds[i % 3], at, false, -1, 1, 1, 0, true); E.rangeTarget = true; E.noDrops = true; E.attackDamage = 1; E.money = 0; E.emerge = 0; E.shield = E.maxShield = 0; E.maxHealth = E.health = Math.max(20, S.gh ? gd * S.gh : P.spellPower() * S.hp); E.pvSp = E.baseSpeed = 250 + Math.random() * 60; foes.push(E); }
  }
  function begin() {
    clean(); const R = VSPOTS.range, D = G.data.weapons, W = want; S = Object.assign({}, D0, SC[W.cls + ':' + W.k]); if (W.cls === 'sniper' && W.form === 'line') { S.hook = 0; S.run = 2.4; } /* (NOTES 544) the Tow Line goes for one of them */ t = 0; cast = -1; fade = 1; second = false; key.classList.remove('hit');
    P.pv = null; P.setClass(W.cls); P.pv = { key: W.k, form: W.form, adds: new Set(W.adds) }; P.cv = W.k === 'f' ? W.form : '';
    for (let i = 0; i < 4; i++) P.spells.drop(i); { const q = (CLASS_SPELLS[W.cls] || [])[+W.k - 1]; if (q) { P.spells.add(q[0], +W.k - 1); P.clsGiven.add(q[0]); P.spells.cd[q[0]] = 0; } }   // only the one being shown: the owl is always out
    const mine = Meta.loadout().map((n) => D.findIndex((w) => w.name === n)).filter((i) => i >= 0), dflt = D.findIndex((w) => w.name === GUN[W.cls]), LO = W.cls === 'sniper' || W.cls === 'gunslinger' ? [dflt, ...mine] : [...mine, dflt];
    P.weapons.forEach((q) => { q.def = -1; q.cores = []; q.mods = []; q.sg = null; }); P.active = 0; for (const d of [...new Set(LO)].filter((d) => d >= 0).slice(0, 2)) P.giveWeapon(d); P.switchTo(0); P.refillAll(); P.recompute(); G.vm.setWeapon(P.weapons[0].def, 0, false);
    P.health = P.maxHealth * (S.hurt || 1); P.overshield = 0; S.at = w3(R.line - 200 - (S.fwd || 0), R.cy, 120); P.pos.copy(S.at); P.vel.set(0, 0, 0); P.yaw = Math.PI / 2; P.pitch = -0.05; P.camRoll = 0; pack(S.n, S.d); shotT = 0;
  }
  const alive = () => foes.filter((E) => !E.dead && !E.remove);
  // one frame's input: look at the nearest of them, use the ability when they are close enough, hold the trigger if it wants shots
  function input(dt) {
    if (!S) begin(); t += dt; const L = alive(), In = Object.assign({}, IDLE, { choice: [0, 0, 0, 0] }); let T = null, best = 1e9;
    for (const E of L) { const d = Math.hypot(E.pos.x - P.pos.x, E.pos.z - P.pos.z); if (d < best) { best = d; T = E; } E.baseSpeed = d < S.hold && !P.chop ? 0 : E.pvSp; }
    P.mcd = Math.max(0, P.mcd || 0); if (!S.hurt) P.health = P.maxHealth; else { P.health = Math.max(P.health, P.maxHealth * 0.2); if (cast < 0) P.health = Math.min(P.health, P.maxHealth * S.hurt); }   /* (NOTES 425) the village heals you while you wait */
    // the eye follows the middle of the pack, a little toward the one in front
    if (T && !(S.hook && cast >= 0)) { const c = new THREE.Vector3(); let k = 0; for (const E of L) { const d = Math.hypot(E.pos.x - P.pos.x, E.pos.z - P.pos.z), q = 1 / (d + 60) ** (cast >= 0 && S.shoot ? 5 : 2); c.addScaledVector(E.pos, q); k += q; } c.divideScalar(k); if (S.low && cast < 0) c.y = 0; if (S.hook && cast < 0) c.set(S.at.x - 750, 0, S.at.z);
      const eye = P.chop ? P.chop.cam : P.eye(), dx = c.x - eye.x, dz = c.z - eye.z, dy = c.y + 20 - eye.y, yw = Math.atan2(-dx, -dz), pt = Math.max(P.chop ? -1.4 : S.hook ? -0.6 : -0.36, Math.atan2(dy, Math.hypot(dx, dz))), e = 1 - Math.exp(-dt * (cast >= 0 && S.shoot ? 11 : 4)); let q = ((yw - P.yaw + Math.PI * 5) % (Math.PI * 2)) - Math.PI; P.yaw += q * e; P.pitch += (pt - P.pitch) * e; }
    if (cast < 0 && t > 0.7 && (best < S.near || t > 5 || (!L.length && t > 2))) { cast = t; key.classList.remove('hit'); void key.offsetWidth; key.classList.add('hit'); try { const k = want.k; if (k === 'q') { P.mcd = 0; P.castMelee(); } else if (k === 'f') { P.abilityCd = 0; P.useAbility(); } else { const sp = SPELL[P.spells.slots[+k - 1]]; if (sp && sp.kind === 'passive') { if (sp.on === 'reload') { P.slot.ammo = Math.min(P.slot.ammo, 1); P.startReload(); } else if (sp.on === 'grenade') { P.grenades = [0]; P.grenadeCd = 0; P.throwGrenade(); } } else P.spells.cast(+k - 1); } } catch (e) { console.warn(e); } }
    const since = cast < 0 ? -1 : t - cast; if (S.shoot && L.length && (S.shoot === 2 ? t > 0.5 : since > 0.25)) { shotT -= dt; In.fire = true; if (shotT <= 0) { In.firePressed = 1; shotT = 0.16; } if (P.dualOn) { In.aim = true; In.aimPressed = In.firePressed; } if (P.slot && P.slot.ammo <= 0 && S.shoot === 2 && cast < 0) { /* the quick reload is the point */ S.near = 1e9; } }
    if (S.more && since > 1.2 && L.length < S.n * 0.45) { if (foes.length < S.n * 4) pack(Math.ceil(S.n * 0.6), S.d * 0.9); }
    fade = since > S.run - 0.3 ? Math.min(1, (since - S.run + 0.3) / 0.3) : Math.max(0, 1 - t / 0.35); if (since > S.run) S = null;
    return In;
  }
  return {
    el: box, set, stop, get on() { return on; },
    // called at the top of every frame: should it be playing? (the page is up, in the village)
    sync(up) { const g = game(), ok = up && want && g && g.villageRT && g.villageRT.on && box.isConnected && box.clientWidth > 20; if (on && (!ok || g !== G)) stop(); else if (ok && !on) start(); return on; },
    since: () => (S ? (cast < 0 ? -1 : t - cast) : 1e9), input, hush(v) { audio.hush = v; },
    // the picture is only as big as its frame on the page
    size(k) { const d = k * Math.min(devicePixelRatio || 1, 1.5), W = Math.round(Math.min(1280, box.clientWidth * d)), H = Math.round(W * box.clientHeight / Math.max(1, box.clientWidth)); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } const p = renderer.getPixelRatio(); if (gl.width !== Math.floor(Math.round(W / p) * p) || gl.height !== Math.floor(Math.round(H / p) * p)) renderer.setSize(Math.round(W / p), Math.round(H / p), false); },
    blit() { cx.drawImage(gl, 0, 0, cv.width, cv.height); if (fade > 0) { cx.fillStyle = `rgba(28,17,8,${fade.toFixed(3)})`; cx.fillRect(0, 0, cv.width, cv.height); } },
  };
}
