// (NOTES 614) How long the graphics card works on a picture. It is asked each time and answers a few pictures later; where it cannot be asked (an old browser) nothing is known and nothing is done.
// And the last pictures, each with what it took: the processor, the card, the time from the one before. F3 shows it, so that whoever plays can say what it is that holds the game up.
export class GpuClock {
  constructor(gl) { this.gl = gl; this.ext = null; try { this.ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'); } catch (e) { /* not here */ } this.free = []; this.wait = []; this.cur = null; this.ms = -1; this.rows = []; this.old = []; this.n = 0; }
  begin(row) { if (!this.ext || this.cur || this.wait.length > 7) return; const q = this.free.pop() || { q: this.gl.createQuery(), row: null }; if (!q.q) { this.ext = null; return; } q.row = row; this.gl.beginQuery(this.ext.TIME_ELAPSED_EXT, q.q); this.cur = q; }
  end() { if (!this.cur) return; this.gl.endQuery(this.ext.TIME_ELAPSED_EXT); this.wait.push(this.cur); this.cur = null; }
  // the newest answer, in thousandths of a second; -1: none since the last time
  read() {
    const gl = this.gl; let got = -1; while (this.wait.length) { const q = this.wait[0]; if (!gl.getQueryParameter(q.q, gl.QUERY_RESULT_AVAILABLE)) break; this.wait.shift(); if (!gl.getParameter(this.ext.GPU_DISJOINT_EXT)) { const ms = gl.getQueryParameter(q.q, gl.QUERY_RESULT) / 1e6; if (ms > 0 && ms < 2000) { got = ms; if (q.row) q.row.gpu = ms; } } q.row = null; this.free.push(q); }
    return got;
  }
  // a row for this picture: raw (from the one before to this one, ms), js, gpu (comes later). The last ten seconds are kept
  row(raw, now) { const L = this.rows, r = L.length > 1400 ? L.shift() : this.old.pop() || { at: 0, raw: 0, js: 0, gpu: -1, prev: null, on: false, k: 0, s: 0, t: 0, st: 0, dr: 0, hu: 0 }; r.at = now; r.raw = raw; r.js = r.st = r.dr = r.hu = 0; r.gpu = -1; r.on = false; L.push(r); while (L.length > 2 && now - L[0].at > 10000) this.old.push(L.shift()); return r; }
  // (NOTES 615) the hitches of a whole level, so that they can be read at the end of it as well: a picture that took twice as long as they usually do and more than 28 ms, what it waited for, and how many died and came in
  // during the third of a second before. level: whose (anything that is another one in another level), on: he is playing (no menu), k and s: how many have died and come in so far
  watch(level, on, k, s) {
    const L = this.rows, n = L.length, r = L[n - 1]; if (!r) return; if (level && this.of !== level) { this.of = level; this.bad = { n: 0, by: {}, L: [] }; this.mid = this.on = this.t0 = 0; }
    this.on = on ? (this.on || 0) + r.raw : 0; r.on = this.on > 1500; if (r.on && !this.t0) this.t0 = r.at; r.k = k; r.s = s; r.t = (r.at - this.t0) / 1000; this.egg(r.at); if (n < 40 || !this.bad) return;
    const q = L[n - 7], p = L[n - 8]; if (!q.on || !p.on) return;      // (seven pictures back: by now the card has answered)
    this.mid = this.mid ? this.mid + (Math.min(q.raw, this.mid * 1.6) - this.mid) * 0.02 : q.raw; if (q.raw < 28 || q.raw < this.mid * 2 || q.raw > 5000) return;
    const why = this.why(n - 7), a = L[Math.max(0, n - 27)], B = this.bad; B.n++; B.by[why] = (B.by[why] || 0) + 1; B.L.push({ t: q.t, ms: q.raw, why, k: Math.max(0, q.k - a.k), s: Math.max(0, q.s - a.s) }); B.L.sort((x, y) => y.ms - x.ms); if (B.L.length > 6) B.L.length = 6;
  }
  // when the browser last made a big sweep of its memory: it says so itself, by taking a thing that nobody holds any more. The thing is held for five seconds first: the small sweeps, one a second, leave alone what is older
  egg(now) {
    if (!this.eggs) { if (this.eggs === null) return; const FR = window.FinalizationRegistry; if (!FR) { this.eggs = null; return; } this.eggs = new FR(() => { this.sweep = performance.now(); this.laid = 0; }); this.sweep = -1; this.laid = 0; }
    if (!this.laid) { this.laid = now; this.held = { egg: 1 }; this.eggs.register(this.held, 1); } else if (this.held && now - this.laid > 5000) this.held = null;
  }
  // what the way from the picture before row i to row i was spent with
  why(i) {
    const L = this.rows, q = L[i], p = L[i - 1], o = L[i - 2], w = q.raw; if (!p) return ''; const g = Math.max(p.gpu, o ? o.gpu : -1); if (this.sweep > p.at && this.sweep < q.at + 120) return 'memory cleanup';
    if (p.js > w * 0.5) { const m = Math.max(p.st, p.dr, p.hu); return m < p.js * 0.5 ? 'processor' : m === p.st ? 'processor: game' : m === p.dr ? 'processor: drawing' : 'processor: HUD'; }
    return g > w * 0.5 ? 'graphics card' : 'browser or system';
  }
  // in words: how it goes, and the worst picture of the last ten seconds with what it waited for. A picture's own time lies in the row before: `raw` is the way from that one to this
  said(scale) {
    const L = this.rows; if (L.length < 4) return null; let js = 0, g = 0, n = 0, w = 0, wi = -1, slow = 0; const S = []; for (let i = 1; i < L.length; i++) S.push(L[i].raw); S.sort((a, b) => a - b); const mid = S[S.length >> 1];
    for (let i = 1; i < L.length; i++) { const r = L[i]; js += r.js; if (r.gpu >= 0) { g += r.gpu; n++; } if (r.raw > mid * 1.7 && r.raw > 20) slow++; if (r.raw > w) { w = r.raw; wi = i; } }
    const p = L[wi - 1], why = this.why(wi);
    return { js: js / (L.length - 1), gpu: n ? g / n : -1, worst: w, why, slow, wjs: p ? p.js : 0, wgpu: p ? p.gpu : -1, scale, bad: this.bad };
  }
}
