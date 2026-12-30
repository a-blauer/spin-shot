"""What a recorded session (listen.py) sounds like through the game's own mixer: the real buses, echo, ducking, compressor and limiter, worked out faster than real time.
   render.py DIST OUTDIR SESSION.json...  [--from S] [--secs S] [--music fight|boss|off] [--stems]     → OUTDIR/NAME.npy (float32, stereo, 48 kHz) and, with --stems, one file for each group of sounds (groups.py), straight, without the compressor"""
import asyncio, sys, json, http.server, threading, functools, os, base64, time, numpy as np
from playwright.async_api import async_playwright
a = sys.argv[1:] if __name__ == '__main__' else ['', '', '--secs', os.environ.get('SECS', '40')]; opt = lambda k, d: (lambda i: (a.pop(i), a.pop(i))[1])(a.index(k)) if k in a else d
T0, SECS, MUS = float(opt('--from', 0)), float(opt('--secs', 40)), opt('--music', ''); STEMS = '--stems' in a and (a.remove('--stems') or True); ONLY = opt('--only', ''); DIST, OUT, FILES = a[0], a[1], a[2:]; OUT and os.makedirs(OUT, exist_ok=True)
R = """async ([ev, secs, flat, vols]) => {
 const g = __dmh, A = g.audio, V = __THREE.Vector3, C0 = window.AudioContext, SR = 48000; g.render = () => {};
 const B = Object.create(Object.getPrototypeOf(A)); Object.assign(B, { base: 'audio/', radio: null, ctx: null, buffers: window.__bufs || (window.__bufs = new Map()), loading: new Map(), packs: window.__pks || (window.__pks = []), last: new Map(), lastTake: new Map(), TRIM: A.TRIM, VAR: A.VAR, LOOPS: A.LOOPS, loops: new Map(), masterVol: vols[0], sfxVol: vols[1], musicVol: vols[2],
  listener: { pos: new V(), fwd: new V(0, 0, -1), up: new V(0, 1, 0) } }); if (window.__patchAudio) window.__patchAudio(B);
 let ctx; window.AudioContext = function () { ctx = new OfflineAudioContext(2, Math.ceil(secs * SR), SR); Object.defineProperty(ctx, 'state', { get: () => 'running' }); return ctx; };
 const res = OfflineAudioContext.prototype.resume; B.unlock(); window.AudioContext = C0; ctx.resume = () => Promise.resolve();
 if (flat) { for (const c of [B._glue, B._limit]) { c.threshold.value = 0; c.knee.value = 0; c.ratio.value = 1; } B.duck = () => {}; }
 const names = new Set(); const key = (n) => 'G_' + String(n).replace(/^Legendary /, '').replace(/[^A-Za-z]/g, ''); let mus = false;
 for (const e of ev) { if (e[1] === 'g') names.add(B.VAR[key(e[2])] ? key(e[2]) : 'G_BackAlley'); else if ('pwal'.includes(e[1])) names.add(e[2]); else if (e[1] === 'm') mus = true; }
 if (mus) { for (const n in B.VAR) if (n.startsWith('M_')) names.add(n); names.add('M_Drone'); for (const k of [10, 13, 15]) names.add('M_Pipe' + k); }
 const L = []; for (const n of names) for (let k = 0; k < (B.VAR[n] || 1); k++) L.push(k ? n + '_' + k : n); await Promise.all(L.map((n) => B.load(n)));
 const miss = L.filter((n) => !B.buffers.get(n)); B._throttled = () => false; let now = 0; const perf = performance.now; B.clock = () => now;
 const T = new Map(), at = (t) => { const q = Math.max(1, Math.round(t * SR / 128)) * 128 / SR; if (!T.has(q)) T.set(q, []); return T.get(q); };
 for (const e of ev) if (e[0] < secs - 0.01) at(e[0]).push(e); if (mus) for (let t = 0.05; t < secs - 0.05; t += 0.1) at(t).push([t, 'tick']);
 const gr = []; for (let t = 0.02; t < secs - 0.02; t += 0.02) at(t).push([t, 'gr']);
 const P = (r) => r ? new V(r[0], r[1], r[2]) : null;
 for (const [t, G] of T) ctx.suspend(t).then(async () => { now = t * 1000;
   for (const e of G) { const k = e[1]; if (k === 'gr') gr.push(+(B._glue.reduction).toFixed(2), +(B._limit.reduction).toFixed(2)); else if (k === 'p') B._play(e[2], null, e[3], e[4], e[6]); else if (k === 'w') B._play(e[2], P(e[5]), e[3], e[4], e[6]); else if (k === 'g') await __gsWith(B, e[2], e[3], e[4] === 0.5, P(e[5])); else if (k === 'a') B.ambience(e[2], e[3], e[5]); else if (k === 'l') B.loop(e[2], e[3]); else if (k === 'd') B.duck(e[3], e[4]); else if (k === 'k') B.setMuffle(e[3]);
    else if (k === 'm') { if (!B._mus) { B.score('off'); B._mus.timer = 1; } B.score(e[2]); } else if (k === 'tick' && B._mus) B._mus.tick(); }
   await Promise.resolve(); await Promise.resolve(); res.call(ctx); });
 const buf = await ctx.startRendering(), n = buf.length, o = new Int16Array(n * 2), l = buf.getChannelData(0), r = buf.getChannelData(1); let pk = 0; for (let i = 0; i < n; i++) { pk = Math.max(pk, Math.abs(l[i]), Math.abs(r[i])); o[2 * i] = Math.max(-32767, Math.min(32767, Math.round(l[i] * 16383))); o[2 * i + 1] = Math.max(-32767, Math.min(32767, Math.round(r[i] * 16383))); }
 const u = new Uint8Array(o.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return { pk, miss, gr, voices: B.voicesLog || null, b: btoa(s) };
}"""
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def session(f, t0=T0, secs=SECS, music=MUS):
    d = json.load(open(f)); E = d['ev']; z = E[0][0] if E else 0; s0 = z + t0; out = []; state = {}
    for e in E:
        if e[0] < s0:
            if e[1] in 'amk': state[e[1]] = e
            elif e[1] == 'l': state['l' + e[2]] = e
            continue
        if e[0] >= s0 + secs: break
        out.append([round(e[0] - s0, 4)] + e[1:])
    out = [[0.003] + e[1:] for e in state.values()] + out
    from groups import SKIP
    out = [e for e in out if e[2] not in SKIP]
    if music: out = [e for e in out if e[1] != 'm'] + ([[0.003, 'm', music, 1, 1, None, 0]] if music != 'off' else [])
    return d, sorted(out, key=lambda e: e[0])
