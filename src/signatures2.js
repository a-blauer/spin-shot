// The oddities: twenty-five weapons that are not really guns. Each has a `fire` of its own (or rides an ordinary
// gun's firing with a rule on top), and many put things into the world that outlive the shot: a boomerang on its way
// back, a trap ripening in a doorway, an enemy held in the air. Those are ticked here whichever weapon is in hand.
//   fire(p, S, W, g, C, F)   replaces the bullets. F = { muzzle, eye, dir, pdir, aim, damage, pierce, procCoef, spread, pellets }
//   free / ammo()            not fed by a magazine; ammo() says what it runs on instead        can()   may it fire right now
//   charge()                 hold to draw, let go to loose            rkey()  what the reload key does (true: nothing else)
//   hurt()                   sees damage before you take it            bar()   a timing meter under the crosshair
//   pTick / pHit / pWall / pEnd / pGone    the life of a projectile this weapon threw
import * as THREE from 'three';
import { V3, clamp, GOLD, near, say, front, later, mark, dist, camDir, cone, asShot } from './sigkit.js';
import { Meta } from './meta.js';
import { RopeLine } from './rope_line.js';

const UP = V3(0, 1, 0);
const upped = (W) => !!(globalThis.__sigAll || Meta.gunMaxed(W.name));   // (NOTES 545) evolved at the Lectern: an oddity that has something to gain from it (`up`)
const T_ = (p) => p.game.time;
const ctxOf = (C, more) => Object.assign({}, C, { seen: new Set(), hits: 0 }, more || {});
// a thrown thing comes to rest on whatever it hit
const stick = (P, wall, nose = false) => {
  P.stuck = true; P.vel.set(0, 0, 0); P.gravity = 0; P.pos.copy(wall.point).addScaledVector(wall.normal, nose ? 22 : 3);
  if (nose) P.group.quaternion.setFromUnitVectors(V3(0, 0, -1), wall.normal.clone().negate()); else P.group.quaternion.setFromUnitVectors(UP, wall.normal);
  P.group.position.copy(P.pos);
};
const keep = (p, key, P, max) => { const L = p[key] = (p[key] || []).filter((q) => !q.done); L.push(P); while (L.length > max) p.game.projectiles.kill(L.shift()); return L; };
const segDist = (pt, a, b) => { const ab = b.clone().sub(a), t = clamp(pt.clone().sub(a).dot(ab) / Math.max(1, ab.lengthSq()), 0, 1); return pt.distanceTo(a.clone().addScaledVector(ab, t)); };
const inCone = (eye, dir, E, range, half) => { const v = E.pos.clone().sub(eye), d = v.length(); if (d > range + E.radius) return -1; const a = Math.acos(clamp(v.dot(dir) / Math.max(1, d), -1, 1)); return a < half + Math.atan2(E.radius, Math.max(60, d)) ? d : -1; };
const RANK = ['A', 'K', 'Q', 'J', '10', '9', '8'], SUIT = ['s', 'h', 'd', 'c'], REEL = ['CHERRY', 'BELL', 'BAR', 'SEVEN'];
function pokerHand(h) {
  const n = {}; for (const c of h) n[c[0]] = (n[c[0]] || 0) + 1;
  const cnt = Object.values(n).sort((a, b) => b - a), rk = Object.keys(n).map(Number).sort((a, b) => a - b);
  const flush = h.every((c) => c[1] === h[0][1]), straight = rk.length === 5 && rk[4] - rk[0] === 4;
  if (cnt[0] === 5) return ['FIVE OF A KIND', 15];
  if (straight && flush) return ['STRAIGHT FLUSH', 12];
  if (cnt[0] === 4) return ['FOUR OF A KIND', 9];
  if (cnt[0] === 3 && cnt[1] === 2) return ['FULL HOUSE', 7];
  if (flush) return ['FLUSH', 6];
  if (straight) return ['STRAIGHT', 5];
  if (cnt[0] === 3) return ['THREE OF A KIND', 4];
  if (cnt[0] === 2 && cnt[1] === 2) return n[0] === 2 && n[6] === 2 ? ["DEAD MAN'S HAND", 10] : ['TWO PAIR', 3];
  if (cnt[0] === 2) return ['PAIR', 2];
  return ['HIGH CARD', 1];
}

