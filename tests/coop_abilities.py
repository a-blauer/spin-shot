# coop_ab.py DIST OUTDIR 'JSON [[name, class, js on A, seconds, [camera x, dist, height] on B], ...]' : what a partner sees of an ability
import asyncio, os, random, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
PORT = random.randint(41000, 59000); DIST, OUT, JOBS = sys.argv[1], sys.argv[2], json.loads(sys.argv[3]); os.makedirs(OUT, exist_ok=True); LV = int(os.environ.get('LV', '1'))
class QQ(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
MOCK = r'''
(() => {
  // stand-in for PeerJS: peers find each other over BroadcastChannels
  class Conn { constructor(owner, other) { this.owner = owner; this.peer = other; this.open = false; this.h = {}; this.out = new BroadcastChannel('peer-' + other); }
    on(e, f) { (this.h[e] = this.h[e] || []).push(f); } fire(e, a) { (this.h[e] || []).forEach((f) => f(a)); }
    send(m) { this.out.postMessage({ t: 'data', from: this.owner.id, m: JSON.parse(JSON.stringify(m)) }); } close() { this.open = false; this.out.postMessage({ t: 'close', from: this.owner.id }); } }
  class FakePeer {
    constructor(a) { this.id = typeof a === 'string' ? a : 'c' + Math.random().toString(36).slice(2, 9); this.h = {}; this.conns = new Map(); this.bc = new BroadcastChannel('peer-' + this.id);
      this.bc.onmessage = (e) => { const d = e.data;
        if (d.t === 'conn') { const c = new Conn(this, d.from); this.conns.set(d.from, c); this.fire('connection', c); c.out.postMessage({ t: 'ack', from: this.id }); setTimeout(() => { c.open = true; c.fire('open'); }, 10); }
        else if (d.t === 'ack') { const c = this.conns.get(d.from); if (c) { c.open = true; c.acked = true; c.fire('open'); } }
        else if (d.t === 'data') { const c = this.conns.get(d.from); if (c) c.fire('data', d.m); }
        else if (d.t === 'close') { const c = this.conns.get(d.from); if (c) { c.open = false; c.fire('close'); } } };
      setTimeout(() => this.fire('open', this.id), 20); }
    on(e, f) { (this.h[e] = this.h[e] || []).push(f); } fire(e, a) { (this.h[e] || []).forEach((f) => f(a)); }
    connect(id) { const c = new Conn(this, id); this.conns.set(id, c); c.out.postMessage({ t: 'conn', from: this.id }); setTimeout(() => { if (!c.acked) this.fire('error', { type: 'peer-unavailable' }); }, 1500); return c; }
    destroy() { for (const c of this.conns.values()) c.close(); this.bc.close(); } reconnect() {}
  }
  window.__PeerCtor = FakePeer;
})();
'''

async def main():
    threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(QQ, directory=DIST)).serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 1100, 'height': 660}); await ctx.add_init_script(MOCK); logs = []; pages = []
        for i in range(2):
            pg = await ctx.new_page(); pg.set_default_timeout(240000)
            pg.on('pageerror', lambda e, i=i: logs.append(f'[pageerror {i}] {e} {(e.stack or "")[:400]}')); pg.on('console', lambda m, i=i: logs.append(f'[{m.type} {i}] {m.text[:300]}') if m.type == 'error' and '404' not in m.text and 'ERR_' not in m.text else None)
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=180000); pages.append(pg)
        A, B = pages
        for pg in (A, B): await pg.evaluate("(n)=>{window.__dmhHold=true;__metaOff();const M=__Meta;for(let k=1;k<=24;k++)M.clearLevel(k);M.setLevelPick(n);}", LV)
        await A.evaluate("async()=>{await __dmh.net.host('Hosty');}"); await A.wait_for_timeout(600); code = await A.evaluate('__dmh.net.code')
        await B.evaluate("async(c)=>{await __dmh.net.join(c,'Joiner');}", code); await B.wait_for_timeout(600)
        await A.evaluate("__beginRun()"); await A.evaluate("__sim(20)"); await B.wait_for_timeout(500); await B.evaluate("__beginRun()"); await B.wait_for_timeout(500)
        for pg in (A, B): await pg.evaluate("(()=>{const g=__dmh;g.godMode=true;g.phaseTimer=0;const r=g.renderer||(g.R&&g.R.renderer);if(r){g.__rr=r.render.bind(r);r.render=()=>{};g.__on=(v)=>{r.render=v?g.__rr:()=>{};};}g.pickSpawn=()=>null;g.toSpawn=1e6;for(const E of g.enemies)E.dead=E.remove=true;})()")
        await A.evaluate("()=>{const P=__dmh.player;window.A0=P.pos.clone();}")
        async def both(n):
            for k in range(n):
                await A.evaluate("()=>{const P=__dmh.player;P.pos.x=A0.x;P.pos.z=A0.z;P.vel.x=P.vel.z=0;P.yaw=0;P.pitch=0;__sim(3,{})}"); await B.evaluate("()=>__sim(3,{})"); await B.wait_for_timeout(6)
        await both(20)
        await B.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important}')
        for name, cls, js, sec, cam, *bj in JOBS:
            if cls: await A.evaluate("(c)=>{const P=__dmh.player;P.setClass(c);}", cls)
            await both(4); r = await A.evaluate("()=>{const g=__dmh,P=g.player,X=P.spells;" + js + "}"); await both(int(sec * 20))
            q = await B.evaluate("""([a,d,h,lx,ly])=>{const g=__dmh,P=g.player,G=[...g.net.ghosts.values()][0];if(!G||!G.group)return 'no ghost';""" + (bj[0] if bj else '') + """;const p=G.group.position,x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d;P.pos.set(x,p.y+h,z);P.vel.set(0,0,0);const c=g.camera;g.__on(true);if(g.vm&&g.vm.root)g.vm.root.visible=false;const t=[p.x+(lx||0),p.y+(ly??90),p.z];P.yaw=Math.atan2(-(t[0]-x),-(t[2]-z));P.pitch=Math.atan2(t[1]-(p.y+h+60),d);P.updateCamera(0.016);const u=g.vm&&g.vm.root;g.render();g.__on(false);return [g.scene.children.filter(o=>o.userData.mirror).length,G.stOn,G.tcOn];}""", cam)
            await B.screenshot(path=f'{OUT}/{name}.jpg', type='jpeg', quality=88); print(name, r, q, flush=True)
        print('\n'.join(logs[:8])); await b.close()
asyncio.run(main())
