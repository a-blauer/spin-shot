#!/usr/bin/env python3
# Two players in one test: a host page and a teammate page in the same browser, joined through a fake PeerJS that talks
# over a BroadcastChannel (peernet.js takes window.__PeerCtor). Everything the real GitHub Pages build does over WebRTC
# goes through the same net.js code.   python3 mp/duo.py <scenario.py>
# A scenario is Python: it gets `H(js)` and `C(js)` (evaluate on host / teammate, returns the value), `tick(n)` (advance
# both games n frames, a few at a time each, letting messages cross), `shot(page, name)`, and `say(...)`.
import asyncio, sys, os, http.server, threading, functools
from playwright.async_api import async_playwright
DIST, OUT, PORT = '/tmp/fldist', '/home/claude/dmh-test/out', 8773
FAKE = r"""
(() => {
  class Conn { constructor(o, id) { this.o = o; this.peer = id; this.open = false; this.h = {}; }
    on(t, f) { (this.h[t] = this.h[t] || []).push(f); } emit(t, a) { for (const f of this.h[t] || []) f(a); }
    send(m) { this.o.bc.postMessage({ k: 'data', to: this.peer, from: this.o.id, d: m }); } close() {} }
  class FakePeer {
    constructor(id) { if (typeof id !== 'string') id = 'peer-' + Math.random().toString(36).slice(2, 10); this.id = id; this.h = {}; this.conns = {}; this.bc = new BroadcastChannel('fakepeer');
      this.bc.onmessage = (e) => { const m = e.data; if (m.to !== this.id) return;
        if (m.k === 'connect') { const c = new Conn(this, m.from); this.conns[m.from] = c; this.emit('connection', c); setTimeout(() => { c.open = true; c.emit('open'); this.bc.postMessage({ k: 'accept', to: m.from, from: this.id }); }, 5); }
        else if (m.k === 'accept') { const c = this.conns[m.from]; if (c) { c.open = true; c.emit('open'); } }
        else if (m.k === 'data') { const c = this.conns[m.from]; if (c) c.emit('data', m.d); } };
      setTimeout(() => this.emit('open', this.id), 10); }
    on(t, f) { (this.h[t] = this.h[t] || []).push(f); } emit(t, a) { for (const f of this.h[t] || []) f(a); }
    connect(id) { const c = new Conn(this, id); this.conns[id] = c; this.bc.postMessage({ k: 'connect', to: id, from: this.id }); return c; }
    destroy() {} reconnect() {}
  }
  window.__PeerCtor = FakePeer;
})();
"""
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main(path):
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Q, directory=DIST)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'])
        ctx = await b.new_context(viewport={'width': 960, 'height': 540}); await ctx.add_init_script(FAKE)
        pages, errs = [], []
        for nm in ('host', 'mate'):
            pg = await ctx.new_page(); pg.on('pageerror', lambda e, nm=nm: errs.append(f'[{nm} pageerror] {e} {(e.stack or "")[:300]}'))
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=180000); pages.append(pg)
        hp, cp = pages
        async def H(js): return await hp.evaluate(js)
        async def C(js): return await cp.evaluate(js)
        async def tick(n, hin='{}', cin='{}'):
            done = 0
            while done < n:
                k = min(6, n - done)
                await hp.evaluate(f'__sim({k}, {hin})'); await cp.evaluate(f'__sim({k}, {cin})'); await asyncio.sleep(0.02); done += k
        async def shot(pg, name): await (hp if pg == 'host' else cp).screenshot(path=f'{OUT}/{name}.png')
        def say(*a): print(*a, flush=True)
        # both: real unlock state, no damage tips; then host a game and join it
        for f in (H, C): await f("__metaOff(); __dmh.tip=()=>{}; window.__dmhHold=true; 1")   # only __sim steps the games: the live loop would step them too, with no input held
        code = await H("(async()=>{const n=__dmh.net; await n.init(); await n.host('Hosty'); return n.code})()")
        await asyncio.sleep(0.2)
        await C(f"(async()=>{{const n=__dmh.net; await n.init(); await n.join('{code}','Clint'); return n.role}})()")
        await tick(60)
        g = {'H': H, 'C': C, 'tick': tick, 'shot': shot, 'say': say, 'asyncio': asyncio}
        src = open(path).read(); exec('async def __scn(H, C, tick, shot, say, asyncio):\n' + '\n'.join('    ' + l for l in src.splitlines()), g)
        try: await g['__scn'](H, C, tick, shot, say, asyncio)
        finally:
            for e in errs[:8]: print(e)
            await b.close()
    srv.shutdown()
asyncio.run(main(sys.argv[1]))
