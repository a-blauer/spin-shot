// counts what the graphics card holds (bytes, by kind), what is alive of listeners, timers, frames asked for, canvases with a context
(() => {
  const G = window.__gl = { tex: new Map(), buf: new Map(), rb: new Map(), prog: 0, ctx: 0, links: 0, up: 0 };
  const BPP = (f) => ({ 0x8058: 4, 0x8C43: 4, 0x881A: 8, 0x8814: 16, 0x822D: 2, 0x822F: 4, 0x8C3A: 4, 0x8229: 1, 0x822B: 2, 0x81A5: 2, 0x81A6: 4, 0x8CAC: 4, 0x88F0: 4, 0x8CAD: 8, 0x1908: 4, 0x1907: 3, 0x1903: 1, 0x8D94: 1, 0x822E: 4, 0x8230: 8, 0x8C41: 3, 0x8051: 3 }[f] || 4);
  const P = WebGL2RenderingContext.prototype, wrap = (n, f) => { const o = P[n]; if (!o) return; P[n] = function (...a) { const r = o.apply(this, a); try { f.call(this, a, r); } catch (e) {} return r; }; };
  const st = (c) => c.__st || (c.__st = { u: 0, t: new Map(), b: new Map(), r: null });
  const site = () => { const q = Error.stackTraceLimit; Error.stackTraceLimit = 14; const s = new Error().stack; Error.stackTraceLimit = q; return s.split('\n').slice(4).map((l) => (l.match(/at (?:new )?([\w.$<>]+)/) || [])[1] || '?').filter((x) => x !== 'Object.<anonymous>').join('<').slice(0, 160); };
  window.__site = site;
  wrap('activeTexture', function (a) { st(this).u = a[0]; });
  wrap('bindTexture', function (a) { st(this).t.set(st(this).u + ':' + a[0], a[1]); });
  const T = (c, tg) => st(c).t.get(st(c).u + ':' + (tg >= 0x8515 && tg <= 0x851A ? 0x8513 : tg));
  const put = (t, k, b) => { if (!t) return; const e = G.tex.get(t) || { l: {}, rd: window.__rd || 0, w: '' }; e.l[k] = b; G.tex.set(t, e); };
  wrap('texStorage2D', function ([tg, lv, f, w, h]) { let b = 0; for (let i = 0; i < lv; i++) b += Math.max(1, w >> i) * Math.max(1, h >> i) * BPP(f); put(T(this, tg), 'S', b * (tg === 0x8513 ? 6 : 1)); G.tex.get(T(this, tg)).w = w + 'x' + h; });
  wrap('texStorage3D', function ([tg, lv, f, w, h, d]) { put(T(this, tg), 'S', w * h * d * BPP(f) * (lv > 1 ? 1.33 : 1)); G.tex.get(T(this, tg)).w = w + 'x' + h + 'x' + d; });
  wrap('texImage2D', function (a) { let [tg, lv, f, w, h] = a; if (a.length < 9) { const s = a[5]; w = s.width || s.videoWidth || 0; h = s.height || 0; } put(T(this, tg), tg + ':' + lv, w * h * BPP(f)); if (!lv) G.tex.get(T(this, tg)).w = w + 'x' + h; });
  wrap('texImage3D', function ([tg, lv, f, w, h, d]) { put(T(this, tg), tg + ':' + lv, w * h * d * BPP(f)); });
  wrap('compressedTexImage2D', function ([tg, lv, f, w, h, bo, d]) { put(T(this, tg), tg + ':' + lv, d.byteLength || 0); });
  wrap('generateMipmap', function ([tg]) { const e = G.tex.get(T(this, tg)); if (e && !e.l.S) e.l.M = Object.values(e.l).reduce((a, b) => a + b, 0) / 3; });
  wrap('deleteTexture', function ([t]) { G.tex.delete(t); });
  wrap('bindBuffer', function ([tg, b]) { st(this).b.set(tg, b); });
  wrap('bufferData', function ([tg, d, us, of, ln]) { const b = st(this).b.get(tg); if (!b) return; const n = typeof d === 'number' ? d : ln ? ln * d.BYTES_PER_ELEMENT : d.byteLength; G.up += n; G.buf.set(b, { n, rd: window.__rd || 0 }); });
  wrap('deleteBuffer', function ([b]) { G.buf.delete(b); });
  wrap('bindRenderbuffer', function ([, r]) { st(this).r = r; });
  wrap('renderbufferStorage', function ([, f, w, h]) { G.rb.set(st(this).r, w * h * BPP(f)); });
  wrap('renderbufferStorageMultisample', function ([, s, f, w, h]) { G.rb.set(st(this).r, w * h * BPP(f) * Math.max(1, s)); });
  wrap('deleteRenderbuffer', function ([r]) { G.rb.delete(r); });
  wrap('createProgram', () => { G.prog++; }); wrap('deleteProgram', () => { G.prog--; }); wrap('linkProgram', () => { G.links++; });
  const gc = HTMLCanvasElement.prototype.getContext, seen = new WeakSet(); window.__cv = [];
  HTMLCanvasElement.prototype.getContext = function (k, ...a) { const r = gc.call(this, k, ...a); if (r && !seen.has(this)) { seen.add(this); window.__cv.push({ w: new WeakRef(this), k }); } return r; };
  const raf = window.requestAnimationFrame.bind(window); window.__raf = 0; window.requestAnimationFrame = (f) => { window.__raf++; return raf(f); };
  const si = window.setInterval.bind(window), ci = window.clearInterval.bind(window); window.__iv = new Set(); window.setInterval = (f, t, ...a) => { const i = si(f, t, ...a); window.__iv.add(i); return i; }; window.clearInterval = (i) => { window.__iv.delete(i); return ci(i); };
  if (window.BaseAudioContext) { window.__ab = []; const dec = BaseAudioContext.prototype.decodeAudioData; BaseAudioContext.prototype.decodeAudioData = function (...a) { const p = dec.apply(this, a); if (p && p.then) p.then((b) => window.__ab.push(new WeakRef(b))).catch(() => {}); return p; }; const cb = BaseAudioContext.prototype.createBuffer; BaseAudioContext.prototype.createBuffer = function (...a) { const b = cb.apply(this, a); window.__ab.push(new WeakRef(b)); return b; }; }
  window.__mem = () => { let t = 0, b = 0, r = 0; for (const e of G.tex.values()) for (const k in e.l) t += e.l[k]; for (const e of G.buf.values()) b += e.n; for (const n of G.rb.values()) r += n; const M = (x) => Math.round(x / 1048576);
    let au = 0, an = 0; for (const w of window.__ab || []) { const q = w.deref(); if (q) { an++; au += q.length * q.numberOfChannels * 4; } }
    const cv = window.__cv.filter((c) => c.w.deref()); let cb = 0; for (const c of cv) { const q = c.w.deref(); if (c.k === '2d') cb += q.width * q.height * 4; }
    return { texMB: M(t), texN: G.tex.size, bufMB: M(b), bufN: G.buf.size, rbMB: M(r), prog: G.prog, links: G.links, upMB: M(G.up), canv: cv.length, gl: cv.filter((c) => c.k !== '2d').length, cv2dMB: M(cb), audioMB: M(au), audioN: an, iv: window.__iv.size, dom: document.querySelectorAll('*').length, sheets: document.styleSheets.length, anim: document.getAnimations ? document.getAnimations().length : 0 }; };
})();
