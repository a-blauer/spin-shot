// WebAudio sound player: lazy-decoded mp3 buffers, 3D panning with distance falloff (~3m..45m), per-sound
// throttling (35 ms) so crowds of ghouls don't stack the same groan, and looping ambience beds.
import * as THREE from 'three';
import { Radio } from './radio.js';
import { TRIM, VAR, LOOPS } from './audio_trim.js';
import PACKS from './audio_packs.json';
import { spaceOf, PLACE } from './spaces.js';
import { Score } from './score.js';
import { CARRY, JOB } from './audio_mix.js';
export const voiceOf = (E) => (E && E.boss && { GraftStag: 'S_StagRoar', Lamplighter: 'S_LampRoar', Gaffer: 'S_GafferRoar', Mouldwarp: 'S_MoleRoar', Gilded: 'S_GiltRoar', Rootworm: 'S_WormRoar' }[E.boss.art]) || 'S_BossRoar';   // (NOTES 459) a boss with a voice of its own

// ---- The mix ---------------------------------------------------------------------------------------------------
// Every sound is made in tools/foley (NOTES 573): things knocked, rubbed, blown and broken, worked out from what they are, no samples and no tone
// generators. A file's peak says nothing about how loud it sounds, so each has a trim (audio_trim.js, generated) that puts its loudest 100 ms where its job needs it: the
// player's gun and explosions on top, hit feedback and the player's own pain just under, creature voices and rewards
// behind that, foley and interface lowest.
// Dry bus: interface, rewards and hit confirmation. No room reverb, and never muffled when you are hurt.
const DRY = new Set(['S_UIMove', 'S_UISelect', 'S_Buy', 'S_Deny', 'S_Upgrade', 'S_LevelUp', 'S_Luck', 'S_Coin', 'S_Cash', 'S_PowerUp', 'S_HitMarker', 'S_Headshot', 'S_Kill', 'S_Crit',
  'S_RoundStart', 'S_RoundEnd', 'S_Win', 'S_Lose', 'S_Jackpot', 'S_Heartbeat', 'S_Hurt', 'S_SlotTick',
  'S_Clear', 'S_Enter', 'S_Phase', 'S_Part', 'S_Fit', 'S_Unfit', 'S_Bench', 'S_Revive']);
// Sounds that repeat many times a second are never played at exactly the same pitch twice.
const JIT = { S_HitMarker: 0.05, S_HitFlesh: 0.09, S_HitFlesh2: 0.09, S_HitWall: 0.1, S_Step0: 0.09, S_Step1: 0.09, S_Step2: 0.09, S_Step3: 0.09, S_ShellDrop: 0.06, S_HullDrop: 0.06, S_ShellIn: 0.05, S_Kill: 0.04,
  S_Coin: 0.06, S_Cash: 0.05, S_Dash: 0.05, S_Jump: 0.05, S_Land: 0.07, S_Explosion: 0.1, S_Gib: 0.1, S_Splat: 0.12, S_EnemyDie: 0.1, S_Attack: 0.1, S_Ricochet: 0.15, S_Chain: 0.08, S_Rack: 0.03,
  S_Swing: 0.08, S_SwingBig: 0.06, S_Blade: 0.08, S_Blunt: 0.08, S_Zap: 0.1, S_Frost: 0.08, S_Groan0: 0.07, S_Groan1: 0.07, S_Groan2: 0.07, S_Groan3: 0.07, S_Snarl: 0.07, S_Hurt: 0.05 };
// (NOTES 575) What each sound is for (JOB) and how far it carries (CARRY) stand in audio_mix.js, made by tools/foley/mixspec.py. From these come three rules:
// ROOM: so many of a kind at once and no more. A new one only gets in for one that is quieter by now, so forty groans are the six nearest, not a roar of mush.
const ROOM = { crowd: 6, steps: 6, death: 5, hit: 8, boom: 5, blow: 5, small: 5, foley: 6, thing: 6, move: 5, tell: 6 };
// GIVE: what steps back when something that matters starts nearby: [music, the crowd, your gun] down to so much, for so many seconds.
const GIVE = { roar: [0.4, 0.45, 0.75, 0.8], blow: [0.55, 0.6, 0.85, 0.22], boom: [0.6, 0.75, 1, 0.18], tell: [0.7, 0.65, 0.72, 0.28], me: [0.7, 0.8, 0.85, 0.15] };
// LOW: these go over a bus of their own, the one that steps back.
const LOW = new Set(['crowd', 'steps', 'death', 'small', 'move', 'thing']);

