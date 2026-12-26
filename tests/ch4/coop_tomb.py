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
        L="""window.LS=()=>{const R=__dmh.descent.rule,g=__dmh,D=g.descent,r=(v)=>Math.round(v),E=g.boss;return ['k'+R.k,'crowns '+R.cr.C.map(c=>c.st+(c.st===1?':'+c.id+(g.enemies.find(e=>e.id===c.id&&!e.dead)?'':'!'):c.st===3?':'+c.peer:c.st===2?':'+R.loc(c.p).map(r).join('/'):'')+' '+c.t.toFixed(1)+(c.H.visible?'v':'')).join(' , '),'mole '+R.sex.i+' '+R.sex.t.toFixed(1)+' past '+R.sex.past.map(q=>q?1:0).join(''),'lids '+R.lids.map(q=>q?q.k.toFixed(1):'-').join('/'),'gates '+R.bones.t.toFixed(1)+' '+R.swords.t.toFixed(1),'cens '+R.cens.L.map(c=>c.th.toFixed(2)).join(' '),'graves '+R.graves.L.length+' cof '+R.coffins.L.length,'fin '+(R.fin?R.fin.t.toFixed(1):'-')+' water '+R.water.out.toFixed(1),E&&!E.dead?'BOSS '+E.boss.name+' '+(E.health/E.maxHealth).toFixed(2)+' ph'+(E.phase||1)+' '+(E.act?E.act.n+' '+E.act.t.toFixed(1):'-')+' cr'+(E.puppet&&E.puppet.actor?E.puppet.actor.crowns:'?')+' '+R.loc(E.pos).map(r).join('/'):'','al '+g.aliveCount(),(D.cleared?'CLEARED ':'')+(D.beats.on?'piece ':'')+'hk '+g.hordeK+'/'+g.toSpawn+' hp '+r(g.player.health),'panel '+((R.panel()||{}).text||'-'),R.wornHud()?'WEARS '+R.wornHud().left.toFixed(0):''].join(' | ');};"""
        for pg in (A,B): await pg.evaluate(L+';1')
        J="const g=__dmh,R=g.descent.rule,D=g.descent,P=g.player;"
        async def show(t): print(t,'\n   host ',(await A.evaluate('LS()')),'\n   guest',(await B.evaluate('LS()')),flush=True)
        async def at(a,r,da=3):
            for i,pg in enumerate((A,B)): await pg.evaluate("()=>{%sconst a=(%f+%d*%f)/57.2958,x=Math.cos(a)*%f,y=Math.sin(a)*%f;const w=R.abs(x,y,R.gh(x,y));P.pos.set(w.x,w.y+95,w.z);P.vel.set(0,0,0);P.health=P.maxHealth;}"%(J,a,i,da,r,r))
        FETCH="()=>{%sconst c=R.cr.C.find(c=>c.st===2);if(!c)return 'none on the floor';P.pos.set(c.p.x,c.p.y+95,c.p.z);P.vel.set(0,0,0);return 'on crown '+c.i;}"%J
        KILLK="()=>{%sconst c=R.cr.C.find(c=>c.st===1);if(!c)return 'nobody has one';const E=g.enemies.find(e=>e.id===c.id);if(!E)return 'gone';E.takeHit(1e9,E.pos,new __THREE.Vector3(0,0,1),false);return 'shot him';}"%J
        await at(-20,5800); await two(20); await show('start'); await A.evaluate("()=>{%sR.cr.C[0].wait=0;}"%J); await two(12); await show('one of them has it on')
        print('guest:',await B.evaluate(KILLK)); await two(4); await show('it fell'); print('guest goes:',await B.evaluate(FETCH)); await two(8); await show('guest has it')
        k0=await A.evaluate("__dmh.killed"); await at(-20,5800); await two(40); await show('five seconds on'); print('killed meanwhile',(await A.evaluate("__dmh.killed"))-k0, 'guest sees himself:',await B.evaluate("(()=>{const c=__dmh.descent.rule.cr.mine;return c&&c.i})()"))
        await A.evaluate("()=>{%sR.cens.push(R.cens.L[1],3,new __THREE.Vector3(0,0,1));}"%J); print('guest shoots a censer', await B.evaluate("()=>{%sconst T=R.cens.L[0].T;for(let i=0;i<4;i++)R.took(T,1,new __THREE.Vector3(1,0,0),T.pos.clone(),1.2*R.unit());return T.i;}"%J)); await two(10); await show('censers'); await two(90); await show('its time is up')
        await A.evaluate("()=>{%sfor(const E of g.enemies)if(!E.dead)E.dead=E.remove=true;g.hordeK=R.goalK||900;R.cue('mole',0);}"%J); await two(20); await show('the mole is up'); await two(38); await show('he has gone'); await A.evaluate("()=>{%sR.set(R.buds[0].T,1,[0,0]);}"%J); await two(14); await show('gate one')
        await at(120,5800); await two(14); await A.evaluate("()=>{%sR.cue('mole',1);}"%J); await two(60); await A.evaluate("()=>{%sR.set(R.buds[1].T,1,[0,0]);}"%J); await two(20); await show('gate two')
        await at(-70,2900,12); await two(10); await show('at the bottom'); await A.evaluate("()=>{%sfor(const E of g.enemies)if(!E.dead)E.dead=E.remove=true;R.startPiece=()=>{};D.beats.tick=()=>{};g.toSpawn=g.spawned=g.hordeK=1;D.hordeDone();}"%J); await two(32); await show('he comes'); await two(30); await show('the fight'); await two(60); await at(-70,2900,12); await show('more of it')
        for ph,h in ((2,0.6),(3,0.3)):
            await A.evaluate("()=>{%sg.boss.health=g.boss.maxHealth*%f;}"%(J,h)); await two(14); await show('act %d'%ph); print('host goes for it:' if ph==3 else 'guest goes for it:', await (A if ph==3 else B).evaluate(FETCH)); await two(6); await show('worn')
        await A.evaluate("()=>{%sg.boss.takeHit(1e12,g.boss.pos,new __THREE.Vector3(0,0,1),false);}"%J); await two(6); await show('he falls'); await two(40); await show('the crowns go'); await two(45); await show('the water'); await two(20); await show('the end')
        print('\n'.join([l for l in logs if '404' not in l][:10])); await b.close()
asyncio.run(main())
