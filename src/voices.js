// (NOTES 616) Every shot, step, cry and note was a thing of its own for the browser (a player, a volume, a filter), 150 a second in a fight, and each has to be thrown away again. It does that all at once, now and then, in the
// middle of the picture: two thirds of the longest hitch there was (181 ms of a slow machine, 120 of them for sounds), and the more is killed the longer it gets. So the recordings are played by one single thing now, on the
// sound thread: it is told what to play, where, how high and how loud, adds them all up, and nothing is left over. It does what the browser's own pieces did, to the letter: a straight line between two samples, the same filter
// for the air, the same share for each ear (tests/review/voices.py puts both side by side).
const CODE = `
class Voices extends AudioWorkletProcessor {
  constructor() { super(); this.S = new Map(); this.V = []; this.free = []; this.L = new Float64Array([0, 0, 0, 0, 0, -1, 1, 0, 0, 0, 1, 0]); this.port.onmessage = (e) => { const D = e.data; for (let i = 0; i < D.length; i++) this.tell(D[i]); }; }
  tell(m) {
    const sr = sampleRate;
    if (m[0] === 1) {
      const q = this.S.get(m[1]); if (!q) return; const v = this.free.pop() || { d: null, e: null, lane: 0, at: 0, step: 1, pos: 0, g: 1, key: 0, fl: 0, cut: 0, fade: 1, end: 0, lp: false, b: 0, a1: 0, a2: 0, x1: 0, x2: 0, y1: 0, y2: 0, x: 0, y: 0, z: 0, l: -1, r: 0, lr: 0, rl: 0, X1: 0, X2: 0, Y1: 0, Y2: 0 };
      v.d = q[0]; v.e = q[1] || null; v.lane = m[2]; v.at = m[3] > 0 ? Math.round(m[3] * sr) : 0; v.step = m[4]; v.g = m[5]; v.pos = m[7] * sr; v.key = m[8]; v.fl = m[9]; v.cut = v.end = Infinity; v.fade = 1; v.l = -1; v.x = m[10]; v.y = m[11]; v.z = m[12];
      v.lp = m[6] > 0 && m[6] < sr / 2; if (v.lp) { const w = 6.283185307179586 * m[6] / sr, c = Math.cos(w), al = Math.sin(w) / (2 * Math.pow(10, 0.05)), a0 = 1 + al; v.b = (1 - c) / 2 / a0; v.a1 = -2 * c / a0; v.a2 = (1 - al) / a0; v.x1 = v.x2 = v.y1 = v.y2 = v.X1 = v.X2 = v.Y1 = v.Y2 = 0; }
      this.V.push(v);
    } else if (m[0] === 4) {
      const L = this.L; for (let i = 0; i < 6; i++) L[i] = m[i + 1]; let [fx, fy, fz] = [m[4], m[5], m[6]], [ux, uy, uz] = [m[7], m[8], m[9]], rx = fy * uz - fz * uy, ry = fz * ux - fx * uz, rz = fx * uy - fy * ux, l = Math.sqrt(rx * rx + ry * ry + rz * rz) || 1, f = Math.sqrt(fx * fx + fy * fy + fz * fz) || 1;
      rx /= l; ry /= l; rz /= l; fx /= f; fy /= f; fz /= f; L[3] = fx; L[4] = fy; L[5] = fz; L[6] = rx; L[7] = ry; L[8] = rz; L[9] = ry * fz - rz * fy; L[10] = rz * fx - rx * fz; L[11] = rx * fy - ry * fx;
    } else if (m[0] === 2) { for (const v of this.V) if (v.key === m[1]) { const t = Math.round(m[2] * sr); v.cut = t; v.fade = Math.exp(-1 / (m[3] * sr)); v.end = t + Math.ceil(m[4] * sr); } }
    else if (m[0] === 3) { const now = currentFrame, t = Math.round(m[1] * sr), k = Math.exp(-1 / (m[2] * sr)); for (const v of this.V) if (v.fl === 1 && v.cut >= now) { v.cut = t; v.fade = k; } }
    else if (m[0] === 0) this.S.set(m[1], m[2]); else if (m[0] === 5) this.S.delete(m[1]);
  }
  process(ins, outs) {
    const V = this.V, t0 = currentFrame, L = this.L, ease = this.ease || (this.ease = 1 - Math.exp(-outs[0][0].length / (0.012 * sampleRate)));   /* (you turn: the ears follow within a hundredth of a second, without a step) */
    for (let i = V.length - 1; i >= 0; i--) {
      const v = V[i], O = outs[v.lane], o = O[0], n = o.length; let k = v.at - t0; if (k >= n) continue; if (k < 0) k = 0;
      const d = v.d, E = v.e, len = d.length, st = v.step, far = v.lane === 0, oR = O.length > 1 ? O[1] : null; let p = v.pos, g = v.g, over = false, to = n; if (v.end - t0 < n) { to = Math.max(k, v.end - t0); over = true; }
      let l = 1, r = 1, dl = 0, dr = 0, lr = 0, rl = 0, dlr = 0, drl = 0;
      if (far) {
        let x = v.x - L[0], y = v.y - L[1], z = v.z - L[2]; const q = Math.sqrt(x * x + y * y + z * z), a = 350 / (350 + 1.2 * (Math.max(q, 350) - 350)); let s = 0;
        if (q > 0) { x /= q; y /= q; z /= q; const u = x * L[9] + y * L[10] + z * L[11]; x -= u * L[9]; y -= u * L[10]; z -= u * L[11]; const h = Math.sqrt(x * x + y * y + z * z); s = h > 0 ? (x * L[6] + y * L[7] + z * L[8]) / h : 0; }
        const az = Math.asin(s > 1 ? 1 : s < -1 ? -1 : s); let l1, r1, lr1 = 0, rl1 = 0;   /* -90 degrees: all left. lr: of the left track into the right ear */
        if (!E) { const w = (az / 3.141592653589793 + 0.5) * 1.5707963267948966; l1 = Math.cos(w) * a; r1 = Math.sin(w) * a; }
        else if (az <= 0) { const w = az + 1.5707963267948966; l1 = a; rl1 = Math.cos(w) * a; r1 = Math.sin(w) * a; } else { l1 = Math.cos(az) * a; lr1 = Math.sin(az) * a; r1 = a; }
        if (v.l < 0) { v.l = l1; v.r = r1; v.lr = lr1; v.rl = rl1; } l = v.l; r = v.r; lr = v.lr; rl = v.rl; l1 = l + (l1 - l) * ease; r1 = r + (r1 - r) * ease; lr1 = lr + (lr1 - lr) * ease; rl1 = rl + (rl1 - rl) * ease; dl = (l1 - l) / n; dr = (r1 - r) / n; dlr = (lr1 - lr) / n; drl = (rl1 - rl) / n; v.l = l1; v.r = r1; v.lr = lr1; v.rl = rl1;
      }
      const lp = v.lp, b = v.b, a1 = v.a1, a2 = v.a2; let x1 = v.x1, x2 = v.x2, y1 = v.y1, y2 = v.y2; const c = v.cut - t0, fade = v.fade;
      if (E) {   /* two tracks */
        let X1 = v.X1, X2 = v.X2, Y1 = v.Y1, Y2 = v.Y2;
        for (; k < to; k++) {
          const j = p | 0; if (j >= len) { over = true; break; } const f = p - j, e = d[j], h = E[j]; let y = j + 1 < len ? e + (d[j + 1] - e) * f : e, z = j + 1 < len ? h + (E[j + 1] - h) * f : h; p += st; if (k >= c) g *= fade; y *= g; z *= g;
          if (lp) { let w = y + 1e-25, u = b * (w + 2 * x1 + x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = w; y2 = y1; y1 = u; y = u; w = z + 1e-25; u = b * (w + 2 * X1 + X2) - a1 * Y1 - a2 * Y2; X2 = X1; X1 = w; Y2 = Y1; Y1 = u; z = u; }
          if (oR) { o[k] += y * (l + dl * k) + z * (rl + drl * k); oR[k] += z * (r + dr * k) + y * (lr + dlr * k); } else o[k] += (y + z) * 0.5;
        }
        v.X1 = X1; v.X2 = X2; v.Y1 = Y1; v.Y2 = Y2;
      } else for (; k < to; k++) {
        const j = p | 0; if (j >= len) { over = true; break; } const e = d[j]; let y = j + 1 < len ? e + (d[j + 1] - e) * (p - j) : e; p += st; if (k >= c) g *= fade; y *= g;
        if (lp) { const w = y + 1e-25, u = b * (w + 2 * x1 + x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = w; y2 = y1; y1 = u; y = u; }
        if (oR) { o[k] += y * (l + dl * k); oR[k] += y * (r + dr * k); } else o[k] += y;
      }
      v.pos = p; v.g = g; v.x1 = x1; v.x2 = x2; v.y1 = y1; v.y2 = y2;
      if (over || (c < 0 && g < 1e-5)) { v.d = v.e = null; this.free.push(v); V[i] = V[V.length - 1]; V.pop(); }
    }
    return true;
  }
}
registerProcessor('voices', Voices);`;
// its ways out: 0 in the world (left and right), 1 without a place, 2 the display's, 3 your gun, 4 the guns made of noise, 5 the music
export const LANE = { far: 0, flat: 1, dry: 2, gun: 3, synth: 4, music: 5 };
export class Voices {
  static async make(ctx) {
    if (!ctx.audioWorklet || typeof AudioWorkletNode === 'undefined') return null; const url = URL.createObjectURL(new Blob([CODE], { type: 'text/javascript' }));
    try { await ctx.audioWorklet.addModule(url); } finally { URL.revokeObjectURL(url); } return new Voices(ctx, new AudioWorkletNode(ctx, 'voices', { numberOfInputs: 0, numberOfOutputs: 6, outputChannelCount: [2, 2, 2, 1, 1, 1] }));
  }
  constructor(ctx, node) { this.ctx = ctx; this.node = node; this.port = node.port; this.n = 0; this.key = 0; this.lis = [4, 0, 0, 0, 0, 0, -1, 0, 1, 0]; this.stale = true; this.far = 0; this.told = 0; this.Q = []; this.flush = () => { const Q = this.Q; if (Q.length) { this.port.postMessage(Q); Q.length = 0; } }; }
  // all that is said in one picture goes over in one message, when the picture is done
  say(m) { if (!this.Q.length) queueMicrotask(this.flush); this.Q.push(m); }
  // a recording goes over to it, one track or two; what stays here is how long it is, and where the sound in it begins. whole: it is wanted here as well
  take(buf, whole = false) {
    const d = buf.getChannelData(0), T = [d]; let i = 0; while (i < d.length && Math.abs(d[i]) < 0.03) i++; const s = { voice: ++this.n, duration: buf.duration, lead: Math.max(0, i / buf.sampleRate - 0.001) };
    if (buf.numberOfChannels > 1) T.push(buf.getChannelData(1)); if (whole) for (i = 0; i < T.length; i++) T[i] = T[i].slice(); try { this.port.postMessage([[0, s.voice, T]], T.map((q) => q.buffer)); } catch (e) { this.port.postMessage([[0, s.voice, T.map((q) => q.slice())]]); } return s;
  }
  drop(s) { this.say([5, s.voice]); }
  // at: when (the sound's own clock; 0: now). lp: the top is taken off above this, 0: not. from: where in the recording. fl 1: a fast gun's next shot cuts it short. Gives back its number, for stop()
  play(s, lane, rate, gain, at = 0, lp = 0, from = 0, fl = 0, pos = null) {
    const k = ++this.key; if (pos) { if (this.stale) this.hear(); this.far = Math.max(this.far, this.ctx.currentTime + (s.duration - from) / rate + 0.2); this.say([1, s.voice, lane, at, rate, gain, lp, from, k, fl, pos.x, pos.y, pos.z]); } else this.say([1, s.voice, lane, at, rate, gain, lp, from, k, fl, 0, 0, 0]); return k;
  }
  stop(key, at, soft, secs) { this.say([2, key, at, soft, secs]); }
  choke(at, soft) { this.say([3, at, soft]); }
  // where the ears are: told while something is heard in the world, thirty times a second at most, and right before something is
  ears(p, f, u) { const L = this.lis; if (L[1] === p.x && L[2] === p.y && L[3] === p.z && L[4] === f.x && L[5] === f.y && L[6] === f.z) return; L[1] = p.x; L[2] = p.y; L[3] = p.z; L[4] = f.x; L[5] = f.y; L[6] = f.z; L[7] = u.x; L[8] = u.y; L[9] = u.z; this.stale = true; const t = this.ctx.currentTime; if (t < this.far && t - this.told > 0.03) this.hear(); }
  hear() { this.stale = false; this.told = this.ctx.currentTime; this.say(this.lis.slice()); }
}
export const __voiceCode = CODE;
