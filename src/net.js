// Co-op over the artifact `room` capability. One player hosts and runs the whole simulation (rounds, spawns, enemy AI);
// everyone else mirrors the host's enemies and sends their hits back. The lobby room carries the server list as presence.
// Everything heard here is untrusted: numbers are coerced and clamped before use.
import { SORTS } from './sorts.js';
import { kinBits, kinSync } from './kin.js';
import { LOOKS } from './floorlooks.js';
import { difficulty, setDifficulty, mutators, setMutators, SWARM_SIZE } from './data.js';
import * as THREE from 'three';
import { Enemy } from './enemies.js';
import { Meta } from './meta.js';
import { PeerLobby } from './peernet.js';
import { buildCharacter, animateCharacter, fitHeld, poseHeld, unposeHeld, heldMuzzle, compactCharacter, compactSteps, dropCharacter } from './character.js';
import { parseLook } from './cosmetics.js';
import { gunSound } from './gunsound.js';
import { gunFeel } from './guns.js';
import { sigOf } from './signatures.js';
import { FX_MIRROR, fxUnpack } from './fx.js';
import { dropPlates } from './bossact.js';
import { MkMirror } from './netmesh.js';
import { soon } from './soon.js';
import { KINDS } from './flykinds.js';
import { ghostArm, ghostPack, PACK } from './backarms.js';
import { dressTurret, turretType } from './turret.js';
import { pack as packSigns, unpack as unpackSigns } from './signs.js';

const THROWN = new Set(['Spear', 'Spine', 'Orb', 'Card', 'Rocket', 'Missile', 'Grenade', 'Dynamite', 'Saw', 'Dagger', 'Nail', 'Apple', 'Bomb', 'Stone', 'Clod', 'Bone', 'Loot', 'Rivet', 'Lamp', 'Tine', 'Pick', 'Coin', 'Boomerang', 'Harpoon', 'Arrow', 'Trap', 'Ball', 'Die', 'Hatchet', 'BrewR', 'BrewY', 'BrewG', 'BrewB', 'BrewP']);   // (NOTES 523; tests/names.py looks whether one is missing) a boss's lanterns, stones and rivets were glowing balls on a friend's screen
const num = (v, lo = -1e6, hi = 1e6) => { v = +v; return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : 0; };
const cleanName = (s) => String(s || 'Player').replace(/[^\w .\-']/g, '').slice(0, 16) || 'Player';

const apart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z, Math.max(0, Math.abs(a.y - b.y) - 130));      // (NOTES 591) from one who is down to one who gets him up: a step or a crate between them does not count
class Ghost {
  constructor(net, peer) {
    this.net = net; this.peer = peer; this.pos = new THREE.Vector3(0, -99999, 0); this.to = new THREE.Vector3(); this.vel = new THREE.Vector3();
    this.forward = new THREE.Vector3(0, 0, 1); this.yaw = 0; this.dead = true; this.hp = 1; this.name = 'Player'; this.fresh = false; this.group = null; this.skin = '';
  }
  receiveDamage(amount, src, melee, slow = 0, slowT = 0, silent = false, name = '') { if (this.net.role === 'host' && !this.dead) { let n = name || ''; try { if (!n && src) n = src.who || (src.recapName ? (melee ? src.recapName().replace(' (shot)', '') : src.recapName()) : ''); } catch (e) { n = ''; } this.net.emit('d', { to: this.peer, a: Math.round(amount), m: melee ? 1 : 0, s: slow, t: slowT, n: String(n).slice(0, 60) }); } }   // (NOTES 362) the recap name goes too
  applyKnockback() {}
  build(scene, lookStr) { this.put(scene, lookStr, compactCharacter(buildCharacter(parseLook(lookStr), this.inTown ? { hands: ['half', 'half'] } : {}))); }
  // (NOTES 591) the same, a few milliseconds of it in each picture; till it is done he wears what he wore. It was built at one go for every click he made in his wardrobe, and everybody else's game stood still for it
  want(g, town) {
    const look = this.wantSkin, key = look + '|' + this.name + '|' + (town ? 1 : 0), now = performance.now(); if (this.group && this.group.parent !== g.scene) g.scene.add(this.group);
    if (this.has === key && this.group) { if (this.job) { this.job.off = true; this.job = null; } this.newKey = key; return; }
    if (this.newKey !== key) { this.newKey = key; this.newAt = now; }
    if (this.job && this.job.key === key) return; if (this.group && now - this.newAt < 700) return;      /* he is still choosing */
    if (this.job) this.job.off = true; const me = this, steps = function* () { const c = buildCharacter(parseLook(look), town ? { hands: ['half', 'half'] } : {}); yield; return yield* compactSteps(c); };
    this.job = soon(steps(), (ch) => { me.job = null; if (me.gone || !me.net.game) { dropCharacter(ch); return; } me.inTown = town; me.put(me.net.game.scene, look, ch); me.has = key; }, () => { me.job = null; me.has = key; }); this.job.key = key;
  }
  put(scene, lookStr, ch) {
    this.drop(scene); const g = new THREE.Group(); g.add(ch); this.char = ch;   // (NOTES 510) in town the hands are empty, so they hang open
    const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d');
    x.font = '700 40px "Barlow Condensed", sans-serif'; x.textAlign = 'center'; x.fillStyle = 'rgba(20,12,18,0.7)'; x.fillRect(0, 8, 256, 48); x.fillStyle = '#ffcd5a'; x.fillText(this.name, 128, 46);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, fog: false })); sp.scale.set(150, 38, 1); sp.position.set(0, 225, 0); sp.renderOrder = 999; g.add(sp);
    scene.add(g); this.group = g; this.skin = lookStr; this.builtName = this.name; this.gunFor = undefined;
  }
  // (NOTES 542) gives back what the graphics card keeps for the figure and its name
  drop(scene) { const G = this.group; if (!G) return; if (this.char) dropCharacter(this.char); G.traverse((o) => { if (o.isSprite) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); scene.remove(G); this.group = null; }
  // the gun they are actually holding (it used to be the rig's stand-in pistol whatever they had): the same display
  // model a wall-buy shows, turned to point where the stand-in did and sized so a pistol fills the hand as it did
  fitGun(game) {
    const R = this.char && this.char.userData.rig; this.gunFor = this.wdef + ':' + (this.wskin || ''); if (!R) return;
    fitHeld(this.char, this.gunModel(game, this.gunFor));   // held in both hands: grip in the right, fore-end in the left (NOTES 171)
  }
  // (NOTES 590) a gun he has is made once and kept: it was built from nothing at every swap, and the game stood still for it. key: 'def:skin'
  gunModel(game, key) {
    const K = this.guns || (this.guns = new Map()); if (K.has(key)) return K.get(key); const [d, sk] = key.split(':'), def = +d;
    let m = null; if (def >= 0 && game.data.weapons[def]) { try { m = game.vm.constructor.displayModel(game, def, 0, null, false, false, sk || ''); if (m && game.data.weapons[def].name !== 'Come-Back Kid') m = game.vm.constructor.weld(m);   /* (the boomerangs leave the hand one by one: pairShow) */ } catch (e) { m = null; } }
    K.set(key, m); return m;
  }
  // (NOTES 562) a boomerang that is in the air is not in his hand as well. h: 0 the right one, 1 the left
  pairOut(h, until) { (this.pairT || (this.pairT = [0, 0]))[h] = until; }
  pairShow(game) {
    const T = this.pairT, R = this.char && this.char.userData.rig, W = this.wdef >= 0 ? game.data.weapons[this.wdef] : null; if (!T || !R || !R.held || !W || W.name !== 'Come-Back Kid') { this.pairT = null; return; }
    [['A_boom', 'A_mag'], ['A_twin']].forEach((L, h) => { const o = L.map((n) => R.held.model.getObjectByName(n)).find((q) => q); if (o) o.visible = T[h] <= game.time; }); if (T[0] <= game.time && T[1] <= game.time) this.pairT = null;
  }
}

// (NOTES 590) what a teammate brings that nothing else in a level has: his name, a gun as others see it, and one with a skin. One of each is made ahead, or the picture stands still when he first comes into it
SORTS.push(() => { const g = Net.game, L = []; if (!g || !g.vm) return L; const c = document.createElement('canvas'); c.width = c.height = 4; L.push(new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, fog: false })));
  for (const [n, sk] of [['Copperhead', ''], ['Gusher', ''], ['Copperhead', 'rune']]) { const d = g.data.weapons.findIndex((w) => w.name === n); if (d >= 0) L.push(g.vm.constructor.weld(g.vm.constructor.displayModel(g, d, 0, null, false, false, sk))); } return L; });