export class Audio {
  constructor(base = 'audio/') {
    this.base = base;
    this.radio = new Radio(this);
    this.ctx = null;
    this.buffers = new Map();
    this.loading = new Map();
    this.last = new Map(); this.lastTake = new Map(); this.TRIM = TRIM; this.VAR = VAR; this.LOOPS = LOOPS;
    this.loops = new Map();
    this.listener = { pos: new THREE.Vector3(), fwd: new THREE.Vector3(0, 0, -1), up: new THREE.Vector3(0, 1, 0) };
  }
  // Music is the radio (radio.js) when it has a song on, and the game's own score the rest of the time.
  // mode: 'off' | 'calm' | 'fight' | 'boss' | 'casino'  (anything but 'off' means a run is under way)
  music(mode) {
    const on = !!mode && mode !== 'off';
    if (this.radio) this.radio.setActive(on);
    this.score(on && this.radio && this.radio.busy() ? 'off' : mode);
  }
  // the game's own score (score.js). mode: 'off' | 'calm' | 'fight' | 'boss' | 'casino' | 'village'
  score(mode) {
    this.musicMode = mode; if (!this.ctx) return;
    if (!this._mus) { this.musicGain = this.ctx.createGain(); this.musicGain.gain.value = (this.musicVol ?? 0.5) * 1.5; this.musicGain.connect(this.musicBus); this._mus = new Score(this, this.musicGain); }
    this._mus.set(mode);
  }
  // Three levels the player sets. Master is the output trim (0.8 is the level the mix was balanced at); sound effects
  // is everything that is not music: the world, the guns, their reverb and the interface.
  setMasterVol(v) { this.masterVol = v; if (this._out) this._out.gain.value = v / 0.8; }
  setSfxVol(v) { this.sfxVol = v; if (this.sfxBus) { this.sfxBus.gain.value = v; this.sfxDry.gain.value = v; } }
  setMusicVol(v) { this.musicVol = v; if (this.musicGain) this.musicGain.gain.value = v * 1.5; if (this.radio) this.radio.setVol(v); }
  // Push the music down to `to` (0..1) and let it come back over about half a second.
  duck(to = 0.6, hold = 0.12) {
    if (!this.musicBus) return; const t = this.ctx.currentTime, g = this.musicBus.gain;
    g.cancelScheduledValues(t); g.setTargetAtTime(to, t, 0.015); g.setTargetAtTime(1, t + hold, 0.3);
  }
  // k = 0 clear .. 1 nearly deaf: the low-pass over the world, the gun and the music.
  setMuffle(k) {
    k = Math.max(0, Math.min(1, k)); if (!this.muffle || Math.abs(k - this.muffleK) < 0.04) return;
    this.muffleK = k; this.muffle.frequency.setTargetAtTime(k <= 0 ? 20000 : 16000 * Math.pow(0.075, k), this.ctx.currentTime, 0.2);
  }
  unlock() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      const ctx = this.ctx;
      // Output chain (NOTES 575): buses -> glue -> the player's volume -> limiter -> ceiling. A full fight sits at about -16.5 LUFS with 2 to 3 dB of glue (slow, so
      // the front of a shot gets through); the limiter is only there for the rare moment when five things go off at once. The volume comes before it, so that
      // full volume cannot clip. Web Audio compressors add make-up gain of their own; `pre` takes it back off.
      const inp = ctx.createGain(); inp.gain.value = 0.72;
      const glue = ctx.createDynamicsCompressor(); glue.threshold.value = -17; glue.knee.value = 10; glue.ratio.value = 1.8; glue.attack.value = 0.02; glue.release.value = 0.25;
      const pre = ctx.createGain(); pre.gain.value = 0.6;
      const out = ctx.createGain(); out.gain.value = (this.masterVol ?? 0.8) / 0.8;
      const limit = ctx.createDynamicsCompressor(); limit.threshold.value = -2.5; limit.knee.value = 0; limit.ratio.value = 20; limit.attack.value = 0.001; limit.release.value = 0.07;
      const top = ctx.createGain(); top.gain.value = 0.92;
      inp.connect(glue); glue.connect(pre); pre.connect(out); out.connect(limit); limit.connect(top); top.connect(ctx.destination);
      this._out = out; this._limit = limit; this._glue = glue;
      // When you are badly hurt the world goes dull: everything but the dry bus runs through this low-pass.
      this.muffle = ctx.createBiquadFilter(); this.muffle.type = 'lowpass'; this.muffle.frequency.value = 20000; this.muffle.Q.value = 0.5; this.muffle.connect(inp); this.muffleK = 0;
      const hp = (f) => { const b = ctx.createBiquadFilter(); b.type = 'highpass'; b.frequency.value = f; b.Q.value = 0.7; return b; };
      // Sound effects level: one fader for the world, the guns and their reverb, and a twin for the dry interface bus.
      this.sfxBus = ctx.createGain(); this.sfxBus.gain.value = this.sfxVol ?? 1; this.sfxBus.connect(this.muffle);
      this.sfxDry = ctx.createGain(); this.sfxDry.gain.value = this.sfxVol ?? 1; this.sfxDry.connect(inp);
      // World bus (kept under the name `master`): creatures, footsteps, impacts, explosions. Rumble under 40 Hz is cut:
      // nothing can reproduce it and it only makes the compressor pump.
      this.master = ctx.createGain(); this.master.gain.value = 0.8;
      const wHP = hp(40); this.master.connect(wHP); wHP.connect(this.sfxBus);
      // Gun bus: the player's weapon. A little weight at 110 Hz, a little bite at 3 kHz.
      this.gunBus = ctx.createGain(); this.gunBus.gain.value = 1;
      const gHP = hp(55), gLo = ctx.createBiquadFilter(), gHi = ctx.createBiquadFilter();
      gLo.type = 'lowshelf'; gLo.frequency.value = 140; gLo.gain.value = 2.5; gHi.type = 'peaking'; gHi.frequency.value = 3200; gHi.Q.value = 0.8; gHi.gain.value = 2;
      this.gunBus.connect(gHP); gHP.connect(gLo); gLo.connect(gHi); this.gunDip = ctx.createGain(); gHi.connect(this.gunDip); this.gunDip.connect(this.sfxBus);
      // (NOTES 575) the crowd: voices, steps, deaths and small things, which step back when something that matters starts
      this.lowBus = ctx.createGain(); this.lowBus.connect(this.master);
      // Dry bus: straight to the glue.
      this.uiBus = ctx.createGain(); this.uiBus.gain.value = 1; this.uiBus.connect(this.sfxDry);
      // Music: its own level, ducked under gunfire and explosions.
      this.musicBus = ctx.createGain(); this.musicBus.gain.value = 1; this.musicBus.connect(this.muffle);
      // Room reverb, fed only by the world and the gun, and only their mids: reverb on bass is mud, on highs is hiss.
      const verb = ctx.createConvolver(); this.verb = verb; verb.normalize = false; this.spaces = new Map(); this.space(this.where || 'open');
      const vIn = hp(320), vLP = ctx.createBiquadFilter(); vLP.type = 'lowpass'; vLP.frequency.value = 5200;
      const wet = ctx.createGain(); wet.gain.value = 1;
      const sW = ctx.createGain(); sW.gain.value = 0.3; const sG = ctx.createGain(); sG.gain.value = 0.2;
      this.master.connect(sW); sW.connect(vIn); this.gunBus.connect(sG); sG.connect(vIn);
      vIn.connect(vLP); vLP.connect(verb); verb.connect(wet); wet.connect(this.sfxBus);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }
  load(name) {
    if (this.buffers.has(name)) return Promise.resolve(this.buffers.get(name));
    if (this.loading.has(name)) return this.loading.get(name);
    if (!this.ctx) return Promise.resolve(null);
    const K = PACKS.at[name], p = (K ? this.pack(K[0]).then((b) => b.slice(K[1], K[1] + K[2])) : fetch(this.base + name + '.mp3').then((r) => r.arrayBuffer())).then((b) => this.ctx.decodeAudioData(b)).then((buf) => { this.buffers.set(name, buf); return buf; }).catch(() => null);
    this.loading.set(name, p);
    return p;
  }
  // (NOTES 483) sounds of one part of the game lie one after the other in one file (tools/foley/pack.py)
  pack(i) { const P = this.packs || (this.packs = []); return P[i] || (P[i] = fetch(this.base + PACKS.files[i] + '.mp3', { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }).catch((e) => { P[i] = null; throw e; })); }
  preload(names) { if (this.ctx) for (const n of names) for (let k = 0; k < (VAR[n] || 1); k++) this.load(k ? n + '_' + k : n); }
  take(name) { const n = VAR[name]; if (!n) return name; let k = Math.floor(Math.random() * n); if (k === this.lastTake.get(name)) k = (k + 1) % n; this.lastTake.set(name, k); return k ? name + '_' + k : name; }
  setListener(pos, fwd, up) {
    this.listener.pos.copy(pos); this.listener.fwd.copy(fwd); this.listener.up.copy(up);
    if (!this.ctx) return;
    const L = this.ctx.listener;
    if (L.positionX) {
      const t = this.ctx.currentTime;
      L.positionX.setValueAtTime(pos.x, t); L.positionY.setValueAtTime(pos.y, t); L.positionZ.setValueAtTime(pos.z, t);
      L.forwardX.setValueAtTime(fwd.x, t); L.forwardY.setValueAtTime(fwd.y, t); L.forwardZ.setValueAtTime(fwd.z, t);
      L.upX.setValueAtTime(up.x, t); L.upY.setValueAtTime(up.y, t); L.upZ.setValueAtTime(up.z, t);
    } else {
      L.setPosition(pos.x, pos.y, pos.z);
      L.setOrientation(fwd.x, fwd.y, fwd.z, up.x, up.y, up.z);
    }
  }
  _throttled(name) {
    const now = performance.now();
    const l = this.last.get(name) || 0;
    if (now - l < 35) return true;
    this.last.set(name, now);
    return false;
  }
  // 2D (UI / player) sound
  play(name, vol = 1, pitch = 1, jitter = 0) { this._play(name, null, vol, pitch, jitter); }
  // positional sound (three-space position, cm)
  playAt(name, pos, vol = 1, pitch = 1, jitter = 0.06) {
    if (pos && pos.distanceTo(this.listener.pos) > 6000) return;
    this._play(name, pos, vol, pitch, jitter);
  }
  _play(name, pos, vol, pitch, jitter) {
    if (!this.ctx || this.hush || this._throttled(name)) return;   // hush: the Training Yard's preview plays without a sound (NOTES 417)
    const file = this.take(name), job = JOB[name], near = vol * (pos ? this.reach(name, pos.distanceTo(this.listener.pos)) : 1); if (near < 0.004) return;
    const go = (buf) => {
      if (!buf) return;
      const g = this.ctx.createGain(), rate = pitch * (1 + (Math.random() * 2 - 1) * Math.max(jitter, JIT[name] || 0)); if (!DRY.has(name) && !this.room(job, near, g, buf.duration / rate)) return;   // (what the game tells you about your own shots always gets in)
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = rate;
      g.gain.value = vol * (TRIM[file] || TRIM[name] || 1);
      src.connect(g);
      const bus = DRY.has(name) ? this.uiBus : LOW.has(job) ? this.lowBus : this.master, G = GIVE[job];
      if (G && near > (job === 'tell' ? 0.5 : 0.3)) this.give(G, Math.min(1, near)); else if (name === 'S_Phase' || name === 'S_RoundStart') this.duck(0.4, 0.4);
      if (pos) this.place(g, pos, name).connect(bus); else g.connect(bus);
      src.start();
    };
    const b = this.buffers.get(file);
    if (b) go(b); else this.load(file).then(go);
  }
  // how much of a sound is left at a distance (what the panner in place() does)
  reach(name, d) { const R = CARRY[name] || 350; return d <= R ? 1 : R / (R + 1.2 * (d - R)); }
  // is there room for one more of its kind? The quietest one goes if the new one is louder
  room(job, lv, g, dur) {
    const n = ROOM[job]; if (!n) return true; const t = this.ctx.currentTime, N = this.now || (this.now = {}), L = N[job] = (N[job] || []).filter((q) => q.e > t);
    if (L.length >= n) { let k = -1, w = lv; for (let i = 0; i < L.length; i++) { const q = L[i], v = q.lv * Math.sqrt((q.e - t) / q.d); if (v < w) { w = v; k = i; } } if (k < 0) return false; const q = L[k].g.gain; q.cancelScheduledValues(t); q.setTargetAtTime(0, t, 0.025); L.splice(k, 1); }
    L.push({ e: t + dur, d: dur, lv, g }); return true;
  }
  // the music, the crowd and your gun step back for a moment
  give([m, c, w, hold], k = 1) {
    const t = this.ctx.currentTime, dip = (p, to) => { p.cancelScheduledValues(t); p.setTargetAtTime(1 - (1 - to) * k, t, 0.02); p.setTargetAtTime(1, t + hold, 0.25); };
    dip(this.musicBus.gain, m); dip(this.lowBus.gain, c); if (w < 1) dip(this.gunDip.gain, w);
  }
  // from a gain to where it is in the world: how far, which side, and the air between that takes the top off
  place(g, pos, name) {
    const p = this.ctx.createPanner(), d = pos.distanceTo(this.listener.pos);
    p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = CARRY[name] || 350; p.maxDistance = 6000; p.rolloffFactor = 1.2;
    if (p.positionX) { p.positionX.value = pos.x; p.positionY.value = pos.y; p.positionZ.value = pos.z; } else p.setPosition(pos.x, pos.y, pos.z);
    if (d > 900) { const air = this.ctx.createBiquadFilter(); air.type = 'lowpass'; air.frequency.value = Math.max(2500, 16000 * Math.pow(0.5, (d - 900) / 1500)); g.connect(air); air.connect(p); } else g.connect(p);   // full range up close, about 2.5 kHz at 50 metres
    return p;
  }
  // (NOTES 573) what the world gives back: hills, a wood, a hall, a cave (spaces.js). The guns and the creatures sound of the place you are in
  space(kind) { this.where = kind; if (!this.ctx || !this.verb || this.verbOf === kind) return; this.verbOf = kind; let b = this.spaces.get(kind); if (!b) this.spaces.set(kind, b = spaceOf(this.ctx, kind)); this.verb.buffer = b; }
  loop(name, vol) {
    if (!this.ctx) return; if (this.hush) vol = 0;
    let L = this.loops.get(name);
    if (!L) {
      if (!(vol > 0)) return;   // nothing is fetched until it is first wanted
      L = { gain: this.ctx.createGain(), started: false };
      L.gain.gain.value = 0;
      L.gain.connect(this.sfxBus);
      this.loops.set(name, L);
      this.load(name).then((buf) => {
        if (!buf) return;
        const src = this.ctx.createBufferSource(), R = LOOPS[name];
        src.buffer = buf; src.loop = true;
        if (R) { src.loopStart = R[0]; src.loopEnd = Math.min(R[1], buf.duration - 0.05); }
        src.connect(L.gain); src.start(0, R ? R[0] : 0); L.started = true;
      });
    }
    L.gain.gain.setTargetAtTime(vol * (TRIM[name] || 1), this.ctx.currentTime, 0.8);
  }
  // one bed of room tone at a time: the named one comes up, the others go down
  ambience(name, vol, where) { this.space(PLACE[where] || 'open'); for (const n in LOOPS) if (/^S_Amb/.test(n)) this.loop(n, n === name ? vol : 0); }
}
