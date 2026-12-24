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
        info="""(() => { const g=__dmh,F=g.descent.raid,q=(v)=>Math.round(v),L=(p)=>{const l=F.loc(p);return [q(l[0]),q(l[1]),q(p.y)];}; return JSON.stringify([g.net.role,'ph',F.ph,+F.t.toFixed(1),'act',F.act,F.mv.map(m=>m.k+m.t.toFixed(1)).join(' '),'B',q(F.B.x),q(F.B.y),+F.B.a.toFixed(2),'feet',F.feet.map(f=>[q(f.x),q(f.y),q(f.z)]).join(' '),'hands',F.arms.map(A=>A.w?L(A.w).join(','):'-').join(' '),'sacs',F.sacs.map(S=>(S.alive?1:0)+':'+(S.E?Math.round(S.E.health/S.E.maxHealth*100):-1)).join(' '),'shut',F.shut.join(''),'sty',F.sty,'club',F.club,'hp',g.boss?+(g.boss.health/g.boss.maxHealth).toFixed(3):null,'n',g.enemies.filter(e=>!e.dead).length,'cleared',g.descent.cleared]); })()"""
        import json as _j
        seen={'n':0,'pos':[],'ang':[],'hand':[],'ph':0,'mv':0,'sty':0,'club':0,'moves':set(),'bad':[]}
        q2="""(()=>{const F=__dmh.descent.raid,L=(p)=>{const l=F.loc(p);return [l[0],l[1],p.y];};return JSON.stringify([F.ph,F.t,F.mv.map(m=>[m.k,m.t]),F.B.x,F.B.y,F.B.a,F.arms.map(A=>A.w?L(A.w):null),F.sty,F.club?1:0,F.shut.join(''),__dmh.boss?__dmh.boss.health/__dmh.boss.maxHealth:null,__dmh.descent.cleared,F.sacs.map(S=>S.alive?1:0).join('')]);})()"""
        async def say(t):
            a=_j.loads(await A.evaluate(q2)); b=_j.loads(await B.evaluate(q2)); seen['n']+=1; d=((a[3]-b[3])**2+(a[4]-b[4])**2)**.5; seen['pos'].append(round(d)); seen['ang'].append(round(abs((a[5]-b[5]+3.14159)%6.28318-3.14159),2)); 
            for m in a[2]+b[2]: seen['moves'].add(m[0])
            if a[0]!=b[0]: seen['ph']+=1; seen['bad'].append([t,'ph',a[0],round(a[1],1),b[0],round(b[1],1)])
            if [m[0] for m in a[2]]!=[m[0] for m in b[2]]: seen['mv']+=1; seen['bad'].append([t,'mv',[m[0]+str(round(m[1],1)) for m in a[2]],[m[0]+str(round(m[1],1)) for m in b[2]]])
            if a[7]!=b[7]: seen['sty']+=1; seen['bad'].append([t,'sty',a[7],b[7]])
            if a[8]!=b[8]: seen['club']+=1; seen['bad'].append([t,'club',a[8],b[8]])
            if a[12]!=b[12]: seen['bad'].append([t,'sacs',a[12],b[12]])
            if d>150: seen['bad'].append([t,'far',round(d),a[2],b[2]])
            seen['last']=[a[0],a[10],b[10],a[11],b[11]]
        await A.evaluate("__dmh.descent.bossT=0.1")
        await B.evaluate("window.__hit=0")
        for k in range(int(sys.argv[2]) if len(sys.argv)>2 else 60):
            for q in range(3): await A.evaluate('(()=>{const P=__dmh.player;P.health=P.maxHealth;__sim(10);})()'); await B.evaluate('(()=>{const P=__dmh.player;P.health=P.maxHealth;__sim(10);})()'); await B.wait_for_timeout(25)
            # both walk about; the guest does the shooting: sacs when they swell, the heart when it is open
            await A.evaluate("(k)=>{const g=__dmh,P=g.player,F=g.descent.raid,a=k*0.13;const w=F.w(Math.cos(a)*1900,Math.sin(a)*1900,95);P.pos.copy(w);}",k)
            await B.evaluate("(k)=>{const g=__dmh,P=g.player,F=g.descent.raid,a=k*0.13+2.2;const w=F.w(Math.cos(a)*2100,Math.sin(a)*2100,95);P.pos.copy(w);const d=P.forward();for(const S of F.sacs)if(S.alive&&S.E&&!S.E.dead&&S.open)S.E.takeHit(S.E.maxHealth*0.34,S.E.pos,d,false);const b=g.boss;if(b&&!b.dead&&k>12)b.takeHit(b.maxHealth*(F.open()?0.012:0.0035),b.pos,d,false);}",k)
            if k in (14,80): await A.evaluate('(q)=>{const b=__dmh.boss;if(b&&!b.dead)b.health=Math.min(b.health,b.maxHealth*q);}',0.68 if k==14 else 0.32)
            if k%2==0: await say(k)
        await say('end')
        P0=sorted(seen['pos']); print('samples',seen['n'],'median',P0[len(P0)//2],'p95',P0[int(len(P0)*.95)],'max',P0[-1],'angle max',max(seen['ang'])); print('phase differs',seen['ph'],'moves differ',seen['mv'],'storeys',seen['sty'],'club',seen['club']); print(sorted(seen['moves'])); print(seen['last']); print('\\n'.join(str(x)[:260] for x in seen['bad'][:40]))
        print('\n'.join([l for l in logs if '404' not in l and 'ERR_' not in l][:12])); await b.close()
asyncio.run(main())
