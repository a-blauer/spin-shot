# coop_boom.py LEVEL : what a teammate's hands hold on your screen while he fires (env GUN='Come-Back Kid' AT=x,y N GAP) -> /tmp/w33/coop_boom.jpg (NOTES 562)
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
        for pg in L: await pg.evaluate("()=>{const g=__dmh;g.phase='Round';for(const E of g.enemies)E.dead=E.remove=true;g.descent.spawnTimer=1e9;}")
        BX, BY = [float(q) for q in os.environ.get('AT', '0,-9000').split(',')]
        PUT = "([x,y,yaw])=>{const g=__dmh,D=g.descent,A=D.A(),P=g.player,V=__THREE.Vector3;const z=(A.terrain?A.terrain.h(x,y):0);const h=g.phys.raycastDown(new V(A.c[0]+x,z+400,A.c[1]+y),900,true);P.pos.set(A.c[0]+x,(h?h.point.y:z)+92,A.c[1]+y);P.vel.set(0,0,0);P.yaw=yaw;P.pitch=0;P.god=true;}"
        await B.evaluate("(n)=>{const P=__dmh.player,D=__DATA.weapons;P.weapons.forEach((q)=>{q.def=-1;q.mods=[];});P.active=0;P.giveWeapon(D.findIndex((w)=>w.name===n));P.switchTo(0);P.recompute();}", os.environ.get('GUN', 'Come-Back Kid'))
        await A.evaluate(PUT, [BX - 170, BY + 210, 0]); await B.evaluate(PUT, [BX, BY, math.pi]); await two(40)
        await A.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important}')
        SHOT = """()=>{const g=__dmh,P=g.player,r=g.renderer,Q=[...g.net.ghosts.values()][0];const dx=Q.pos.x-P.pos.x,dz=Q.pos.z-P.pos.z;P.yaw=Math.atan2(-dx,-dz);P.pitch=-0.12;P.updateCamera(0.016);if(g.vm&&g.vm.scene)g.vm.scene.visible=false;const no=r.render;r.render=r.__own;try{g.render();}finally{r.render=no;}const H=Q.char&&Q.char.userData.rig&&Q.char.userData.rig.held,o=H&&H.model.getObjectByName('A_mag'),t=H&&H.model.getObjectByName('A_twin');return {gun:g.data.weapons[Q.wdef]&&g.data.weapons[Q.wdef].name,right:o&&o.visible,left:t&&t.visible,out:Q.pairT||null,air:g.projectiles.list.filter(p=>p.gb).length};}"""
        T = []
        for k in range(int(os.environ.get('N', 12))):
            await B.evaluate("(f)=>{for(let i=0;i<3;i++)__sim(1,()=>({fire:f,firePressed:f&&i===0?1:0}));}", k in (1, 2, 3)); await A.evaluate('__sim(3)'); await B.wait_for_timeout(12)
            st = await A.evaluate(SHOT); im = Image.open(io.BytesIO(await A.screenshot(type='jpeg', quality=90))).convert('RGB'); ImageDraw.Draw(im).text((6, 4), json.dumps(st), fill=(255, 255, 0)); T.append(im); print(k, st, flush=True); await two(int(os.environ.get('GAP', 1)))
        w, h = T[0].size; c = 3; S = Image.new('RGB', (w * c, h * ((len(T) + c - 1) // c)))
        for k, im in enumerate(T): S.paste(im, (k % c * w, k // c * h))
        S.save('/tmp/w33/coop_boom.jpg', quality=86)
        for l in logs:
            if 'ERR_' not in l and '404' not in l and '403' not in l: print(l[:500])
        await b_.close()
asyncio.run(main())
