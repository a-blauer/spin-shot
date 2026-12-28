# coop_guns.py LEVEL "GUN" OUT.jpg N STEP : a gun used by one player and seen by the other, two pages in one browser. env DIST, WHO=B (the guest) or A (the host) shoots, AT="x,y,yaw", FOES="right,ahead;…"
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
    connect(id) { const c = new Conn(this, id); this.conns.set(id, c); c.out.postMessage({ t: 'conn', from: this.id }); setTimeout(() => { if (!c.acked) this.fire('error', { type: 'peer-unavailable' }); }, 1500); return c; }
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
        LV=int(sys.argv[1]) if len(sys.argv)>1 else 1
        await A.evaluate("(() => { const g=__dmh; g.godMode=true; g.phaseTimer=0; })()"); await B.evaluate("__dmh.godMode=true")
        async def both(n):
            for k in range(n): await A.evaluate('__sim(6)'); await B.evaluate('__sim(6)'); await B.wait_for_timeout(8)
        await both(14)
        from PIL import Image, ImageDraw
        import io, json as J
        GUN, OUT = sys.argv[2], sys.argv[3]; N, ST = int(sys.argv[4]), int(sys.argv[5]); WHO = os.environ.get('WHO', 'B'); S, O = (B, A) if WHO == 'B' else (A, B); FO = [[float(t) for t in q.split(',')] for q in os.environ.get('FOES', '0,700;20,800;-25,900;15,1000;0,1100').split(';')]
        for pg in (A, B): await pg.evaluate("()=>{const g=__dmh;g.net.pruneStale=()=>{};g.net.hostGone=()=>{g.net.lastHost=performance.now()};g.tip=()=>{};g.spawnTimer=1e9;g.toSpawn=0;g.pickSpawn=()=>null;const h=document.getElementById('hud');if(h)h.style.visibility='hidden';for(const c of document.querySelectorAll('canvas'))if(c!==document.querySelector('canvas'))c.style.visibility='hidden';}")
        await A.evaluate("()=>{for(const E of __dmh.enemies)E.dead=E.remove=true;}"); await both(6)
        AT = [float(t) for t in os.environ.get('AT', '650,-3500,3.14').split(',')]
        PUT = "([x,y,yaw,r,u,f,ty])=>{const g=__dmh,P=g.player,A=g.descent.A(),V=__THREE.Vector3,fw=new V(-Math.sin(yaw),0,-Math.cos(yaw)),rt=new V(Math.cos(yaw),0,-Math.sin(yaw)),at=new V(A.c[0]+x,0,A.c[1]+y).addScaledVector(rt,r).addScaledVector(fw,f);const h=g.phys.raycastDown(new V(at.x,3000,at.z),6000,true);P.pos.set(at.x,(h?h.point.y:0)+92+u,at.z);P.vel.set(0,0,0);P.yaw=ty===undefined?yaw:ty;P.pitch=0;return [P.pos.x,P.pos.y,P.pos.z];}"
        for pg in (A, B): await pg.evaluate("()=>{const g=__dmh;window.__rr=g.render.bind(g);g.render=()=>{};}")
        home = await S.evaluate(PUT, [AT[0], AT[1], AT[2], 0, 0, 0]); await O.evaluate(PUT, [AT[0], AT[1], AT[2], -620, 0, 560, AT[2] - 1.5708]); await both(6)
        await S.evaluate("(gun)=>{const g=__dmh,P=g.player,i=g.data.weapons.findIndex(w=>w.name===gun);for(const q of P.weapons)q.def=-1;P.active=0;P.weapons[0].def=i;P.weapons[0].tier=0;P.recompute();P.refillAll();g.vm.setWeapon(i,0,true);}", GUN)
        await A.evaluate("([h,yaw,fo])=>{const g=__dmh,V=__THREE.Vector3,fw=new V(-Math.sin(yaw),0,-Math.cos(yaw)),rt=new V(Math.cos(yaw),0,-Math.sin(yaw)),i=g.data.enemies.findIndex(q=>q.name==='Sporeling');window.__L=fo.map(([a,b])=>{const E=g.spawnEnemy(i,new V(h[0],h[1],h[2]).addScaledVector(rt,a).addScaledVector(fw,b),false,-1,1,1,0,false);E.maxHealth=E.health=1e4;E.__at=[E.pos.x,E.pos.z];return E;});}", [home, AT[2], FO])
        for k in range(26):
            await A.evaluate("()=>{for(let k=0;k<6;k++){for(const E of __L){E.pos.x=E.__at[0];E.pos.z=E.__at[1];}__sim(1,()=>({}));}}"); await B.evaluate('__sim(6)'); await B.wait_for_timeout(8)
        print('foes: host', await A.evaluate("__L.map(E=>Math.round(E.health))"), 'guest sees', await B.evaluate("__dmh.enemies.filter(E=>!E.dead).length"))
        await S.evaluate("()=>{const g=__dmh,P=g.player,E=g.enemies.filter(e=>!e.dead).sort((a,b)=>a.pos.distanceTo(P.pos)-b.pos.distanceTo(P.pos))[0],d=E.pos.clone().sub(P.eye());P.yaw=Math.atan2(-d.x,-d.z);P.pitch=Math.atan2(d.y,Math.hypot(d.x,d.z));window.__k=0;}")
        ims = []; INP = "(n)=>{const g=__dmh,P=g.player,W=g.data.weapons[P.weapons[0].def];for(let k=0;k<n;k++){const f=window.__k===0||W.auto;__sim(1,()=>({fire:f,firePressed:window.__k===0?1:0}));window.__k++;}}"
        SEEN = "()=>__dmh.projectiles.list.map(p=>[p.kind,p.ghost?1:0,Math.round(p.pos.x),Math.round(p.pos.y),Math.round(p.pos.z),p.gh?p.gh.ph:p.gb?p.gb.ph:-1].join(' '))"
        for q in range(N):
            for k in range(ST):
                if os.environ.get('PIN'): await A.evaluate('()=>{for(const E of __L)if(!E.dead){E.pos.x=E.__at[0];E.pos.z=E.__at[1];}}')
                await S.evaluate(INP, 1); await O.evaluate('__sim(1)'); await O.wait_for_timeout(4)
            await O.wait_for_timeout(20); await O.evaluate('()=>{__rr(0.016);}'); ims.append(Image.open(io.BytesIO(await O.screenshot(type='jpeg', quality=88))).convert('RGB')); print(q * ST + ST, 'other sees', await O.evaluate(SEEN), 'host foes', await A.evaluate("__L.map(E=>[Math.round(E.health),'s'+Math.round(E.shield||0),'a'+(E.affixes|0)+'i'+(E.innate|0),E.elite?'elite':'',Math.round(E.pos.x),Math.round(E.pos.z)].join(' '))") if q % 3 == 0 else '', '\n      shooter:', await S.evaluate("()=>[__dmh.projectiles.list.map(p=>p.bm?['bm',p.bm.h,p.bm.ph,p.bm.n,p.bm.E?p.bm.E.id:'-',Math.round(p.pos.x),Math.round(p.pos.z)].join(' '):p.wh?['wh',p.wh.ph,p.wh.L.length].join(' '):p.kind),__dmh.enemies.filter(E=>!E.dead).map(E=>[E.id,Math.round(E.health),+(E.emerge||0).toFixed(1),Math.round(E.pos.x),Math.round(E.pos.z)].join(' '))]") if os.environ.get('MORE') else '', flush=True)
        CW = 480; CH = CW * ims[0].height // ims[0].width; CO = 5; R = Image.new('RGB', (CO * (CW + 2), (CH + 2) * -(-N // CO)))
        for q, im in enumerate(ims): im = im.resize((CW, CH), Image.LANCZOS); ImageDraw.Draw(im).text((4, 3), f'{GUN} {q * ST + ST}', fill=(255, 230, 120)); R.paste(im, ((q % CO) * (CW + 2), (q // CO) * (CH + 2)))
        R.save(OUT, quality=88)
        for l in logs[:8]: print(l[:400])
        await b.close()
asyncio.run(main())
