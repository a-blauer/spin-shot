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
    shot.serve() if False else __import__('threading').Thread(target=__import__('http.server').server.ThreadingHTTPServer(('127.0.0.1',PORT),__import__('functools').partial(QQ,directory=os.environ.get('DIST','/tmp/fldist'))).serve_forever,daemon=True).start()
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
        for pg in (A,B): await pg.evaluate("(n)=>{window.__dmhHold=true;__metaOff();const M=__Meta;for(let k=1;k<=25;k++)M.clearLevel(k);M.setLevelPick(n);}",LV0)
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
        L="""window.LS=()=>{const R=__dmh.descent.rule,g=__dmh,D=g.descent,P=g.player,W=R.whelp,r=(v)=>Math.round(v);const gh=[...(g.net.ghosts||new Map()).values()][0];return ['k'+R.k,'won '+!!R.won,'buds '+R.buds.map(K=>K.T.st+(K.gone?'g':'')).join(','),'clock '+R.clock().toFixed(2),'he '+W.mode+' age'+W.age+' s'+W.d.s.toFixed(2)+' ['+W.here().map(q=>Math.round(q*10)/10).join(',')+'] v'+r(W.v)+' t'+W.t.toFixed(1),(W.br?'FIRE '+R.loc(W.br.to).map(r).join(','):''),'mould lit '+R.mould.lit+' act '+R.mould.act.size,'walls '+R.walls.map(w=>(w.t<0?'-':w.t.toFixed(1))+(w.open?'':'o')).join(' '),'ribs '+g.enemies.filter(E=>!E.dead&&(E.rn||E.hung)).length+'/'+g.enemies.filter(E=>E.puppet&&E.puppet.tip).length,'me '+R.loc(P.pos).map(r).join(',')+' h'+r(P.pos.y-R.A.terrain.H(P.pos.x,P.pos.z))+(W.mine?' UP'+W.mine.u.toFixed(1):''),'other '+(gh?R.loc(gh.pos).map(r).join(',')+' h'+r(gh.pos.y-R.A.terrain.H(gh.pos.x,gh.pos.z))+(gh.seated?' SEATED':''):'-'),'ridden '+W.ridden.size,(D.cleared?'CLEARED':'')+' al'+g.aliveCount()+' p '+(R.panel()||{}).text+(D.beats.on?' PIECE':'')].join(' | ');};"""
        for pg in (A,B): await pg.evaluate(L+';1')
        J="const g=__dmh,R=g.descent.rule,D=g.descent,P=g.player,V=__THREE.Vector3;"
        async def show(t): print(t,'\n   host ',(await A.evaluate('LS()')),'\n   guest',(await B.evaluate('LS()')),flush=True)
        async def at(x,y,dx=150):
            for i,pg in enumerate((A,B)): await pg.evaluate("()=>{%sconst w=R.w(%f,%f,95);P.pos.copy(w);P.vel.set(0,0,0);P.health=P.maxHealth;P.yaw=Math.PI;P.pitch=-0.05;}"%(J,x+i*dx,y))
        await at(-300,-6300); await two(30); await show('start')
        await A.evaluate("()=>{%sR.fr=0.05;}"%J); await two(6); await show('hatching'); await two(34); await show('hatched'); await two(40); await show('beside us')
        for q in range(40):
            await two(3)
            if await A.evaluate('!!__dmh.descent.rule.whelp.br'): break
        await two(4); await show('he burns'); await two(20); await show('after it')
        await A.evaluate("()=>{%sR.set(R.buds[0].T,0);}"%J); await two(3)
        # the guest shoots the knot open
        await B.evaluate("()=>{%sfor(let i=0;i<30;i++)R.took(R.buds[0].T,1,new V(0,0,1),R.buds[0].T.pos,1e6);}"%J); await two(6); await show('first knot, shot by the guest'); await two(20); await show('he drinks'); await two(30); await show('the wall'); await two(16); await show('through')
        await A.evaluate("()=>{%sR.set(R.buds[1].T,1,[0,0]);R.buds[1].turned(1,0,true);}"%J); await two(66); await show('second wall')
        await at(-200,6000); await two(16); await A.evaluate("()=>{%sD.beats.start();}"%J); await two(6)
        SAT="()=>{const g=__dmh,R=g.descent.rule,P=g.player,p=R.panel()||{},m=R.mark&&R.mark();return JSON.stringify({open:R.sat.open,got:[...R.sat.got],mine:R.sat.mine,held:!!P.held,thrown:R.sat.n||0,goal:p.text,how:p.how,mark:m&&m.text,flying:g.projectiles.list.filter(q=>q.kind==='Bomb').map(q=>q.ghost?'ghost':'own').join(','),he:R.whelp.mode,low:window.LOWK||0,full:window.FULLK||0})}"
        for pg in (A,B): await pg.evaluate("()=>{const g=__dmh,f=g.enemyKilled.bind(g);g.enemyKilled=(E,...a)=>{if(E.payK===undefined)window.FULLK=(window.FULLK||0)+1;else window.LOWK=(window.LOWK||0)+1;return f(E,...a);};}")
        async def sat(t): print(t,'\n   host ',await A.evaluate(SAT),'\n   guest',await B.evaluate(SAT),flush=True)
        await sat('satchels are out')
        await A.evaluate("()=>{%sconst q=R.sat.at;P.pos.set(q.x-60,q.y+10,q.z-250);P.vel.set(0,0,0);}"%J); await two(8); await sat('the host has one')
        await B.evaluate("()=>{%sconst q=R.sat.at;P.pos.set(q.x+60,q.y+10,q.z-250);P.vel.set(0,0,0);}"%J); await two(8); await sat('and the guest'); await show('ride begins'); await two(24)
        FIRE="{fwd:0,right:0,lookX:0,lookY:0,fire:true,choice:[0,0,0,0]}"
        for pg in (A,B): await pg.evaluate("()=>{%sP.yaw=R.whelp.yaw+Math.PI+0.3;P.pitch=-0.45;}"%J)
        for q in range(14):
            await A.evaluate('__sim(8,%s)'%FIRE); await B.evaluate('__sim(8,%s)'%FIRE); await B.wait_for_timeout(12)
            if q in (5,9,13): await sat('they throw')
        await two(12); await show('up'); await two(30); await show('round')
        await B.evaluate("()=>{%sR.whelp.jump(P);}"%J); await two(6); await show('guest jumped off'); await two(60); await show('and is taken up again'); await two(150); await show('down')
        for q in range(12):
            if await A.evaluate("__dmh.descent.rule.whelp.mode==='walk'"): break
            await two(20)
        await show('landed'); await sat('landed'); await at(-200,7600); await two(10); await A.evaluate("()=>{%sR.set(R.buds[2].T,1,[0,0]);if(!R.won)R.cue('drink',[2,...R.whelp.here()]);}"%J); await two(60); await show('the last wall'); await two(70); await show('home')
        # somebody comes late: the state as it is told to him
        st=await A.evaluate("JSON.stringify(__dmh.descent.rule.state())"); print('state', st[:400])
        print('\n'.join(x for x in logs if 'Failed to load' not in x and 'ERR_' not in x)[:1500] or 'no errors'); await b.close()
asyncio.run(main())
