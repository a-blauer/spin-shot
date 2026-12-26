# two pages in one context, a BroadcastChannel-backed mock of the artifact `room` capability
import asyncio, os, random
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
CUT='''(()=>{const g=__dmh,R=g.descent.rule,B=g.boss;if(R.hv){const H=R.hv[Math.min(3,R.nf)];if(H&&H.st===1&&H.t>3&&H.T.st===0)R.set(H.T,1,[0,0]);if(R.kn)for(const K of R.kn)if(K.T.st===0&&K.t>2.5){R.set(K.T,1,[0,0]);break;}}if(B&&!B.dead&&!(B.act&&B.act.n==='enter')&&(B.invT||0)<=0)B.takeHit(B.maxHealth*0.15,B.pos,new __THREE.Vector3(0,0,1),false);})()'''
async def main():
    shot.serve() if False else __import__('threading').Thread(target=__import__('http.server').server.ThreadingHTTPServer(('127.0.0.1',PORT),__import__('functools').partial(QQ,directory=os.environ.get('DIST','/tmp/w22/dist'))).serve_forever,daemon=True).start()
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
        for pg in (A,B): await pg.evaluate("(()=>{const r=__dmh.renderer||(__dmh.R&&__dmh.R.renderer);if(r)r.render=()=>{};return !!r;})()")   # NORENDER: only the game is run, nothing is drawn
        await both(14)
        info="""(() => { const g=__dmh,R=g.descent.rule,q=(v)=>Math.round(v); return JSON.stringify([g.net.role,g.descent.level.name,'fr '+(R.fr||0).toFixed(2),'k '+R.k,'at '+q(R.s||0),'v '+q(R.v||0),R.batter?'batter':'',R.panel()&&R.panel().text+' '+R.panel().prog,'alive '+g.enemies.filter(e=>!e.dead).length,'pays '+g.descent.beats.pays,'cleared '+g.descent.cleared,g.descent.beats.on?'piece':'',R.dbg?R.dbg():'',R.sSt?R.sSt+' '+(R.sT||0).toFixed(1)+' kn'+(R.kn?R.kn.length:0):'',g.boss?'boss '+(g.boss.health/g.boss.maxHealth).toFixed(2)+' '+(g.boss.act?g.boss.act.n:'-')+' ph'+(g.boss.phase||1)+' '+(g.boss.exposedT>0?'STUCK':'')+' '+Math.round(g.boss.pos.x-20000)+','+Math.round(g.boss.pos.z+80000):'']); })()"""
        async def say(t): print(t, await A.evaluate(info), '\n   ', await B.evaluate(info), flush=True)
        H="""window.TP=(dx)=>{const g=__dmh,P=g.player,R=g.descent.rule,M=R.mark&&R.mark(),go=M&&M.at&&M.kind!=='shoot',m=go?M.at:R.bot?R.bot():R.ram.position,o=go?0:300;P.pos.set(m.x+dx,g.descent.A().terrain.H(m.x+dx,m.z-o)+130,m.z-o);P.vel.set(0,0,0);P.health=P.maxHealth;};
window.ST=()=>{const g=__dmh,R=g.descent.rule,p=R.panel()||{};return [(R.buds||R.hv.map(h=>({T:h.T}))).map(K=>K.T.st).join(''),p.text+' '+p.prog,'k'+R.k,R.dbg?R.dbg():'',g.descent.cleared?'CLEARED':'',g.descent.beats.on?'piece':'','al'+g.aliveCount(),g.boss&&!g.boss.dead?'BOSS':''].join(' | ');};
window.SHOOT=()=>{const g=__dmh,P=g.player,R=g.descent.rule,M=R.mark&&R.mark();if(!M||M.kind!=='shoot')return 0;const q=M.pos,f=M.at&&M.at.distanceTo(q)>50?M.at:q.clone().add(new __THREE.Vector3(420,0,-420));P.pos.set(f.x,Math.max(g.descent.A().terrain.H(f.x,f.z)+100,-1e5),f.z);P.vel.set(0,0,0);P.health=P.maxHealth;if(P.slot)P.slot.ammo=30;const e=P.eye(),d=q.clone().sub(e);P.yaw=Math.atan2(-d.x,-d.z);P.pitch=Math.atan2(d.y,Math.hypot(d.x,d.z));__sim(4,{fire:true});__sim(2,{});return 1;};"""
        for pg in (A,B): await pg.evaluate(H)
        async def two(n):
            for k in range(n): await A.evaluate('__sim(8)'); await B.evaluate('__sim(8)'); await B.wait_for_timeout(12)
        L="""window.KEY={fwd:0,j:false};{const P=__dmh.player,u=P.update;P.update=function(dt,In){const I=Object.create(In);I.fwd=KEY.fwd;I.right=0;Object.defineProperty(I,'jumpHeld',{get:()=>KEY.j});return u.call(P,dt,I);};}
window.LS=()=>{const R=__dmh.descent.rule,g=__dmh,D=g.descent,P=g.player,r=(v)=>Math.round(v),T=R.A.terrain;return ['k'+R.k,'won '+!!R.won,'buds '+R.buds.map(K=>K.T.st+(K.gone?'g':'')).join(','),'clock '+R.clock().toFixed(2),'whirls '+R.whirls.L.map(w=>w.k>0.5?r((w.x-R.A.c[0])/10)+','+r((w.z-R.A.c[1])/10):'-').join(' '),'paras '+R.paras.L.size+'/'+g.enemies.filter(E=>!E.dead&&(E.par||E.hung)).length,'gust '+R.gustT.toFixed(1),'rip '+R.wing.rip.map(v=>v.toFixed(1)).join('/'),'wing '+R.wing.t.toFixed(1),'slabs '+R.cur.map(c=>c.S.on?1:0).join(''),'me h'+r(P.pos.y-T.H(P.pos.x,P.pos.z))+(R.air.on?' GLIDE':'')+(R.air.up?' UP':''),'others '+[...R.air.them.values()].map(q=>q.k.toFixed(1)).join(','),(D.cleared?'CLEARED':'')+' al'+g.aliveCount()+' p '+(R.panel()||{}).text+(D.beats.on?' PIECE':'')].join(' | ');};"""
        for pg in (A,B): await pg.evaluate(L+';1')
        J="const g=__dmh,R=g.descent.rule,D=g.descent,P=g.player,V=__THREE.Vector3;"
        async def show(t): print(t,'\n   host ',(await A.evaluate('LS()')),'\n   guest',(await B.evaluate('LS()')),flush=True)
        async def at(x,y,dx=150):
            for i,pg in enumerate((A,B)): await pg.evaluate("()=>{%sconst w=R.w(%f,%f,95);P.pos.copy(w);P.vel.set(0,0,0);P.health=P.maxHealth;}"%(J,x+i*dx,y))
        await at(-300,-5600); await two(40); await show('start')
        # the guest under a whirlwind
        await B.evaluate("()=>{%sconst w=R.whirls.L[0];P.pos.set(w.x+40,w.y+260,w.z);P.vel.set(0,60,0);KEY.j=true;return 1;}"%J); await two(5); await show('guest in a whirlwind'); await two(7); await show('and on')
        await B.evaluate("()=>{KEY.fwd=1;}"); await two(10); await show('guest glides'); await two(30); await B.evaluate("()=>{KEY.fwd=0;KEY.j=false;}")
        # the guest shoots a parasol
        for n in range(3):
            r=await B.evaluate("()=>{%sconst b=[...R.paras.L.entries()].filter(([E])=>!E.dead)[0];if(!b)return 'none';const E=b[0],p=b[1].p.clone();p.y+=190;const from=p.clone().add(new V(600,-200,0)),d=p.clone().sub(from).normalize();const h=R.paras.hit(from,d,2000);R.shot(from,d,2000,10);return [E.id,!!h,h&&h.id===E.id,!!E.hung];}"%J)
            await two(2); q=await A.evaluate("(id)=>{%sconst E=g.enemies.find(e=>e.id===id);return E?[!!E.par,E.grounded,Math.round(E.health/E.maxHealth*100),E.dead]:'gone';}"%J, r[0] if isinstance(r,list) else -1); print('guest shot a parasol',r,'host says',q,flush=True); await two(6)
        # the guest shoots the first knot
        await A.evaluate("()=>{%sg.hordeK=Math.max(g.hordeK||0,Math.ceil(g.toSpawn*0.35));}"%J); await two(12); await show('first knot open')
        for i in range(8):
            r=await B.evaluate("()=>{%sconst K=R.buds.find(K=>K.lit&&K.T.st===0);if(!K)return 0;const q=K.T.pos,from=q.clone().add(new V(-500,-150,-900)),d=q.clone().sub(from).normalize();R.shot(from,d,3000,1e9);return 1;}"%J); await two(5)
            if (await A.evaluate('__dmh.descent.rule.k'))>0: break
        await show('guest shot at the knot %d times'%(i+1)); await two(24); await show('three seconds on')
        await A.evaluate("()=>{%sg.hordeK=Math.max(g.hordeK||0,Math.ceil(g.toSpawn*0.68));}"%J); await at(900,900); await two(12)
        for i in range(8):
            r=await A.evaluate("()=>{%sconst K=R.buds.find(K=>K.lit&&K.T.st===0);if(!K)return 0;const q=K.T.pos,from=q.clone().add(new V(-500,-150,-900)),d=q.clone().sub(from).normalize();R.shot(from,d,3000,1e9);return 1;}"%J); await two(5)
            if (await A.evaluate('__dmh.descent.rule.k'))>1: break
        await show('second, by the host'); await at(-1600,6300); await two(20); await show('in the last part')
        await A.evaluate("()=>{%sg.hordeK=Math.max(g.hordeK||0,Math.ceil(g.toSpawn*0.8));g.spawned=Math.max(g.spawned,Math.ceil(g.toSpawn*0.82));}"%J)
        for i in range(10):
            await two(16); a=await A.evaluate("()=>[__dmh.descent.beats.on?1:0,+__dmh.descent.rule.gustT.toFixed(1)]"); 
            if a[0]: break
        await show('set piece %s'%i)
        for i in range(8): await two(6); await show('  piece %d'%i)
        await A.evaluate("()=>{%sg.hordeK=g.toSpawn;for(const E of g.enemies)if(!E.dead)E.takeHit(1e9,E.pos,new V(0,0,1),false);}"%J); await two(170); await show('piece over?')
        for i in range(12):
            r=await B.evaluate("()=>{%sconst K=R.buds.find(K=>K.lit&&K.T.st===0);if(!K)return 0;const q=K.T.pos,from=q.clone().add(new V(200,-150,-1100)),d=q.clone().sub(from).normalize();R.shot(from,d,3000,1e9);return 1;}"%J); await two(6)
            if await A.evaluate('!!__dmh.descent.rule.won'): break
        await show('claw shot by the guest %d'%i); await two(60); await show('wing up'); 
        await A.evaluate("()=>{%sfor(const E of g.enemies)if(!E.dead)E.takeHit(1e9,E.pos,new V(0,0,1),false);}"%J); await two(60); await show('cleared?')
        print('LOGS',[l[:400] for l in logs if 'ERR_' not in l and '404' not in l and 'toNonIndexed' not in l][:12],flush=True)
        await b.close()
asyncio.run(main())
