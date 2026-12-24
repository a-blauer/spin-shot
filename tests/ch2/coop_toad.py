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
    shot.serve() if False else __import__('threading').Thread(target=__import__('http.server').server.ThreadingHTTPServer(('127.0.0.1',PORT),__import__('functools').partial(QQ,directory='/tmp/fldist')).serve_forever,daemon=True).start()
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
        _i0="""(() => { const g=__dmh,R=g.descent.rule,q=(v)=>Math.round(v); return JSON.stringify([g.net.role,g.descent.level.name,'fr '+(R.fr||0).toFixed(2),'k '+R.k,'at '+q(R.s||0),'v '+q(R.v||0),R.batter?'batter':'',R.panel()&&R.panel().text+' '+R.panel().prog,'alive '+g.enemies.filter(e=>!e.dead).length,'pays '+g.descent.beats.pays,'cleared '+g.descent.cleared,g.descent.beats.on?'piece':'',R.dbg?R.dbg():'']); })()"""
        async def say(t): print(t, await A.evaluate(info), '\n   ', await B.evaluate(info), flush=True)
        info="""(() => { const g=__dmh,R=g.descent.rule,b=g.boss,A=g.descent.A(),q=(v)=>Math.round(v),k=b&&b.puppet&&b.puppet.actor,P=g.player; return JSON.stringify([g.net.role,'lvl',q(R.level),'k',R.k,'toad',R.tSt,b?[b.dead?'dead':'',[q(b.pos.x-A.c[0]),q(b.pos.z-A.c[1])],b.act?[b.act.n,+b.act.t.toFixed(1)]:null,k?k.n:'-','hp',+(b.health/b.maxHealth).toFixed(3),b.exposedT>0?'stuck':'']:'no boss','marks',g.hazards.list.length,'php',q(P.health),'me',[q(P.pos.x-A.c[0]),q(P.pos.z-A.c[1])],'pike',R.K.act,R.K.G.visible?1:0,'dam',+R.damT.toFixed(1),'hat',!!R.hat,'clr',g.descent.cleared?1:0,'alive',g.enemies.filter(e=>!e.dead).length]); })()"""
        async def say(t): print(t, await A.evaluate(info), '\n   ', await B.evaluate(info), flush=True)
        await A.evaluate("(()=>{const g=__dmh,D=g.descent,R=D.rule;R.burst=()=>{};R.rush=()=>{};g.pickSpawn=()=>null;R.spawnAt=()=>null;for(const E of g.enemies)E.dead=E.remove=true;R.count=()=>{R.fr=0.97;return .97;};})()")
        for k in range(26): await A.evaluate('__sim(50)'); await B.evaluate('__sim(50)'); await B.wait_for_timeout(30)
        await say('water down')
        await A.evaluate("(async()=>{const g=__dmh,D=g.descent,R=D.rule;await __loadBoss('B_OldToad');g.killed=g.spawned=g.toSpawn;D.beats.ended=true;D.beats.phase=2;const P=g.player,A=D.A();P.pos.set(A.c[0]+200,A.terrain.h(200,4300)+95,A.c[1]+4300);D.bossT=-1;D.spawnBoss();})()"); await B.evaluate("(async()=>{await __loadBoss('B_OldToad');const g=__dmh,P=g.player,A=g.descent.A();P.pos.set(A.c[0]-300,A.terrain.h(-300,4400)+95,A.c[1]+4400);})()")
        N=int(sys.argv[2]) if len(sys.argv)>2 else 60
        for k in range(N):
            for q in range(3): await A.evaluate('__sim(10)'); await B.evaluate('__sim(10)'); await B.wait_for_timeout(25)
            await B.evaluate("(k)=>{const g=__dmh,b=g.boss;if(!b||b.dead||k<14)return;const d=b.pos.clone().sub(g.player.pos).normalize();b._role='Throat';b.takeHit(b.maxHealth*0.012,b.pos,d,false);b._role=null;}",k)
            if k%3==0 or k>N-22: await say(k)
            if k==N-24: await A.evaluate("(()=>{const b=__dmh.boss;if(b&&!b.dead)b.takeHit(1e12,b.pos,b.pos.clone().normalize(),false);})()")
        print('\n'.join([l for l in logs if '404' not in l][:10])); await b.close()
asyncio.run(main())
