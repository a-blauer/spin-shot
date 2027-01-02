// WebAudio sound player: lazy-decoded mp3 buffers, 3D panning with distance falloff (~3m..45m), per-sound
// throttling (35 ms) so crowds of ghouls don't stack the same groan, and looping ambience beds.
import * as THREE from 'three';
import { Radio } from './radio.js';
import { TRIM, VAR, LOOPS } from './audio_trim.js';
import PACKS from './audio_packs.json';
import { Voices, LANE } from './voices.js';
export const voiceOf = (E) => (E && E.boss && { GraftStag: 'S_StagRoar', Lamplighter: 'S_LampRoar', Gaffer: 'S_GafferRoar', Mouldwarp: 'S_MoleRoar', Gilded: 'S_GiltRoar', Skarn: 'S_SkarnYell',  Eightfinger: 'S_CapLaugh', Siren: 'S_SirHa', Headless: 'S_KniLaugh', Tallow: 'S_TalLaugh',  Granny: 'S_GraLaugh', Rootworm: 'S_WormRoar' }[E.boss.art]) || 'S_BossRoar';   // (NOTES 459) a boss with a voice of its own

// ---- The mix ---------------------------------------------------------------------------------------------------
// Every sound is synthesised by tools/sfx (no samples) and mastered there. A file's peak says nothing about how loud it
// sounds, so each has a trim (audio_trim.js, generated) that puts its loudest 100 ms where its job needs it: the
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
// The loud ones push the music down for a moment so they land in clear air.
const DUCK = { S_Slam: 0.75, S_BossRoar: 0.6, S_Screech: 0.8, S_Phase: 0.5, S_RoundStart: 0.75 };

// (NOTES 614) how many are heard at once: in the world, without a place, of the display
const WHOLE = new Set(['S_Stampede', 'S_SirenFar', 'S_OrgPiece']);   /* (played as a loop too, not only once: these stay here) */
const MOST = { far: 36, flat: 16, dry: 14 }, ALWAYS = new Set(['pk_first', 'pk_shots', 'pk_cast']);
// what any fight may want
const FIGHT = ['S_Attack', 'S_HitWall', 'S_Explosion', 'S_Gib', 'S_Splat', 'S_Dash', 'S_Zap', 'S_Frost', 'S_Chain', 'S_Ricochet', 'S_Hurt', 'S_ShieldBreak', 'S_Crit', 'S_Headshot', 'S_LevelUp'];
// which files of recordings a level needs (the few it borrows from another come when they are first wanted)
const PLACE = { court: 'wood', wood: 'wood', reed: 'wood', bough: 'wood', oak: 'wood', crown: 'wood', depot: 'works', market: 'works', brew: 'works', iron: 'works', web: 'works hive', mine: 'hill', caves: 'hill', hold: 'hill', cata: 'hill tomb', cistern: 'cist', sporefall: 'wing', abbey: 'hoard', garden: 'ribs', pit: 'heart', root: 'jaws ribs',
  redroad: 'gob', fling: 'gob fling', bowl: 'gob bowl', granny: 'gob granny', bigthrone: 'gob king', harbor: 'sea', fleet: 'sea fleet', reef: 'sea reef', stage: 'sea stage', wrecks: 'sea wreck king', hollow: 'hollow', clock: 'hollow clock', mirror: 'hollow mirror', candle: 'hollow candle', barrow: 'hollow barrow king' };
