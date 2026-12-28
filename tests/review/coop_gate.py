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
    shot.serve() if False else __import__('threading').Thread(target=__import__('http.server').server.ThreadingHTTPServer(('127.0.0.1',PORT),__import__('functools').partial(QQ,directory='/tmp/w33/dist')).serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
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
        info="""(() => { const g=__dmh,R=g.descent.rule,q=(v)=>Math.round(v); return JSON.stringify([g.net.role,g.descent.level.name,'fr '+(R.fr||0).toFixed(2),'k '+R.k,'at '+q(R.s||0),'v '+q(R.v||0),R.batter?'batter':'',R.panel()&&R.panel().text+' '+R.panel().prog,'alive '+g.enemies.filter(e=>!e.dead).length,'pays '+g.descent.beats.pays,'cleared '+g.descent.cleared,g.descent.beats.on?'piece':'',R.dbg?R.dbg():'']); })()"""
        async def say(t): print(t, await A.evaluate(info), '\n   ', await B.evaluate(info), flush=True)
        await A.evaluate("(async()=>{const g=__dmh,D=g.descent,R=D.rule;await __loadBoss('B_Gatekeeper');g.pickSpawn=()=>null;for(const E of g.enemies)E.dead=E.remove=true;g.killed=g.spawned=g.toSpawn;R.dropWall(true);D.beats.ended=true;D.beats.phase=2;const P=g.player,A=D.A();P.pos.set(A.c[0]+200,A.terrain.h(200,4700)+95,A.c[1]+4700);D.spawnBoss();})()"); await B.evaluate("(async()=>{await __loadBoss('B_Gatekeeper');const g=__dmh,P=g.player,A=g.descent.A();P.pos.set(A.c[0]-300,A.terrain.h(-300,4600)+95,A.c[1]+4600);})()")
        bi="""(() => { const g=__dmh,b=g.boss,A=g.descent.A(),R=g.descent.rule; if(!b)return JSON.stringify([g.net.role,'no boss']); const k=b.puppet.actor; return JSON.stringify([g.net.role,b.dead?'dead':'',[Math.round(b.pos.x-A.c[0]),Math.round(b.pos.z-A.c[1])],b.act?[b.act.n,+b.act.t.toFixed(2)]:null,k?k.n:'noactor','plates',b.puppet.plates,'hp',+(b.health/b.maxHealth).toFixed(3),'marks',g.hazards.list.length,'gate',+(R.igt||0).toFixed(1),'open',R.open,'wards',R.bits.filter(q=>q.G.visible).length,'php',Math.round(g.player.health)]); })()"""
        async def sb(t): print(t, await A.evaluate(bi), '\n   ', await B.evaluate(bi), flush=True)
        W="""(() => { const g=__dmh,b=g.boss; if(!b||!b.puppet.actor||!b.puppet.feet)return null; const Q=b.puppet.actor; Q.ready=false; const k=Q.held(70,new __THREE.Vector3()); return [b.act?b.act.n:'-',b.act?+b.act.t.toFixed(2):0,b.act&&b.act.q?1:0,b.act&&b.act.u!==undefined?+b.act.u.toFixed(2):-1,Math.round(b.pos.x),Math.round(b.pos.z),Math.round(k.x),Math.round(k.y),Math.round(k.z),g.hazards.list.length]; })()"""
        for k in range(40):
            await A.evaluate('__sim(6)'); await B.evaluate('__sim(6)'); await B.wait_for_timeout(8)
        await A.evaluate("(()=>{const b=__dmh.boss;b.enterT=0;b.bossTimer=99;for(const e of __dmh.enemies)if(e!==b)e.dead=e.remove=true;})()")
        for mv,js in (('KeySmash',''),('KeySweep',''),('KeyThrow','S.stay=0;S.hang=0.4'),('KeyThrow','S.stay=1;S.hang=0'),('GateBash','')):
            await A.evaluate("(m)=>{const b=__dmh.boss,P=__dmh.player;b.bossAttack=-1;b.act=null;b.ownNext=m;b.bossTimer=0;P.pos.set(b.pos.x+500,b.pos.y+40,b.pos.z+420);}",mv)
            ds=[]; seen=[]; wn=0; nn=0
            for k in range(70):
                await A.evaluate("([n,js])=>{__sim(n);const b=__dmh.boss,S=b.sv||{};if(js&&S.on&&!S.z){S.z=1;(new Function('S',js))(S);}}",[3,js]); await B.evaluate('__sim(3)'); await B.wait_for_timeout(6)
                a=await A.evaluate(W); c=await B.evaluate(W)
                if not a or not c: continue
                if a[0]!='-':
                    nn+=1
                    if a[0]!=c[0]: wn+=1
                    else: ds.append(((a[6]-c[6])**2+(a[7]-c[7])**2+(a[8]-c[8])**2)**.5)
                    if not seen or seen[-1]!=a[0]: seen.append(a[0])
                elif nn>4 and k>20: break
            ds.sort(); print(mv,js[:9],'steps',nn,'other move on the other screen',wn,'key apart: half under',round(ds[len(ds)//2]) if ds else '-','nine in ten under',round(ds[int(len(ds)*.9)]) if ds else '-','most',round(ds[-1]) if ds else '-','>'.join(seen),flush=True)
        await both(10); await say('end')
        print('\n'.join([l for l in logs if '404' not in l][:10])); await b.close()
asyncio.run(main())
