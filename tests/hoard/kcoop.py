# (NOTES 516) the Gilded King with two players: what the guest sees of each of his moves, and what it does to him. kcoop.py 22 [moves]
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
        SET="""(host)=>{const g=__dmh,R=g.descent.rule;R.spawnAt=()=>null;R.startPiece=()=>{};if(g.descent.beats)g.descent.beats.tick=()=>{};if(host){for(const E of g.enemies)E.remove=true;R.step(0,false);R.step(1,false);R.buds.forEach(b=>{b.gone_=1;b.T.st=1;b.G.visible=false});g.pickSpawn=()=>null;g.toSpawn=0;}else{R.step(0,false);R.step(1,false);R.buds.forEach(b=>{b.gone_=1;b.T.st=1;b.G.visible=false});}
window.PUT=(x,y,h=0)=>{const P=g.player,q=R.w(x,y,90+h);P.pos.copy(q);P.vel.set(0,0,0);P.health=P.maxHealth;P.shield=0;};window.DM=[];const rd=g.player.receiveDamage.bind(g.player);g.player.receiveDamage=(a,...r)=>{DM.push([(g.boss&&g.boss.act?g.boss.act.n:'-'),Math.round(a)]);return 0;};g.player.applyKnockback=()=>{};
window.SEE=()=>{const E=g.boss||g.enemies.find(e=>e.isBoss),k=R.kw,Q=E&&E.puppet&&E.puppet.actor,A=R.A.c,q=(v)=>Math.round(v);return {act:E&&E.act?E.act.n+' '+E.act.t.toFixed(2):'-',at:E?[q(E.pos.x-A[0]),q(E.pos.z-A[1]),q(E.pos.y-E.half-R.w(E.pos.x-A[0],E.pos.z-A[1],0).y)]:0,yaw:E&&E.puppet?+(E.puppet.yaw3||0).toFixed(2):0,mal:Q?[Q.mal!==false?1:0,Q.malW?[q(Q.malW.elements[12]-A[0]),q(Q.malW.elements[14]-A[1])]:0]:0,hz:g.hazards.list.filter(H=>H.kind==='Marker'&&!H.done).map(H=>H.look+(H.sh?'/'+H.sh.kind+(H.sh.hide?'h':''):'')+'@'+q(H.pos.x-A[0])+','+q(H.pos.z-A[1])+' '+(H.delay-H.age).toFixed(2)),fly:k?R.hoops6.map(h=>h.fly?'F':h.lie?'L':'.').join(''):'',peg:R.peg.busy?(R.peg.go?'go':'in'):'',top:k&&k.top.on?[k.top.on,q(k.top.p.x),q(k.top.p.z)]:0,ph:E?E.phase||0:0,mood:Q?+Q.mood.toFixed(1):0};};}"""
        await both(20); await A.evaluate(SET,True); await B.evaluate(SET,False); await both(4)
        await A.evaluate("__dmh.descent.spawnBoss()"); await A.evaluate("PUT(-500,4300)"); await B.evaluate("PUT(500,4300)")
        for k in range(70): await A.evaluate("PUT(-500,4300)"); await B.evaluate("PUT(500,4300)"); await both(1)
        print('host ', json.dumps(await A.evaluate('SEE()'))); print('guest', json.dumps(await B.evaluate('SEE()')), flush=True)
        for mv in (sys.argv[2].split(',') if len(sys.argv)>2 else ['GltCombo:2','GltHurl:1','GltStroke:2','GltHoops:1','GltSwim:1','GltPeg:1','GltTop:3']):
            m,ph=mv.split(':'); await A.evaluate("([ph])=>{const E=__dmh.boss;E.phase=ph;E.health=E.maxHealth*[1,0.99,0.6,0.28][ph];}",[int(ph)])
            for k in range(60):
                await A.evaluate("PUT(-1500,4300)"); await B.evaluate("PUT(0,4300)"); await A.evaluate("__dmh.boss.bossTimer=9"); await both(1)
                if k>16 and await A.evaluate("__dmh.boss.bossAttack<0&&!(__dmh.boss.phaseT>0)"): break
            # him near the guest, and after the guest
            await A.evaluate("([m])=>{const g=__dmh,E=g.boss,R=g.descent.rule,h=R.w(100,5100,0);g.net.targetOf=()=>[...g.net.ghosts.values()][0]||g.player;E.pos.set(h.x,h.y+E.half,h.z);E.ownNext=m;E.bossTimer=0;}",[m]); await A.evaluate("DM.length=0"); await B.evaluate("DM.length=0")
            print('==',mv, flush=True)
            for k in range(28):
                for j in range(2): await A.evaluate("PUT(-1500,4300)"); await B.evaluate("PUT(0,4300)"); await both(1)
                if k%3==0 or k<2: h=await A.evaluate('SEE()'); g=await B.evaluate('SEE()'); print('  h',h['act'],h['at'],h['mal'],h['fly'],h['peg'],h['top'],h['hz'][:3]); print('  g',g['act'],g['at'],g['mal'],g['fly'],g['peg'],g['top'],g['hz'][:3], flush=True)
            print('  guest was hit by', await B.evaluate('DM'), 'host', await A.evaluate('DM'), flush=True)
        for l in logs[:20]: print(l[:400])
        print('errors', len(logs)); await b.close()
import json
asyncio.run(main())