export const SIG2 = {
  // ------------------------------------------------------------------ thrown and returning
  'Come-Back Kid': {   // (NOTES 541) two, thrown by hand in turn. One that hits goes on to the next creature close by, and then home, into the hand that threw it
    name: 'Catch', short: 'Two boomerangs. Each one flies from enemy to enemy, then back to your hand.',
    text: 'Uses no ammo. Hold the trigger to throw one after the other. A boomerang that hits an enemy flies on to the next one nearby, up to 5 enemies, and each hit deals 15% more damage than the last. Then it flies back to your hand and hits everything in its way for half damage. Catching it gives your next throw half of the bonus. Bullet Bounce adds an enemy. Fire Rate makes them fly faster.',
    play: 'Throw it at the closest enemy in a group. A single enemy is hit on the way out and on the way back.', fav: ['Ricochet', 'Rapid Bolt', 'Heavy Rounds'], nomod: { pierce: 'Its shots already go through everything.' },
    free: true, snd: ['S_SwingBig', 0.7, 1.15],
    out: (g) => g.out2 || (g.out2 = [null, null]), kept: (g) => g.kept || (g.kept = [0, 0]),
    ammo(p, S, W, g) { return [String(this.out(g).filter((P) => !P).length), 'IN HAND']; },
    lone: (p) => (p.dualFiring ? 1 : p.game.vm && p.game.vm.offG ? 0 : -1),   // with Dual Wield it has one hand: the left when it is the second gun, the right when another gun is in the left (-1: both)
    can(p, S, W, g) { const o = this.lone(p), O = this.out(g); return o < 0 ? O.some((P) => !P) : !O[o]; },
    shot(p, S, W, g, C) { const O = this.out(g), K = this.kept(g), o = this.lone(p); C.hand = o >= 0 ? o : O[g.turn | 0] ? 1 - (g.turn | 0) : g.turn | 0; g.turn = 1 - C.hand; C.mult *= 1 + K[C.hand]; K[C.hand] = 0; },
    fire(p, S, W, g, C, F) {
      const G = p.game, h = C.hand, tk = p.evoTier(S), V = G.vm, mine = V.feel && V.feel.thrown && V.th && !p.dualFiring, from = mine ? V.handAt(h) : F.muzzle, d = F.aim.clone().sub(from), reach = 1250 * (1 + 0.1 * tk), D = clamp(d.length(), 260, reach);
      const P = p.fireProjectile(from, d.normalize(), F.damage, 1, W); P.life = 9; P.pierce = 99; P.vel.multiplyScalar(1 + 0.12 * tk + 0.6 * Math.max(-0.5, p.stat('FireRate')));
      P.bm = { h, sd: h ? -1 : 1, ph: 0, n: 0, max: 5 + Math.round(Math.max(0, p.stat('Ricochet'))), went: 0, D, wide: Math.min(170, D * 0.17), sp: P.vel.length(), t: 0, off: 0, E: null };
      this.out(g)[h] = P; if (mine) V.throwHand(h); else if (p.dualFiring && V.offM) V.offM.visible = false; if (G.net && G.net.sentShot) G.net.sentShot(P);
    },
    tells: true, home(P) { if (P.bm.ph !== 2) P.damage *= this.homeK || 0.5; P.bm.ph = 2; P.bm.t = 0; P.hit.clear(); },
    next(p, P, at) { const G = p.game; let best = null, bd = 760; for (const E of G.enemies) { if (E.dead || E.burrowed || E.emerge > 0.2 || P.hit.has(E)) continue; const d = E.pos.distanceTo(at) - E.radius * 0.5; if (d < bd && G.phys.lineOfSight(at, E.pos)) { bd = d; best = E; } } return best; },
    pTick(p, P, dt) {
      const B = P.bm, G = p.game; B.t += dt;
      if (B.ph === 0) { B.went += B.sp * dt; const u = Math.min(1, B.went / B.D); B.off = B.sd * Math.sin(Math.PI * u) * B.wide; if (B.went > B.D + 90) this.home(P); }   // it swings out wide and comes in on what you aimed at
      else {
        B.off *= Math.exp(-9 * dt);
        if (B.ph === 1) {   // after the next one
          if (!B.E || B.E.dead || B.E.burrowed) { B.E = this.next(p, P, P.pos); B.t = 0; }
          if (!B.E || B.t > 0.7) this.home(P); else P.vel.copy(B.E.pos).sub(P.pos).setLength(B.sp * 1.1);
        } else if (B.ph === 3) { if (B.t > 0.13) this.home(P); }   // nobody else about: past it, round, and back through it
        else {
          const R = V3(0, 0, 0).setFromMatrixColumn(G.camera.matrixWorld, 0), to = p.eye().addScaledVector(R, B.sd * 24).add(V3(0, -30, 0)).sub(P.pos), d = to.length(), sp = B.sp * (1.05 + 0.6 * Math.min(1, B.t));
          if (d < 90 + sp * dt) { this.caught(p, P); return true; }
          P.vel.copy(to).setLength(sp);
        }
      }
      if (P.wheel) { B.a = (B.a || 0) + dt * 25; P.wheel.position.x = B.off; P.wheel.rotation.set(0, B.a, 0); P.body.rotation.z = 0; P.group.visible = P.age > 0.02; }
      return false;
    },
    caught(p, P) {
      const G = p.game, B = P.bm, g = P.sx.g, k = Math.min(1.5, (Math.pow(1.15, B.n) - 1) * 0.5); this.kept(g)[B.h] = k; G.projectiles.kill(P);
      p.play('S_Pickup', 0.55, 1.15 + 0.06 * Math.min(6, B.n)); if (k > 0.4) p.play('S_ShellIn', 0.5, 1.5);
    },
    pHit(p, P, E, at) {
      const B = P.bm, G = p.game, few = B.n < B.max; if (few) { B.n++; P.damage *= 1.15; }
      G.fx.sparks(at, UP, [1, 0.8, 0.4], 3 + B.n); G.audio.playAt('S_Blunt', at, 0.45, 0.95 + 0.09 * B.n);
      if (B.ph === 0 || B.ph === 1) { const N = few && B.n < B.max ? this.next(p, P, at) : null; B.t = 0; if (N) { B.ph = 1; B.E = N; } else if (B.n <= 1) B.ph = 3; else this.home(P); }
      return true;
    },
    pWall(p, P, wall) { const B = P.bm; if (B.ph !== 2) { this.home(P); p.game.fx.sparks(wall.point, wall.normal, [1, 0.9, 0.66], 5); p.game.audio.playAt('S_HitWall', wall.point, 0.5, 1.2); } P.pos.addScaledVector(P.vel, 1 / 60); return true; },
    pGone(p, P) { const B = P.bm, O = this.out(P.sx.g); if (O[B.h] === P) { O[B.h] = null; const V = p.game.vm; if (V.catchHand && p.slot === P.sx.S) V.catchHand(B.h, this.kept(P.sx.g)[B.h]); if (V.offM && B.h === 1 && V.dualDef === P.sx.S.def) V.offM.visible = true; } },
    tick(p, S, W, g) { const V = p.game.vm, O = this.out(g); if (V.feel && V.feel.thrown && V.th) for (let h = 0; h < 2; h++) if (!!O[h] !== !!V.th[h].away && V.th[h].t > 0.05 && V.th[h].c > 0.05) V.th[h].away = !!O[h]; },
    hud(p, S, W, g) { const k = Math.max(...this.kept(g)); return k > 0.15 ? [`HOT CATCH  +${Math.round(k * 100)}%`, '#ffb347'] : null; },
  },
  Whaler: {   // (NOTES 541) one harpoon on a rope. It takes along whoever it runs through, slams them into the wall behind them, and the winch hauls the lot back to your feet
    name: 'Haul', short: 'A harpoon on a rope. It impales every enemy in its path and reels them all back to you.',
    text: 'Uses no ammo. The harpoon impales every enemy in its path and carries them along. If it hits a wall, they slam into it for 60% of the damage. Then it reels everyone in and drops them in front of you, stunned for 1.2 s and taking 30% more damage for 3 s. Bosses can’t be moved, but the harpoon hits them again on its way back. Reload Speed makes it reel in faster.',
    up: { name: 'Pinned Down', short: 'Enemies you reel in are pinned to the ground for 3.5 seconds.' },   // (NOTES 545) what evolving it at level 30 adds
    play: 'Shoot when enemies are lined up, and have another gun or a grenade ready for the pile at your feet.', fav: ['Quick Hands', 'Heavy Rounds', 'Serrated'], aff: { ReloadSpeed: 1.5 }, nomod: { pierce: 'Its shots already go through everything.', rate: 'You can fire again when the harpoon is back. Reload Speed brings it back faster.' },
    free: true, ammo: (p, S, W, g) => [g.hp && !g.hp.done ? '0' : '1', 'HARPOON'], can: (p, S, W, g) => !(g.hp && !g.hp.done),
    fire(p, S, W, g, C, F) {
      const P = p.fireProjectile(F.muzzle, F.pdir, F.damage, 1, W); P.pierce = 9999; P.life = 20; P.dmg0 = F.damage; P.radius = 40; P.glowSize = 32; /* (NOTES 545) whoever is in its way, not only whom its thin shaft goes through the middle of */ g.hp = P; P.rope = new RopeLine(p.game.scene, 3.4);
      P.wh = { ph: 0, t: 0, L: [], up: upped(W), went: 0, reach: 2600 * (1 + 0.1 * p.evoTier(S)), dir: P.vel.clone().normalize(), again: new Set(), sp: 2500 * (1 + 0.9 * Math.max(-0.5, p.stat('ReloadSpeed'))) }; if (p.game.vm) p.game.vm.lineOut = 1; if (p.game.net && p.game.net.sentShot) p.game.net.sentShot(P);
    }, tells: true,
    pHit(p, P, E, at) {
      const G = p.game, w = P.wh; G.fx.sparks(at, UP, [0.78, 0.72, 0.58], 5); G.audio.playAt('S_Blade', at, 0.5, 0.8); if (E.dead || E.isBoss || E.anchored) return undefined;
      w.L.push(E); p.stun(E, 1);   /* (NOTES 545) all of them: it was six, and the rest were knocked aside */
      return undefined;
    },
    // where they hang on the shaft, one behind the other
    carry(P, dir, k) { let i = 0; const many = P.wh.L.length > 7; for (const E of P.wh.L) { if (E.dead) continue; const r = many ? Math.floor(i / 3) : i, o = 46 + (many ? 58 : 40) * r, s = many ? (i % 3 - 1) * 46 + (r % 2 ? 14 : -14) : (i % 2 ? -1 : 1) * 16; i++; E.heldAt(P.pos.x - dir.x * o + dir.z * s, P.pos.y - dir.y * o + (i % 3) * 9, P.pos.z - dir.z * o - dir.x * s, k); } P.wh.L = P.wh.L.filter((E) => !E.dead); },
    slam(p, P, wall) {
      const G = p.game, w = P.wh, C2 = ctxOf(P.sx); w.ph = 1; w.t = 0; if (wall) { P.pos.copy(wall.point).addScaledVector(w.dir, -26); G.fx.sparks(wall.point, wall.normal, [1, 0.9, 0.66], 8); G.audio.playAt('S_HitWall', wall.point, 0.9, 0.6); }
      P.vel.set(0, 0, 0); P.group.position.copy(P.pos); if (wall && w.L.length) { G.fx.dust(wall.point.clone(), [0.7, 0.62, 0.5], 60 + 14 * w.L.length); G.audio.playAt('S_Slam', wall.point, 0.8, 1.1); for (const E of w.L) if (!E.dead) { asShot(p, C2, () => p.dealDamage(E, P.dmg0 * 0.6, E.pos, w.dir, false, 0.4, false)); p.stun(E, 1); } if (w.L.length > 2) p.addShake(0.3); }
    },
    pWall(p, P, wall) { if (P.wh.ph === 0) this.slam(p, P, wall); return true; },
    pTick(p, P, dt) {
      const G = p.game, w = P.wh, V = G.vm, from = p.slot === P.sx.S && !p.wield ? V.muzzleWorld() : V.offG && V.dualDef === P.sx.S.def ? V.offMuzzle() : p.eye().add(V3(0, -45, 0)); w.t += dt;
      if (w.ph === 0) {
        w.went += P.vel.length() * dt; this.carry(P, w.dir, 1); P.rope.set(from, P.pos, 0, 9); if (w.went > w.reach) this.slam(p, P, null); return false;
      }
      if (w.ph === 1) {   // it sits in the wall for a moment, and the rope comes tight
        this.carry(P, w.dir, 0.4); P.rope.set(from, P.pos, 26 * Math.max(0, 1 - w.t / 0.14), 4 * Math.max(0, 1 - w.t / 0.14)); if (w.t > 0.16) { w.ph = 2; w.t = 0; P.hit.clear(); p.play('S_Chain', 0.6, 1.4); } return true;
      }
      const to = p.eye().add(V3(0, -40, 0)).sub(P.pos), d = to.length(), sp = w.sp * Math.min(1, 0.35 + w.t * 4), step = sp * dt, dir = to.clone().multiplyScalar(-1 / Math.max(1, d));   // dir: the way its point looks, away from you
      P.pos.addScaledVector(dir, -Math.min(step, d)); P.group.quaternion.setFromUnitVectors(V3(0, 0, -1), dir); w.tk = (w.tk || 0) - dt; if (w.tk <= 0) { w.tk = 0.07; p.play('S_Rack', 0.22, 1.5 + 0.4 * Math.min(1, w.t)); }
      for (const E of G.enemies) if (E.isBoss && !E.dead && !w.again.has(E) && E.spotTo(P.pos).distanceTo(P.pos) < 90) { w.again.add(E); const C2 = ctxOf(P.sx); asShot(p, C2, () => p.dealDamage(E, P.dmg0 * 0.6, P.pos.clone(), dir.clone().negate(), false, 0.4, false)); G.fx.sparks(P.pos.clone(), dir, [0.9, 0.85, 0.7], 8); G.audio.playAt('S_Blade', P.pos, 0.8, 0.7); }
      if (w.L.length) {
        if (!w.free) { w.los = (w.los || 0) - dt; if (w.los <= 0) { w.los = 0.12; if (!G.phys.lineOfSight(p.eye(), P.pos.clone())) w.free = true; } }   // round a corner: they come off it there, not in the wall
        if (w.free || d < 330 + (w.L.length > 7 ? 58 * Math.ceil(w.L.length / 3) : 40 * w.L.length)) this.drop(p, P, dir); else this.carry(P, dir, 1);   // (the one nearest to you lands some 280 away: a heap before you, not in your face)
      }
      P.rope.set(from, P.pos, 0, 3); if (d < 110 + step) G.projectiles.kill(P); return true;
    },
    drop(p, P, dir) {
      const G = p.game, L = P.wh.L; P.wh.L = []; if (!L.length) return; let k = 0;
      for (const E of L) { if (E.dead) continue; const s = (k % 2 ? 1 : -1) * (24 + 14 * k); k++; const at = G.fx.floorAt(E.pos.clone().add(V3(dir.z * s, 30, -dir.x * s))); if (G.phys.lineOfSight(E.pos, at.clone().add(V3(0, 60, 0)))) E.heldAt(at.x, Math.max(at.y + (E.feetOffset || 60), E.pos.y - 200), at.z, 0.6); E.launch(V3(dir.x * 120, 160, dir.z * 120)); p.stun(E, P.wh.up ? 3.5 : 1.2); mark(G, E, 0.3, P.wh.up ? 3.8 : 3); if (P.wh.up) this.pinDown(p, E, k); }
      if (k) { G.audio.playAt('S_Slam', L[0].pos, 0.55, 1.4); G.fx.dust(G.fx.floorAt(L[0].pos), [0.7, 0.62, 0.5], 50 + 12 * k); }
    },
    // (NOTES 545) level 30: a harpoon through each of them as he comes to rest, and there he stays
    pinDown(p, E, k) { later(p, 0.14 + 0.05 * k, () => { if (E.dead || E.isBoss) return; const G = p.game, on = p.fxRecOn ? p.fxRecOn() : false; E.launch(V3(0, -500, 0)); if (E.rootFor) E.rootFor(3.4); G.fx.pin(E.pos.clone(), 3.4, Math.random() * 6.283); if (p.fxRecOff) p.fxRecOff(on, 0); G.audio.playAt('S_HitWall', E.pos, 0.5, 1.2 + Math.random() * 0.3); }); },
    pGone(p, P) { if (P.rope) { P.rope.dispose(); P.rope = null; } const g = P.sx.g; if (P.wh && P.wh.L.length) this.drop(p, P, P.wh.dir); if (g.hp === P) { g.hp = null; const V = p.game.vm; if (V && p.slot === P.sx.S) { V.lineOut = 0; if (V.lineIn) V.lineIn(); p.play('S_MagIn', 0.8, 0.8); } p.fireCd = Math.min(Math.max(p.fireCd, 0.12), 0.2); } },
    tick(p, S, W, g) { const V = p.game.vm; if (V) { const P = g.hp && !g.hp.done ? g.hp : null; V.lineOut = P ? 1 : 0; V.lineV = P ? (P.wh.ph === 0 ? 1 : P.wh.ph === 2 ? -0.7 : 0) : 0; } },
  },
  'Bear Trap': {   // (NOTES 400) no more waiting for it to ripen: it bites what it hits, and one on the floor bites, opens and bites again
    name: 'Hungry', short: 'Traps that bite, open up and bite again, 3 times each.',
    text: 'Throws a trap that snaps on the enemy it hits for 50% more damage. A trap that lands on the ground snaps when an enemy steps near it, then opens again: 3 bites each. Every bite hurts everything close by and holds it for 1.5 s. You can have as many set as the magazine holds. Each evolution makes the trap bigger and its bite 30% harder. Magazine Size and Effect Range count for more on this gun.',
    play: 'Throw one straight at whatever is closest, and leave the rest on the ground behind you as you run.', fav: ['Extended Mag', 'Blast Cap', 'Heavy Rounds'], aff: { MagSize: 1.5, ExplosionRadius: 1.5 },
    fire(p, S, W, g, C, F) { const P = p.fireProjectile(F.muzzle, F.pdir, 0, 0.5, W); P.gravity = 0.8; P.vel.y += 130; P.life = 45; P.dmg0 = F.damage * (1 + 0.3 * p.evoTier(S)); P.bites = 3; P.spin = 9; P.sz = 1 + 0.1 * p.evoTier(S); P.splash *= P.sz; if (P.group) P.group.scale.setScalar(P.sz); },
    snap(p, P, k) {
      const G = p.game, at = P.pos.clone().add(V3(0, 30, 0)); G.audio.playAt('S_Blade', at, 0.9, 0.7); P.bites--; const C2 = ctxOf(P.sx), r = P.splash, d = P.dmg0 * k;
      if (P.bites <= 0 || !P.stuck) G.projectiles.kill(P); else { P.shutT = 0.9; P.group.scale.set(0.5 * P.sz, 1.5 * P.sz, 0.5 * P.sz); }
      asShot(p, C2, () => p.explodeAt(at, r, d, 0.5, false, false, [1, 0.5, 0.2], null));
      for (const E of near(G, at, r, null)) p.stun(E, 1.5);
    },
    pHit(p, P, E) { if (P.stuck) return true; this.snap(p, P, 1.5); return true; },
    pWall(p, P, wall) { stick(P, wall); P.spin = 0; P.armT = 0; keep(p, 'sgTraps', P, p.magSize(P.sx.S)); p.game.audio.playAt('S_HitWall', P.pos, 0.5, 0.7); return true; },
    pTick(p, P, dt) {
      const G = p.game;
      if (!P.stuck) { if (P.age > 0.06) for (const E of G.enemies) if (!E.dead && !E.emerging && !E.burrowed && E.pos.distanceTo(P.pos) < 95 * P.sz + E.radius) { this.snap(p, P, 1.5); return true; } return false; }
      P.armT += dt; if (P.age > P.life - 0.2) { G.projectiles.kill(P); return true; }
      if (P.shutT > 0) { P.shutT -= dt; if (P.shutT < 0.3) { const q = clamp(1 - P.shutT / 0.3, 0, 1); P.group.scale.set((0.5 + 0.5 * q) * P.sz, (1.5 - 0.5 * q) * P.sz, (0.5 + 0.5 * q) * P.sz); } return true; }
      if (P.armT > 0.12) for (const E of G.enemies) if (!E.dead && !E.emerging && !E.burrowed && Math.hypot(E.pos.x - P.pos.x, E.pos.z - P.pos.z) < 135 * P.sz + E.radius && Math.abs(E.feet().y - P.pos.y) < 160) { this.snap(p, P, 1); break; }
      return true;
    },
    hud: (p) => { const n = (p.sgTraps || []).filter((q) => !q.done).length; return n ? [`TRAPS SET  ${n}`, '#ffb347'] : null; },
  },
  'Jack-in-the-Box': {
    name: 'Encore', short: 'Throws a turret box that shoots for 8 s. Its kills add time.',
    text: 'Throws a box that opens where it lands and shoots the nearest enemy 4 times per second for 8 s. Each kill adds 1 s. It explodes at the end. You can have 2 out at once.',
    play: 'Throw it behind enemies so it shoots them while they come at you.', fav: ['Rapid Bolt', 'Heavy Rounds', 'Blast Cap'], aff: { FireRate: 1.5 },
    fire(p, S, W, g, C, F) { const P = p.fireProjectile(F.muzzle, F.pdir, 0, 0.3, W); P.gravity = 1; P.vel.y += 260; P.life = 60; P.dmg0 = F.damage; P.spin = 7; },
    pHit: () => true,
    pWall(p, P, wall) { stick(P, wall); P.spin = 0; P.act = 8; P.cd = 0.5; keep(p, 'sgBoxes', P, 2); p.game.audio.playAt('S_HitWall', P.pos, 0.5, 0.6); return true; },
    pTick(p, P, dt) {
      if (!P.stuck) return false;
      const G = p.game; P.act -= dt; P.cd -= dt;
      if (!P.head.visible && P.cd <= 0) { P.head.visible = true; G.audio.playAt('S_JumpPad', P.pos, 0.7, 1.4); G.fx.sparks(P.pos.clone().add(V3(0, 40, 0)), UP, [1, 0.8, 0.3], 8); }
      if (P.head.visible) { P.head.position.y = 16 + Math.sin(P.age * 9) * 5; P.head.rotation.z = Math.sin(P.age * 6) * 0.18; }
      if (P.cd <= 0) {
        const top = P.pos.clone().add(V3(0, 62, 0)); let best = null, bd = 1500;
        for (const E of G.enemies) { if (E.dead || E.emerging || E.burrowed) continue; const d = E.pos.distanceTo(top); if (d < bd && G.phys.lineOfSight(top, E.pos)) { bd = d; best = E; } }
        P.cd = 0.25 / (1 + Math.max(0, p.stat('FireRate')));
        if (best) { const dir = best.pos.clone().sub(top).normalize(); P.head.rotation.y = Math.atan2(-dir.x, -dir.z); G.fx.tracer(top, best.pos, [1, 0.6, 0.8], 3, 0.06); G.fx.flash(top, [1, 0.6, 0.8], 40, 0.06, false); if (Math.random() < 0.4) G.audio.playAt('S_HitMarker', top, 0.5, 0.8); asShot(p, ctxOf(P.sx, { box: P }), () => p.dealDamage(best, P.dmg0, best.pos, dir, false, 0.5, false)); }
      }
      if (P.act <= 0 || P.age > P.life - 0.2) { const at = P.pos.clone().add(V3(0, 30, 0)); G.projectiles.kill(P); asShot(p, ctxOf(P.sx), () => p.explodeAt(at, P.splash, P.dmg0 * 5, 0.5, false, false, [1, 0.45, 0.7], null)); say(p, at, 'FINALE', [1, 0.55, 0.8]); }
      return true;
    },
    kill(p, E, C) { if (C.box && !C.box.done) C.box.act = Math.min(16, C.box.act + 1); },
    hud: (p) => { const L = (p.sgBoxes || []).filter((q) => !q.done && q.stuck); return L.length ? [`ON STAGE  ${L.map((q) => Math.max(0, q.act).toFixed(0) + 's').join('  ')}`, '#ff8ac0'] : null; },
  },
  'William Tell': {   // a plain crossbow now (NOTES 168): pull the trigger to loose, crank to draw it again
    name: 'Heavy Bolt', short: '+50% headshot damage. A headshot kill refunds the bolt.',
    text: 'A crossbow that holds 1 bolt. Bolts are fast and drop a little at long range. Headshots deal 50% more damage, and a headshot kill refunds the bolt. Skull Splitter and Reload Speed work better on this gun.',
    play: 'Take your time and aim for the head.', fav: ['Marksman Scope', 'Heavy Rounds', 'Quick Hands'], aff: { HeadshotDamage: 1.5, ReloadSpeed: 1.5 },
    snd: ['S_Blunt', 0.7, 1.6],
    pre: (p, E, C, g, head) => (head ? 1.5 : 1),
    fire(p, S, W, g, C, F) { const P = p.fireProjectile(F.muzzle, F.pdir, F.damage, 1, W); P.gravity = 0.12; P.life = 4; },
    kill(p, E, C, g, h) { if (!h.head || C.fed) return; C.fed = true; C.S.reserve++; say(p, E.pos, 'BOLT BACK', [0.85, 0.95, 1]); },
    after(p) { p.startReload(); },
  },

  // ------------------------------------------------------------------ held and swung
  'Wrecking Ball': {
    name: 'Momentum', short: 'An iron ball on a chain. The faster you swing it, the more damage it deals.',
    text: 'Hold the trigger to hold an iron ball out where you aim. It damages everything it touches. Move your aim to swing it. The faster it moves, the more damage it deals, up to 3x, and it knocks enemies aside.',
    play: 'Swing it from side to side through enemies instead of just pointing it at them.', fav: ['Extended Mag', 'Feed Loop', 'Heavy Rounds'], aff: { MagSize: 1.5, AmmoSave: 2 },
    snd: ['S_Chain', 0.45, 0.8],
    fire(p, S, W, g, C, F) {
      const G = p.game, T = G.time, wall = G.phys.raycast(F.eye, F.dir, W.range); let d = Math.max(170, (wall ? wall.distance : W.range) - 55);
      for (const E of G.enemies) { if (E.dead || E.burrowed) continue; const t = G.rayEnemy(F.eye, F.dir, d, E, 20); if (t !== null && t < d) d = Math.max(170, t + 20); }   // it stops on the first thing in the way
      const at = F.eye.clone().addScaledVector(F.dir, d);
      const fresh = p.sgBallAt && T - (p.sgBallT || 0) < 0.25, sw = fresh ? at.clone().sub(p.sgBallAt) : V3(0, 0, 0), sp = fresh ? sw.length() / Math.max(0.016, T - p.sgBallT) : 0;
      p.sgBallAt = at.clone(); p.sgBallT = T;
      const m = 1 + Math.min(2, sp / 1400); g.m = m; g.mT = T;
      if (!p.sgBall || p.sgBall.done) p.sgBall = G.projectiles.spawn({ pos: at.clone(), vel: V3(0, 0, 0), damage: 0, life: 9999, kind: 'Ball', radius: 36, color: [0.5, 0.52, 0.58], ghost: true, stuck: true });
      p.sgBall.pos.copy(at); G.fx.tracer(F.muzzle, at, [0.42, 0.43, 0.48], 3.5, 0.07);
      const push = sw.lengthSq() > 1 ? sw.clone().normalize() : F.dir;
      for (const E of near(G, at, 150, null)) { if (E.pos.distanceTo(at) > 105 + E.radius) continue; p.dealDamage(E, F.damage * m, at, push, false, 0.25, false); if (!E.dead && !E.isBoss && sp > 700) E.applyKnock(V3(push.x * Math.min(620, sp * 0.3), 150, push.z * Math.min(620, sp * 0.3))); }
      if (m > 2.4 && T > (g.sayT || 0)) { g.sayT = T + 1.2; G.audio.playAt('S_Slam', at, 0.5, 1.2); }
    },
    hud: (p, S, W, g) => (g.mT > T_(p) - 0.3 && g.m > 1.15 ? [`MOMENTUM  x${g.m.toFixed(1)}`, g.m > 2.4 ? '#ff7a4a' : '#ffb347'] : null),
  },
  Bullwhip: {
    name: 'Crack', short: 'Uses no ammo. The tip deals double damage, always crits, and stuns.',
    text: 'Uses no ammo. Hits the first 3 enemies in a line, up to 10 m away. An enemy at the tip (the last 1.5 m) takes a crit for double damage and is stunned. No other crits.',
    play: 'Keep enemies at the end of the whip.', fav: ['Hollow Tip', 'Rapid Bolt', 'Serrated'], aff: { CritDamage: 1.5 }, noCrit: true,
    free: true, snd: ['S_Swing', 0.8, 1.35], ammo: () => ['WHIP', 'NEVER RUNS DRY'],
    fire(p, S, W, g, C, F) {
      const G = p.game, R = W.range, wall = G.phys.raycast(F.eye, F.dir, R), reach = wall ? wall.distance : R, end = F.eye.clone().addScaledVector(F.dir, reach);
      let tip = false; const L = [];
      for (const E of G.enemies) { if (E.dead || E.burrowed) continue; const d = inCone(F.eye, F.dir, E, reach, 0.14); if (d >= 0) L.push([d, E]); }
      L.sort((a, b) => b[0] - a[0]);   // the far end of the whip is the business end
      for (const [d, E] of L.slice(0, 3)) {
        const isTip = d > R * 0.86 - E.radius; C.forceCrit = isTip;
        p.dealDamage(E, F.damage * (isTip ? 2 : 1), E.pos, F.dir, false, 1, false);
        if (isTip) { tip = true; if (!E.dead) p.stun(E, 0.7); G.fx.sparks(E.pos, F.dir.clone().negate(), [1, 0.95, 0.8], 8); }
      }
      C.forceCrit = false;
      const mid = F.muzzle.clone().lerp(end, 0.5).add(V3(0, 40, 0)); G.fx.tracer(F.muzzle, mid, [0.42, 0.26, 0.14], 4, 0.12); G.fx.tracer(mid, end, [0.42, 0.26, 0.14], 3, 0.12);
      if (tip) { p.play('S_Crit', 0.7, 1.5); G.fx.flash(end, [1, 0.95, 0.8], 90, 0.08, true); if (G.time > (g.sayT || 0)) { g.sayT = G.time + 0.8; say(p, end, 'CRACK', [1, 0.95, 0.8], 1.15); } }
      else if (wall) G.fx.sparks(end, wall.normal, [1, 0.9, 0.7], 4);
    },
  },
  'High Striker': {
    name: 'Ring the Bell', short: 'A mallet with a moving meter. Hit at the top of the meter for triple damage.',
    text: 'The meter goes up and down by itself. A swing sends a shockwave along the ground, and the meter sets its damage. A swing at the top deals triple damage, reaches farther, and launches and stuns every enemy it hits.',
    play: 'Watch the meter. One good hit is worth more than three weak ones.', fav: ['Heavy Rounds', 'Blast Cap', 'Extended Mag'], aff: { ExplosionRadius: 1.5 },
    snd: ['S_SwingBig', 0.8, 0.75],
    meter(p, g) { const per = 1.15 / (1 + 0.5 * Math.max(0, p.stat('FireRate'))), x = (T_(p) % per) / per; return x < 0.5 ? x * 2 : 2 - x * 2; },
    bar(p, S, W, g) { return { v: this.meter(p, g), a: 0.86, b: 1 }; },
    shot(p, S, W, g, C) { const m = this.meter(p, g); C.pow = m; if (m >= 0.86) { C.ding = true; C.mult *= 3; p.play('S_Bell', 0.8, 1.25); say(p, front(p), 'DING!', GOLD, 1.4); p.addShake(1); } else C.mult *= 0.4 + 0.7 * m; },
    fire(p, S, W, g, C, F) {
      const G = p.game, fl = V3(F.dir.x, 0, F.dir.z).normalize(), y = p.pos.y - 85, n = C.ding ? 5 : 3, R = W.splash * (1 + p.stat('ExplosionRadius')), C2 = ctxOf(C), o = p.pos.clone();
      for (let k = 0; k < n; k++) later(p, 0.06 + 0.07 * k, () => {
        const at = V3(o.x + fl.x * (240 + 250 * k), y + 30, o.z + fl.z * (240 + 250 * k));
        asShot(p, C2, () => p.explodeAt(at, R, F.damage, 0.5, false, false, C.ding ? GOLD : [0.9, 0.5, 0.3], null));
        if (C.ding) for (const E of near(G, at, R + 30, null)) if (!E.isBoss) { E.launch(V3(E.vel.x * 0.3, 900, E.vel.z * 0.3)); p.stun(E, 1.5); }
      });
    },
  },
  // ------------------------------------------------------------------ light and sound
  'Hall of Mirrors': {
    name: 'Bank Shot', short: 'A beam that bounces off walls 3 times and deals 50% more damage per bounce.',
    text: 'A beam that goes through everything and bounces off 3 walls. Each bounce adds 50% damage, and each part of the beam can hit the same enemy again. Bullet Bounce adds bounces.',
    play: 'Direct shots are weak. Bounce them off walls.', fav: ['Ricochet', 'Heavy Rounds', 'Hollow Tip'], aff: { Ricochet: 1 },
    fire(p, S, W, g, C, F) {
      const G = p.game, col = [1, 0.4, 0.85], n = 3 + 2 * Math.round(Math.max(0, p.stat('Ricochet')));
      let from = F.eye.clone(), dir = F.dir.clone(), dmg = F.damage, mz = F.muzzle;
      for (let b = 0; b <= n; b++) {
        const wall = G.phys.raycast(from, dir, 4500), len = wall ? wall.distance : 4500;
        p.fireHitscan(from, dir, len + 2, dmg, 99, F.procCoef, W, 5 + b * 2, col, mz);
        if (!wall) break;
        G.fx.flash(wall.point, col, 70 + b * 25, 0.1, false);
        from = wall.point.clone().addScaledVector(wall.normal, 4); mz = from; dir = dir.clone().addScaledVector(wall.normal, -2 * dir.dot(wall.normal)).normalize(); dmg *= 1.5;
      }
    },
  },
  Calliope: {
    name: 'On the Beat', short: 'Shoot to the beat: +25% damage per shot, up to triple.',
    text: 'Fires a wide blast of sound that knocks enemies back. The beat is shown under the crosshair. Each shot on the beat adds 25% damage and makes the blast wider, up to 8 times. A shot off the beat resets it.',
    play: 'Shoot in time with the beat, about twice per second.', fav: ['Heavy Rounds', 'Extended Mag', 'Quick Hands'], aff: { MagSize: 1.5 },
    beat: (p) => 0.5 / (1 + 0.5 * Math.max(0, p.stat('FireRate'))),
    shot(p, S, W, g, C) { const T = T_(p), b = this.beat(p), on = Math.abs(T - (g.lastT || -9) - b) < 0.09; g.combo = on ? Math.min(8, (g.combo || 0) + 1) : 0; g.lastT = T; C.combo = g.combo; C.mult *= 1 + 0.25 * g.combo; if (g.combo === 8 && !g.full) { g.full = true; say(p, front(p), 'FULL POWER', GOLD, 1.3); p.play('S_Bell', 0.5, 1.5); } if (!on) g.full = false; },
    fire(p, S, W, g, C, F) {
      const G = p.game, half = 0.42 + 0.035 * C.combo, R = W.range, col = [1, 0.85 - 0.05 * C.combo, 0.35];
      for (const E of G.enemies) { if (E.dead || E.burrowed) continue; const d = inCone(F.eye, F.dir, E, R, half); if (d < 0 || !G.phys.lineOfSight(F.eye, E.pos)) continue; p.dealDamage(E, F.damage * (1 - 0.5 * d / R), E.pos, F.dir, false, 1, false); if (!E.dead) E.applyKnock(V3(F.dir.x * (340 + 50 * C.combo), 160, F.dir.z * (340 + 50 * C.combo))); }
      for (let k = 1; k <= 3; k++) { const at = F.eye.clone().addScaledVector(F.dir, R * k / 3.4); G.fx.ring(V3(at.x, p.pos.y - 80, at.z), 70 + k * 80 * (1 + 0.08 * C.combo), col, 0.22 + 0.04 * k); G.fx.puff(at, [1, 1, 1], 40 + 20 * k, 0.3, F.dir.clone().multiplyScalar(500)); }
    },
    bar(p, S, W, g) { const b = this.beat(p), x = (T_(p) - (g.lastT || -9)) / b; return x > 1.6 ? null : { v: x / 1.6, a: (1 - 0.09 / b) / 1.6, b: (1 + 0.09 / b) / 1.6 }; },
    tick(p, S, W, g) { if (g.combo > 0 && T_(p) - (g.lastT || 0) > this.beat(p) * 1.6) { g.combo = 0; g.full = false; } },
    hud: (p, S, W, g) => (g.combo > 0 ? [`TEMPO  ${g.combo}/8   +${g.combo * 25}%`, g.combo >= 8 ? '#ffd23a' : '#ffb347'] : null),
  },
  // ------------------------------------------------------------------ ropes, wires and traps for the other gun
  Lariat: {
    name: 'Hogtie', short: 'Ties up every enemy in the loop for 3 s. Tied enemies share half of the damage any of them takes.',
    text: 'The loop closes on every enemy inside it. They take damage, get pulled to the middle and are held for 3 s, then slowed while the rope lasts. Bosses are only slowed. While they’re tied, half of any damage dealt to one also hits the others, from any weapon. The loop gets wider with each evolution. This gun evolves by tying up enemies, not by kills.',
    play: 'Throw it at the middle of a group, then hit any of them with something strong.', fav: ['Extended Mag', 'Quick Hands', 'Cryo Cell'], aff: { ReloadSpeed: 1.5 }, proc: { Freeze: 2 },
    snd: ['S_Swing', 0.7, 1.1], evoByTie: true,
    fire(p, S, W, g, C, F) {
      const G = p.game, wall = G.phys.raycast(F.eye, F.dir, W.range), col = [0.86, 0.72, 0.46]; let best = null, bt = wall ? wall.distance : W.range;
      // a loop, not a bullet: anything the throw passes close to is the target
      for (const E of G.enemies) { if (E.dead || E.burrowed || E.emerging) continue; const t = G.rayEnemy(F.eye, F.dir, bt, E, 70); if (t !== null && t < bt) { bt = t; best = E; } }
      const at = best ? best.pos.clone() : F.eye.clone().addScaledVector(F.dir, bt), R = 200 * (1 + 0.25 * p.evoTier(S)), foot = best ? best.pos.y - (best.half || 60) : at.y;
      G.fx.tracer(F.muzzle, at, col, 3, 0.22); G.fx.ring(V3(at.x, foot + 4, at.z), R, col, 0.35);
      const eyeAt = V3(at.x, Math.max(at.y, foot + 60), at.z);
      const caught = near(G, at, R + 40).filter((E) => !E.burrowed && (E === best || G.phys.lineOfSight(eyeAt, E.pos)));
      if (!caught.length) return;
      // the throw itself lands on each of them in full (not shared: they are not on the rope yet)
      for (const E of caught) { p.dealDamage(E, F.damage, E.pos, F.dir, false, 1, false); if (E !== best && !E.dead) G.fx.tracer(at, E.pos, col, 2, 0.3); }
      const live = caught.filter((E) => !E.dead); if (!live.length) return;
      const H = p.sgHerd = (p.sgHerd || []).filter((E) => !E.dead && E.sgRope > G.time && !live.includes(E));
      H.push(...live);
      for (const E of H) { E.sgRope = G.time + 8; E.applySlow(live.includes(E) ? W.slow : 0.25, live.includes(E) ? 6 : 8); }
      for (const E of live) {
        E.rootFor(3);
        if (!E.sgTied) { E.sgTied = true; p.addEvo(S, E.isBoss ? 10 : E.elite ? 3 : 1); }   // it grows by what it ties, each one once
      }
      // and the loop pulls tight: they are dragged in toward the middle of it
      for (const E of live) { const d = V3(at.x - E.pos.x, 0, at.z - E.pos.z), L = d.length(); if (L > 40) E.applyKnock(d.multiplyScalar(Math.min(420, 160 + L * 1.6) / L).add(V3(0, 140, 0))); }
      p.game.audio.playAt('S_Slide', at, 0.5, 0.7);
      say(p, at, live.length > 1 ? `TIED  ${live.length}` : 'TIED', [0.9, 0.78, 0.5]);
    },
    hud: (p) => { const n = (p.sgHerd || []).filter((E) => !E.dead && E.sgRope > T_(p)).length; return n ? [`ROPED ${n}`, '#d8b878'] : null; },
  },
  'Live Wire': {
    name: 'Perimeter', short: 'Plants rods with lightning between them that damages enemies walking through.',
    text: 'Plants up to 3 rods. Lightning runs between rods that can see each other. Enemies that touch it take damage, are slowed and take 20% more damage from everything. Each extra link makes all links 25% stronger.',
    play: 'Put 3 rods around a spot enemies have to walk through.', fav: ['Extended Mag', 'Arc Coil', 'Cryo Cell'], aff: { MagSize: 1.5 }, proc: { Chain: 2 },
    fire(p, S, W, g, C, F) { const P = p.fireProjectile(F.muzzle, F.pdir, F.damage * 2, 1, W); P.gravity = 0.25; P.life = 28; P.pierce = 99; P.dmg0 = F.damage; },
    pWall(p, P, wall) { stick(P, wall, true); keep(p, 'sgRods', P, Math.max(3, p.magSize(P.sx.S))); p.game.audio.playAt('S_Zap', P.pos, 0.5, 0.8); return true; },
    pTick: (p, P) => P.stuck,
    hud: (p) => { const n = (p.sgRods || []).filter((q) => !q.done && q.stuck).length; return n ? [`RODS  ${n}   LINKS  ${p.sgLinks || 0}`, '#9fdcff'] : null; },
  },
  Gusher: {
    name: 'Strike a Match', short: 'Sprays oil that slows enemies. Fire or your reload key ignites it.',
    text: 'Sprays oil that deals almost no damage but slows enemies and stacks up to 40 times. When an oiled enemy is set on fire, the oil explodes. Each stack makes the explosion stronger, and the fire spreads to other oiled enemies. Your reload key ignites it. Magazine Size and Effect Range work better on this gun.',
    play: 'Cover the whole group in oil first, then light it. Fire mods, fire grenades and your other gun can light it too.', fav: ['Extended Mag', 'Incendiary', 'Blast Cap'], aff: { MagSize: 1.5, ExplosionRadius: 1.5 }, proc: { Ignite: 2 },
    snd: ['S_Slide', 0.35, 1.5],
    fire(p, S, W, g, C, F) {
      const G = p.game, far = p.sprayReach();
      for (let k = 0; k < 2; k++) { const d = cone(F.dir, F.spread || 0.1); p.fireHitscan(F.eye, d, W.range * far, F.damage, 3, 0.25, W, 0, [0.1, 0.09, 0.08], F.muzzle);
        G.fx.add({ pos: F.muzzle.clone().addScaledVector(d, 20), vel: d.clone().multiplyScalar((900 + Math.random() * 400) * far).add(p.vel), drag: 1.2, gravity: 520, life: 0.42 + k * 0.08, size0: 14, size1: 64 + 20 * k, rot: Math.random() * 360, rotVel: 120, c0: [0.09, 0.075, 0.06, 1], c1: [0.03, 0.025, 0.02, 0.85], fadeOut: 0.35, tex: 'FX_Puff', glow: 0 }); }
    },
    post(p, E, C, g, h) { if (h.killed) return; const T = T_(p); E.sgOil = Math.min(40, (E.sgOilT > T ? E.sgOil || 0 : 0) + 1); E.sgOilT = T + 12; E.sgOilD = Math.max(E.sgOilD || 0, C.base); E.applySlow(0.35, 1.5); },
    rkey(p, S, W, g) {
      const G = p.game; if (G.time < (g.mCd || 0)) return S.ammo >= p.magSize(S);
      let n = 0; for (const E of G.enemies) if (!E.dead && E.sgOil > 0 && E.sgOilT > G.time && E.pos.distanceTo(p.pos) < 2200) { E.applyBurn(Math.max(8, (E.sgOilD || 5) * 3), 3); n++; }
      if (n) { g.mCd = G.time + 0.8; p.play('S_Flame', 0.8, 1.2); say(p, front(p), 'IGNITE', [1, 0.6, 0.2], 1.2); }
      return S.ammo >= p.magSize(S);
    },
  },
  // ------------------------------------------------------------------ games of chance
  'Loaded Dice': {
    name: 'Let It Ride', short: 'Throws 2 exploding dice. Each throw that hits makes the next one roll higher.',
    text: 'Throws 2 exploding dice. Each one deals damage based on the number it shows. Every throw that hits an enemy raises the lowest number you can roll by 1, up to 5. A throw that hits nothing resets it to 1. Any double explodes twice. A double 6 explodes 3 times. Split Shot adds dice, and both Split Shot and Effect Range work better on this gun.',
    play: 'Keep hitting and the dice keep getting better.', fav: ['Split Barrel', 'Blast Cap', 'Heavy Rounds'], aff: { Multishot: 1.5, ExplosionRadius: 1.5 },
    snd: ['S_SlotStop', 0.7, 0.9],
    fire(p, S, W, g, C, F) {   // (NOTES 400) the luck is yours to build: a floor under the roll that a hit lifts and a miss drops
      const n = 1 + Math.max(1, F.pellets), rolls = [], dice = [], low = clamp(g.low || 1, 1, 5), up = this.rollAdd || 0, T = { g, hit: false, left: 0 };
      for (let k = 0; k < n; k++) { const r = low + Math.floor(Math.random() * (7 - low)) + up; rolls.push(r); const P = p.fireProjectile(F.muzzle, cone(F.pdir, 0.045), F.damage * r / 3.5, 0.5, W); P.gravity = 0.75; P.vel.y += 90; P.bounces = 2; P.bounceDamp = 0.45; P.fuse = 1.05 + k * 0.08; P.spin = 15; P.roll = r; P.thr = T; T.left++; dice.push(P); }
      const same = (r) => rolls.filter((q) => q === r).length > 1, dbl = rolls.some(same), top = same(6 + up);   // (NOTES 568) two alike are a double however many are thrown: a third die made one rarer
      let msg = `${rolls.join(' + ')}`, col = [0.95, 0.93, 0.85];
      if (top) { msg = 'BOXCARS'; col = GOLD; for (const P of dice) if (P.roll === 6 + up) { P.damage *= 3; P.splash *= 1.5; } }
      else if (dbl) { msg = `DOUBLE ${rolls.find(same)}S`; col = [1, 0.7, 0.4]; for (const P of dice) if (same(P.roll)) P.again = true; }
      say(p, front(p), msg, col, dbl ? 1.3 : 1);
    },
    pTick(p, P) { if (P.age < 0.06 || !P.thr) return false; const G = p.game; for (const E of G.enemies) if (!E.dead && !E.emerging && !E.burrowed && E.pos.distanceTo(P.pos) < 85 + E.radius) { G.projectiles.detonate(P, P.pos.clone()); return true; } return false; },   // close enough counts
    pEnd(p, P, at) {
      const G = p.game; G.hud.floater(at.clone().add(V3(0, 90, 0)), `${P.roll}`, [0.95, 0.93, 0.85], 1.3);
      { const T = P.thr; if (T) { if (G.enemies.some((E) => !E.emerging && (!E.dead || E.deathAge < 0.2) && E.pos.distanceTo(at) < P.splash + E.radius)) T.hit = true; if (--T.left <= 0) T.g.low = T.hit ? Math.min(5, (T.g.low || 1) + 1) : 1; } }
      if (P.again) { const C2 = ctxOf(P.sx), d = P.damage, r = P.splash; later(p, 0.3, () => asShot(p, C2, () => p.explodeAt(at, r, d, 0.5, false, false, [1, 0.7, 0.4], null))); }
    },
    hud: (p, S, W, g) => (g.low > 1 ? [`LOWEST ROLL  ${g.low}`, g.low >= 5 ? '#ffd23a' : '#ffb347'] : null),
  },
  'House Edge': {
    name: 'Raise', short: 'Uses no ammo. Hold the trigger: each chip deals more damage than the last. Long bursts drop spores on kills.',
    text: 'Fires chips and uses no ammo. Each chip in a burst adds 5% damage, up to +165%. The bonus resets after 0.5 s without shooting. A kill drops 1 spore for every 11 chips in the burst.',
    play: 'Hold the trigger for as long as you can.', fav: ['Hollow Tip', 'Heavy Rounds', 'Rapid Bolt'], aff: { FireRate: 1.25 },
    free: true, stake: (g) => 1 + Math.floor((g.raise || 0) / 11),
    ammo(p, S, W, g) { return ['+' + (g.raise || 0) * 5 + '%', 'RAISE']; },
    shot(p, S, W, g, C) {
      const T = T_(p); if (T - (g.lastT || -9) > 0.5) g.raise = 0; g.lastT = T;
      C.stake = this.stake(g); C.mult *= 1 + 0.05 * (g.raise || 0); C.tracer = [0.3 + 0.02 * (g.raise || 0), 0.85, 0.45];   // no money any more (NOTES 135)
      g.raise = Math.min(33, (g.raise || 0) + 1);
    },
    kill(p, E, C) { if (C.stake > 1 && !C.paid) { C.paid = true; const n = C.stake - 1; Meta.addSpores(n); p.sporesRun = (p.sporesRun || 0) + n; say(p, E.pos, `+${n} SPORE${n > 1 ? 'S' : ''}`, [0.75, 1, 0.5]); } },
    tick(p, S, W, g) { if (g.raise > 0 && T_(p) - (g.lastT || 0) > 0.5) g.raise = 0; },
    hud: (p, S, W, g) => (g.raise > 1 ? [`RAISE  +${g.raise * 5}%`, g.raise >= 33 ? '#ffd23a' : '#7fe0a0'] : null),
  },
  "Dead Man's Hand": {
    name: 'Showdown', short: '5 cards per magazine. The 5th deals damage based on your poker hand.',
    text: 'Each magazine is 5 random cards, shown under the crosshair. The 5th card explodes and deals damage based on the hand: 2x for a pair, 6x for a flush, 9x for four of a kind, 10x for aces and eights.',
    play: 'Save the 5th card for a big enemy, and reload fast.', fav: ['Quick Hands', 'Hollow Tip', 'Heavy Rounds'], aff: { ReloadSpeed: 2, CritDamage: 1.5 },
    mag: () => 5, snd: ['S_Blade', 0.6, 1.5],
    shot(p, S, W, g, C) {
      if (!g.hand || g.hand.length >= 5) g.hand = [];
      const r = g.hand.length && Math.random() < 0.2 ? g.hand[Math.floor(Math.random() * g.hand.length)][0] : Math.floor(Math.random() * 7);
      g.hand.push([r, Math.floor(Math.random() * 4)]);
      if (g.hand.length === 5) { const H = pokerHand(g.hand); C.hand = H[1]; C.mult *= H[1]; say(p, front(p), H[0], H[1] >= 5 ? GOLD : [0.95, 0.95, 1], H[1] >= 5 ? 1.4 : 1.1); if (H[1] >= 4) p.play('S_Jackpot', 0.6, 1.2); C.pierce -= 1; }
    },
    fire(p, S, W, g, C, F) { const P = p.fireProjectile(F.muzzle, F.pdir, F.damage, 1, W); P.spin = 18; if (C.hand) { P.pierce = 0; if (C.hand > 1) { P.splash = (170 + 22 * C.hand) * (1 + p.stat('ExplosionRadius')); P.color = GOLD; P.glowSize = 150; } } },
    reload(p, S, W, g) { g.hand = []; },
    hud: (p, S, W, g) => (g.hand && g.hand.length ? [g.hand.map((c) => RANK[c[0]] + SUIT[c[1]]).join('  '), g.hand.length >= 4 ? '#ffd23a' : '#e8e4f0'] : null),
  },
  'One-Armed Bandit': {
    name: 'Pull the Lever', short: 'Each reload spins 3 reels that decide what the magazine does.',
    text: 'Each reload spins 3 reels. Cherries burn. Bells send lightning to the next enemy. Bars explode every 3rd shot. Sevens crit and drop spores. Two matching symbols double the effect. Three matching symbols are the jackpot: every effect, doubled, with 50% more damage.',
    play: 'Reload to spin again. Reload speed lets you spin more often.', fav: ['Quick Hands', 'Extended Mag', 'Keen Sight'], aff: { ReloadSpeed: 2 },
    spin(p, g) {
      const r = []; for (let k = 0; k < 3; k++) r.push(k && Math.random() < 0.3 ? r[k - 1] : Math.floor(Math.random() * 4));
      g.reels = r; g.jack = r[0] === r[1] && r[1] === r[2]; g.shotN = 0;
      say(p, front(p), g.jack ? `JACKPOT  ${REEL[r[0]]}` : r.map((k) => REEL[k]).join(' - '), g.jack ? GOLD : [0.95, 0.9, 0.75], g.jack ? 1.4 : 1); p.play(g.jack ? 'S_Jackpot' : 'S_SlotStop', g.jack ? 0.8 : 0.6);
    },
    n: (g, k) => (g.reels ? g.reels.filter((x) => x === k).length * (g.jack ? 2 : 1) : 0),
    reload(p, S, W, g) { this.spin(p, g); },
    shot(p, S, W, g, C) { if (!g.reels) this.spin(p, g); g.shotN = (g.shotN || 0) + 1; if (g.jack) { C.mult *= 1.5; C.tracer = GOLD; } },
    critAdd(p, E, C, g) { return 0.12 * this.n(g, 3); },
    post(p, E, C, g, h) {
      const G = p.game, ch = this.n(g, 0), be = this.n(g, 1), ba = this.n(g, 2), sv = this.n(g, 3);
      if (ch && !h.killed) E.applyBurn(h.dealt * 0.25 * ch, 3);
      if (sv && !h.killed && Math.random() < 0.03 * sv) { Meta.addSpores(1); p.sporesRun = (p.sporesRun || 0) + 1; }   // sevens pay spores now (NOTES 135)
      if (be && G.time > (g.arcT || 0)) { g.arcT = G.time + 0.14; let k = 0; for (const O of near(G, E.pos, 620, E)) { if (k++ >= Math.min(3, be)) break; G.fx.arc(E.pos, O.pos, [0.6, 0.85, 1]); p.dealDamage(O, h.dealt * 0.35, O.pos, V3(0, 0, 0), false, 0, true, 0, 0, 0, 0, [0.6, 0.85, 1]); } }
      if (ba && g.shotN % 3 === 0 && !C.barDone) { C.barDone = true; p.explodeAt(h.at, 150 * (1 + p.stat('ExplosionRadius')), C.base * 0.6 * ba, 0, true, false, [1, 0.6, 0.25], E); }
    },
    hud: (p, S, W, g) => (g.reels ? [(g.jack ? 'JACKPOT  ' : '') + g.reels.map((k) => REEL[k]).join(' - '), g.jack ? '#ffd23a' : '#e8dcc0'] : null),
  },
  // ------------------------------------------------------------------ paid for in blood
  Sawbones: {
    name: 'Bad Medicine', short: 'Uses your health as ammo. The lower your health, the more damage. Kills heal you.',
    text: 'Has no magazine. Each shot costs 4 health. It deals 1% more damage for every 1% of health you’re missing, up to double. Each kill heals 14. At very low health, shots are free but deal half damage.',
    play: 'It’s strongest when you’re almost dead, so be careful.', fav: ['Leech Rounds', 'Vitality', 'Mending'], aff: { Lifesteal: 2 },
    free: true, ammo: (p) => [`${Math.max(0, Math.round(p.health))}`, 'HEALTH IS AMMO'],
    miss: (p) => clamp(1 - p.health / Math.max(1, p.maxHealth), 0, 1),
    sheet(p) { return { dmg: 1 + this.miss(p) }; },
    shot(p, S, W, g, C) { if (p.health > 6) { p.health -= 4; p.sinceDamage = Math.min(p.sinceDamage || 0, 2); } else C.mult *= 0.5; C.mult *= 1 + this.miss(p); },
    kill(p, E, C) { if (!C.fed) { C.fed = true; p.heal(14); } },
    hud(p) { const m = this.miss(p); return m > 0.05 ? [`BAD MEDICINE  +${Math.round(m * 100)}%`, m > 0.6 ? '#ff5a4a' : '#ff9a8a'] : null; },
  },
  'Barn Door': {
    name: 'Bar the Door', short: 'Aim to raise a door that blocks 70% of damage from the front and adds it to your next shot, tripled.',
    text: 'A shotgun with a door on it. While you aim, the door blocks 70% of damage from the front and stores it. Your next shot deals 3x the stored damage, split between the pellets.',
    play: 'Aim when an enemy is about to hit you, then shoot back.', fav: ['Plating', 'Vitality', 'Heavy Rounds'],
    cap: (p) => 120 + p.maxHealth * 0.5,
    hurt(p, S, W, g, amount, source) {
      if (!p.aiming) return amount;
      if (source && source.pos) { const to = source.pos.clone().sub(p.pos); to.y = 0; if (to.lengthSq() > 1 && to.normalize().dot(p.forward()) < 0.15) return amount; }
      const b = amount * 0.7, G = p.game; g.store = Math.min(this.cap(p), (g.store || 0) + b);
      if (G.time > (g.fxT || 0)) { g.fxT = G.time + 0.2; p.play('S_Ricochet', 0.7, 0.7, 0.05); G.fx.sparks(front(p), p.forward().negate(), [1, 0.85, 0.5], 6); say(p, front(p), 'BARRED', [0.9, 0.8, 0.6], 0.9); }
      return amount - b;
    },
    shot(p, S, W, g, C) { if (g.store > 1) { C.mult *= 1 + g.store * 3 / (W.dmg * W.pellets * p.evoMult(S)); C.tracer = [1, 0.7, 0.3]; if (g.store > 40) { say(p, front(p), 'PAYBACK', [1, 0.7, 0.3], 1.2); p.addShake(0.6); } g.store = 0; } },
    bar(p, S, W, g) { return g.store > 1 ? { v: g.store / this.cap(p), a: 0.999, b: 1, fill: true, col: '#ffb347' } : null; },
    hud: (p, S, W, g) => (g.store > 1 ? [`STORED  ${Math.round(g.store)}`, '#ffb347'] : p.aiming ? ['DOOR UP', '#d8c890'] : null),
  },
  'Old Faithful': {   // (NOTES 541) a jet of steam, and what it is named for: when the pressure is full it goes off by itself. (It overheated, burned you and locked for two seconds, and its blast went off round your own feet)
    name: 'Eruption', short: 'Sprays steam and uses no ammo. At full pressure, geysers burst out of the ground in front of you.',
    text: 'Uses no ammo. While you fire, pressure builds and the steam deals more damage, up to double. At full pressure it erupts by itself: up to 5 geysers burst out of the ground under enemies in front of you and throw them into the air. Your reload key sets it off early, but with less pressure the geysers are fewer and weaker. Effect Range makes the geysers bigger.',
    play: 'Keep spraying nearby enemies, and face the biggest group when the pressure is almost full.', fav: ['Rapid Bolt', 'Blast Cap', 'Heavy Rounds'], aff: { ExplosionRadius: 1.5 },
    free: true, snd: ['S_Slide', 0.3, 2],
    ammo: (p, S, W, g) => [`${Math.round((g.h || 0) * 100)}%`, 'PRESSURE'],
    shot(p, S, W, g, C) { g.h = Math.min(1, (g.h || 0) + 0.0135 * (this.pressK || 1)); g.fT = T_(p); C.mult *= 1 + g.h; },
    // the look of a puff of it, 15 a second. V: how fast its owner moves
    jet(G, at, dir, h, V, far = 1) {
      for (let k = 0; k < 2; k++) { const e = cone(dir, 0.05), q = 0.85 + 0.3 * Math.random(); G.fx.add({ pos: at.clone().addScaledVector(e, 30 + 40 * k), vel: e.clone().multiplyScalar((2250 + 450 * h) * q * far).add(V), drag: 3, gravity: -120, life: 0.3 + 0.06 * k, size0: 8 + 4 * k, size1: (62 + 46 * h) * q, rot: Math.random() * 360, rotVel: 90 - 180 * Math.random(), c0: [1, 1, 1, 0.5 + 0.12 * h], c1: [0.82, 0.9, 0.96, 0], fadeOut: 0.8, tex: 'FX_Puff', glow: 0.3 }); }   // thin enough to see who is in it
      for (let k = 0; k < 2; k++) { const e = cone(dir, 0.045); G.fx.add({ mode: 'streak', pos: at.clone().addScaledVector(e, 60 * Math.random()), vel: e.multiplyScalar((2600 + 900 * Math.random()) * far).add(V), drag: 1.2, gravity: 0, life: 0.2 + 0.08 * Math.random(), size0: 5, size1: 2.4, stretch: 7, c0: [1, 1, 1, 0.85], c1: [0.85, 0.94, 1, 0], tex: 'FX_Spark', glow: 0.7 }); }   // and the force of it
    },
    seen(G, at, dir) { this.jet(G, at, dir, 0.4, V3(0, 0, 0)); },   // in a teammate's hands
    fire(p, S, W, g, C, F) {
      const G = p.game, h = g.h || 0, d = cone(F.dir, F.spread || 0.08), far = p.sprayReach(); p.fireHitscan(F.eye, d, W.range * far, F.damage, 2, 0.25, W, 0, [1, 1, 1], F.muzzle);
      this.jet(G, F.muzzle, F.dir, h, p.vel, far);
      if (Math.random() < 0.35) p.play('S_Slide', 0.12 + 0.2 * h, 1.7 + 1.5 * h);   // the whistle, rising
      if (g.h >= 1) this.erupt(p, S, W, g);
    },
    // where they come up: under the enemies ahead, the nearest first and never two on the same spot; whatever is left over in a row in front of you
    spots(p, n, R) {
      const G = p.game, eye = p.eye(), d = camDir(G), f = V3(d.x, 0, d.z).normalize(), side = V3(-f.z, 0, f.x), L = [], out = [];
      for (const E of G.enemies) { if (E.dead || E.burrowed || E.emerge > 0.2) continue; const v = E.pos.clone().sub(p.pos), r = Math.hypot(v.x, v.z); if (r > 1900 || Math.abs(v.y) > 700) continue; const a = Math.acos(clamp((v.x * f.x + v.z * f.z) / Math.max(1, r), -1, 1)); if (a > 0.85 && r > 260) continue; if (!G.phys.lineOfSight(eye, E.pos)) continue; L.push([r * (1 + a * 0.8) * (E.isBoss ? 0.5 : 1), E]); }
      L.sort((a, b) => a[0] - b[0]);
      for (const [, E] of L) { if (out.length >= n) break; if (out.some((o) => Math.hypot(o.x - E.pos.x, o.z - E.pos.z) < R * 0.8)) continue; const o = E.pos.clone(); o.E = E; out.push(o); }
      if (!out.length) for (let i = 0; i < Math.min(3, n); i++) { const at = p.pos.clone().addScaledVector(f, 420 + 330 * i).addScaledVector(side, i % 2 ? 110 : -60); if (G.phys.lineOfSight(eye, at.clone().add(V3(0, 60, 0)))) out.push(at); }
      return out;
    },
    erupt(p, S, W, g) {
      const G = p.game, h = g.h, n = Math.max(1, Math.round(5 * h)), R = 200 * (1 + p.stat('ExplosionRadius')), dmg = (W.dmg + p.passiveDmg(W)) * p.evoMult(S) * 20 * (0.4 + 0.6 * h), done = new Set(), C = { sig: this, W, S, def: S.def, g, mult: 1, base: dmg, pierce: 0, chains: 0, seen: new Set(), hits: 0, gen: 0 };
      g.h = 0; g.fT = G.time; if (G.vm.fire) { G.vm.boil = 1; G.vm.life && G.vm.life.shot(2.2 * (0.5 + 0.5 * h), G.vm.feel, G.vm.aimA, false, false); }
      p.play('S_PowerUp', 0.6, 1.7); p.play('S_Slide', 0.8, 2.6); p.addShake(0.35);
      this.spots(p, n, R).forEach((at, i) => later(p, 0.1 + i * 0.1, () => {
        if (at.E && !at.E.dead) at.copy(at.E.pos);   // they have moved on since
        const q = G.fx.floorAt(at), on = p.fxRecOn ? p.fxRecOn() : false; G.fx.geyser(q, R); if (p.fxRecOff) p.fxRecOff(on, 0);
        G.audio.playAt('S_Slam', q, 0.6, 1.5 + Math.random() * 0.2); G.audio.playAt('S_Flame', q, 0.8, 0.7);
        asShot(p, C, () => { for (const E of G.enemies) { if (E.dead || E.burrowed || done.has(E)) continue; const r = Math.hypot(E.pos.x - q.x, E.pos.z - q.z); if (r > R + E.radius * 0.6 || E.pos.y < q.y - 120 || E.pos.y > q.y + 520) continue; done.add(E); p.dealDamage(E, dmg * (r < R * 0.6 ? 1 : 0.7), E.pos, V3(0, 1, 0), false, 0.5, false); if (!E.dead && !E.isBoss) { E.launch(V3((E.pos.x - q.x) * 0.8, E.elite ? 520 : 860, (E.pos.z - q.z) * 0.8)); p.stun(E, 0.9); } } });
      }));
    },
    rkey(p, S, W, g) { if ((g.h || 0) >= 0.2) this.erupt(p, S, W, g); return true; },
    tick(p, S, W, g, dt) { if (g.h > 0 && T_(p) - (g.fT || 0) > 0.6) g.h = Math.max(0, g.h - dt * 0.2); if (p.game.vm) p.game.vm.press = g.h || 0; },
    bar: (p, S, W, g) => ({ v: g.h || 0, a: 0.75, b: 0.985, fill: true, col: '#cfe8f2' }),
  },
  // ------------------------------------------------------------------ things that fly on their own
  Tilt: {
    name: 'Multiball', short: 'A ball that bounces between enemies and deals 15% more damage per hit. The 5th hit splits it.',
    text: 'Fires a steel ball that bounces between enemies up to 8 times and deals 15% more damage with each hit. On the 5th hit, 2 more balls split off. With only one enemy, it keeps hitting that one.',
    play: 'Fire into the middle of a big group.', fav: ['Ricochet', 'Heavy Rounds', 'Arc Coil'], aff: { Ricochet: 1 }, proc: 1.5,
    fire(p, S, W, g, C, F) { const P = p.fireProjectile(F.muzzle, F.pdir, F.damage, 1, W); P.bounces = 6; P.bounceDamp = 1; P.life = 6; P.pb = { n: 0, max: 8 + 2 * Math.round(Math.max(0, p.stat('Ricochet'))) }; },
    pTick(p, P) { const B = P.pb; if (B.t !== undefined && P.age - B.t > 0.3) { P.hit.clear(); B.t = undefined; } return false; },
    pHit(p, P, E, at) {
      const B = P.pb, G = p.game, sp = Math.max(1800, P.vel.length()); B.n++; P.damage *= 1.15; B.t = P.age;
      G.fx.sparks(at, UP, [0.9, 0.95, 1], 5); G.audio.playAt('S_HitMarker', at, 0.6, 0.8 + 0.08 * B.n); if (B.n > 1) G.hud.floater(at.clone().add(V3(0, 70, 0)), `x${B.n}`, [0.85, 0.92, 1], 0.9);
      if (B.n === 5 && !P.child) { say(p, at, 'MULTIBALL', GOLD, 1.3); p.play('S_Jackpot', 0.5, 1.4); for (let k = 0; k < 2; k++) { const a = Math.random() * 6.283, Q = G.projectiles.spawn({ pos: at.clone(), vel: V3(Math.cos(a) * sp, 120, Math.sin(a) * sp), damage: P.damage * 0.6, kind: 'Ball', radius: P.radius, color: P.color, life: 4, bounces: 6, bounceDamp: 1, procCoef: 0.5, sx: P.sx, homing: 4 }); Q.pb = { n: 0, max: 5 }; Q.child = true; Q.hit.add(E); } }
      if (B.n >= B.max) return undefined;
      const last = B.last || (B.last = []); last.push(E); if (last.length > 3) last.shift();   // it prefers a bumper it has not just come off
      let nx = null, nd = 1100, alt = null, ad = 1100; for (const O of G.enemies) { if (O === E || O.dead || O.burrowed || O.emerging) continue; const d = O.pos.distanceTo(at); if (!G.phys.lineOfSight(at, O.pos)) continue; if (last.includes(O)) { if (d < ad) { ad = d; alt = O; } } else if (d < nd) { nd = d; nx = O; } }
      nx = nx || alt;
      P.homing = 4; P.target = nx || E;
      if (nx) { P.vel.copy(nx.pos.clone().sub(at).normalize().multiplyScalar(sp)); P.hit.clear(); P.hit.add(E); B.t = undefined; }
      return true;
    },
  },
  Tumbleweed: {
    name: 'Snowball', short: 'Rolls through enemies. Each one it hits makes it bigger and 15% stronger.',
    text: 'Throws a tumbleweed that lands and rolls forward. It goes through every enemy in its way and grows with each one: +15% damage, up to 10 times. It bounces off walls twice, then explodes. The bigger it is, the bigger the explosion.',
    play: 'Roll it through the longest line of enemies. It can’t hit flying enemies.', fav: ['Heavy Rounds', 'Blast Cap', 'Incendiary'], aff: { ExplosionRadius: 1.5 },
    snd: ['S_SwingBig', 0.7, 0.75],
    // It is flung out of the bell in a short low arc (opening out to full size as it leaves), lands a few strides ahead
    // and rolls on along the floor, following the ground up and down slopes, until its time runs out or it has turned off
    // two walls.
    fire(p, S, W, g, C, F) {
      const G = p.game, d = V3(F.dir.x, 0, F.dir.z); if (d.lengthSq() < 1e-4) d.set(Math.sin(p.yaw), 0, -Math.cos(p.yaw)); d.normalize();
      const P = p.fireProjectile(F.muzzle, d, F.damage, 0.6, W);
      P.scl = 44 / P.radius; P.group.scale.setScalar(P.scl * 0.3); P.radius = 44;
      P.gravity = 0; P.pierce = 99; P.bounces = 0; P.life = 3.6; P.tw = 0; P.wb = 0; P.spin = 0; P.roll = d; P.base = P.spd = W.projSpeed || 1300; P.dust = 0; P.air = true; P.fly = 0; P.hop = 1;
      // out of the bell, never through a wall you are standing against
      // against a wall it starts short of it, drops and rolls off it
      const w = G.phys.raycast(F.muzzle, d, 120); P.pos.copy(F.muzzle).addScaledVector(d, w ? Math.max(0, w.distance - P.radius) : 30);
      P.vel.copy(d).multiplyScalar(Math.min(P.spd, 1300) * 0.62).add(V3(0, 280, 0)); P.group.position.copy(P.pos);
      G.fx.puff(P.pos.clone(), [0.62, 0.52, 0.36], 36, 0.35);
    },
    pTick(p, P, dt) {
      const G = p.game, d = P.roll;
      if (P.air) {   // in the air: flung out of the bell, or off an edge
        P.fly += dt; if (P.fly < 0.2) P.group.scale.setScalar(P.scl * (0.3 + 0.7 * Math.sin(Math.min(1, P.fly / 0.2) * Math.PI / 2)));   // opens out to full size as it leaves the bell
        const hv = V3(P.vel.x, 0, P.vel.z), hs = hv.length() * dt;
        if (hs > 0) { const w = G.phys.raycast(P.pos, hv.normalize(), hs + P.radius); if (w && Math.abs(w.normal.y) < 0.6) { P.vel.x = 0; P.vel.z = 0; } }   // into a wall: it drops there
        P.group.rotateOnWorldAxis(V3(-d.z, 0, d.x), -7 * dt);   // tumbling as it flies
        P.vel.y -= 1960 * dt; P.pos.addScaledVector(P.vel, dt);
        const dn = G.phys.raycastDown(P.pos.clone().add(V3(0, 10, 0)), P.radius + 14);
        if (dn && P.vel.y <= 0) {
          P.pos.y = dn.point.y + P.radius; G.fx.puff(dn.point, [0.62, 0.52, 0.36], 60, 0.5); G.audio.playAt('S_Land', P.pos, 0.6, 0.8);
          // one small hop off its first landing, then it rolls off at the speed it landed with and gathers pace
          if (P.hop > 0 && P.vel.y < -350) { P.hop--; P.vel.y *= -0.3; }
          else { P.spd = Math.hypot(P.vel.x, P.vel.z); P.vel.y = 0; P.air = false; }
        }
      } else {
        P.base = Math.min(P.base * (1 + 0.35 * dt), 2400);   // it picks up speed as it goes
        P.spd += (P.base - P.spd) * Math.min(1, dt * 4);
        const step = P.spd * dt, mid = P.pos.clone(), wall = G.phys.raycast(mid, d, step + P.radius);
        if (wall && Math.abs(wall.normal.y) < 0.6) {
          if (P.wb >= 2) { G.projectiles.detonate(P, wall.point.clone().addScaledVector(wall.normal, P.radius)); return true; }
          P.wb++; const n = V3(wall.normal.x, 0, wall.normal.z).normalize(); d.addScaledVector(n, -2 * d.dot(n)).normalize(); P.hit.clear();
          G.fx.puff(wall.point, [0.62, 0.52, 0.36], 70, 0.45); G.audio.playAt('S_Blunt', wall.point, 0.7, 0.8); return true;
        }
        const nx = P.pos.clone().addScaledVector(d, step), dn = G.phys.raycastDown(nx.clone().add(V3(0, P.radius + 40, 0)), P.radius * 2 + 90);
        if (dn) { P.pos.set(nx.x, dn.point.y + P.radius, nx.z); P.vel.copy(d).multiplyScalar(P.spd); }
        else { P.pos.copy(nx); P.vel.copy(d).multiplyScalar(P.spd); P.vel.y = 0; P.air = true; }   // off an edge: it falls and rolls on below
      }
      // everything it runs into
      for (const E of G.enemies) {
        if (E.dead || E.burrowed || E.emerging || P.hit.has(E)) continue;
        const r = (E.hitR || E.radius) + P.radius, dx = E.pos.x - P.pos.x, dz = E.pos.z - P.pos.z; if (dx * dx + dz * dz > r * r) continue;
        const y0 = E.pos.y - (E.feetOffset || 0), y1 = y0 + (E.hitH || (E.half || 50) * 2); if (P.pos.y + P.radius < y0 || P.pos.y - P.radius > y1) continue;
        const at = P.pos.clone(); p.handleProjectileHit(P, E, at); P.hit.add(E); this.pHit(p, P, E, at); if (P.done) return true;
      }
      // it turns as it rolls, and throws up dust
      const ax = V3(-d.z, 0, d.x); if (!P.air) P.group.rotateOnWorldAxis(ax, -(P.spd * dt) / P.radius);
      if ((P.dust -= dt) <= 0 && !P.air) { P.dust = 0.06; G.fx.puff(P.pos.clone().add(V3(0, -P.radius * 0.85, 0)).addScaledVector(d, -P.radius), [0.62, 0.52, 0.36], 26 + P.radius * 0.6, 0.45); }
      return true;
    },
    pHit(p, P, E, at) {
      if (P.tw < 10) { P.tw++; P.damage *= 1.15; P.splash += 24; P.radius *= 1.1; P.scl *= 1.1; P.group.scale.multiplyScalar(1.1); }
      if (!E.dead && !E.isBoss) E.applyKnock(V3(P.roll.x * 380 - P.roll.z * 260 * (P.tw % 2 ? 1 : -1), 260, P.roll.z * 380 + P.roll.x * 260 * (P.tw % 2 ? 1 : -1)));   // bowled aside
      p.game.fx.puff(at, [0.62, 0.52, 0.36], 50 + P.radius, 0.4); p.game.audio.playAt('S_Blunt', at, 0.5, 1.2 - Math.min(0.4, P.tw * 0.04));
      return true;
    },
    pEnd(p, P, at) { if (P.tw >= 4) say(p, at, `SNOWBALL  x${Math.pow(1.15, P.tw).toFixed(1)}`, [0.9, 0.8, 0.5]); },
    hud: (p) => { const L = p.game.projectiles.list.filter((P) => !P.done && P.roll && P.sx && P.sx.sig && P.sx.sig.name === 'Snowball'); if (!L.length) return null; const t = Math.max(...L.map((P) => P.tw)); return t ? [`ROLLING  x${Math.pow(1.15, t).toFixed(1)}`, t >= 6 ? '#ffd23a' : '#d8c890'] : null; },
  },
  'Homing Pigeon': {
    name: 'Air Mail', short: 'A pigeon with dynamite that flies where you look. The longer it flies, the more damage it deals.',
    text: 'Releases a pigeon with dynamite. It flies where you look and gains 40% damage per second in the air, up to triple. Fire again to drop the dynamite right there.',
    play: 'Fly it over the group and down onto the enemies at the back.', fav: ['Heavy Rounds', 'Blast Cap', 'Quick Hands'], aff: { ExplosionRadius: 1.5, ReloadSpeed: 1.5 },
    snd: ['S_Wings', 0.8, 1.1],
    can(p) { const P = p.sgBird; if (P && !P.done) { p.game.projectiles.detonate(P, P.pos.clone()); return false; } return true; },
    fire(p, S, W, g, C, F) { const P = p.sgBird = p.fireProjectile(F.muzzle, F.pdir, F.damage, 1, W); P.life = 7; P.d0 = P.damage; P.radius = 14; },
    pTick(p, P, dt) {
      const G = p.game, sp = 1500; P.damage = P.d0 * (1 + Math.min(2, 0.4 * P.age));
      if (p.slot === P.sx.S && !p.wield) { const eye = G.camera.position, d = camDir(G), wall = G.phys.raycast(eye, d, 6000), tg = eye.clone().addScaledVector(d, wall ? wall.distance : 3200), to = tg.sub(P.pos); if (to.length() > 80) P.vel.lerp(to.normalize().multiplyScalar(sp), Math.min(1, dt * 5.5)).setLength(sp); }
      if (Math.random() < dt * 14) G.fx.puff(P.pos.clone(), [0.95, 0.95, 1], 14, 0.5, V3(0, -60, 0));
      return false;
    },
    pGone(p, P) { if (p.sgBird === P) p.sgBird = null; },
    hud: (p) => { const P = p.sgBird; return P && !P.done ? [`AIR MAIL  +${Math.round(Math.min(2, 0.4 * P.age) * 100)}%   FIRE TO DROP`, P.age >= 5 ? '#ffd23a' : '#e8e4f0'] : null; },
  },
  // ------------------------------------------------------------------ the uncanny
  Poltergeist: {
    name: 'Bowling', short: 'Grabs an enemy and throws it. The explosion also deals 20% of that enemy’s health as damage.',
    text: 'The first shot lifts an enemy and holds it in front of you. The second throws it. Where it lands, it explodes for the gun’s damage plus 20% of the thrown enemy’s health. With nothing to grab, it pushes enemies back.',
    play: 'Grab the biggest enemy you can and throw it at the boss. Elites work best.', fav: ['Heavy Rounds', 'Blast Cap', 'Quick Hands'], aff: { ExplosionRadius: 1.5 },
    snd: ['S_Blink', 0.7, 0.8],
    shot(p, S, W, g, C) { if (p.sgHeld && !p.sgHeld.dead && S.ammo < p.magSize(S)) S.ammo++; },   // the throw is free: the grab paid for it
    fire(p, S, W, g, C, F) {
      const G = p.game, col = [0.6, 0.95, 0.82];
      if (p.sgHeld && !p.sgHeld.dead) {
        const E = p.sgHeld; p.sgHeld = null; E.launch(V3(F.dir.x * 2700, F.dir.y * 2700 + 230, F.dir.z * 2700)); E.staggerT = Math.max(E.staggerT || 0, 1.6);
        (p.sgThrown || (p.sgThrown = [])).push({ E, t: 1.7, age: 0, dmg: F.damage + Math.min(E.maxHealth * 0.2, F.damage * 8), C: ctxOf(C) }); G.fx.flash(E.pos, col, 120, 0.15, true); return;
      }
      const wall = G.phys.raycast(F.eye, F.dir, W.range); let best = null, bt = wall ? wall.distance : W.range;
      for (const E of G.enemies) { if (E.dead || E.burrowed || E.isBoss || E.anchored || E.emerging) continue; const t = G.rayEnemy(F.eye, F.dir, bt, E, 70); if (t !== null && t < bt) { bt = t; best = E; } }
      if (best) { p.sgHeld = best; p.sgHeldT = G.time + 4.5; p.sgHeldS = S; G.fx.arc(F.muzzle, best.pos, col); say(p, best.pos, 'GOT ONE', col); return; }
      for (const E of G.enemies) { if (E.dead || E.burrowed) continue; const d = inCone(F.eye, F.dir, E, 750, 0.5); if (d < 0) continue; p.dealDamage(E, F.damage * 0.5, E.pos, F.dir, false, 1, false); if (!E.dead) E.applyKnock(V3(F.dir.x * 950, 280, F.dir.z * 950)); }
      G.fx.ring(V3(p.pos.x + F.dir.x * 250, p.pos.y - 80, p.pos.z + F.dir.z * 250), 300, col, 0.3);
    },
    hud: (p) => (p.sgHeld && !p.sgHeld.dead ? ['HOLDING   FIRE TO THROW', '#9af0d0'] : null),
  },
  'Hocus Pocus': {
    name: 'Abracadabra', short: 'Lifts enemies into the air. They take double damage, plus half of it again when they land.',
    text: 'The explosion lifts every enemy it hits for 3 s. Lifted enemies take double damage from everything. When they land, they take half of all that damage again. Bosses can’t be lifted, but take 30% more damage instead.',
    play: 'Lift a group, switch to your other gun, and shoot them while they’re in the air.', fav: ['Blast Cap', 'Quick Hands', 'Extended Mag'], aff: { ExplosionRadius: 1.5, ReloadSpeed: 1.5 },
    fire(p, S, W, g, C, F) { const P = p.fireProjectile(F.muzzle, F.pdir, F.damage, 0.5, W); P.life = 3; },
    post(p, E, C, g, h) {
      const G = p.game; if (h.killed) return;
      if (E.isBoss || E.anchored) { mark(G, E, 0.3, 4); return; }   // too heavy to lift, or rooted in the floor
      if (E.sgLift) return;
      E.sgLift = { until: G.time + (E.elite ? 1.8 : 3.2), y: E.pos.y + 240, taken: 0 }; (p.sgLifted || (p.sgLifted = [])).push(E);
      if (!C.said) { C.said = true; say(p, E.pos, 'ABRACADABRA', [1, 0.6, 0.9], 1.25); p.play('S_Luck', 0.5, 1.3); }
    },
  },
};

