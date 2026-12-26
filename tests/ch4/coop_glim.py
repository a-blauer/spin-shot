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
    shot.serve() if False else __import__('threading').Thread(target=__import__('http.server').server.ThreadingHTTPServer(('127.0.0.1',PORT),__import__('functools').partial(QQ,directory='/tmp/w20/kdist')).serve_forever,daemon=True).start()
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
        L="""window.LS=()=>{const R=__dmh.descent.rule,g=__dmh,D=g.descent,E=g.boss,Q=E&&E.puppet&&E.puppet.actor,r=(v)=>Math.round(v),l=(p)=>R.loc(p).map(r).join(',');return ['k'+R.k,'keys '+R.road.K.map(c=>c.st+(c.st===2?'/'+c.ch.toFixed(1)+(c.sw>=0?'*'+c.sw.toFixed(1):''):'')).join(' '),'combs '+R.grow.L.filter(c=>c.st==='up').length,'pass '+R.pass.map(q=>q.t.toFixed(1)).join(','),'scars '+R.scars.filter(s=>s.a!==null).map(s=>s.a.toFixed(2)).join(','),'dam '+(R.dam.on?1:0),'door '+R.door.t.toFixed(1),E&&!E.remove?'BOSS '+l(E.pos)+' '+(E.act?E.act.n+E.act.t.toFixed(2):'-')+' hp'+(E.health/E.maxHealth).toFixed(2)+(Q&&Q.d&&Q.d.W.rig?' head '+l(Q.head)+','+r(Q.hl.y)+' op'+Q.op.toFixed(2)+' tail '+(Q.nR?l(Q.R[Q.nR-1].p):''):' undressed'):'no boss','end '+R.hSt+' '+(R.hT||0).toFixed(1)+' '+Object.keys(R.ed||{}).join(','),'al '+g.aliveCount(),(D.cleared?'CLEARED ':'')+(D.beats.on?'piece ':'')+'hk '+g.hordeK+'/'+g.toSpawn].join(' | ');};
window.AIM=(q)=>{const g=__dmh,P=g.player;if(P.slot)P.slot.ammo=30;const e=P.eye(),d=q.clone().sub(e);P.yaw=Math.atan2(-d.x,-d.z);P.pitch=Math.atan2(d.y,Math.hypot(d.x,d.z));__sim(4,{fire:true});__sim(2,{});};"""
        for pg in (A,B): await pg.evaluate(L+';1')
        J="const g=__dmh,R=g.descent.rule,D=g.descent,P=g.player;"
        async def show(t): print(t,'\n   host ',(await A.evaluate('LS()'))[:620],'\n   guest',(await B.evaluate('LS()'))[:620],flush=True)
        async def at(x,y):
            for i,pg in enumerate((A,B)): await pg.evaluate("()=>{%sconst w=R.w(%d,%d,0);P.pos.set(w.x,w.y+95,w.z);P.vel.set(0,0,0);P.health=P.maxHealth;}"%(J,x+i*300,y))
        await at(-900,-9300); await two(40); await show('start')
        await A.evaluate("()=>{%sR.cue('full',0);}"%J); await two(3); await show('the first is full')
        for n in range(5): await B.evaluate("()=>{%sconst p=R.road.K[0].H.position.clone();p.y+=560;AIM(p);}"%J); await two(1)
        await two(3); await show('guest shot at it'); await two(30); await show('it has gone round')
        await A.evaluate("()=>{%sR.cue('key',1);}"%J); await two(20); await A.evaluate("()=>{%sR.cue('pass',0);}"%J); await two(30); await show('the worm goes through'); await two(60)
        await A.evaluate("()=>{%sR.set(R.buds[0].T,1,[0,0]);R.cue('gate',0);}"%J); await two(60); await at(-200,300); await two(60); await show('second cave')
        await A.evaluate("()=>{%sR.grow.line(700,300,0.4,4);}"%J); await two(14); await show('it grows')
        for n in range(4): await B.evaluate("()=>{%sconst c=R.grow.L.find(c=>c.st==='up');if(c){const p=c.H.position.clone();p.y+=150;AIM(p);}}"%J); await two(1)
        await two(3); await show('guest shot at one')
        await A.evaluate("()=>{%sR.set(R.buds[1].T,1,[0,0]);R.cue('gate',1);}"%J); await two(60); await at(-1200,7600); await two(30); await show('the geode')
        for pg in (A,B): await pg.evaluate("()=>{%sR.startPiece=()=>{};D.beats.tick=()=>{};}"%J)
        await A.evaluate("()=>{%sg.spawned=g.toSpawn;for(const E of g.enemies)E.dead=E.remove=true;D.spawnBoss();}"%J); await two(30); await show('he comes')
        for k in range(16):
            await two(24); await show('fight %d'%k)
            if k%3==2: await at(-1200+900*(k%4),7400+700*(k%3))
        await B.evaluate("()=>{%sconst E=g.boss;for(let i=0;i<3;i++){const p=E.pos.clone();p.y+=40;AIM(p);}}"%J); await two(4); await show('guest shot at him')
        for k in range(12):
            d=await A.evaluate("()=>{%sconst E=g.boss;if(E&&!E.dead)E.takeHit(E.maxHealth,E.pos,new __THREE.Vector3(0,1,0),false);return !E||E.dead;}"%J)
            if d: break
            await two(16)
        await two(2); await show('he is dead'); 
        for k in range(8): await two(8); await show('the end %d'%k)
        await two(40); await show('after')
        print('\n'.join([l for l in logs if '404' not in l][:10])); await b.close()
asyncio.run(main())
