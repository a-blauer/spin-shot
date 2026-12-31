# coop_cap.py [LEVEL=32] : Captain Eightfinger on two machines: like coop_boss.py, and what each machine hears and which things fly on it (NOTES 594). A chapter boss (levels 2, 4, 7, 9, 12, 14, 17, 19, 22) on two machines: the same move at the same time, the marks in the same places, the body where the host has it and turned the same way; any errors (NOTES 558)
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
        ctx = await b.new_context(viewport={'width': 240, 'height': 135})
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
        LV0=int(sys.argv[1]) if len(sys.argv)>1 else 32
        for pg in (A,B): await pg.evaluate("(n)=>{window.__dmhHold=true;__metaOff();const M=__Meta;for(let k=1;k<=40;k++)M.clearLevel(k);M.setLevelPick(n);}",LV0)
        print('levels set',flush=True)
        for pg in (A,B): await pg.evaluate("async()=>{for(const q of ['sea1','sea2','seacap'])await __loadFolk(q);}")
        await A.evaluate("async()=>{await __dmh.net.host('Hosty');}"); await A.wait_for_timeout(600)
        code=await A.evaluate('__dmh.net.code'); print('code',code)
        await B.evaluate("async(c)=>{await __dmh.net.join(c,'Joiner');}",code); await B.wait_for_timeout(600)
        await A.evaluate("__beginRun()"); await A.evaluate("__sim(20)"); await B.wait_for_timeout(500); await B.evaluate("__beginRun()"); await B.wait_for_timeout(500)
        import sys
        LV=LV0
        await A.evaluate("(() => { const g=__dmh; g.godMode=true; g.phaseTimer=0; })()"); await B.evaluate("__dmh.godMode=true")
        async def both(n):
            for k in range(n): await A.evaluate('__sim(6)'); await B.evaluate('__sim(6)'); await B.wait_for_timeout(8)
        for pg in (A,B): await pg.evaluate("(()=>{const r=__dmh.renderer||(__dmh.R&&__dmh.R.renderer);if(r)r.render=()=>{};return !!r;})()")   # NORENDER: only the game is run, nothing is drawn
        await both(14)
        L=[A,B]
        async def two(n):
            for k in range(n):
                for pg in L: await pg.evaluate('__sim(4)')
                await B.wait_for_timeout(6)
        HOOK="""()=>{const H=__dmh.hazards;if(H.__h)return;H.__h=1;window.__mk=[];const m=H.marker.bind(H);H.marker=(at,dmg,r,delay,...q)=>{window.__mk.push([Math.round(at.x),Math.round(at.z),Math.round(r),+(+delay).toFixed(2),__dmh.boss&&__dmh.boss.act?__dmh.boss.act.n:'-']);return m(at,dmg,r,delay,...q);};}"""
        ST="""(()=>{const g=__dmh,E=g.boss;if(!E)return 'no boss';const X=E.puppet,q=Math.round;return {role:g.net.role,at:[q(E.pos.x),q(E.pos.y),q(E.pos.z)],yaw:X?+(((X.yaw3??X.yaw??0)*57.3)%360).toFixed(0):null,act:E.act?E.act.n:'-',t:E.act?+E.act.t.toFixed(2):0,ph:E.phase,hp:+(E.health/E.maxHealth).toFixed(2),dead:!!E.dead};})()"""
        GO="""(k)=>{const g=__dmh,D=g.descent,A=D.A(),q=A.bossAt||[0,0],P=g.player;P.god=true;const a=(window.__an=(window.__an??k*2.4)+0.035*(k?1:-1)),r=700+260*Math.sin(a*2.3),E=g.boss,c=E&&!E.dead?E.pos:{x:A.c[0]+q[0],z:A.c[1]+q[1]};let x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r;const h=g.phys.raycastDown(new __THREE.Vector3(x,P.pos.y+500,z),1800,true);P.pos.set(x,h?h.point.y+90:P.pos.y,z);P.vel.set(-Math.sin(a)*(k?1:-1)*700,0,Math.cos(a)*(k?1:-1)*700);P.health=P.maxHealth;P.dead=P.downed=false;}"""
        for pg in L: await pg.evaluate(HOOK)
        for pg in L: await pg.evaluate("()=>{const g=__dmh,a=g.audio,o=a.playAt.bind(a);window.__sd={};a.playAt=(n,...r)=>{if(/^S_Cap|^S_Mast|^S_Grate|^S_Ship|^S_Wave/.test(n))__sd[n]=(__sd[n]||0)+1;return o(n,...r);};const p=g.projectiles,sp=p.spawn.bind(p);window.__fl={};p.spawn=(c)=>{if(c&&/^Cap/.test(c.kind||''))__fl[c.kind+(c.ghost?' ghost':'')]=(__fl[c.kind+(c.ghost?' ghost':'')]||0)+1;return sp(c);};}")
        await A.evaluate("()=>{const g=__dmh,R=g.descent.rule;for(const E of g.enemies)E.dead=E.remove=true;R.fore(false);R.ropes(false);for(const K of R.buds||[])Object.defineProperty(K,'gone',{get:()=>true,set(){}});g.toSpawn=g.descent.stageN;g.hordeK=g.spawned=g.killed=g.toSpawn;}"); await two(20)
        for j,pg in enumerate(L): await pg.evaluate("()=>{const g=__dmh,D=g.descent,A=D.A(),q=A.bossAt||[0,0],P=g.player;const h=g.phys.raycastDown(new __THREE.Vector3(A.c[0]+q[0],(A.terrain?A.terrain.h(q[0],q[1]-700):0)+700,A.c[1]+q[1]-700),2000,true);P.pos.set(A.c[0]+q[0],h?h.point.y+90:P.pos.y,A.c[1]+q[1]-700);}")
        await two(3); print('spawn', await A.evaluate("(()=>{const D=__dmh.descent;for(const E of __dmh.enemies)E.dead=E.remove=true;%s;D.spawnBoss();return __dmh.boss?__dmh.boss.boss.name:'none';})()" % os.environ.get('PRE','')), flush=True)
        await two(40); W=int(os.environ.get('STEPS','170'))
        for act,hp in ((1,.95),(2,.55),(3,.25)):
            await A.evaluate("(h)=>{const E=__dmh.boss;window.__hp=h;if(E)E.health=E.maxHealth*h;}",hp)
            for pg in L: await pg.evaluate("()=>{window.__mk=[];}")
            far=[]; same=0; n=0; ya=[]; seen=set(); dif={}
            for i in range(W):
                for j,pg in enumerate(L): await pg.evaluate(GO,j)
                await A.evaluate("()=>{const E=__dmh.boss;if(E&&!E.dead)E.health=E.maxHealth*__hp;}"); await two(1)
                if i%5==0:
                    a=await A.evaluate(ST); b=await B.evaluate(ST)
                    if isinstance(a,dict) and isinstance(b,dict):
                        n+=1; far.append(round(math.hypot(a['at'][0]-b['at'][0],a['at'][2]-b['at'][2]))); seen.add(a['act']); ok=a['act']==b['act']; same+=ok; dif[(a['act'],b['act'])]=dif.get((a['act'],b['act']),0)+(not ok)
                        if a['yaw'] is not None and b['yaw'] is not None: d=abs(a['yaw']-b['yaw'])%360; ya.append(min(d,360-d))
                    elif i%50==0: print('  ',a,b,flush=True)
            await two(6); ma=await A.evaluate('__mk'); mb=await B.evaluate('__mk'); by={}
            for x,y,r,t,m in ma:
                d=min([math.hypot(x-q[0],y-q[1]) for q in mb if abs(q[2]-r)<60] or [9999]); by.setdefault(m,[]).append(d)
            sa=await A.evaluate('()=>{const s=__sd;__sd={};return s;}'); sb=await B.evaluate('()=>{const s=__sd;__sd={};return s;}'); fa=await A.evaluate('()=>{const s=__fl;__fl={};return s;}'); fb=await B.evaluate('()=>{const s=__fl;__fl={};return s;}'); print('   sounds, host/guest:', {k[2:]:f"{sa.get(k,0)}/{sb.get(k,0)}" for k in sorted(set(sa)|set(sb))}, '| things, host/guest:', fa, fb, flush=True); print(f'-- third {act}: moves', sorted(seen), f'| the same move in {same}/{n}', {f"{k[0]}/{k[1]}":v for k,v in dif.items() if v}, '| apart: middle', sorted(far)[len(far)//2] if far else None, 'most', max(far or [0]), '| turned differently by', sorted(ya)[len(ya)//2] if ya else None, 'most', max(ya or [0]), '| marks host', len(ma), 'guest', len(mb), {m:f"{sum(d<80 for d in v)}/{len(v)}" for m,v in by.items()}, flush=True)
        await A.evaluate("(()=>{const E=__dmh.boss;if(E)E.takeHit(1e9,E.pos,new __THREE.Vector3(0,1,0),false);})()"); await two(60)
        for pg in L: print('   ', json.dumps(await pg.evaluate(ST)), flush=True)
        for l in logs:
            if 'ERR_' not in l and '404' not in l and '403' not in l: print(l[:500])
        await b_.close()
asyncio.run(main())