// ---------------------------------------------------------------------------------------------------------------
// What the oddities leave in the world, ticked whichever weapon you are holding.
export function sig2Tick(p, dt) {
  const G = p.game, T = G.time;
  // Wrecking Ball: the ball is only there while the chain is being held out
  if (p.sgBall && !p.sgBall.done && T - (p.sgBallT || 0) > 0.16) { G.projectiles.kill(p.sgBall); p.sgBall = null; p.sgBallAt = null; }
  // Poltergeist: the one in your grip, and the ones in the air
  if (p.sgHeld) {
    const E = p.sgHeld, mine = p.slot === p.sgHeldS && !p.wield && !p.dead;
    if (E.dead) p.sgHeld = null;
    else if (!mine || T > p.sgHeldT) { p.sgHeld = null; E.launch(V3(0, 200, 0)); }
    else { const d = camDir(G), tg = G.camera.position.clone().addScaledVector(d, 250 + E.radius).add(V3(0, -30, 0)); E.heldAt(tg.x, tg.y, tg.z, Math.min(1, dt * 12)); if (Math.random() < dt * 12) G.fx.glowAt(E.pos.clone().add(V3((Math.random() - 0.5) * 60, (Math.random() - 0.5) * 90, (Math.random() - 0.5) * 60)), [0.6, 0.95, 0.82], 50, 0.25); }
  }
  if (p.sgThrown && p.sgThrown.length) for (let i = p.sgThrown.length - 1; i >= 0; i--) {
    const Q = p.sgThrown[i], E = Q.E; Q.age += dt; Q.t -= dt;
    let hit = E.dead || Q.t <= 0 || (Q.age > (E.remote ? 0.45 : 0.14) && Math.hypot(E.vel.x, E.vel.z) < 650);
    if (!hit) for (const O of G.enemies) if (O !== E && !O.dead && !O.burrowed && O.pos.distanceTo(E.pos) < O.radius + E.radius + 40) { hit = true; break; }
    if (!hit) { E.staggerT = Math.max(E.staggerT || 0, 0.3); continue; }
    p.sgThrown.splice(i, 1); const at = E.pos.clone(), n0 = p.kills;
    asShot(p, Q.C, () => p.explodeAt(at, 310 * (1 + p.stat('ExplosionRadius')), Q.dmg, 0.5, false, false, [0.6, 0.95, 0.82], null));
    if (p.kills - n0 >= 3) say(p, at, 'STRIKE', GOLD, 1.4);
  }
  // Hocus Pocus: hold them up, then put them down hard
  if (p.sgLifted && p.sgLifted.length) for (let i = p.sgLifted.length - 1; i >= 0; i--) {
    const E = p.sgLifted[i], L = E.sgLift;
    if (E.dead || !L) { E.sgLift = null; p.sgLifted.splice(i, 1); continue; }
    if (T < L.until && E.remote) E.heldAt(E.pos.x, L.y, E.pos.z);
    if (T < L.until) { E.vel.x *= 0.85; E.vel.z *= 0.85; E.vel.y = clamp((L.y - E.pos.y) * 7, -500, 700); E.grounded = false; E.staggerT = Math.max(E.staggerT || 0, 0.3); E.attackCd = Math.max(E.attackCd || 0, 0.6); if (Math.random() < dt * 9) G.fx.glowAt(E.pos.clone().add(V3((Math.random() - 0.5) * 70, -60 - Math.random() * 60, (Math.random() - 0.5) * 70)), [1, 0.6, 0.9], 40, 0.35); continue; }
    E.sgLift = null; p.sgLifted.splice(i, 1); E.launch(V3(0, -1900, 0)); const echo = L.taken * 0.5;
    if (echo > 1) later(p, 0.14, () => { if (E.dead) return; const d = E.takeHit(echo, E.pos, V3(0, -1, 0), false); G.fx.ring(E.feet(), 200, [1, 0.6, 0.9], 0.3); G.audio.playAt('S_Slam', E.pos, 0.5, 1.2); if (d > 0) G.hud.floater(E.pos.clone().add(V3(0, 60, 0)), `SLAM ${Math.round(d)}`, [1, 0.6, 0.9], 1.2); });
  }
  // slow things: fences, ropes and oil
  p.sg2T = (p.sg2T || 0) - dt; if (p.sg2T > 0) return; p.sg2T = 0.2;
  const rods = p.sgRods = (p.sgRods || []).filter((q) => !q.done);
  if (rods.length > 1) {
    const live = rods.filter((q) => q.stuck), pairs = [];
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) { const a = live[i].pos, b = live[j].pos; if (a.distanceTo(b) < 1900 && G.phys.lineOfSight(a, b)) pairs.push([live[i], live[j]]); }
    p.sgLinks = pairs.length; const k = 1 + 0.25 * Math.max(0, pairs.length - 1), done = new Set();
    for (const [A, B] of pairs) {
      G.fx.arc(A.pos, B.pos, [0.5, 0.85, 1]);
      for (const E of G.enemies) { if (E.dead || E.burrowed || E.emerging || done.has(E) || segDist(E.pos, A.pos, B.pos) > 70 + E.radius) continue; done.add(E); asShot(p, ctxOf(A.sx), () => p.dealDamage(E, A.dmg0 * k, E.pos, V3(0, 0, 0), false, 0.3, false)); if (!E.dead) { E.applySlow(0.3, 0.6); mark(G, E, 0.2, 1.5); } }
    }
    if (pairs.length && Math.random() < 0.25) G.audio.playAt('S_Zap', pairs[0][0].pos, 0.25, 1.4);
  } else p.sgLinks = 0;
  if (p.sgHerd && p.sgHerd.length) { const H = p.sgHerd = p.sgHerd.filter((E) => !E.dead && E.sgRope > T); for (let i = 0; i + 1 < H.length; i++) G.fx.tracer(H[i].pos, H[i + 1].pos, [0.78, 0.66, 0.42], 2.5, 0.22); if (H.length === 1) G.fx.glowAt(H[0].pos, [0.78, 0.66, 0.42], 60, 0.22); }
  for (const E of G.enemies) {   // oil meets fire
    if (E.dead || !(E.sgOil > 0) || !(E.sgOilT > T) || !(E.burnT > 0)) continue;
    const n = E.sgOil, at = E.pos.clone(), d = E.sgOilD || 5; E.sgOil = 0;
    G.fx.fireBurst(at, 200); p.explodeAt(at, 210 * (1 + p.stat('ExplosionRadius')), n * d * 2.6, 0, true, false, [1, 0.5, 0.12], null);
    for (const O of near(G, at, 300, E)) if (O.sgOil > 0 && O.sgOilT > T) O.applyBurn(Math.max(8, d * 3), 3);
  }
}
// everything that is in the air takes double
export function sig2Amp(p, E) { return E.sgLift ? 2 : 1; }
export function sig2After(p, E, dealt, killed, dir) {
  if (!(dealt > 0)) return;
  if (E.sgLift) E.sgLift.taken += dealt;
  const G = p.game;
  if (E.sgRope > G.time && p.sgHerd && !p.sgSharing) {   // Lariat: what one feels, the others feel half of
    p.sgSharing = true;
    for (const O of p.sgHerd) { if (O === E || O.dead || !(O.sgRope > G.time)) continue; const d = O.takeHit(dealt * 0.5, O.pos, dir || V3(0, 0, 0), false); if (d > 0) G.hud.floater(O.pos.clone().add(V3(0, 40, 0)), `${Math.round(d)}`, [0.85, 0.72, 0.45], 0.85); }
    p.sgSharing = false;
  }
}
