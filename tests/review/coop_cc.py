# coop_cc.py : what a teammate's ability does to the creatures beside harm (stun, pull, the Sniper's row, a decoy) reaches the host, whose creatures they are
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
        W = await A.evaluate("""()=>{const g=__dmh,P=g.player,V=__THREE.Vector3;g.spawnTimer=1e9;for(const E of g.enemies)E.remove=true;const L=[];for(let i=0;i<4;i++){const E=g.spawnEnemy(0,P.pos.clone().add(new V(-300+i*200,20,-900)),false,-1,1,1,0,false);if(E){E.maxHealth=E.health=1e6;L.push(E.id);}}return L;}"""); await both(10)
        print('creatures', W, 'on the guest', await B.evaluate("__dmh.enemies.filter(E=>!E.dead).map(E=>E.id)"))
        S = "()=>__dmh.enemies.filter(E=>!E.dead).map(E=>({id:E.id,x:Math.round(E.pos.x),z:Math.round(E.pos.z),stun:+(E.staggerT||0).toFixed(2),cd:+(E.attackCd||0).toFixed(2)}))"
        await B.evaluate("()=>{const L=__dmh.enemies.filter(E=>!E.dead);__dmh.player.stun(L[0],2);}"); await B.wait_for_timeout(60); print('a stun of the guest', await A.evaluate(S)); await both(20); print('  2 s later: host', await A.evaluate(S), 'guest', await B.evaluate(S))
        await B.evaluate("()=>{const L=__dmh.enemies.filter(E=>!E.dead);window.__P0=1;for(let k=0;k<30;k++){__sim(1);L[1]&&L[1].pushBy(60,0,0);}}"); await B.wait_for_timeout(80); print('pushed by the guest', await A.evaluate(S)); await both(2); print('  after', await A.evaluate(S))
        await B.evaluate("()=>{const g=__dmh,L=g.enemies.filter(E=>!E.dead),P=g.player;L.forEach((E,i)=>g.net.sendFx(E,'drag',Math.round(E.pos.x+500),Math.round(E.pos.z-300),3));}"); print('before', await A.evaluate(S)); await B.wait_for_timeout(60); await both(6); print('dragged by +500, -300', await A.evaluate(S))
        await both(30)
        await B.evaluate("()=>{const P=__dmh.player;P.S.Decoy=1;P.onDashBuffs();}"); await both(4)
        print('decoy: the host hears', await A.evaluate("()=>{const g=__dmh,G=[...g.net.ghosts.values()][0],E=g.enemies.find(q=>!q.dead);let n=0;g.scene.traverse(o=>{if(o.userData&&o.userData.mk&&o.userData.mk[0]==='decoy')n++;});return {lure:G.lure&&[Math.round(G.lure.pos.x),Math.round(G.lure.pos.z),G.lure.r,+(G.lure.until-g.time).toFixed(2)],chased:!!(G.lure&&g.net.targetOf({pos:G.lure.pos.clone(),isBoss:false})===G.lure.target),stands:n,mirrors:[...(g.net.mko||new Map()).values()].map(M=>[...M.map.keys()])};}"))
        await both(40); print('  gone after 2 s:', await A.evaluate("()=>{const g=__dmh,G=[...g.net.ghosts.values()][0],E=g.enemies.find(q=>!q.dead);return [G.lure&&G.lure.until>g.time,[...(g.net.mko||new Map()).values()].map(M=>[...M.map.keys()])];}"))
        ONE = "()=>{const E=__dmh.enemies.filter(E=>!E.dead)[0];return E?{id:E.id,x:Math.round(E.pos.x),y:Math.round(E.pos.y),z:Math.round(E.pos.z),root:+Math.max(0,(E.rootT||0)-__dmh.time).toFixed(2)}:null;}"
        print('before being held', await A.evaluate(ONE))
        for k in range(12): await B.evaluate("()=>{const E=__dmh.enemies.filter(E=>!E.dead)[0];window.__h0=window.__h0||{x:E.pos.x,y:E.pos.y+260,z:E.pos.z};E.heldAt(__h0.x,__h0.y,__h0.z,0.2);}"); await both(1)
        print('held 260 up by the guest', await A.evaluate(ONE)); await B.evaluate("()=>{const E=__dmh.enemies.filter(E=>!E.dead)[0],V=__THREE.Vector3;E.launch(new V(2000,150,0));}"); await B.wait_for_timeout(60); await both(5); print('thrown along x', await A.evaluate(ONE))
        await both(20); await B.evaluate("()=>{__dmh.enemies.filter(E=>!E.dead)[0].rootFor(3);}"); await B.wait_for_timeout(60); await both(1); print('tied', await A.evaluate(ONE))
        for l in logs[:8]: print(l[:300])
        await b.close()
asyncio.run(main())
