// how far everything else is pushed down while a gun fires: the gun goes to the left only, the thing measured (music, a sound in the world) to the right only; the compressors work on both sides alike
import { Audio } from 'SRC/audio.js';
import { gunSound } from 'SRC/gunsound.js';
const SR = 48000;
window.__run = async (gun, rate, secs, what, extra) => {
  const N = Math.round(secs * SR), off = new OfflineAudioContext(2, N, SR); Object.defineProperty(off, 'state', { value: 'running', configurable: true }); const R0 = off.startRendering.bind(off), S0 = off.suspend.bind(off), Q0 = off.resume.bind(off);
  const AC = window.AudioContext; window.AudioContext = function () { return off; }; const A = new Audio('audio/'); A.masterVol = 0.8; A.unlock(); window.AudioContext = AC;
  const pan = (node, p) => { const m = off.createStereoPanner(); m.pan.value = p; return m; };
  // gun: left
  if (gun) { const real = A.gunBus, L = off.createChannelMerger(2), pre = off.createGain(); pre.channelCount = 1; pre.channelCountMode = 'explicit'; pre.connect(L, 0, 0); L.connect(real); A.gunBus = pre; }
  const tone = off.createOscillator(); tone.frequency.value = 1000; const tg = off.createGain(); tg.gain.value = 0.10; const M = off.createChannelMerger(2); tone.connect(tg); tg.connect(M, 0, 1); M.connect(what === 'music' ? A.musicBus : A.master); tone.start(0);
  const world = off.createChannelMerger(2), wg = off.createGain(); wg.channelCount = 1; wg.channelCountMode = 'explicit'; wg.connect(world, 0, 0); world.connect(A.master); const dir = 'audio/';
  const need = []; if (gun) for (let i = 0; i < 4; i++) for (const k of ['A','B','C','D','E','F','G','H','I','J','K','L','M','N','O','P','Q','R','S','T','U','V','W','X']) need.push(`guns/G_${k}${i}`);
  await Promise.all(need.map((n) => fetch(dir + n + '.mp3').then((r) => (r.ok ? r.arrayBuffer() : null)).then((b) => b && new OfflineAudioContext(1, 1, SR).decodeAudioData(b)).then((b) => { if (b) A.buffers.set(n, b); }).catch(() => 0)));
  const t0 = 0.5; let shots = 0; if (gun) for (let t = t0; t < secs - 0.6; t += 1 / rate) { const at = Math.round(t * SR / 128) * 128 / SR; S0(at).then(() => { try { gunSound(A, gun, 0.8); } catch (e) { window.__err = String(e); } Q0(); }); shots++; }
  const buf = await R0(), r = buf.getChannelData(1), l = buf.getChannelData(0), W = 2400, out = []; let pk = 0; for (let i = 0; i < l.length; i++) pk = Math.max(pk, Math.abs(l[i])); for (let i = 0; i + W <= r.length; i += 480) { let a = 0, b = 0; for (let j = 0; j < W; j++) { const w = 2 * Math.PI * 1000 * j / SR; a += r[i + j] * Math.cos(w); b += r[i + j] * Math.sin(w); } out.push(2 * Math.hypot(a, b) / W); }
  const base = out[20], db = out.map((v) => 20 * Math.log10(v / base)), k0 = Math.floor((t0 + 0.4) * 100), mid = db.slice(k0, db.length - 70); mid.sort((a, b) => a - b); return { gun, rate, shots, base: +base.toFixed(4), min: +mid[0].toFixed(1), med: +mid[mid.length >> 1].toFixed(1), max: +mid[mid.length - 1].toFixed(1), peak: +(20 * Math.log10(pk)).toFixed(1), err: window.__err };
};
window.__ready = true;
