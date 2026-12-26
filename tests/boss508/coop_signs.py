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

        await both(140)
        print(await A.evaluate("(()=>{const g=__dmh,B=g.boss;return [g.descent.level&&g.descent.level.n,B&&B.boss.name,B&&B.id]})()"), await B.evaluate("(()=>{const g=__dmh,B=g.boss;return [g.descent.level&&g.descent.level.n,B&&B.boss.name,B&&B.id,B&&!!B.remote,B&&!!B.near]})()"))
        await A.evaluate("(()=>{const B=__dmh.boss;for(let i=0;i<5;i++)B.applyBleed(B.maxHealth*0.004,true,1);B.applyBurn(B.maxHealth*0.003,6);B.applySlow(0.6,8);})()")
        await both(12)
        print('host->guest', await B.evaluate("(()=>{const B=__dmh.boss;return JSON.stringify([B.signs,B.health/B.maxHealth])})()"))
        # the guest poisons it with its own gun and casts his spells at it
        print('guest', await B.evaluate("(()=>{const g=__dmh,P=g.player,B=g.boss;__Meta.setUnlockAll&&__Meta.setUnlockAll(true);__Meta.setCls&&__Meta.setCls('mage');__Meta.clsLevel=()=>10;P.setClass('mage');for(let i=0;i<8;i++)B.applyBleed(B.maxHealth*0.004,true,1);B.applyBurn(B.maxHealth*0.002,4);return [P.cls.id,P.spells.slots]})()"))
        await both(14)
        print('after', await A.evaluate("(()=>{const B=__dmh.boss;return JSON.stringify([B.bleeds&&B.bleeds.map(q=>[Math.round(q[0]),Math.round(q[1]*10)/10,q[2]]),B.health/B.maxHealth])})()"), await B.evaluate("(()=>{const B=__dmh.boss;return JSON.stringify(B.signs)})()"))
        h0=await A.evaluate("__dmh.boss.health")
        await B.evaluate("(()=>{const g=__dmh,P=g.player,B=g.boss,V=__THREE.Vector3;window.AIM=()=>{const e=P.eye(),q=B.spotTo(e).lerp(B.pos,0.35),dx=q.x-e.x,dy=q.y-e.y,dz=q.z-e.z;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(dy,Math.hypot(dx,dz));P.updateCamera(0.016);};AIM();const k=P.spells.slots.indexOf('wildmagic');window.CO=P.spells.cast(k);})()")
        for q in range(70):
            await B.evaluate("AIM()"); await both(1)
        print('wild', await B.evaluate("CO"), (h0-await A.evaluate("__dmh.boss.health"))/max(1,await B.evaluate("__dmh.player.spellPower()")))
        print(logs[:6])
        await b.close()
asyncio.run(main())
