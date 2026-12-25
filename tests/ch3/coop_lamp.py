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
        L="""window.LS=()=>{const R=__dmh.descent.rule;return R.lost.map(q=>q.st).join('')+' globes '+R.globes.map(q=>q.k).join('')+' gas '+R.gas.L.length+' dance '+__dmh.enemies.filter(E=>E.danceT>0).length+' him '+R.hSt+' '+(R.him&&R.him.d?R.him.d.on:'')+' gate '+R.gate.c.toFixed(2)+'/'+R.door.c.toFixed(2);};
window.HIT=(i)=>{const g=__dmh,P=g.player,R=g.descent.rule,q=R.lost[i],T=q.L||q.T,p=T.pos,A=g.descent.A();let best=null;for(let a=0;a<16&&!best;a++){const x=p.x+Math.cos(a*0.39)*620,z=p.z+Math.sin(a*0.39)*620,c=g.cellOf(x,z);if(!g.navFree(c[0],c[1]))continue;const e=new __THREE.Vector3(x,A.terrain.H(x,z)+150,z);if(g.phys.lineOfSight(e,p.clone().lerp(e,0.2)))best=e;}if(!best)return 'no place';P.pos.set(best.x,best.y-50,best.z);P.vel.set(0,0,0);P.health=P.maxHealth;if(P.slot)P.slot.ammo=30;const e=P.eye(),d=p.clone().sub(e);P.yaw=Math.atan2(-d.x,-d.z);P.pitch=Math.atan2(d.y,Math.hypot(d.x,d.z));__sim(4,{fire:true});__sim(2,{});return q.kind+' '+q.st;};"""
        for pg in (A,B): await pg.evaluate(L+';1')
        for i in ():
            for n in range(8):
                r=await B.evaluate('HIT(%d)'%i); await two(1)
                if await A.evaluate('__dmh.descent.rule.lost[%d].st'%i)==1: break
            await two(4); print('guest shoots',i,r,n+1,'times\n   host ',await A.evaluate('LS()'),'\n   guest',await B.evaluate('LS()'),flush=True)
        J="const g=__dmh,R=g.descent.rule,D=g.descent,P=g.player;"
        await A.evaluate("()=>{%sR.gate.c=R.door.c=1;R.cue('gate');R.cue('door');R.set(R.buds[0].T,1,[0,0]);R.set(R.buds[1].T,1,[0,0]);for(const E of g.enemies)E.dead=E.remove=true;g.toSpawn=g.spawned=g.hordeK=1;D.hordeDone();}"%J)
        for pg in (A,B): await pg.evaluate("()=>{%sconst w=R.abs(200,5600,0);P.pos.set(w.x,95,w.z);}"%J)
        await two(6); print('door open\n   host ',await A.evaluate('LS()'),'\n   guest',await B.evaluate('LS()'),flush=True)
        B1="""()=>{const g=__dmh,E=g.boss,R=g.descent.rule;if(!E)return 'none';const a=E.act;return [E.boss&&E.boss.name,a?a.n+' '+a.t.toFixed(2):'-','ph'+E.phase,'hp'+(E.health/E.maxHealth).toFixed(2),'at '+R.loc(E.pos).map(Math.round),'yaw '+(E.puppet&&E.puppet.yaw3!==undefined?E.puppet.yaw3.toFixed(2):''),'body '+(E.puppet&&E.puppet.actor?1:0),LS()].join(' | ');}"""
        for k in range(26):
            if k==6: await A.evaluate("()=>{const E=__dmh.boss;if(E){E.ownNext='LampLight';E.bossTimer=0;}}")
            if k in (9,12,17): await A.evaluate("(n)=>{const E=__dmh.boss;if(E&&E.bossAttack<0||1){E.bossAttack=-1;E.ownNext=n;E.bossTimer=0;}}",{9:'LampStep',12:'LampLeak',17:'LampStep'}[k])
            if k==14: await A.evaluate("()=>{const E=__dmh.boss;if(E){E.takeHit(E.maxHealth*0.5,E.pos.clone(),new __THREE.Vector3(0,0,1),false);}}")
            if k==21: await A.evaluate("()=>{const E=__dmh.boss;if(E){E.takeHit(1e9,E.pos.clone(),new __THREE.Vector3(0,0,1),false);}}")
            for pg in (A,B): await pg.evaluate("()=>{const P=__dmh.player;P.health=P.maxHealth;}")
            await two(5); print(k,'host ',await A.evaluate(B1),'\n   guest',await B.evaluate(B1),flush=True)
        await both(10); print('end\n   host ',await A.evaluate('ST()'),'\n   guest',await B.evaluate('ST()'))
        print('\n'.join([l for l in logs if '404' not in l][:10])); await b.close()
asyncio.run(main())
