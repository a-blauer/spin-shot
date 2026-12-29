# coop_beh.py LEVEL : a Behemoth (levels 5, 10, 15, 20) on two machines: is every mark on the floor in the same place on both, act by act; are there errors; is one who comes in late with it (NOTES 555)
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
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 240, 'height': 135})
        await ctx.add_init_script(MOCK)
        logs = []
        pages = []
        for i in range(3):
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e, i=i: logs.append(f'[pageerror {i}] {e} {(e.stack or "")[:400]}'))
            pg.on('console', lambda m, i=i: logs.append(f'[{m.type} {i}] {m.text}') if m.type == 'error' else None)
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test')
            await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=180000)
            pages.append(pg)
        print('loaded',flush=True)
        A, B, C = pages
        import sys
        LV0=int(sys.argv[1]) if len(sys.argv)>1 else 1
        for pg in (A,B,C): await pg.evaluate("(n)=>{window.__dmhHold=true;__metaOff();const M=__Meta;for(let k=1;k<=24;k++)M.clearLevel(k);M.setLevelPick(n);}",LV0)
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
        for pg in (A,B): await pg.evaluate("(()=>{const r=__dmh.renderer||(__dmh.R&&__dmh.R.renderer);if(r)r.render=()=>{};return !!r;})()")   # NORENDER: only the game is run, nothing is drawn
        await both(14)
        HOOK="""()=>{const F=__dmh.descent.raid;if(!F||F.__h)return;F.__h=1;window.__mk=[];const m=F.mark.bind(F);F.mark=(k,x,y,o)=>{const M=F.mv.length?F.mv[F.mv.length-1].k:'-';window.__mk.push([k,Math.round(x),Math.round(y),Math.round(o.r),window.__in||M]);return m(k,x,y,o);};const b=F.begin1.bind(F);F.begin1=(k,...r)=>{window.__in=k;const q=b(k,...r);window.__in='';return q;};for(const n of Object.getOwnPropertyNames(Object.getPrototypeOf(F)).concat(Object.getOwnPropertyNames(Object.getPrototypeOf(Object.getPrototypeOf(F)))))if(/^m_[a-z]+$/.test(n)&&typeof F[n]==='function'){const f=F[n];F[n]=function(M,dt){const w=window.__in;window.__in=n;try{return f.call(this,M,dt);}finally{window.__in=w;}};}}"""
        ST="""(()=>{const g=__dmh,R=g.descent.raid;if(!R)return 'no fight';const E=g.boss,q=Math.round,B=R.U?R.U[0]:R.B||(R.lv?{x:R.nk()[0],y:R.nk()[1],a:R.nk()[2]}:{x:0,y:0,a:0});return {role:g.net.role,ph:R.ph,act:R.act,at:[q(B.x),q(B.y),+(B.a||0).toFixed(2)],mv:R.mv.map(m=>m.k.slice(2)+m.t.toFixed(1)).join(','),hp:E?+(E.health/E.maxHealth).toFixed(2):null,n:(window.__mk||[]).length};})()"""
        L=[A,B]
        async def two(n):
            for k in range(n):
                for pg in L: await pg.evaluate('__sim(4)')
                await B.wait_for_timeout(6)
        async def say(t):
            print('--', t, flush=True)
            for pg in L: print('   ', json.dumps(await pg.evaluate(ST)), flush=True)
        await A.evaluate("()=>{const P=__dmh.player;P.god=true;}")
        MOVE="""(k)=>{const g=__dmh,P=g.player,F=g.descent.raid;if(!F)return;const c=F.w(0,0,0),a=(window.__an=(window.__an??k*2.4)+0.05*(k?1:-1)),r=1500+300*Math.sin(a*3);const p=F.w(Math.cos(a)*r,Math.sin(a)*r,0);P.pos.x=p.x;P.pos.z=p.z;P.vel.set(-Math.sin(a)*(k?1:-1)*760,0,Math.cos(a)*(k?1:-1)*760);P.health=P.maxHealth;P.dead=P.downed=false;}"""
        for pg in L: await pg.evaluate(HOOK)
        for i in range(130):
            await two(4); 
            if (await A.evaluate("__dmh.descent.raid&&__dmh.descent.raid.ph"))==1: break
        await say('the fight begins'); W=int(os.environ.get('STEPS','150'))
        for act,hp in ((1,.95),(2,.55),(3,.25)):
            await A.evaluate("(h)=>{const R=__dmh.descent.raid,E=__dmh.boss;window.__hp=h;E.health=E.maxHealth*h;}",hp)
            for pg in L: await pg.evaluate("()=>{window.__mk=[];}")
            far=[]
            for i in range(W):
                for j,pg in enumerate(L): await pg.evaluate(MOVE,j)
                await A.evaluate("()=>{const E=__dmh.boss;if(E&&!E.dead)E.health=E.maxHealth*__hp;}"); await two(1)
                if i%10==0:
                    a=await A.evaluate(ST); b=await B.evaluate(ST)
                    if isinstance(a,dict) and isinstance(b,dict): far.append(round(math.hypot(a['at'][0]-b['at'][0],a['at'][1]-b['at'][1])))
            await two(6); ma=await A.evaluate('__mk'); mb=await B.evaluate('__mk'); by={}
            for k,x,y,r,m in ma:
                d=min([math.hypot(x-q[1],y-q[2]) for q in mb if q[0]==k and abs(q[3]-r)<60] or [9999]); by.setdefault(m,[]).append(d)
            await say(f'act {act}'); print('   marks host',len(ma),'guest',len(mb),'| how far each of the host\'s is from one of the guest\'s:', {m:f"{sum(d<80 for d in v)}/{len(v)}" for m,v in by.items()}, '| the body apart', far, flush=True)
        await C.evaluate("async(c)=>{await __dmh.net.join(c,'Late');}",code); await C.wait_for_timeout(700); await C.evaluate("__beginRun()"); await C.wait_for_timeout(400); await C.evaluate("__dmh.godMode=true"); L.append(C); await two(70); await say('a third one has come in')
        await A.evaluate("(()=>{const E=__dmh.boss;E.takeHit(1e9,E.pos,new __THREE.Vector3(0,1,0),false);})()"); await two(60); await say('dead')
        for l in logs:
            if 'ERR_' not in l and '404' not in l and '403' not in l: print(l[:500])
        await b.close()
asyncio.run(main())
