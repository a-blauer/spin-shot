// (NOTES 614) How long the graphics card works on a picture. It is asked each time and answers a few pictures later; where it cannot be asked (an old browser) nothing is known and nothing is done.
// And the last pictures, each with what it took: the processor, the card, the time from the one before. F3 shows it, so that whoever plays can say what it is that holds the game up.
export class GpuClock {
  constructor(gl) { this.gl = gl; this.ext = null; try { this.ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'); } catch (e) { /* not here */ } this.free = []; this.wait = []; this.cur = null; this.ms = -1; this.rows = []; this.n = 0; }
  begin(row) { if (!this.ext || this.cur || this.wait.length > 7) return; const q = this.free.pop() || { q: this.gl.createQuery(), row: null }; if (!q.q) { this.ext = null; return; } q.row = row; this.gl.beginQuery(this.ext.TIME_ELAPSED_EXT, q.q); this.cur = q; }
  end() { if (!this.cur) return; this.gl.endQuery(this.ext.TIME_ELAPSED_EXT); this.wait.push(this.cur); this.cur = null; }
  // the newest answer, in thousandths of a second; -1: none since the last time
  read() {
    const gl = this.gl; let got = -1; while (this.wait.length) { const q = this.wait[0]; if (!gl.getQueryParameter(q.q, gl.QUERY_RESULT_AVAILABLE)) break; this.wait.shift(); if (!gl.getParameter(this.ext.GPU_DISJOINT_EXT)) { const ms = gl.getQueryParameter(q.q, gl.QUERY_RESULT) / 1e6; if (ms > 0 && ms < 2000) { got = ms; if (q.row) q.row.gpu = ms; } } q.row = null; this.free.push(q); }
    return got;
  }
  // a row for this picture: raw (from the one before to this one, ms), js, gpu (comes later). The last ten seconds are kept
  row(raw, now) { const L = this.rows, r = L.length > 1400 ? L.shift() : { at: 0, raw: 0, js: 0, gpu: -1, prev: null }; r.at = now; r.raw = raw; r.js = 0; r.gpu = -1; L.push(r); while (L.length > 2 && now - L[0].at > 10000) L.shift(); return r; }
  // in words: how it goes, and the worst picture of the last ten seconds with what it waited for. A picture's own time lies in the row before: `raw` is the way from that one to this
  said(scale) {
    const L = this.rows; if (L.length < 20) return null; let js = 0, g = 0, n = 0, w = 0, wi = -1, slow = 0; const S = []; for (let i = 1; i < L.length; i++) S.push(L[i].raw); S.sort((a, b) => a - b); const mid = S[S.length >> 1];
    for (let i = 1; i < L.length; i++) { const r = L[i]; js += r.js; if (r.gpu >= 0) { g += r.gpu; n++; } if (r.raw > mid * 1.7 && r.raw > 20) slow++; if (r.raw > w) { w = r.raw; wi = i; } }
    const p = L[wi - 1], why = !p ? '' : p.js > w * 0.55 ? 'processor' : p.gpu > w * 0.55 ? 'graphics card' : 'browser or system';
    return { js: js / (L.length - 1), gpu: n ? g / n : -1, worst: w, why, slow, wjs: p ? p.js : 0, wgpu: p ? p.gpu : -1, scale };
  }
}