def keep(name, x, r): np.save(f'{OUT}/{name}.npy', x); json.dump(dict(gr=r['gr'], pk=r['pk'], miss=r['miss']), open(f'{OUT}/{name}.gr.json', 'w'))
async def go(jobs, done=None):
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--disable-audio-output'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__gsWith)', timeout=240000); await pg.evaluate('()=>{__dmh.render=()=>{};__dmh.update=()=>{};}')
        for name, ev, secs, flat, vols in jobs:
            t = time.time(); r = await pg.evaluate(R, [ev, secs, flat, vols]); x = np.frombuffer(base64.b64decode(r['b']), np.int16).reshape(-1, 2).astype(np.float32) / 16383; (done or keep)(name, x, r)
            if not done or r['miss']: print(name, len(ev), 'events, peak', round(r['pk'], 3), 'missing', r['miss'][:6], round(time.time() - t, 1), 's', flush=True)
        await b.close()
    s.shutdown()
if __name__ == '__main__':
    J = []; VOL = [.8, 1, .5]
    for f in FILES:
        n = os.path.basename(f)[:-5]; d, ev = session(f); J.append((n, ev, SECS, False, VOL))
        if STEMS:
            from groups import group
            G = {}
            for e in ev: G.setdefault(group(e), []).append(e)
            for k, L in G.items():
                if k and (not ONLY or k in ONLY.split(',')): J.append((f'{n}.{k}', L, SECS, True, VOL))
    asyncio.run(go(J))