export const packsOf = (key) => (PLACE[key] || '').split(' ').filter(Boolean).map((k) => 'pk_' + k);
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
  // Small generative score (no samples): bass, plucked lead and drums on a 16-step loop in A minor.
  // mode: 'off' | 'calm' | 'fight' | 'boss' | 'casino'
  score(mode) {
    this.musicMode = mode;
    if (!this.ctx || this._mus) return;
    const ctx = this.ctx;
    this.musicGain = ctx.createGain(); this.musicGain.gain.value = (this.musicVol ?? 0.5) * 0.8; this.musicGain.connect(this.musicBus);
    const out = this.musicGain;
    const noise = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    // (NOTES 616) a note is worked out once and played like a recording from then on
    const note = (key, secs, t, build) => { const q = this.baked(key, secs, build); if (t < 0) return; if (q) this.vo.play(q, LANE.music, 1, 1, t); else build(ctx, out, t); };
    const tone = (t, f, dur, type, vol, cut) => note(`n${f}|${dur}|${type}|${vol}|${cut}`, dur + 0.02, t, (c, to, at) => { const o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(); o.type = type; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = cut; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + 0.01); g.gain.exponentialRampToValueAtTime(0.001, at + dur); o.connect(lp); lp.connect(g); g.connect(to); o.start(at); o.stop(at + dur + 0.02); });
    const kick = (t) => note('kick', 0.2, t, (c, to, at) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(140, at); o.frequency.exponentialRampToValueAtTime(42, at + 0.12); g.gain.setValueAtTime(0.5, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.18); o.connect(g); g.connect(to); o.start(at); o.stop(at + 0.2); });
    const hat = (t, v) => note('hat' + v, 0.06, t, (c, to, at) => { const s = c.createBufferSource(), g = c.createGain(), hp = c.createBiquadFilter(); s.buffer = noise; hp.type = 'highpass'; hp.frequency.value = 6000; g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.05); s.connect(hp); hp.connect(g); g.connect(to); s.start(at + 0.21 / c.sampleRate); s.stop(at + 0.06); });   /* (a fifth of a sample late, as it was on average: that takes the glassy top off) */
    const hz = (n) => 55 * Math.pow(2, n / 12);
    const prog = { calm: [0, 0, 5, 7], fight: [0, 0, 5, 7], boss: [0, 1, 0, 6], casino: [3, 8, 5, 10], village: [3, 10, 8, 10] };   // roots, semitones above A (the village sits in C major)
    const arp = [0, 7, 12, 15, 12, 7, 19, 15];
    let step = 0, next = 0; const tempo = (m) => 60 / (m === 'boss' ? 132 : m === 'fight' ? 116 : m === 'casino' ? 104 : m === 'village' ? 92 : 84) / 4;
    const beat = (m, step, next, sd) => {
      const bar = Math.floor(step / 16) % 4, s = step % 16, root = (prog[m] || prog.calm)[bar], major = m === 'casino' || m === 'village';
      if (m === 'village') { if (s % 8 === 0) tone(next, hz(root + 12), sd * 6, 'triangle', 0.12, 900); if (s % 2 === 0) { const vn = [0, 4, 7, 12, 7, 4, 9, 7][(s / 2) % 8 | 0]; tone(next, hz(root + 24 + vn), sd * 2.4, 'triangle', s % 4 ? 0.035 : 0.05, 2000); } if (s === 6 || s === 14) hat(next, 0.025); }
      else if (s % 8 === 0 || (m !== 'calm' && s % 8 === 6)) tone(next, hz(root), sd * 3.5, 'sawtooth', 0.16, 320);
      if (m !== 'village' && (m !== 'calm' ? s % 2 === 0 : s % 4 === 0)) { let n = arp[(s / 2) % 8 | 0]; if (major && n === 15) n = 16; tone(next, hz(root + 24 + n), sd * 1.6, 'triangle', m === 'calm' ? 0.05 : 0.07, 2400); }
      if (m === 'fight' || m === 'boss') { if (s % 4 === 0 || (m === 'boss' && s === 14)) kick(next); if (s % 2 === 1) hat(next, 0.05); if (s === 4 || s === 12) hat(next, 0.14); }
      if (m === 'casino' && (s % 4 === 2)) hat(next, 0.06);
    };
    // all the notes of a mood, worked out before they are wanted
    this.learn = (m) => { for (let k = 0; k < 64; k++) beat(m, k, -1, tempo(m)); };
    this._mus = setInterval(() => {
      if (ctx.state !== 'running') return; if (this.vo && !this.vo.mus) { this.vo.mus = true; this.vo.node.connect(out, LANE.music); }
      if (next < ctx.currentTime) next = ctx.currentTime + 0.05;
      while (next < ctx.currentTime + 0.25) { const m = this.musicMode, sd = tempo(m); if (m && m !== 'off') beat(m, step, next, sd); step++; next += sd; }
    }, 60);
  }
  // Body for a gunshot, layered under the sample: a pitched-down thump and a filtered noise crack sized by `weight` (0..1).
  gunPunch(weight) {
    const ctx = this.ctx; if (!ctx || ctx.state !== 'running') return; const w = Math.max(0, Math.min(1, weight)), q = this.baked('punch' + w.toFixed(2), 0.4, (c, to, t) => this.punch(c, to, t, w)); if (q) this.vo.play(q, LANE.gun, 1, 1); else this.punch(ctx, this.gunBus, ctx.currentTime, w);
  }
  punch(ctx, to, t, w) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(190 - w * 60, t); o.frequency.exponentialRampToValueAtTime(58, t + 0.09 + w * 0.12);
    g.gain.setValueAtTime(0.2 + w * 0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12 + w * 0.2);
    o.connect(g); g.connect(to); o.start(t); o.stop(t + 0.4);
    if (!this._nz) { this._nz = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate); const d = this._nz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ctx.createBufferSource(), ng = ctx.createGain(), bp = ctx.createBiquadFilter();
    s.buffer = this._nz; bp.type = 'bandpass'; bp.frequency.value = 2600 - w * 1400; bp.Q.value = 0.7;
    ng.gain.setValueAtTime(0.12 + w * 0.2, t); ng.gain.exponentialRampToValueAtTime(0.001, t + 0.05 + w * 0.1);
    s.connect(bp); bp.connect(ng); ng.connect(to); s.start(t); s.stop(t + 0.3);
  }
  // Three levels the player sets. Master is the output trim (0.8 is the level the mix was balanced at); sound effects
  // is everything that is not music: the world, the guns, their reverb and the interface.
  setMasterVol(v) { this.masterVol = v; if (this._out) this._out.gain.value = 0.95 * v / 0.8; }
  setSfxVol(v) { this.sfxVol = v; if (this.sfxBus) { this.sfxBus.gain.value = v; this.sfxGun.gain.value = v; this.sfxDry.gain.value = v; } }
  setMusicVol(v) { this.musicVol = v; if (this.musicGain) this.musicGain.gain.value = v * 0.8; if (this.radio) this.radio.setVol(v); }
  // Push the music down to `to` (0..1) and let it come back over about half a second.
  duck(to = 0.6, hold = 0.12) {
    if (!this.musicBus) return; const t = this.ctx.currentTime, g = this.musicBus.gain;
    g.cancelScheduledValues(t); g.setTargetAtTime(to, t, 0.015); g.setTargetAtTime(1, t + hold, 0.3);
  }
  // k = 0 clear .. 1 nearly deaf: the low-pass over the world.
  setMuffle(k) {
    k = Math.max(0, Math.min(1, k)); if (!this.muffle || Math.abs(k - this.muffleK) < 0.04) return;
    this.muffleK = k; this.muffle.frequency.setTargetAtTime(k <= 0 ? 20000 : 16000 * Math.pow(0.075, k), this.ctx.currentTime, 0.2);
  }
  // The weight under a gunshot: the recordings have almost nothing below 250 Hz, so the chest thump is built here. A sine
  // dropping through 190-60 Hz, with a quieter octave above it so the punch still reads on speakers with no bass.
  gunBody(weight, vol = 1) {
    const ctx = this.ctx; if (!ctx || ctx.state !== 'running' || weight <= 0) return;
    const w = Math.min(1, weight), k = Math.round(Math.log(vol) * 8) / 8, v = Math.exp(k), q = this.baked(`body${w}|${k}`, 0.3, (c, to, t) => this.body(c, to, t, w, v));   /* (how loud, in steps of an eighth; the rest as it is played) */
    if (q) this.vo.play(q, LANE.gun, 1, vol / v); else this.body(ctx, this.gunBus, ctx.currentTime, w, vol);
  }
  body(ctx, to, t, w, vol) {
    const f0 = 190 - 60 * w, f1 = 68 - 14 * w, dur = 0.09 + 0.16 * w, g0 = (0.2 + 0.3 * w) * vol;
    for (const [mul, gain, type] of [[1, g0, 'sine'], [2, g0 * 0.3, 'triangle']]) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type;
      o.frequency.setValueAtTime(f0 * mul, t); o.frequency.exponentialRampToValueAtTime(f1 * mul, t + 0.05 + 0.06 * w);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.003); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(to); o.start(t); o.stop(t + dur + 0.05);
    }
  }
  // (NOTES 616) a sound that is put together from pieces (a note, the thump under a shot) is worked out once, to the side, and played like a recording from then on. null: not there yet, or there is nothing to play it
  baked(key, secs, build) {
    if (!this.vo) return null; const B = this.bakes || (this.bakes = new Map()), q = B.get(key); if (q !== undefined) return q; B.set(key, null); const vo = this.vo;
    this.baking = (this.baking || Promise.resolve()).then(() => { if (this.vo !== vo) return null; const sr = this.ctx.sampleRate, o = new OfflineAudioContext(1, Math.ceil(secs * sr), sr); build(o, o.destination, 0); return o.startRendering(); }).then((b) => { if (b && this.vo === vo) B.set(key, vo.take(b)); }).catch(() => { /* piece by piece, then */ }); return null;   /* (one after the other) */
  }
  // the recordings are played by one thing on the sound thread (voices.js), as soon as it is there; until then, and where there is none, piece by piece as ever
  voicesOn(v) {
    if (!v || this.vo) return; const N = v.node; N.connect(this.master, LANE.far); N.connect(this.master, LANE.flat); N.connect(this.uiBus, LANE.dry); N.connect(this.gunBus, LANE.gun); this.vo = v;
    for (const [n, b] of this.buffers) if (!LOOPS[n] && !WHOLE.has(n)) this.buffers.set(n, v.take(b, true)); v.node.onprocessorerror = () => this.voicesOff();
  }
  voicesOff() { const v = this.vo; if (!v) return; this.vo = null; this.bakes = null; this.rooms = null; try { v.node.disconnect(); } catch (e) { /* gone */ } for (const [n, b] of [...this.buffers]) if (b.voice) { this.buffers.delete(n); this.loading.delete(n); } }
  unlock() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      const ctx = this.ctx;
      // Output chain: buses -> glue compressor -> brickwall limiter -> output trim. The glue has a slow attack so the
      // front of a gunshot gets through before it clamps; the limiter after it is what stops a horde, three explosions
      // and the music from ever clipping the output.
      const glue = ctx.createDynamicsCompressor(); glue.threshold.value = -14; glue.knee.value = 8; glue.ratio.value = 2; glue.attack.value = 0.012; glue.release.value = 0.22;
      const limit = ctx.createDynamicsCompressor(); limit.threshold.value = -4; limit.knee.value = 0; limit.ratio.value = 20; limit.attack.value = 0.001; limit.release.value = 0.09;
      // (Web Audio compressors add their own make-up gain, about 4 dB for the glue: `pre` takes it back off so the
      // limiter only works on real peaks, and the spread between loud and quiet sounds survives.)
      const pre = ctx.createGain(); pre.gain.value = 0.7;
      // (NOTES 603, the user: "audio and music muffles too frequently when firing certain guns") Three ways out, each with its own compressor, so that
      // none of them pushes another down: the world; the gun; the music, which needs none. All in one, a shot pulled the music 4 to 11 dB down
      // and the world 2 to 7. What the three add up to is rounded off at the very top (`top`), sample by sample: that never pumps.
      const gGlue = ctx.createDynamicsCompressor(); gGlue.threshold.value = -14; gGlue.knee.value = 8; gGlue.ratio.value = 2; gGlue.attack.value = 0.012; gGlue.release.value = 0.22;
      const gPre = ctx.createGain(); gPre.gain.value = 0.7; const gLim = ctx.createDynamicsCompressor(); gLim.threshold.value = -4; gLim.knee.value = 0; gLim.ratio.value = 20; gLim.attack.value = 0.001; gLim.release.value = 0.09; gGlue.connect(gPre); gPre.connect(gLim);
      const sum = ctx.createGain(); sum.gain.value = 0.5; const top = ctx.createWaveShaper(), TC = new Float32Array(4097); for (let i = 0; i < 4097; i++) { const x = (i / 2048 - 1) * 2, a = Math.abs(x); TC[i] = Math.sign(x) * (a < 0.8 ? a : 0.8 + 0.2 * Math.tanh((a - 0.8) / 0.2)); } top.curve = TC; sum.connect(top);
      const out = ctx.createGain(); out.gain.value = 0.95 * (this.masterVol ?? 0.8) / 0.8;
      glue.connect(pre); pre.connect(limit); limit.connect(sum); gLim.connect(sum); top.connect(out); out.connect(ctx.destination);
      this._out = out; this._limit = limit; this._glue = glue;
      // When you are badly hurt the world goes a little dull (not your gun, not the music): this low-pass.
      this.muffle = ctx.createBiquadFilter(); this.muffle.type = 'lowpass'; this.muffle.frequency.value = 20000; this.muffle.Q.value = 0.5; this.muffle.connect(glue); this.muffleK = 0;
      const hp = (f) => { const b = ctx.createBiquadFilter(); b.type = 'highpass'; b.frequency.value = f; b.Q.value = 0.7; return b; };
      // Sound effects level: one fader for the world, the guns and their reverb, and a twin for the dry interface bus.
      this.sfxBus = ctx.createGain(); this.sfxBus.gain.value = this.sfxVol ?? 1; this.sfxBus.connect(this.muffle); this.sfxGun = ctx.createGain(); this.sfxGun.gain.value = this.sfxVol ?? 1; this.sfxGun.connect(gGlue);
      this.sfxDry = ctx.createGain(); this.sfxDry.gain.value = this.sfxVol ?? 1; this.sfxDry.connect(glue);
      // World bus (kept under the name `master`): creatures, footsteps, impacts, explosions. Rumble under 40 Hz is cut:
      // nothing can reproduce it and it only makes the compressor pump.
      this.master = ctx.createGain(); this.master.gain.value = 0.8;
      const wHP = hp(40); this.master.connect(wHP); wHP.connect(this.sfxBus);
      // Gun bus: the player's weapon. A little weight at 110 Hz, a little bite at 3 kHz.
      this.gunBus = ctx.createGain(); this.gunBus.gain.value = 1;
      const gHP = hp(55), gLo = ctx.createBiquadFilter(), gHi = ctx.createBiquadFilter();
      gLo.type = 'lowshelf'; gLo.frequency.value = 140; gLo.gain.value = 2.5; gHi.type = 'peaking'; gHi.frequency.value = 3200; gHi.Q.value = 0.8; gHi.gain.value = 2;
      this.gunBus.connect(gHP); gHP.connect(gLo); gLo.connect(gHi); gHi.connect(this.sfxGun);
      // Dry bus: straight to the glue.
      this.uiBus = ctx.createGain(); this.uiBus.gain.value = 1; this.uiBus.connect(this.sfxDry);
      // Music: its own level, straight to the end (1.21: what the two compressors used to add to it). Only a few big moments duck it (DUCK).
      this.musicBus = ctx.createGain(); this.musicBus.gain.value = 1; const mus = ctx.createGain(); mus.gain.value = 1.21; this.musicBus.connect(mus); mus.connect(sum);
      // Room reverb, fed only by the world and the gun, and only their mids: reverb on bass is mud, on highs is hiss.
      const len = Math.floor(ctx.sampleRate * 0.9), ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
      const verb = ctx.createConvolver(); verb.buffer = ir;
      const vIn = hp(320), vLP = ctx.createBiquadFilter(); vLP.type = 'lowpass'; vLP.frequency.value = 5200;
      const wet = ctx.createGain(); wet.gain.value = 0.5;
      const sW = ctx.createGain(); sW.gain.value = 0.3; const sG = ctx.createGain(); sG.gain.value = 0.2;
      this.master.connect(sW); sW.connect(vIn); this.gunBus.connect(sG); sG.connect(vIn);
      vIn.connect(vLP); vLP.connect(verb); verb.connect(wet); wet.connect(this.sfxBus);
      if (!this.pieces) Voices.make(ctx).then((v) => this.voicesOn(v)).catch((e) => console.warn('voices', e));
    }
    if (this.want) this.ahead(this.want);
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }
  load(name) {
    if (this.buffers.has(name)) return Promise.resolve(this.buffers.get(name));
    if (this.loading.has(name)) return this.loading.get(name);
    if (!this.ctx) return Promise.resolve(null);
    const K = PACKS.at[name], p = (K ? this.pack(K[0]).then((b) => b.slice(K[1], K[1] + K[2])) : fetch(this.base + name + '.mp3', { cache: 'no-cache' }).then((r) => r.arrayBuffer())).then((b) => this.ctx.decodeAudioData(b)).then((buf) => { if (this.vo && !LOOPS[name] && !WHOLE.has(name)) buf = this.vo.take(buf); this.buffers.set(name, buf); return buf; }).catch(() => null);
    this.loading.set(name, p);
    return p;
  }
  // (NOTES 483) sounds of one part of the game lie one after the other in one file (tools/sfx/pack.py)
  pack(i) { const P = this.packs || (this.packs = []); return P[i] || (P[i] = fetch(this.base + PACKS.files[i] + '.mp3', { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }).catch((e) => { P[i] = null; throw e; })); }
  preload(names) { if (this.ctx) for (const n of names) for (let k = 0; k < (VAR[n] || 1); k++) this.load(k ? n + '_' + k : n); }
  take(name) { const n = VAR[name]; if (!n) return name; let k = Math.floor(Math.random() * n); if (k === this.lastTake.get(name)) k = (k + 1) % n; this.lastTake.set(name, k); return k ? name + '_' + k : name; }
  setListener(pos, fwd, up) {
    this.listener.pos.copy(pos); this.listener.fwd.copy(fwd); this.listener.up.copy(up);
    if (!this.ctx) return; if (this.vo) { this.vo.ears(pos, fwd, up); if (!(this.farWay > this.ctx.currentTime)) return; }
    const L = this.ctx.listener;
    if (L.positionX) {
      const t = this.ctx.currentTime;
      L.positionX.setValueAtTime(pos.x, t); L.positionY.setValueAtTime(pos.y, t); L.positionZ.setValueAtTime(pos.z, t);
      L.forwardX.setValueAtTime(fwd.x, t); L.forwardY.setValueAtTime(fwd.y, t); L.forwardZ.setValueAtTime(fwd.z, t);
      const U = this.upWas || (this.upWas = new THREE.Vector3()); if (U.distanceToSquared(up) > 1e-6) { U.copy(up); L.upX.setValueAtTime(up.x, t); L.upY.setValueAtTime(up.y, t); L.upZ.setValueAtTime(up.z, t); }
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
  // (NOTES 614) A sound needs a volume, an air filter and a place, wired one to the next. All that was made and wired up anew for every sound, two hundred pieces a second in a fight, and with each wire the game waits for the
  // sound thread: up to ten thousandths of a second when twelve fall at once. Now each way through is made once and used again; only the recording itself is new. And no more than MOST are heard at a time: when they are all
  // busy the quietest of them gives way, or the new one is not played if it is quieter still
  way(kind, loud, secs, pos) {
    const ctx = this.ctx, t = ctx.currentTime, V = (this.ways || (this.ways = { far: [], flat: [], dry: [] }))[kind], most = MOST[kind]; let v = null, q = null, n = 0;
    for (let i = 0; i < V.length; i++) { const w = V[i]; if (w.until <= t) { if (!v) v = w; } else { n++; if (!w.out && (!q || w.loud < q.loud)) q = w; } }
    if (n >= most) { if (!q || q.loud >= loud) return null; q.out = true; q.g.gain.setTargetAtTime(0, t, 0.004); try { q.src.stop(t + 0.02); } catch (e) { /* over already */ } q.until = t + 0.03; }
    if (!v) { v = { g: ctx.createGain(), air: null, p: null, src: null, until: 0, loud: 0, out: false }; V.push(v);
      if (kind === 'far') { const a = v.air = ctx.createBiquadFilter(), p = v.p = ctx.createPanner(); a.type = 'lowpass'; p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = 350; p.maxDistance = 6000; p.rolloffFactor = 1.2; v.g.connect(a); a.connect(p); p.connect(this.master); } else v.g.connect(kind === 'dry' ? this.uiBus : this.master); }
    v.until = t + secs + 0.03; if (pos) this.farWay = Math.max(this.farWay || 0, v.until); v.loud = loud; v.out = false; if (v.was) { v.g.gain.cancelScheduledValues(t); v.was = false; }
    if (pos) { const d = pos.distanceTo(this.listener.pos), p = v.p; if (p.positionX) { p.positionX.value = pos.x; p.positionY.value = pos.y; p.positionZ.value = pos.z; } else p.setPosition(pos.x, pos.y, pos.z);
      v.air.frequency.value = d > 900 ? Math.max(2500, 16000 * Math.pow(0.5, (d - 900) / 1500)) : ctx.sampleRate / 2; }      // air between you and it takes the top off: full range up close, about 2.5 kHz at 50 metres
    return v;
  }
  // (NOTES 616) the same rule for what the one player plays: MOST at a time, the quietest gives way
  room(kind, loud, secs) {
    const t = this.ctx.currentTime, V = (this.rooms || (this.rooms = { far: [], flat: [], dry: [] }))[kind]; let v = null, q = null, n = 0;
    for (let i = 0; i < V.length; i++) { const w = V[i]; if (w.until <= t) { if (!v) v = w; } else { n++; if (!w.out && (!q || w.loud < q.loud)) q = w; } }
    if (n >= MOST[kind]) { if (!q || q.loud >= loud) return null; q.out = true; this.vo.stop(q.key, t, 0.004, 0.02); q.until = t + 0.03; }
    if (!v) V.push(v = { until: 0, loud: 0, out: false, key: 0 }); v.until = t + secs + 0.03; v.loud = loud; v.out = false; return v;
  }
  _play(name, pos, vol, pitch, jitter) {
    if (!this.ctx || this.hush || this.still || !(vol > 0) || !(pitch > 0) || (pos && !(Number.isFinite(pos.x) && Number.isFinite(pos.y) && Number.isFinite(pos.z))) || this._throttled(name)) return;   // hush: the Training Yard's preview plays without a sound (NOTES 417). (NOTES 614) a place that is not a number threw, and the whole picture was lost with it
    const file = this.take(name);
    const go = (buf) => {
      if (!buf) return;
      const rate = pitch * (1 + (Math.random() * 2 - 1) * Math.max(jitter, JIT[name] || 0)), v0 = vol * (TRIM[file] || TRIM[name] || 1), d = pos ? pos.distanceTo(this.listener.pos) : 0;
      if (DUCK[name] && (!pos || d < 2500)) this.duck(DUCK[name], 0.25);
      const kind = pos ? 'far' : DRY.has(name) ? 'dry' : 'flat', loud = v0 * (d > 350 ? 350 / (350 + 1.2 * (d - 350)) : 1);
      if (buf.voice) { if (!this.vo) return; const w = this.room(kind, loud, buf.duration / rate); if (w) w.key = this.vo.play(buf, LANE[kind], rate, v0, 0, d > 900 ? Math.max(2500, 16000 * Math.pow(0.5, (d - 900) / 1500)) : 0, 0, 0, pos); return; }
      const w = this.way(kind, loud, buf.duration / rate, pos); if (!w) return;
      const src = this.ctx.createBufferSource(); src.buffer = buf; src.playbackRate.value = rate; w.g.gain.value = v0; w.was = true; src.connect(w.g); w.src = src; src.start();
    };
    const b = this.buffers.get(file);
    if (b) go(b); else { const at = pos ? pos.clone() : null, t0 = performance.now(); this.load(file).then((q) => { if (performance.now() - t0 < (at ? 600 : 2500)) { pos = at; go(q); } }); }      // (a cry that comes a second late belongs to nobody any more)
  }
  // (NOTES 614) the recordings of a place, read and unpacked behind its loading screen: forty of them used to be fetched in the middle of the first fight. And those of other places go: they are 2 to 50 MB each
  ahead(files) {
    if (!this.ctx) { this.want = files; return; } this.want = null; const on = new Set(files.map((f) => PACKS.files.indexOf(f)).filter((i) => i >= 0)), keep = (n) => { const K = PACKS.at[n]; return !K || on.has(K[0]) || ALWAYS.has(PACKS.files[K[0]]) || this.loops.has(n); };
    for (const n of [...this.buffers.keys()]) if (!keep(n)) { const b = this.buffers.get(n); if (b.voice && this.vo) this.vo.drop(b); this.buffers.delete(n); this.loading.delete(n); } if (this.packs) for (let i = 0; i < this.packs.length; i++) if (this.packs[i] && !on.has(i) && !ALWAYS.has(PACKS.files[i])) this.packs[i] = null;
    if (this.vo && this.learn) for (const m of ['fight', 'boss', 'calm']) this.learn(m);
    for (const n in PACKS.at) if (on.has(PACKS.at[n][0]) && !LOOPS[n]) this.load(n);
    for (const n of files.some((f) => f === 'pk_sea' || f === 'pk_hollow') ? [...FIGHT, 'S_GobPanic'] : FIGHT) for (let k = 0; k < (VAR[n] || 1); k++) this.load(k ? n + '_' + k : n);
  }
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
        if (!buf || buf.voice) return;
        const src = this.ctx.createBufferSource(), R = LOOPS[name];
        src.buffer = buf; src.loop = true;
        if (R) { src.loopStart = R[0]; src.loopEnd = Math.min(R[1], buf.duration - 0.05); }
        src.connect(L.gain); src.start(0, R ? R[0] : 0); L.started = true; L.t0 = this.ctx.currentTime; L.len = src.loopEnd - src.loopStart;
      });
    }
    const fast = this.ctx.currentTime < (this.quick || 0); if (L.v === vol && L.fast === fast) return; L.v = vol; L.fast = fast;      // (NOTES 614) told again in every picture, it waited for the sound thread in every picture
    L.gain.gain.setTargetAtTime(vol * (TRIM[name] || 1), this.ctx.currentTime, fast ? 0.1 : 0.8);
  }
  // (NOTES 609) how far into its loop a bed is; null: it is not playing. And swap(): the next change of bed is a cut, not a slow change
  loopAt(name) { const L = this.ctx && this.loops.get(name); return L && L.started && L.len > 0 ? (this.ctx.currentTime - L.t0) % L.len : null; }
  swap() { if (this.ctx) this.quick = this.ctx.currentTime + 0.9; }
  // one bed of room tone at a time: the named one comes up, the others go down
  ambience(name, vol) { for (const n of Object.keys(LOOPS)) if (n !== 'S_AmbCasino') this.loop(n, n === name ? vol : 0); }
}
