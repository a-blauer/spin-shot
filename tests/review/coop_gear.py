# coop_gear.py LEVEL OUT.jpg [CLASS engineer] : what a class carries on its body, as a teammate sees it, from all sides (two pages in one browser). env DIST, AT="x,y,yaw", DIST_FAR (how far off), ANG (angles, 0 in front), JS (run on the one who is looked at), RUN frames before the first, FOE=1
# coop_cc.py : what a teammate's ability does to the creatures beside harm (stun, pull, the Sniper's row, a decoy) reaches the host, whose creatures they are
# two pages in one context, a BroadcastChannel-backed mock of the artifact `room` capability
import asyncio, os, random
PORT=random.randint(20000,40000)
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
    connect(id) { const c = new Conn(this, id); this.conns.set(id, c); c.out.postMessage({ t: 'conn', from: this.id }); setTimeout(() => { if (!c.acked) this.fire('error', { type: 'peer-unavailable' }); }, 20000); return c; }
    destroy() { for (const c of this.conns.values()) c.close(); this.bc.close(); } reconnect() {}
  }
  window.__PeerCtor = FakePeer;
})();
'''
async def main():
    shot.serve() if False else __import__('threading').Thread(target=__import__('http.server').server.ThreadingHTTPServer(('127.0.0.1',PORT),__import__('functools').partial(QQ,directory=os.environ.get('DIST','/tmp/w33/dist'))).serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': int(os.environ.get('W',800)), 'height': int(os.environ.get('H',450))})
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
        LV=int(sys.argv[1]); OUT=sys.argv[2]; CLS=sys.argv[3] if len(sys.argv)>3 else 'engineer'
        await A.evaluate("(() => { const g=__dmh; g.godMode=true; g.phaseTimer=0; })()"); await B.evaluate("__dmh.godMode=true")
        async def both(n):
            for k in range(n): await A.evaluate('__sim(3)'); await B.evaluate('__sim(3)'); await B.wait_for_timeout(8)
        await both(24)
        from PIL import Image, ImageDraw
        import io
        for pg in (A, B): await pg.evaluate("()=>{const g=__dmh;g.net.pruneStale=()=>{};g.net.hostGone=()=>{g.net.lastHost=performance.now()};g.tip=()=>{};g.spawnTimer=1e9;g.toSpawn=0;g.pickSpawn=()=>null;const h=document.getElementById('hud');if(h)h.style.visibility='hidden';window.__rr=g.render.bind(g);g.render=()=>{};}")
        await A.evaluate("()=>{for(const E of __dmh.enemies)E.dead=E.remove=true;}"); await both(6)
        AT = [float(t) for t in os.environ['AT'].split(',')] if os.environ.get('AT') else None; FAR = float(os.environ.get('FAR', 330)); ANG = [float(t) for t in os.environ.get('ANG', '20,75,130,180,235,310').split(',')]
        PUT = "([x,y,yaw])=>{const g=__dmh,P=g.player,A=g.descent.A();const at=[A.c[0]+x,A.c[1]+y],V=__THREE.Vector3,h=g.phys.raycastDown(new V(at[0],3000,at[1]),6000,true);P.pos.set(at[0],(h?h.point.y:0)+92,at[1]);P.vel.set(0,0,0);P.yaw=yaw;P.pitch=0;return [P.pos.x,P.pos.y,P.pos.z];}"
        home = await A.evaluate(PUT, AT) if AT else await A.evaluate('()=>{const P=__dmh.player;P.pitch=0;return [P.pos.x,P.pos.y,P.pos.z];}'); AT = AT or [0, 0, await A.evaluate('__dmh.player.yaw')]
        await A.evaluate("([c,js])=>{const g=__dmh,P=g.player;P.setClass(c);if(c==='engineer'){P.spells.add('tesla',0);P.spells.cd.tesla=0;P.abilityCd=0;P.useAbility();P.spells.cast(0);}if(js)eval(js);}", [CLS, os.environ.get('JS', '')])
        SEE = "([h,yaw,a,d,up])=>{const g=__dmh,P=g.player,V=__THREE.Vector3,w=yaw+a*Math.PI/180;P.pos.set(h[0]-Math.sin(w)*d,h[1]+up,h[2]-Math.cos(w)*d);P.vel.set(0,0,0);P.yaw=w+Math.PI;P.pitch=-0.02;g.vm.hidden=true;}"
        if os.environ.get('FOE'): await A.evaluate("([h,yaw])=>{const g=__dmh,V=__THREE.Vector3,fw=new V(-Math.sin(yaw),0,-Math.cos(yaw)),rt=new V(Math.cos(yaw),0,-Math.sin(yaw)),i=(g.map&&g.map.enemies||[0])[0];window.__L=[[-150,420],[60,520],[240,470]].map(([a,b])=>{const E=g.spawnEnemy(i,new V(h[0],h[1],h[2]).addScaledVector(rt,a).addScaledVector(fw,b),false,-1,1,1,0,true);E.maxHealth=E.health=1e6;E.emerge=0;E.baseSpeed=0;return E;});}", [home, AT[2]])
        for k in range(int(os.environ.get('RUN', 26))): await A.evaluate('__sim(3)'); await B.evaluate(SEE, [home, AT[2], ANG[0], FAR, 0]); await B.evaluate('__sim(3)'); await B.wait_for_timeout(8)
        ims = []
        for a in ANG:
            for k in range(int(os.environ.get('GAP', 2))): await A.evaluate('__sim(1)'); await B.evaluate(SEE, [home, AT[2], a, FAR, 0]); await B.evaluate('__sim(1)'); await B.wait_for_timeout(8)
            await B.evaluate(SEE, [home, AT[2], a, FAR, 0]); await B.evaluate('()=>{const P=__dmh.player;P.updateCamera&&P.updateCamera(0.001);__rr(0.016);}'); await B.wait_for_timeout(30); im = Image.open(io.BytesIO(await B.screenshot(type='jpeg', quality=90))).convert('RGB'); ImageDraw.Draw(im).text((4, 3), f'{a:.0f}', fill=(255, 230, 120)); ims.append(im)
        print(await B.evaluate("()=>{const G=[...__dmh.net.ghosts.values()][0];if(!G||!G.arms)return 'no arms';G.group.updateMatrixWorld(true);const q=[];for(const a of G.arms.L)if(a){const A=a.userData.arm,o=A.ball||A.tur.barrel,p=o.getWorldPosition(new __THREE.Vector3()).sub(G.pos),s=Math.sin(G.yaw),c=Math.cos(G.yaw);q.push([A.kind,'x '+Math.round(-c*p.x+s*p.z),'y '+Math.round(p.y+95),'z '+Math.round(-s*p.x-c*p.z)]);}return q;}"))
        CW = int(os.environ.get('CW', 520)); CR = float(os.environ.get('CROP', 0.62)); w, h = ims[0].size; bx = (int(w * (0.5 - CR / 2)), int(h * 0.02), int(w * (0.5 + CR / 2)), int(h * 0.98)); ims = [im.crop(bx) for im in ims]; CH = CW * ims[0].height // ims[0].width; CO = 3; R = Image.new('RGB', (CO * (CW + 3), (CH + 3) * -(-len(ims) // CO)))
        for q, im in enumerate(ims): R.paste(im.resize((CW, CH), Image.LANCZOS), ((q % CO) * (CW + 3), (q // CO) * (CH + 3)))
        R.save(OUT, quality=88)
        for l in logs[:8]: print(l[:400])
        await b.close()
asyncio.run(main())
