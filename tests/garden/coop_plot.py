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
        L="""window.LS=()=>{const R=__dmh.descent.rule,g=__dmh,D=g.descent,r=(v)=>Math.round(v),c=(f)=>{let n=0,h=0;f.forEach((q,i)=>{if(q){n++;h=(h*31+i)%100003;}});return n+'#'+h;};return ['k'+R.k,'won '+!!R.won,'buds '+R.buds.map(K=>K.T.st+(K.gone?'g':'')).join(','),'doors '+R.doors.map(d=>d.t.toFixed(1)).join('/'),'gate '+R.gate.t.toFixed(1),'heap '+R.heap.t.toFixed(1),'cut '+c(R.sward.L.map(q=>q.cut<300)),'roof '+c(R.panes.L.filter(p=>p.kind==='roof').map(p=>p.st)),'toms '+c(R.toms.L.map(q=>q.t>=0)),'sun '+R.glass.sun,'lens '+[R.glass.live.toFixed(2),R.glass.k.toFixed(2),r(R.glass.to.x-R.A.c[0]),r(R.glass.to.z-R.A.c[1]),R.glass.mine].join(' '),'day '+R.day.toFixed(2),'robin '+R.seat,(D.cleared?'CLEARED':'')+' al'+g.aliveCount()+' p '+(R.panel()||{}).text].join(' | ');};"""
        for pg in (A,B): await pg.evaluate(L+';1')
        J="const g=__dmh,R=g.descent.rule,D=g.descent,P=g.player,V=__THREE.Vector3;"
        async def show(t): print(t,'\n   host ',(await A.evaluate('LS()')),'\n   guest',(await B.evaluate('LS()')),flush=True)
        async def at(x,y,dx=150):
            for i,pg in enumerate((A,B)): await pg.evaluate("()=>{%sconst w=R.w(%f,%f,95);P.pos.copy(w);P.vel.set(0,0,0);P.health=P.maxHealth;}"%(J,x+i*dx,y))
        SHOOT="()=>{%sconst e=P.eye();for(let i=0;i<14;i++){const t=R.w(%f+i*90,%f,120).sub(e).normalize();R.shot(e,t,3000,10);}return R.sward.busy.size;}"
        await at(-250,-5650); await two(20); await show('start')
        print('guest mows', await B.evaluate(SHOOT%(J,-2300,-6600))); await two(8); await show('mown by the guest'); print('host mows', await A.evaluate(SHOOT%(J,1500,-7300))); await two(8); await show('mown by the host')
        await A.evaluate("()=>{%sR.set(R.buds[0].T,0);}"%J); await two(6); await A.evaluate("()=>{%sR.set(R.buds[0].T,1,[0,0]);}"%J); await two(20); await show('first door')
        await at(0,-1500); await two(10)
        print('guest shoots the roof', await B.evaluate("()=>{%slet n=0;for(const p of R.panes.L){if(p.kind!=='roof'||p.st||n>4)continue;n++;const e=R.w(p.x*0.5,p.y,160),d=p.mid.clone().sub(e).normalize();R.shot(e,d,6000,10);}return n;}"%J)); await two(14); await show('panes')
        print('guest shoots tomatoes', await B.evaluate("()=>{%slet n=0;for(const q of R.toms.L){if(q.t>=0||n>3)continue;n++;const c=q.G.position.clone(),e=c.clone().add(new V(q.x>0?-700:700,-300,0)),d=c.sub(e).normalize();R.shot(e,d,3000,1e6);}return n;}"%J)); await two(14); await show('tomatoes')
        await A.evaluate("()=>{%sR.set(R.buds[1].T,0);}"%J); await two(6); await A.evaluate("()=>{%sR.set(R.buds[1].T,1,[0,0]);}"%J); await two(20); await show('second door')
        await A.evaluate("()=>{%sR.glass.sunT=0.01;R.glass.sun=0;}"%J); await two(6); await A.evaluate("()=>{%sR.glass.sunT=99;}"%J)
        await A.evaluate("()=>{%sP.pos.copy(R.w(1500,3400,95));}"%J); print('guest on the step', await B.evaluate("()=>{%sP.pos.copy(R.w(0,3620,127));P.vel.set(0,0,0);P.yaw=Math.PI;P.pitch=-0.1;const c=g.camera;window.__cam=()=>{c.position.copy(P.eye());c.lookAt(R.w(300,5200,60));c.updateMatrixWorld();};__cam();return 1;}"%J))
        for q in range(6): await B.evaluate("()=>{__cam();}"); await two(2)
        await show('the lens')
        await A.evaluate("()=>{%sfor(const E of g.enemies)if(!E.dead)E.dead=E.remove=true;R.startPiece=()=>{};D.beats.tick=()=>{};g.toSpawn=g.spawned=g.hordeK=1;D.beats.on=true;R.set(R.buds[2].T,0);}"%J); await two(8); await show('last knot open'); await A.evaluate("()=>{%sR.set(R.buds[2].T,1,[0,0]);}"%J); await two(20); await show('the heap burns'); await two(40); await show('the gate'); await two(20); await show('the end')
        print('\n'.join([l for l in logs if '404' not in l][:10])); await b.close()
asyncio.run(main())
