# coop_jaws.py 25 : level 25 on two machines: the guest goes over the edge; does the host see the dragon bring him back (env OUTAT EYE N) -> /tmp/w33/coop_jaws.jpg (NOTES 562)
# two pages in one context, a BroadcastChannel-backed mock of the artifact `room` capability
import asyncio, os, random, json, math
PORT=random.randint(41000,59000)
from playwright.async_api import async_playwright
import sys as _s; _s.path.insert(0,'/home/claude/dmh-test')
import shot, http.server
class QQ(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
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
    shot.serve() if False else __import__('threading').Thread(target=__import__('http.server').server.ThreadingHTTPServer(('127.0.0.1',PORT),__import__('functools').partial(QQ,directory=os.environ.get('DIST','/tmp/fldist'))).serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b_ = b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 600, 'height': 340})
        await ctx.add_init_script(MOCK)
        logs = []
        pages = []
        for i in range(2):
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e, i=i: logs.append(f'[pageerror {i}] {e} {(e.stack or "")[:400]}'))
            pg.on('console', lambda m, i=i: logs.append(f'[{m.type} {i}] {m.text}') if m.type == 'error' else None)
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test')
            await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=180000)
            pages.append(pg)
        print('loaded',flush=True)
        A, B = pages
        import sys
        LV0=int(sys.argv[1]) if len(sys.argv)>1 else 1
        for pg in (A,B): await pg.evaluate("(n)=>{window.__dmhHold=true;__metaOff();const M=__Meta;for(let k=1;k<=24;k++)M.clearLevel(k);M.setLevelPick(n);}",LV0)
        print('levels set',flush=True)
        await A.evaluate("async()=>{await __dmh.net.host('Hosty');}"); await A.wait_for_timeout(600)
        code=await A.evaluate('__dmh.net.code'); print('code',code)
        await B.evaluate("async(c)=>{await __dmh.net.join(c,'Joiner');}",code); await B.wait_for_timeout(600)
        await A.evaluate("__beginRun()"); await A.evaluate("__sim(20)"); await B.wait_for_timeout(500); await B.evaluate("__beginRun()"); await B.wait_for_timeout(500)
        import sys
        LV=int(sys.argv[1]) if len(sys.argv)>1 else 1
        await A.evaluate("(() => { const g=__dmh; g.godMode=true; g.phaseTimer=0; })()"); await B.evaluate("__dmh.godMode=true")
        async def both(n):
            for k in range(n): await A.evaluate('__sim(6)'); await B.evaluate('__sim(6)'); await B.wait_for_timeout(8)
        for pg in (A,B): await pg.evaluate("(()=>{const r=__dmh.renderer||(__dmh.R&&__dmh.R.renderer);if(r){r.__own=r.render;r.render=()=>{};}return !!r;})()")   # NORENDER: only the game is run, nothing is drawn
        await both(14)
        L=[A,B]
        async def two(n):
            for k in range(n):
                for pg in L: await pg.evaluate('__sim(4)')
                await B.wait_for_timeout(6)
        from PIL import Image, ImageDraw
        import io
        X, Y = [float(q) for q in os.environ.get('OUTAT', '6000,0').split(',')]; AX, AY, YAW, PIT = [float(q) for q in os.environ.get('EYE', '3300,-300,1.75,0.25').split(',')]
        PUT = "([x,y])=>{const g=__dmh,D=g.descent,A=D.A(),P=g.player;P.pos.set(A.c[0]+x,(A.terrain?A.terrain.h(x,y):0)+92,A.c[1]+y);P.vel.set(0,0,0);P.god=true;}"
        for pg in L: await pg.evaluate("()=>{const g=__dmh;g.phase='Round';for(const E of g.enemies)E.dead=E.remove=true;const D=g.descent;D.spawnTimer=1e9;}")
        await A.evaluate(PUT, [AX, AY]); await B.evaluate(PUT, [AX + 300, AY + 200]); await two(30)
        SHOT = """([yaw,pit])=>{const g=__dmh,P=g.player,r=g.renderer;{const Q=[...g.net.ghosts.values()][0].pos,dx=Q.x-P.pos.x,dy=Q.y-P.pos.y-60,dz=Q.z-P.pos.z;P.yaw=Math.atan2(-dx,-dz)+yaw;P.pitch=Math.max(-0.5,Math.min(0.9,Math.atan2(dy,Math.hypot(dx,dz))+pit));}P.updateCamera(0.016);const no=r.render;r.render=r.__own;try{g.render();}finally{r.render=no;}const R=g.descent.rule,H=[...g.net.ghosts.values()][0],q=(p)=>p&&[Math.round(p.x-g.descent.A().c[0]),Math.round(p.y),Math.round(p.z-g.descent.A().c[1])];return {friend:q(H&&H.pos),dragon:q(R.dr&&R.dr.pos),pal:R.pal?+R.pal.t.toFixed(2):null};}"""
        await A.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important}')
        await B.evaluate(PUT, [X, Y]); T = []
        for k in range(int(os.environ.get('N', 12))):
            await two(3); st = await A.evaluate(SHOT, [YAW, PIT]); b = await B.evaluate("()=>{const R=__dmh.descent.rule,F=R.lift;return F?+F.t.toFixed(2):null}"); im = Image.open(io.BytesIO(await A.screenshot(type='jpeg', quality=90))).convert('RGB'); ImageDraw.Draw(im).text((6, 4), json.dumps([st, 'guest lift', b]), fill=(255, 255, 0)); T.append(im); print(k, st, b, flush=True)
        w, h = T[0].size; c = 3; S = Image.new('RGB', (w * c, h * ((len(T) + c - 1) // c)))
        for k, im in enumerate(T): S.paste(im, (k % c * w, k // c * h))
        S.save('/tmp/w33/coop_jaws.jpg', quality=86)
        for l in logs:
            if 'ERR_' not in l and '404' not in l and '403' not in l: print(l[:500])
        await b_.close()
asyncio.run(main())