if (typeof window !== "undefined") { window.__Ghost = Ghost; window.__poseHeld = poseHeld; }   // for the teammate-model stills
export const Net = {
  lobby: null, room: null, role: 'solo', game: null, ghosts: new Map(), stale: new Map(), hbN: 0, hbT: null, me: '', name: 'Player', code: '', hostPeer: '', offs: [], tp: 0, te: 0, ts: 0, tl: 0, seq: 0,
  hits: new Map(), netRem: 0, lastHost: 0, onChange: null, snap: null,
  get active() { return this.role !== 'solo'; },
  async init() {
    // inside a Claude artifact the page gets the `room` capability; anywhere else (the GitHub Pages build) players connect
    // straight to each other with no account
    try { if (window.claude && window.claude.use) this.lobby = await window.claude.use('room'); } catch (e) { this.lobby = null; }
    if (!this.lobby && !(window.claude && window.claude.use) && (window.RTCPeerConnection || window.__PeerCtor)) { this.lobby = PeerLobby; this.direct = true; return true; }
    if (this.lobby) this.lobby.onPeers(() => { const m = this.lobby.peers().find((p) => p.isMe && p.sameTab); if (m) this.me = m.peer; if (this.onChange) this.onChange(); }, () => {});
    return !!this.lobby;
  },
  servers() {
    if (!this.lobby) return [];
    return this.lobby.peers().filter((p) => !p.isMe && p.presence && p.presence.host && /^[a-z0-9][a-z0-9_.-]{0,47}$/.test(String(p.presence.code || '')))
      .map((p) => ({ peer: p.peer, code: String(p.presence.code), name: cleanName(p.presence.name), n: num(p.presence.n, 1, 16), round: num(p.presence.round, 0, 999) }));
  },
  async host(name) {
    const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let c = ''; for (let i = 0; i < 5; i++) c += A[Math.random() * A.length | 0];
    this.name = cleanName(name); this.code = c;
    this.room = await this.lobby.join('spin-' + c.toLowerCase(), true); if (this.room.me) this.me = this.room.me;
    this.role = 'host'; this.hostPeer = this.me; this.wire();
    this.started = false; await this.room.presence({ isHost: 1, name: this.name, look: Meta.lookStr(), started: 0, map: Meta.map(), lc: Meta.levelsCleared() });
  },
  // join by lobby code: enter the room, then wait for whoever is hosting it to show up in presence
  async join(code, name) {
    code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    if (code.length < 4) throw new Error('code');
    const R = await this.lobby.join('spin-' + code.toLowerCase(), false); if (R.me) this.me = R.me;
    let host = null;
    for (const t0 = performance.now(); !host && performance.now() - t0 < 4000;) { host = R.peers().find((p) => !p.isMe && p.presence && p.presence.isHost); if (!host) await new Promise((r) => setTimeout(r, 100)); }
    if (!host) { R.leave().catch(() => {}); throw new Error('nogame'); }
    this.name = cleanName(name); this.code = code; this.hostPeer = host.peer; this.room = R; this.role = 'client'; this.lastHost = performance.now(); this.wire(); this.started = false;
    R.presence({ name: this.name, look: Meta.lookStr(), lc: Meta.levelsCleared() }).catch(() => {});
  },
  leave() {
    for (const o of this.offs) try { o(); } catch (e) { /* gone */ }
    this.offs = [];
    if (this.room) this.room.leave().catch(() => {});
    for (const G of this.ghosts.values()) { G.gone = true; if (G.job) { G.job.off = true; G.job = null; } if (G.group && this.game) G.drop(this.game.scene); }
    this.ghosts.clear(); this.stale.clear(); clearInterval(this.hbT); this.hbT = null; this.room = null; this.role = 'solo'; this.hits.clear();
  },
  emit(topic, data) { if (this.room) this.room.emit(topic, data).catch(() => {}); },
  attach(game) { this.rejoining = null; this.game = game; game.net = this; this.chests = []; for (const G of this.ghosts.values()) { G.group = null; G.has = ''; if (G.job) { G.job.off = true; G.job = null; } if (G.wantSkin) G.want(game, !!(game.village && game.village.on)); } },      /* (NOTES 591) dressed behind the loading screen, so that he stands there when it goes */
  wire() {
    // (NOTES 296) a heartbeat that runs outside the game loop too (menus, a hidden tab), so a player whose tab is gone
    // (closed, crashed, rejoined under a new id) is noticed even when the room keeps listing them
    clearInterval(this.hbT); this.hbT = setInterval(() => { if (!this.room) return; this.room.presence({ hb: ++this.hbN }).catch(() => {}); this.pruneStale(); }, 2000);
    // (NOTES 392) the host's tab hidden, or the host in the pause menu: their game stands still but they are still here. The tab says so at once.
    if (this.role === 'host' && typeof document !== 'undefined') { const say = () => { if (this.room) this.room.presence({ away: document.hidden ? 1 : null }).catch(() => {}); }; document.addEventListener('visibilitychange', say); this.offs.push(() => document.removeEventListener('visibilitychange', say)); }
    this.hostBeat = this.lastTick = performance.now(); this.hostHb = undefined; this.hostHid = false; this.wasAway = false;
    const R = this.room, on = (t, f) => this.offs.push(R.on(t, (m) => { if (m.isMe && m.sameTab) return; try { f(m.data || {}, m); } catch (e) { /* bad packet */ } }, () => {}));
    this.offs.push(R.onPeers(() => this.syncPeers(), () => {}));
    if (this.role === 'host') {
      on('h', (d, m) => { for (const h of (Array.isArray(d.l) ? d.l.slice(0, 80) : [])) this.hostHit(h, m.peer); });
      on('fx', (d, m) => this.hostFx(d, m.peer));
      on('pj', (d) => { if (Array.isArray(d) && d[14] === 1) this.onProjectile(d); });
      on('bar', (d, m) => { const G = this.ghosts.get(m.peer); if (G && G.fresh && !G.dead && this.game) this.game.toggleBarricade(G.pos); });
    } else {
      const fromHost = (f) => (d, m) => { if (m.peer === this.hostPeer) { this.lastHost = performance.now(); f(d, m); } };   // lastHost: anything the host sends
      on('e', fromHost((d) => this.onEnemies(d)));
      on('s', fromHost((d) => { this.lastTick = performance.now(); this.onState(d); }));
      on('pj', (d, m) => { if (Array.isArray(d) && d[14] === 1) this.onProjectile(d); else fromHost((x) => this.onProjectile(x))(d, m); });
      on('hz', fromHost((d) => this.onHazard(d)));
      on('k', fromHost((d) => this.onKill(d)));
      on('d', fromHost((d) => { if (d.to === this.me && this.game) this.game.player.receiveDamage(num(d.a, 0, 500), null, !!d.m, num(d.s, 0, 1), num(d.t, 0, 5), false, typeof d.n === 'string' ? d.n.slice(0, 60) : ''); }));
    }
    on('rl', (d, m) => { const F = this.game && this.game.descent && this.game.descent.raid; if (d && d.b && F && F.net && m.peer === this.hostPeer) return F.net(d.b); if (d && d.q && F && F.asked && this.role === 'host') return F.asked(d.q, m.peer); const R = this.game && this.game.descent && this.game.descent.rule; if (R && (this.role === 'host' || m.peer === this.hostPeer)) R.net(d); });   // (NOTES 377) the level's own things
    on('ab', (d, m) => this.onAbility(d, m.peer));
    on('ob', (d, m) => this.onObjects(d, m.peer));   // (NOTES 339) the things a partner's abilities put in the world   // (NOTES 336) a partner's ability effects
    on('door', (d, m) => { if (d && Array.isArray(d.t)) { if (this.game && this.game.mech) this.game.mech.trapRemote(num(d.t[0], 0, 20) | 0); } else if (d && Array.isArray(d.a)) { if (this.game && this.game.audio.radio) this.game.audio.radio.net(d.a, !!m && m.peer === this.hostPeer); } else if (d && d.r) { if (this.role === 'host' && this.game && this.game.audio.radio) this.game.audio.radio.command(d.r === 1); } else if (Array.isArray(d.q)) { if (this.game) this.game.quest.apply(d.q.slice(0, 4).map((v, k) => (k ? num(v, 0, 999) : String(v).slice(0, 2)))); } else if (Array.isArray(d.m)) { if (this.game) this.game.mech.net(d.m); } else if (d && d.g != null) { if (this.role === 'host' && this.game && this.game.descent) this.game.descent.ready(m && m.peer || 'guest'); } else this.openDoorIdx(num(d.i, 0, 999)); });
  },
  // Chests that turn up during a run: the host places them and lists them in its state message, and every guest puts
  // one in the same spot (each player opens their own). The list is sent whole each time, so a lost message costs nothing.
  chestDropped(C, tier, zi) { if (this.role === 'host' && C.at) (this.chests = this.chests || []).push([Math.round(C.at[0]), Math.round(C.at[1]), Math.round(C.at[2]), tier, zi]); },
  onChest(r) {
    const g = this.game; if (!g || !g.spawnChestAt || !Array.isArray(r)) return;
    const d = { x: r[0], y: r[1], w: r[2], t: r[3], z: r[4] };
    const t = Math.max(0, Math.min(3, num(d.t, 0, 3) | 0)), x = num(d.x, -40000, 40000), y = num(d.y, -40000, 40000);
    if (g.interactables.some((I) => I.type === 'Chest' && Math.hypot(I.pos.x - x, I.pos.z - y) < 60)) return;   // already have it
    if ((g.goneChests || []).some((c) => Math.hypot(c[0] - x, c[1] - y) < 60)) return;                           // had it, opened it, and it is gone
    const C = g.spawnChestAt(x, y, num(d.w, -360, 360), t); if (!C) return;
    const Z = g.zones[num(d.z, 0, 99) | 0];
    g.player.toast(`A ${['wooden', 'iron-bound', 'gilt', 'reliquary'][t]} chest has turned up${Z ? ' in ' + Z.name : ''}`, ['#c9a46a', '#aab4c4', '#ffcd5a', '#c58cff'][t]); g.audio.play('S_Door', 0.6, 1.5);
  },
  syncPeers() {
    if (!this.room) return;
    const here = new Set();
    for (const p of this.room.peers()) {
      if (p.isMe) continue;
      const s = p.presence || {}, now = performance.now();
      if (this.stale.has(p.peer)) { if (s.hb === this.stale.get(p.peer)) continue; this.stale.delete(p.peer); }   // gone quiet: not here until it beats again
      here.add(p.peer);
      let G = this.ghosts.get(p.peer);
      if (!G) {
        G = new Ghost(this, p.peer); this.ghosts.set(p.peer, G); G.seen = now; G.hb = s.hb;
        const nm = cleanName(s.name);   // the same player back under a new id: the old body goes
        for (const [k, O] of this.ghosts) if (O !== G && O.name === nm && now - (O.seen || 0) > 2500) { this.dropGhost(k, O, true); }
        if (this.game) this.game.hud.toast('A player joined', '#7fd3ff');
      }
      if (s.hb !== G.hb) { G.hb = s.hb; G.seen = now; }
      if (this.role === 'client' && p.peer === this.hostPeer) { if (s.hb !== this.hostHb) { this.hostHb = s.hb; this.hostBeat = now; } this.hostHid = !!s.away; }
      if (s.x === undefined) continue;
      G.to.set(num(s.x), num(s.y), num(s.z)); if (!G.fresh) { G.pos.copy(G.to); G.fresh = true; }
      G.down = !!s.dn; G.bleed = num(s.bl, 0, 60); G.rp = num(s.rp, 0, 1); G.rv = typeof s.rv === 'string' ? s.rv.slice(0, 80) : '';
      G.pitch = num(s.pt, -2, 2); G.wdef = num(s.w, -1, 500) | 0; G.wskin = typeof s.wk === 'string' && /^[a-z]{1,8}$/.test(s.wk) ? s.wk : ''; G.wl = Array.isArray(s.wl) ? s.wl.slice(0, 4).filter((k) => typeof k === 'string' && /^\d{1,3}:[a-z]{0,8}$/.test(k)) : null; G.stOn = typeof s.st === 'string' ? s.st.slice(0, 24) : null; G.tcOn = !!s.tc;   // (NOTES 340)
      { const sh = num(s.sh, 0, 100000) | 0; if (G.fresh && G.shot !== undefined && sh !== G.shot && !s.dead) G.queue = Math.min(10, (G.queue || 0) + Math.min(10, (sh - G.shot + 100000) % 100000)); G.shot = sh; }
      if (Array.isArray(s.pg) && s.pg.length >= 4) { const q = num(s.pg[3], 0, 1e6) | 0; if (G.pingSeq !== undefined && q !== G.pingSeq && this.game) this.game.showPing(new THREE.Vector3(num(s.pg[0], -1e5, 1e5), num(s.pg[1], -1e5, 1e5), num(s.pg[2], -1e5, 1e5)), cleanName(s.name), num(s.pg[4], 0, 3) | 0); G.pingSeq = q; } else if (G.pingSeq === undefined) G.pingSeq = 0;
      G.kills = num(s.kl, 0, 1e7) | 0; G.dmg = num(s.dm, 0, 1e12); G.hs = s.hs === undefined ? undefined : num(s.hs, 0, 1e7) | 0; G.cls = typeof s.cl === 'string' ? s.cl.slice(0, 16) : ''; G.clv = num(s.cv, 0, 99) | 0; G.yaw = num(s.yaw, -100, 100); G.hp = num(s.hp, 0, 1); G.dead = !!s.dead; G.name = cleanName(s.name); G.wantSkin = String(s.look || '').slice(0, 240);
    }
    for (const [peer, G] of this.ghosts) if (!here.has(peer)) this.dropGhost(peer, G);
  },
  dropGhost(peer, G, quiet) {
    G.gone = true; if (G.job) { G.job.off = true; G.job = null; } if (G.group && this.game) G.drop(this.game.scene);
    this.ghosts.delete(peer);
    if (this.game && !quiet) this.game.hud.toast(`${G.name} left`, '#ff9a4d');
    if (this.game && this.game.descent && this.game.descent.rdy) this.game.descent.rdy.delete(peer);
    if (this.role === 'client' && peer === this.hostPeer) this.hostGone();
  },
  // (NOTES 296) a player with no heartbeat for 20 s is gone: their body leaves, enemies stop chasing it, the door stops waiting
  pruneStale() {
    const now = performance.now();
    for (const [peer, G] of this.ghosts) if (G.seen && now - G.seen > 20000 && !(this.role === 'client' && peer === this.hostPeer)) { this.stale.set(peer, G.hb); this.dropGhost(peer, G); }
    if (this.role === 'host' && this.game && this.game.descent && this.game.descent.recheck) this.game.descent.recheck();
  },
  // (NOTES 392) a guest: is the host's game running? It sends its state twice a second. If that stops while their heartbeat
  // (a timer of its own, which also runs in a hidden tab and in the pause menu) goes on, they are away: the fight waits, and
  // the guest stays. A guest used to leave after 12 s of quiet. Only a heartbeat that stops too means they are gone: 20 s of
  // it, or 90 s from a hidden tab, whose timers a browser may slow to one a minute.
  get away() { return this.role === 'client' && !!this.room && !!this.wasAway; },
  watchHost(g) {
    const now = performance.now(), town = !!(g.village && g.village.on), quiet = now - (this.lastTick || now);
    if (now - Math.max(this.hostBeat || 0, this.lastHost) > (this.hostHid ? 90000 : 20000)) { this.wasAway = false; this.hostGone(); return; }
    const away = !town && quiet > (this.hostHid ? 1200 : 4000);
    if (away && !this.wasAway) this.awayAt = now; if (this.wasAway && !away && !town && now - this.awayAt > 1500) g.hud.toast('The host is back', '#7fd3ff'); this.wasAway = away;
    if (away) this.hits.clear();   // nothing you do to a creature counts while its game stands still
  },
  hostGone() {
    const g = this.game, code = this.code, name = this.name; this.leave();
    if (g && code && !this.rejoining) { this.rejoining = { code, name, game: g, until: performance.now() + 25000, next: performance.now() + 1500, busy: false }; g.banner('HOST LOST  -  TRYING TO RECONNECT', [1, 0.6, 0.2], 5); }
    else if (!this.rejoining) this.goSolo(g);
  },
  // nearest living player to an enemy (host only); falls back to the local player
  targetOf(E) {
    const P = this.game.player;
    { const L = this.game.descent && this.game.descent.rule && this.game.descent.rule.lure; if (L && !E.isBoss && L.until > this.game.time && E.pos.distanceTo(L.pos) < L.r) return L.target; }   // (NOTES 377)
    if (!E.isBoss) { const Q = this.game.descent && this.game.descent.rule, T = Q && Q.lureFor ? Q.lureFor(E) : null; if (T) return T; }   // (NOTES 605) the dead who fight for you (raised.js)
    { const L = P.lure; if (L && L.until > this.game.time && E.pos.distanceTo(L.pos) < L.r) return L.target; }   // Decoy and Smoke Step
    if (this.role !== 'host' || !this.ghosts.size) return P;
    for (const G of this.ghosts.values()) { const L = G.lure; if (L && L.until > this.game.time && E.pos.distanceTo(L.pos) < L.r) return L.target; }
    let best = P, bd = P.dead ? Infinity : E.pos.distanceToSquared(P.pos);
    for (const G of this.ghosts.values()) { if (G.dead || !G.fresh) continue; const d = E.pos.distanceToSquared(G.pos); if (d < bd) { bd = d; best = G; } }
    return best;
  },
  alivePositions() { const out = []; for (const G of this.ghosts.values()) if (!G.dead && G.fresh) out.push(G.pos); return out; },
  allDead() { if (!this.game.player.dead) return false; for (const G of this.ghosts.values()) if (!G.dead) return false; return true; },

  // ---------------------------------------------------------------- per-frame
  tick(dt) {
    if (this.rejoining) { this.rejoinTick(); return; }
    const g = this.game; if (!g || !this.room) return;
    this.tickMirrors(dt);
    if (this.drags && this.drags.size) for (const [E, D] of this.drags) { if (E.dead || E.remove || g.time > D.until) { this.drags.delete(E); continue; } if (D.y !== undefined) { E.heldAt(D.x, D.y, D.z, Math.min(1, dt * 12)); continue; } const k = Math.min(1, dt * 7); E.pos.x += (D.x - E.pos.x) * k; E.pos.z += (D.z - E.pos.z) * k; E.vel.x = E.vel.z = 0; }
    if (!this.started) this.lastHost = this.lastTick = performance.now();
    const P = g.player;
    for (const G of this.ghosts.values()) {
      if (!G.fresh) continue;
      const town = !!(g.village && g.village.on); G.want(g, town); if (!G.group) { G.pos.copy(G.to); continue; }   // (NOTES 591)
      if (!town && G.gunFor !== G.wdef + ':' + (G.wskin || '')) G.fitGun(g); if (G.pairT) G.pairShow(g);
      if (!town && G.wl && (G.wlT = (G.wlT || 0) - dt) <= 0) { G.wlT = 0.35; const k = G.wl.find((q) => !G.guns || !G.guns.has(q)); if (k) G.gunModel(g, k); }   // (NOTES 590) his other guns are made ahead, one at a time
      const prev = G.pos.clone(); G.pos.lerp(G.to, Math.min(1, dt * 12)); const st = g.seatFor ? g.seatFor(G) : null; if (st) { G.pos.copy(st); prev.copy(st); } G.seated = !!st;   /* (NOTES 511) sitting on something that carries it: where that is on this screen */ G.vel.copy(G.pos).sub(prev).divideScalar(Math.max(dt, 1e-3));
      G.forward.set(Math.sin(G.yaw), 0, Math.cos(G.yaw));
      G.group.visible = !G.dead || G.down; G.group.position.set(G.pos.x, G.pos.y - (G.down ? 70 : 95), G.pos.z); G.group.rotation.y = G.yaw + Math.PI;
      { const A = G.giant; if (A && !G.down) { G.group.scale.setScalar(A.s); G.group.position.y = A.y; G.wasBig = true; } else if (G.wasBig) { G.wasBig = false; G.group.scale.setScalar(1); } }   // (NOTES 579) a partner who has drunk Granny's brew: how big, and where the ground under his boots is (giant.js)
      G.char.rotation.x += ((G.down ? -Math.PI / 2 : 0) - G.char.rotation.x) * Math.min(1, dt * 8);   // a downed teammate lies where they fell
      if (G.down) { G.pulse = (G.pulse || 0) - dt; if (G.pulse <= 0) { G.pulse = 1.1; g.fx.ring(new THREE.Vector3(G.pos.x, G.pos.y - 88, G.pos.z), 150, [1, 0.3, 0.25], 0.9); } }
      if (G.queue > 0) { G.shotT = (G.shotT || 0) - dt; if (G.shotT <= 0) { G.shotT = Math.min(0.09, 0.1 / G.queue); G.queue--; this.ghostShot(G); } }
      G.animT = (G.animT || 0) + dt; G.spd = (G.spd || 0) + (Math.hypot(G.vel.x, G.vel.z) - (G.spd || 0)) * Math.min(1, dt * 4);   // speed eased slower: positions come about ten times a second
      { const R = G.char.userData.rig; animateCharacter(G.char, G.animT, G.spd, { rest: town }); if (town) unposeHeld(G.char); else { if (R && R.held) R.held.holder.visible = true; G.kick = Math.max(0, (G.kick || 0) - dt * 6); poseHeld(G.char, G.kick, Math.max(-0.6, Math.min(0.6, G.pitch || 0))); } this.ghostGear(G, R, dt); }   // in Thimblewick a teammate walks with empty hands and their arms at their sides (NOTES 161)
    }
    // getting a teammate up: stand by them
    this.reviveTarget = null; this.rvPeer = '';
    if (!P.dead) { let bd = 260; for (const G of this.ghosts.values()) { if (!G.down || !G.fresh) continue; const d = apart(G.pos, P.pos); if (d < bd) { bd = d; this.reviveTarget = G; } } if (this.reviveTarget) this.rvPeer = this.reviveTarget.peer; }   /* (NOTES 214) it was hold F: a phone or a pad has no F to hold, so there a teammate could not be got up at all. Now standing beside them does it. */
    // (NOTES 214) dead for good with a teammate still up: you watch through a camera behind one of them; fire or jump moves to the next
    { const live = P.dead && !P.downed && g.phase !== 'GameOver' && !g.victory ? [...this.ghosts.values()].filter((G) => G.fresh && !G.dead) : [];
      if (!live.length) this.spec = null; else { if (P.input && (P.input.firePressed || P.input.jump || P.input.next)) this.specI = (this.specI | 0) + 1; this.spec = live[(this.specI | 0) % live.length]; } }
    if (P.downed) { let by = null; for (const G of this.ghosts.values()) if (!G.dead && G.fresh && G.rv === this.me && apart(G.pos, P.pos) < 300) by = G; P.tickDowned(this.away ? 0 : dt,   /* you don't bleed out waiting for the host */ !!by, by ? by.name : ''); }
    if (P.input && P.input.ping && !P.dead && !P.inMenu()) g.ping();
    this.tp -= dt;
    if (this.tp <= 0) {
      this.tp = 0.1;
      this.started = true;
      const PQ = g.abPrev ? g.abPrev.at : P;   // (NOTES 417) at the training page you are still standing by Old Hobnail
      this.room.presence({ hb: ++this.hbN, isHost: this.role === 'host' ? 1 : null, started: 1, run: g.metaRun && !(g.village && g.village.on) && g.phase !== 'GameOver' && !g.victory ? 1 : 0, map: this.role === 'host' ? g.mapId : undefined, x: Math.round(PQ.pos.x), y: Math.round(PQ.pos.y), z: Math.round(PQ.pos.z), yaw: Math.round(PQ.yaw * 100) / 100, hp: Math.round(Math.max(0, P.health / Math.max(1, P.maxHealth)) * 100) / 100, dead: P.dead ? 1 : 0, dn: P.downed ? 1 : null, bl: P.downed ? Math.round(P.bleed) : null, rp: P.downed ? Math.round((P.reviveP || 0) * 100) / 100 : null, rv: this.rvPeer || null, sh: P.shotSeq || 0, st: P.shoulder && P.shoulder.active ? (P.shoulder.typeId || 'x') : null, tc: P.spells && P.spells.st && P.spells.st.arm && !P.spells.st.arm.out ? 1 : null, pt: Math.round(P.pitch * 100) / 100, w: P.wield ? -1 : P.slot.def, wk: P.wield || P.slot.def < 0 ? null : Meta.gunSkin(g.data.weapons[P.slot.def].name) || null, wl: P.weapons.filter((S) => S.def >= 0).slice(0, 4).map((S) => S.def + ':' + (Meta.gunSkin(g.data.weapons[S.def].name) || '')), pg: g.myPing || null, name: this.name, look: Meta.lookStr(), kl: P.kills | 0, dm: Math.round(P.dmgAll || 0), hs: P.headshots | 0, cl: P.cls.id, cv: Meta.clsLevel(P.cls.id) }).catch(() => {});
      if (this.role === 'client' && this.hits.size) { this.emit('h', { l: [...this.hits.entries()].slice(0, 80).map(([id, h]) => [id, Math.round(h.a), h.hs, Math.round(h.x * 100) / 100, Math.round(h.z * 100) / 100, h.ap ? 1 : 0, Math.round(h.s || 0), Math.round(h.g || 0)]) }); this.hits.clear(); }
    }
    if (this.role === 'host') {
      this.te -= dt; this.ts -= dt; this.tl -= dt;
      if (this.te <= 0) { this.te = 0.2; this.sendEnemies(); }
      if (this.ts <= 0) {
        this.ts = 0.5;
        const doors = []; g.interactables.forEach((I, i) => { if (I.type === 'Door' && I.open) doors.push(i); });
        const F = g.final, fin = F ? { g: F.gate ? [Math.round(F.gate.x), Math.round(F.gate.y), Math.round(F.gate.z)] : 0, a: F.active ? 1 : 0, d: F.done ? 1 : 0, r: Math.round(F.safeR || 0), b: F.beam ? [Math.round(F.beam.x), Math.round(F.beam.y), Math.round(F.beam.z), Math.round(F.beam.ang * 100) / 100, F.beam.spd, F.beam.n, Math.round(F.beam.dmg), Math.round((F.beam.t || 0) * 10) / 10] : 0 } : 0;
        this.emit('s', { df: difficulty(), mu: mutators(), dy: Meta.dailyOn() ? 1 : 0, r: g.round, ph: g.phase, pt: Math.round(g.phaseTimer || 0), rem: g.remaining(), kd: [g.hordeK | 0, (g.descent && g.descent.lapN) | 0], doors, bs: g.boss && !g.boss.dead ? [g.boss.id, packSigns(g.boss, g.time)] : 0, fin, ch: (this.chests || []).slice(-40), q: g.quest.state(), ds: g.descent ? g.descent.state() : null, mx: g.mech.state(), rd: g.audio.radio ? g.audio.radio.state() : null, bar: [Math.round(g.barricadeT || 0), Math.round(g.barricadeCd || 0)] });
        if (g.phase === 'Round' && this.allDead()) g.gameOver();
      }
    } else this.watchHost(g);
  },
  sendEnemies() {
    const g = this.game, all = g.enemies.filter((E) => !E.dead && !E.rangeTarget), n = Math.max(1, Math.ceil(all.length / 45));
    this.seq++;
    for (let i = 0; i < n; i++) {
      this.emit('e', { q: this.seq, i, n, a: all.slice(i * 45, i * 45 + 45).map((E) => [E.id, E.defIndex, (E.elite ? 1 : 0) | (E.splitChild ? 2 : 0) | (E.champion ? 4 : 0) | (E.swarm ? 8 : 0) | (E.risen ? 16 : 0) | (E.stone ? 32 : 0) | (E.noPay ? 64 : 0), E.bossIndex, E.affixes | 0,
        Math.round(E.pos.x), Math.round(E.pos.y), Math.round(E.pos.z), Math.round(Math.max(0, E.health / Math.max(1, E.maxHealth)) * 1000),
        (E.windup > 0 ? 1 : 0) | (E.lungeT > 0 ? 2 : 0) | (E.burrowed ? 4 : 0) | (E.emerge > 0 ? 8 : 0) | (E.bub ? 16 : 0) | (E.par || E.rn ? 32 : 0) | (E.kin ? kinBits(E) : 0), Math.round(E.maxHealth), E.raidHeart ? [Math.round(E.hitR || E.radius), Math.round(E.hitH || E.half * 2), Math.round(E.feetOffset), Math.round(E.radius), Math.round(E.half)] : 0, ...(E.isBoss && E.boss.own ? [[E.act ? E.act.n : '', Math.round((E.act ? E.act.t : 0) * 100), E.mx && E.mx.plates !== undefined ? E.mx.plates : 4, E.puppet && E.puppet.yaw3 !== undefined ? Math.round(Math.atan2(Math.sin(E.puppet.yaw3), Math.cos(E.puppet.yaw3)) * 100) : 999, E.act && E.act.r !== undefined ? Math.round(E.act.r) : 0, E.phase || 1, ...(E.act && E.act.v !== undefined ? [Math.round(E.act.v * 100), ...(E.act.q ? [Math.round((E.act.u || 0) * 100), ...E.act.q] : [])] : [])]] : [])]) });   // (NOTES 298) a raid part's own hit shape
    }
  },
  // ---------------------------------------------------------------- host: hits from clients
  hostHit(h, peer) {
    if (!Array.isArray(h)) return;
    const E = this.game.enemies.find((e) => e.id === h[0]); if (!E || E.dead) return;
    E._netHit = peer; E.apHit = !!h[5]; const dir = new THREE.Vector3(num(h[3], -1, 1), 0, num(h[4], -1, 1)), a = num(h[1], 0, 200000), sh = num(h[6], 0, 200000), gt = num(h[7], 0, 200000);
    if (gt > 0) { E._role = 'Plate0'; E.takeHit(gt, E.pos, dir, false); E._role = null; if (E.dead) return; }
    if (a > 0 || !sh) { E.takeHit(a, E.pos, dir, !!h[2]); if (a > 0 && !E.dead) E.rocked(dir, a); }   // (NOTES 534) a teammate's bullets shove, too
    if (sh > 0 && !E.dead) { E.hitEl = 'shock'; E.takeHit(sh, E.pos, dir, false); E.hitEl = null; }
    E._netHit = null; E.apHit = false;
  },
  // a teammate fired: flash at their muzzle, a tracer down their line of sight, and the report of their gun
  ghostShot(G) {
    G.kick = 1;   // the held gun bucks (NOTES 171)
    const g = this.game, cp = Math.cos(G.pitch || 0), aim = new THREE.Vector3(-Math.sin(G.yaw) * cp, Math.sin(G.pitch || 0), -Math.cos(G.yaw) * cp).normalize();   // the same way Player.forward() reads yaw
    const side = new THREE.Vector3(aim.z, 0, -aim.x).normalize(), eye = G.pos.clone().addScaledVector(aim, 70).addScaledVector(side, -22).add(new THREE.Vector3(0, 28, 0)), muzzle = (G.char && heldMuzzle(G.char, G.shotN = (G.shotN | 0) + 1)) || eye;   // (NOTES 391) the flash is at the barrel they see; what the shot meets is still found from the shooter's eye
    const W = G.wdef >= 0 ? g.data.weapons[G.wdef] : null, d = G.pos.distanceTo(g.player.pos);
    const col = W && Array.isArray(W.color) ? W.color : [1, 0.9, 0.6], mode = W ? W.mode : 'Hitscan';
    const sg = W ? sigOf(W) : null; if (sg && sg.seen) sg.seen(g, muzzle, aim);   // (NOTES 541) a gun with a look of its own
    else if (!W || gunFeel(W).flash > 0) { g.fx.flash(muzzle, mode === 'Hitscan' ? [1, 0.8, 0.4] : col, mode === 'Flame' ? 40 : 30, 0.07, true); g.fx.glowAt(muzzle, [0.45, 0.33, 0.15], 260, 0.06); }   // what is thrown or shot off a string has no flash
    // what leaves the barrel looks like the gun it came from: pellets fan out, a beam is a wide bright line, a flamethrower throws fire.
    // Rockets, grenades, plasma and saws are real projectiles and arrive on their own (see sentShot).
    if (mode === 'Hitscan' || mode === 'Beam' || mode === 'Chain') {
      const n = Math.max(1, Math.min(8, W ? W.pellets || 1 : 1)), sp = (W ? W.spread || 0 : 0) * Math.PI / 180;
      for (let k = 0; k < n; k++) {
        const dir = aim.clone(); if (n > 1 || sp > 0.02) { dir.x += (Math.random() - 0.5) * sp * 1.6; dir.y += (Math.random() - 0.5) * sp * 1.6; dir.z += (Math.random() - 0.5) * sp * 1.6; dir.normalize(); }
        const range = W ? Math.min(9000, W.range || 6000) : 6000, hit = g.phys.raycast(eye, dir, range), end = hit ? hit.point : eye.clone().addScaledVector(dir, range);
        g.fx.tracer(muzzle, end, mode === 'Hitscan' ? [1, 0.9, 0.6] : col, mode === 'Beam' ? 9 : mode === 'Chain' ? 6 : 4, mode === 'Beam' ? 0.09 : 0.08);
        if (hit) { g.fx.sparks(hit.point, hit.normal, mode === 'Hitscan' ? [1, 0.8, 0.5] : col, 3); if (mode !== 'Hitscan') g.fx.flash(hit.point, col, 40, 0.1, true); }
      }
    } else if (mode === 'Flame') {
      for (let k = 0; k < 4; k++) { const at = muzzle.clone().addScaledVector(aim, 60 + k * 30); g.fx.add({ pos: at, vel: aim.clone().multiplyScalar(1100 + Math.random() * 300).add(new THREE.Vector3((Math.random() - 0.5) * 160, (Math.random() - 0.5) * 160, (Math.random() - 0.5) * 160)), drag: 1.6, gravity: -90, life: 0.5, size0: 26, size1: 150, rot: Math.random() * 360, rotVel: 120, c0: [1, 0.85, 0.4, 1], c1: [1, 0.3, 0.05, 1], fadeOut: 0.5, tex: 'FX_Flame', glow: 0.9 }); }
    }
    if (W) gunSound(g.audio, W.name, Math.max(0.08, 0.6 / (1 + d / 900)), mode === 'Flame' || mode === 'Beam');
  },
  // the host dropped: hold the line and keep trying the same lobby for a while before carrying on alone
  rejoinTick() {
    const R = this.rejoining, g = R.game, now = performance.now();
    if (now > R.until) { this.rejoining = null; this.goSolo(g); return; }
    if (R.busy || now < R.next) return;
    R.busy = true;
    this.join(R.code, R.name).then(() => { this.rejoining = null; this.game = g; this.started = true; this.lastHost = performance.now(); g.banner('RECONNECTED', [0.5, 0.9, 1], 3); },
      () => { R.busy = false; R.next = performance.now() + 2500; });
  },
  goSolo(g) { if (g) { g.banner('HOST LEFT  -  PLAYING SOLO', [1, 0.6, 0.2], 4); g.enemies.forEach((E) => { E.remove = true; }); g.phase = 'Intermission'; g.phaseTimer = 8; if (g.player.downed || g.coopDown) { g.player.revive(); } } },
  hostFx(d, peer) {
    const E = this.game.enemies.find((e) => e.id === d.id); if (!E || E.dead) return;
    E._netHit = peer;
    if (d.k === 'burn') E.applyBurn(num(d.a, 0, 20000), num(d.b, 0, 20)); else if (d.k === 'bleed') E.applyBleed(num(d.a, 0, 100000), true, d.b === 2 ? 2 : d.b ? 1 : 0);   // already scaled by the teammate's Hemorrhage
    else if (d.k === 'slow') E.applySlow(num(d.a, 0, 1), num(d.b, 0, 20)); else if (d.k === 'knock') E.applyKnock(new THREE.Vector3(num(d.a, -3000, 3000), num(d.b, -3000, 3000), num(d.c, -3000, 3000)));
    else if (d.k === 'up') { if (E.burrowed && E.comeUp && (E.burrowT || 0) >= 0.6) { E.comeUp(150 * E.bodyScale, 0, 0.45); E.upFor = -2; const a = num(d.a, 0, 200000); if (a > 0) E.takeHit(a, E.pos, new THREE.Vector3(0, 1, 0), false); } }
    else if (d.k === 'root') E.rootFor(num(d.a, 0, 6)); else if (d.k === 'vuln') E.expose(num(d.a, 0, 0.6), num(d.b, 0, 10));
    else if (E.isBoss || E.anchored || E.burrowed) { /* these are not moved, nor stunned */ } else if (d.k === 'stun') E.applyStun(num(d.a, 0, 6), num(d.b, 0, 7));
    else if (d.k === 'push') { E.vel.x += num(d.a, -900, 900); E.vel.y += num(d.b, -200, 500); E.vel.z += num(d.c, -900, 900); E.staggerT = Math.max(E.staggerT || 0, 0.2); if (d.b > 60) E.grounded = false; }
    else if (d.k === 'throw') { if (this.drags) this.drags.delete(E); E.launch(new THREE.Vector3(num(d.a, -3200, 3200), num(d.b, -3200, 3200), num(d.c, -3200, 3200))); E.staggerT = Math.max(E.staggerT || 0, 0.6); }
    else if (d.k === 'held') { const p = new THREE.Vector3(num(d.a), num(d.b), num(d.c)); if (p.distanceTo(E.pos) < 2600) (this.drags || (this.drags = new Map())).set(E, { x: p.x, y: p.y, z: p.z, until: this.game.time + 0.35 }); }
    else if (d.k === 'drag') { const x = num(d.a), z = num(d.b); if (Math.hypot(x - E.pos.x, z - E.pos.z) < 2600) (this.drags || (this.drags = new Map())).set(E, { x, z, until: this.game.time + num(d.c, 0, 6) }); }   // (the Sniper's rift: to a place in the row, and held there)
    E._netHit = null;
  },
  // ---------------------------------------------------------------- client: mirrors
  sendHit(E, amount, fromDir, headshot, ap, el, role = null) {
    if (this.away) return 0;
    const h = this.hits.get(E.id) || { a: 0, hs: 0, x: 0, z: 0, ap: 0, s: 0, g: 0 };
    if (role && role.startsWith('Plate') && el !== 'shock') { h.g += amount; h.x = fromDir.x; h.z = fromDir.z; this.hits.set(E.id, h); E.sinceHit = 0; E.puppet.hurt(0.25); return amount * 0.08; }   // (NOTES 448) into the gate it carries: counted apart
    if (el === 'shock') h.s += amount; else h.a += amount; if (headshot) h.hs = 1; if (ap) h.ap = 1; h.x = fromDir.x; h.z = fromDir.z; this.hits.set(E.id, h);   // (NOTES 263) lightning and armour-piercing go separately: the host's copy has the shield and the armour
    E.health = Math.max(1, E.health - amount); E.sinceHit = 0;
    if (fromDir.lengthSq() > 0) E.lastHitDir.copy(fromDir);
    E.puppet.hurt(Math.min(1, Math.max(0.25, amount / Math.max(E.maxHealth * 0.25, 1))));
    return amount;
  },
  // (NOTES 336) a partner used an ability: draw what it drew (fx.js MIRROR). Only while they are in this level with us.
  // (NOTES 340, 566) a teammate's arms: the Engineer's turret over the right shoulder, the coil over the left, both out of the pack on the back, all on the body so that they move with it
  ghostGear(G, R, dt) {
    if (!R || !R.body) return; const B = R.body, on = [!!G.stOn && !G.dead, !!G.tcOn && !G.dead], t = this.game.time; let A = G.arms; if (!A && !on[0] && !on[1]) return;
    if (!A || A.at !== B) { if (A) A.root.removeFromParent(); A = G.arms = { at: B, root: new THREE.Group(), L: [null, null], k: 0 }; B.add(A.root); A.root.add(A.pack = ghostPack()); }
    { const sx = B.scale.x || 1, sz = B.scale.z || 1, h = R.held && R.held.holder.visible ? R.held.turn || 0 : 0; A.root.scale.set(1 / sx, 1, 1 / sz); A.root.rotation.y = -h; }   /* (NOTES 389) the body stands side on with a gun: the arms still face the front */
    let any = false; for (let i = 0; i < 2; i++) { let a = A.L[i]; if (on[i] && !a) { a = A.L[i] = ghostArm(i ? 'coil' : 'gun'); A.root.add(a); } if (!a) continue; if (!i) { const id = G.stOn && G.stOn !== 'x' ? G.stOn : 'sentry'; if (on[0] && a.userData.id !== id) { a.userData.id = id; const T = a.userData.arm.tur; dressTurret(T.barrel, turretType(id), T.stripe); } }
      if (a.userData.tick(dt, t, on[i], G.pitch || 0)) any = true; else { a.removeFromParent(); A.L[i] = null; } }
    A.k = Math.max(0, Math.min(1, A.k + (any ? dt * 5 : -dt * 4))); A.pack.visible = A.k > 0.02; A.pack.scale.setScalar(PACK * Math.max(0.02, A.k)); if (!any && A.k <= 0) { A.root.removeFromParent(); G.arms = null; }
  },
  onObjects(d, peer) {
    const g = this.game, G = this.ghosts.get(peer); if (!g || !g.scene || !d || !G || !G.group) return;
    if (this.role === 'host' && Array.isArray(d.u)) { const p = new THREE.Vector3(num(d.u[0]), num(d.u[1]), num(d.u[2])), was = G.lure && G.lure.until > g.time && G.lure.pos.distanceTo(p) < 5 ? G.lure : null; if (was) was.until = g.time + 0.4; else G.lure = { pos: p, r: num(d.u[3], 0, 1400), until: g.time + 0.4, target: { pos: p.clone(), vel: new THREE.Vector3(), dead: false, fresh: true, lastSwingStart: -9, receiveDamage() {}, applyKnockback() {}, eye: () => p.clone() } }; }   // (NOTES 534) a teammate's decoy draws the horde as the host's own does
    this.mko = this.mko || new Map(); let Mi = this.mko.get(peer); if (Mi && Mi.scene !== g.scene) { Mi.clear(); Mi = null; }
    if (!Mi) { Mi = new MkMirror(g.scene); this.mko.set(peer, Mi); } Mi.apply(d.l);
  },
  tickMirrors(dt) { if (!this.mko) return; const g = this.game, now = performance.now(); for (const [peer, Mi] of this.mko) { if (!g || Mi.scene !== g.scene || now - Mi.last > 1500 || !this.ghosts.has(peer)) { Mi.clear(); this.mko.delete(peer); } else Mi.tick(dt); } },
  onAbility(d, peer) {
    const g = this.game, G = this.ghosts.get(peer); if (!g || !g.fx || !d || !Array.isArray(d.l) || !G || !G.group) return;
    for (const c of d.l.slice(0, 200)) { if (!Array.isArray(c) || !FX_MIRROR.has(c[0]) || !Array.isArray(c[1])) continue; try { g.fx[c[0]](...c[1].map((y) => fxUnpack(y))); } catch (e) { /* bad call */ } }
  },
  sendFx(E, k, a, b, c) { this.emit('fx', { id: E.id, k, a, b, c }); },
  onEnemies(d) {
    const g = this.game; if (!g || !Array.isArray(d.a)) return;
    if (g.village && g.village.on) return;   // (NOTES 323) up in the village the only creatures are your own range dummies
    if (!this.snap || this.snap.q !== d.q) this.snap = { q: d.q, got: 0, ids: new Set() };
    for (const r of d.a.slice(0, 60)) {
      if (!Array.isArray(r)) continue;
      const id = num(r[0]); this.snap.ids.add(id);
      let E = g.enemies.find((e) => e.id === id);
      if (!E) {
        const def = num(r[1], 0, g.data.enemies.length - 1) | 0, /* (NOTES 596) it said 99 here, and there are more kinds than that by now: on a friend's screen all the seafolk were goblins */ fl = num(r[2], 0, 127) | 0,   /* was capped at 3, which dropped the champion flag */ boss = Math.max(-1, Math.min(g.data.bosses.length - 1, num(r[3], -1, 99) | 0));
        this.remoteSpawn = true;
        E = new Enemy(g, def, new THREE.Vector3(num(r[5]), num(r[6]), num(r[7])), Math.max(1, g.round), !!(fl & 1), boss, fl & 2 ? 0.7 : fl & 4 ? 1.3 : fl & 8 ? SWARM_SIZE : 1, 1, num(r[4], 0, 1 << 20) | 0, !!(fl & 2)); if (fl & 4) E.champion = true; if (fl & 8) E.swarm = true; if (fl & 16) E.risen = true; if (fl & 32) E.stone = true; if (fl & 64) E.noPay = true;
        this.remoteSpawn = false;
        E.id = id; E.remote = true; E.netPos = E.pos.clone(); g.enemies.push(E);
        if (E.isBoss) { if (g.boss && !g.boss.dead && g.boss.bossIndex === E.bossIndex && g.boss.boss && g.boss.boss.mech === 'split') { E.splitRoot = g.boss.splitRoot || g.boss; E.introDone = true; E.splitRoot.splitMax = (E.splitRoot.splitMax || 0) + E.maxHealth; } else g.boss = E; }
      }
      if (E.dead) continue;
      E.netPos.set(num(r[5]), num(r[6]), num(r[7]));
      // (NOTES 216) The host sent health as a share of ITS maximum, and a teammate's copy of the enemy was built with its own:
      // no boss multiplier, no extra for the party, no champion's half again. A teammate's shot then took its full damage
      // off the smaller copy (the bar dropping a lot) and the host's share put it back a moment later (the rebound). The
      // host now sends the real maximum too, and the copy takes it.
      { const mx = num(r[10], 0, 1e9); if (mx > 0 && Math.abs(mx - E.maxHealth) > 0.5) { const k = E.health / Math.max(1, E.maxHealth); E.maxHealth = mx; E.health = Math.max(1, k * mx); } }
      // (NOTES 298) a raid boss or Node is a big cylinder the host set by hand (its model is the arena's, not the rig's). A guest built
      // its copy from the rig: the rig's body was the hit shape, small and in the wrong place, so teammates could barely hit it.
      if (Array.isArray(r[11]) && r[11].length >= 5) { E.ownHit = true; E.hitR = num(r[11][0], 1, 5000); E.hitH = num(r[11][1], 1, 5000); E.feetOffset = num(r[11][2], 0, 5000); E.radius = num(r[11][3], 1, 5000); E.half = num(r[11][4], 1, 5000); }
      if (Array.isArray(r[12]) && E.isBoss) { const [n, t, pl, yw, rr, fz, vv, uu, ...qq] = r[12], T = num(t, 0, 99999) / 100; if (fz > 0) E.phase = num(fz, 1, 3) | 0;   /* (NOTES 516) which of its thirds it is in: a guest's was always in its first */ /* (NOTES 473) and which way he faces: a guest saw him turned to the guest, whoever he was after */ if (Number.isFinite(yw) && Math.abs(yw) < 400) (E.aimAt || (E.aimAt = new THREE.Vector3())).set(E.pos.x + Math.sin(yw / 100) * 3000, E.pos.y, E.pos.z + Math.cos(yw / 100) * 3000); if (!n) E.act = null; else if (!E.act || E.act.n !== n || Math.abs(E.act.t - T) > (vv === undefined ? 0.3 : 0.14)) E.act = { ...(E.act && E.act.q ? { u: E.act.u } : {}), n: String(n).slice(0, 12), t: T + (vv === undefined ? 0.05 : 0.05 * num(vv, 0, 400) / 100) }; if (E.act && vv !== undefined) E.act.v = num(vv, 0, 400) / 100; if (E.act) { if (qq.length === 8) { const u = num(uu, 0, 900) / 100; E.act.q = qq.map((w) => num(w, -1e6, 1e6)); if (E.act.u === undefined || Math.abs(E.act.u - u) > 0.2) E.act.u = u + 0.05; } else { E.act.q = null; E.act.u = undefined; } }   /* (NOTES 533) how fast it is played, and where the Gatekeeper's key is flying */ if (E.act && rr) E.act.r = num(rr, -9000, 9000); /* (NOTES 475) how far off the thing it is doing is */ if (E.puppet && E.puppet.plates !== undefined && num(pl, 0, 4) < E.puppet.plates) dropPlates(E, num(pl, 0, 4) | 0); }
      const hp = num(r[8], 0, 1000) / 1000 * E.maxHealth; if (hp < E.health || E.sinceHit > 0.6) E.health = Math.max(1, hp);
      const st = num(r[9], 0, 16383) | 0, wasB = E.burrowed; if (E.kin) kinSync(E, st); E.bub = st & 16 ? E.bub || { t: 0 } : null; /* (NOTES 474) in a bubble (froth.js) */ E.hung = !!(st & 32); /* (NOTES 509, 511) under a parasol (gale.js), or on a rib (ribsworks.js) */ E.windup = st & 1 ? 0.2 : 0; E.lungeT = st & 2 ? 0.2 : 0; E.burrowed = !!(st & 4);
      if (E.burrowed && !wasB) E.diveK = 0;   // a worm going down: it sinks (enemies.js, the guest's mirror)
      if (!(st & 8)) E.emerge = 0; else if (wasB && !E.burrowed) E.emerge = E.emergeDur = E.isBoss ? 0.5 : 0.9;   // and comes back up
    }
    if (++this.snap.got >= num(d.n, 1, 20)) for (const E of g.enemies) if (E.remote && !E.dead && !this.snap.ids.has(E.id)) { E.netDying = true; E.kill(null, false); }
  },
  onKill(d) {
    const g = this.game, E = g && g.enemies.find((e) => e.id === d.id); if (!E || E.dead) return;
    if (d.p !== undefined) E.payK = num(d.p, 0, 1); E.netDying = true; E.kill(null, !!d.hs);
    if (d.by === this.me || E.isBoss) g.enemyKilled(E, !!d.hs); else g.enemyKilled(E, !!d.hs, true);   // (NOTES 275) a teammate's kill: its drops come here too
  },
  onState(d) {
    const g = this.game; if (!g) return;
    if (g.village && g.village.on) return;   // up in the village there is no run to follow
    if (Array.isArray(d.bs) && g.boss && g.boss.id === d.bs[0]) unpackSigns(g.boss, d.bs[1], g.time);   // (NOTES 508) what is on the boss
    if (g.audio.radio) g.audio.radio.sync(d.rd);
    if (d.df != null && (d.df | 0) !== difficulty()) setDifficulty(num(d.df, 0, 2) | 0);
    if (d.mu != null && (d.mu | 0) !== mutators()) { setMutators(num(d.mu, 0, 4095) | 0, !!d.dy); g.player.recompute(); }   // the host's difficulty is everyone's
    const r = num(d.r, 0, 999) | 0, ph = ['PreGame', 'Round', 'Intermission', 'GameOver'].includes(d.ph) ? d.ph : 'Round';
    if (g.descent && Array.isArray(d.ds)) g.descent.sync(d.ds);
    if (r > g.round && !g.descent) {
      g.round = r; g.banner(`ROUND ${r}`, [0.85, 0.08, 0.06], 3.5, 'round'); g.hud.roundFlash = 1;
      if (g.player.dead) g.player.revive(); g.player.onRoundStarted(r); Meta.roundStarted(r, g.map.id);
      g.bossRound = r % 3 === 0;
    }
    if (ph !== g.phase) { if (ph === 'Intermission' && g.phase === 'Round') g.player.onRoundEnded(g.round); if (ph === 'GameOver') g.gameOver(); else g.phase = ph; }
    g.phaseTimer = num(d.pt, 0, 999); this.netRem = num(d.rem, 0, 9999); this.netKd = Array.isArray(d.kd) ? [num(d.kd[0], 0, 99999), num(d.kd[1], 0, 99999)] : null;
    if (Array.isArray(d.bar)) { const up = num(d.bar[0], 0, 999) > 0; if (up !== (g.barricadeT > 0)) { g.setBarricade(up); g.banner(up ? 'BARRICADE UP  -  3 MINUTES' : 'BARRICADE DOWN', up ? [0.5, 0.9, 1] : [1, 0.6, 0.2], 2.5); } g.barricadeT = num(d.bar[0], 0, 999); g.barricadeCd = num(d.bar[1], 0, 999); }
    if (d.fin && typeof d.fin === 'object') {
      const f = d.fin, F = g.final || (g.final = { gate: null, active: false, done: false, beam: null, safeR: 0, t: 0 });
      F.gate = Array.isArray(f.g) ? new THREE.Vector3(num(f.g[0]), num(f.g[1]), num(f.g[2])) : null; F.active = !!f.a; F.safeR = num(f.r, 0, 3000);
      if (Array.isArray(f.b)) { const b = f.b, old = F.beam; F.beam = { x: num(b[0]), y: num(b[1]), z: num(b[2]), ang: old && Math.abs(old.ang - num(b[3], -1e4, 1e4)) < 0.6 && old.spd === num(b[4], -3, 3) ? old.ang : num(b[3], -1e4, 1e4), spd: num(b[4], -3, 3), n: Math.max(1, Math.min(6, num(b[5], 1, 6) | 0)), dmg: num(b[6], 0, 300), t: num(b[7], 0, 60) }; } else F.beam = null;
      if (f.d && !F.done) { F.done = true; g.victory = true; g.levelDone = true; Meta.won(g.map.id, difficulty()); Meta.runWon('survival', g.mapId, difficulty(), mutators()); g.audio.play('S_Jackpot', 1); }
    }
    if (Array.isArray(d.doors)) for (const i of d.doors.slice(0, 64)) this.openDoorIdx(num(i, 0, 999));
    if (Array.isArray(d.ch)) for (const r of d.ch.slice(0, 40)) this.onChest(r);
    if (Array.isArray(d.q)) g.quest.sync(d.q.slice(0, 16).map((v) => num(v, 0, 2e9)));
    if (Array.isArray(d.mx)) g.mech.sync(d.mx.slice(0, 8).map((v) => num(v, -1e6, 1e6)));
  },
  // enemy projectiles and ground hazards: the host announces each one and every client runs its own copy against its own player
  sentProjectile(P) {
    if (this.role !== 'host' || this._in) return;
    this.emit('pj', [Math.round(P.pos.x), Math.round(P.pos.y), Math.round(P.pos.z), Math.round(P.vel.x), Math.round(P.vel.y), Math.round(P.vel.z), P.gravity, Math.round(P.damage), P.splash, P.slow, P.kind, P.color.map((c) => Math.round(c * 100) / 100), P.radius, P.life]);
  },
  // a player's own rockets, grenades, plasma, saws and thrown blades: everyone else gets a copy that flies and bursts the same way
  // but hurts nothing (the damage is worked out by whoever fired it)
  sentShot(P) {
    if (!this.room || !this.started || this._in || P.ghost || P.hostile) return;
    const now = performance.now(); if (now - (this._pjT || 0) < 45) return; this._pjT = now;
    this.emit('pj', [Math.round(P.pos.x), Math.round(P.pos.y), Math.round(P.pos.z), Math.round(P.vel.x), Math.round(P.vel.y), Math.round(P.vel.z), P.gravity, 0, P.splash, 0, P.kind, P.color.map((c) => Math.round(c * 100) / 100), P.radius, Math.min(P.life, P.fuse > 0 ? P.fuse : 99), 1, P.bounces | 0, P.bounceDamp, P.gtype == null ? -1 : P.gtype, P.soft ? 1 : 0].concat(P.bm ? [P.bm.sd, Math.round(P.bm.D)] : P.wh ? [1, Math.round(P.wh.reach)] : []));   // (NOTES 541: bm, a boomerang from the hand, which way it curves and how far; wh, a harpoon on a rope, how long that is)
  },
  sentHazard(kind, at, a, color) {
    if (this.role !== 'host' || this._in) return;
    this.emit('hz', [kind, Math.round(at.x), Math.round(at.y), Math.round(at.z), a.map((v) => Math.round(v * 100) / 100), color ? color.map((c) => Math.round(c * 100) / 100) : null]);
  },
  onProjectile(d) {
    const g = this.game; if (!g || !Array.isArray(d) || g.projectiles.list.length > 150) return;
    const col = Array.isArray(d[11]) ? d[11].slice(0, 3).map((c) => num(c, 0, 4)) : [1, 1, 1]; while (col.length < 3) col.push(1);
    const kind = THROWN.has(d[10]) || Object.hasOwn(KINDS, d[10]) ? d[10] : 'Orb';
    const mine = d[14] === 1;   // a teammate's own shot: for show
    this._in = true;
    g.projectiles.spawn({ hostile: !mine, pos: new THREE.Vector3(num(d[0]), num(d[1]), num(d[2])), vel: new THREE.Vector3(num(d[3], -9000, 9000), num(d[4], -9000, 9000), num(d[5], -9000, 9000)),
      gravity: num(d[6], 0, 5), damage: mine ? 0 : num(d[7], 0, 500), splash: num(d[8], 0, 800), slow: num(d[9], 0, 1), kind, color: col, radius: num(d[12], 4, 60), life: num(d[13], 0.1, 10),
      ghost: mine, bounces: mine ? num(d[15], 0, 6) | 0 : 0, bounceDamp: mine ? num(d[16], 0, 1) : 0.5, gcol: mine ? num(d[17], -1, 20) | 0 : -1, soft: mine && d[18] === 1, gb: mine && kind === 'Boomerang' && d[19] ? { sd: num(d[19], -1, 1) < 0 ? -1 : 1, D: num(d[20], 100, 4000) } : null, gh: mine && kind === 'Harpoon' && d[19] ? { reach: num(d[20], 200, 9000) } : null });
    this._in = false;
  },
  onHazard(d) {
    const g = this.game; if (!g || !Array.isArray(d) || !Array.isArray(d[4]) || g.hazards.list.length > 120) return;
    const at = new THREE.Vector3(num(d[1]), num(d[2]), num(d[3])), a = d[4].map((v) => num(v, 0, 5000));
    const col = Array.isArray(d[5]) ? d[5].slice(0, 3).map((c) => num(c, 0, 4)) : [1, 0.3, 0.2]; while (col.length < 3) col.push(0.2);
    this._in = true;
    if (d[0] === 'ring') g.hazards.ring(at, Math.min(a[0], 500), Math.max(100, a[1]), Math.min(a[2], 4000), col);
    else if (d[0] === 'marker') { const lk = a[3] | 0, kd = (a[4] | 0) % 10, sh = kd > 0 && kd < 4 ? { kind: kd - 1, hide: a[4] > 9, w: a[5] || 0, r0: a[6] || 0, half: a[7] || 0, yaw: a[8] || 0, dir: a[9] === 2 ? -1 : a[9] || 0, wait: Math.min(a[10] || 0, a[2] * 0.95) } : null; g.hazards.marker(at, Math.min(a[0], 500), Math.min(a[1], sh ? 5000 : 1200), Math.min(a[2], 10), col, lk === 1 || lk === 2 || LOOKS[lk] ? lk : 0, sh); }   /* (NOTES 516) its look was cut off at 4 */
    else if (d[0] === 'fire') g.hazards.fire(at, Math.min(a[0], 300), Math.min(a[1], 800), Math.min(a[2], 20), Array.isArray(d[5]) ? col : undefined);
    this._in = false;
  },
  openDoorIdx(i) { const g = this.game, D = g && g.interactables[i | 0]; if (D && D.type === 'Door' && !D.open) { this._door = true; g.openDoor(D); this._door = false; } },
  doorOpened(D) { if (this.active && !this._door) this.emit('door', { i: this.game.interactables.indexOf(D) }); },
  killed(E, headshot) { if (this.role === 'host') this.emit('k', { id: E.id, by: E.netKiller || this.me, hs: headshot ? 1 : 0, ...(E.payK === undefined ? {} : { p: E.payK }) }); },
  // lobby (before the run starts): who is here, and has the host started
  lobbyList() { if (!this.room) return []; return this.room.peers().filter((p) => p.isMe || !this.stale.has(p.peer)).map((p) => ({ name: p.isMe ? this.name : cleanName((p.presence || {}).name), host: p.isMe ? this.role === 'host' : p.peer === this.hostPeer, me: p.isMe, rdy: p.isMe ? !!this.ready : !!(p.presence || {}).rdy, look: p.isMe ? Meta.lookStr() : String((p.presence || {}).look || '').slice(0, 240) })); },
  // the Way Down: a guest says they are ready; the host says what the run is
  setReady(on) { this.ready = !!on; if (this.room) this.room.presence({ rdy: on ? 1 : 0 }).catch(() => {}); },
  setRunInfo(o) { if (this.role === 'host' && this.room) this.room.presence({ ri: o }).catch(() => {}); },
  hostRunInfo() { if (this.role !== 'client' || !this.room) return null; const h = this.room.peers().find((p) => p.peer === this.hostPeer); const r = h && h.presence && h.presence.ri; return r && typeof r === 'object' ? { map: num(r.map, -1, 99) | 0, df: num(r.df, 0, 2) | 0, ct: String(r.ct || '').replace(/[<>&"]/g, '').slice(0, 40) } : null; },
  allReady() { return this.lobbyList().every((p) => p.host || p.rdy); },
  hostHere() { return this.role !== 'client' || (this.room && this.room.peers().some((p) => p.peer === this.hostPeer)); },
  hostStarted() { if (this.role !== 'client' || !this.room) return false; const h = this.room.peers().find((p) => p.peer === this.hostPeer); return !!(h && h.presence && h.presence.run); },   // the host is on a run (not up in the village)
  setMap(i) { if (this.role === 'host' && this.room) this.room.presence({ map: i }).catch(() => {}); },
  hostMap() { if (this.role !== 'client' || !this.room) return -1; const h = this.room.peers().find((p) => p.peer === this.hostPeer); const m = h && h.presence ? h.presence.map : -1; return Number.isInteger(m) ? m : -1; },
  refreshPresence() { if (this.room) this.room.presence({ name: this.name, look: Meta.lookStr(), lc: Meta.levelsCleared() }).catch(() => {}); },
  // (NOTES 270) the furthest level everyone in the party has cleared (a teammate who has not said counts as none)
  partyCleared() { let n = Meta.levelsCleared(); if (this.room) for (const p of this.room.peers()) if (!p.isMe) n = Math.min(n, Math.max(0, +((p.presence || {}).lc) || 0)); return n; },
  team() { const out = []; for (const G of this.ghosts.values()) if (G.fresh) out.push({ name: G.name, hp: G.hp, dead: G.dead, host: G.peer === this.hostPeer }); return out; },
};
