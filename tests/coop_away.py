# two pages in one context, a BroadcastChannel-backed mock of the artifact `room` capability
import asyncio, os
from playwright.async_api import async_playwright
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
    shot.serve() if False else __import__('threading').Thread(target=__import__('http.server').server.ThreadingHTTPServer(('127.0.0.1',8765),__import__('functools').partial(QQ,directory='/tmp/fldist')).serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 960, 'height': 540})
        await ctx.add_init_script(MOCK)
        logs = []
        pages = []
        for i in range(2):
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e, i=i: logs.append(f'[pageerror {i}] {e} {(e.stack or "")[:400]}'))
            pg.on('console', lambda m, i=i: logs.append(f'[{m.type} {i}] {m.text}') if m.type == 'error' else None)
            await pg.goto('http://127.0.0.1:8765/index.html?test')
            await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=180000)
            pages.append(pg)
        A, B = pages
        import sys
        LV0=int(sys.argv[1]) if len(sys.argv)>1 else 1
        for pg in (A,B): await pg.evaluate("(n)=>{window.__dmhHold=true;__metaOff();const M=__Meta;for(let k=1;k<=24;k++)M.clearLevel(k);M.setLevelPick(n);}",LV0)
        await A.evaluate("async()=>{await __dmh.net.host('Hosty');}"); await A.wait_for_timeout(600)
        code=await A.evaluate('__dmh.net.code'); print('code',code)
        await B.evaluate("async(c)=>{await __dmh.net.join(c,'Joiner');}",code); await B.wait_for_timeout(600)
        await A.evaluate("__beginRun()"); await A.evaluate("__sim(20)"); await B.wait_for_timeout(500); await B.evaluate("__beginRun()"); await B.wait_for_timeout(500)
        import sys
        LV=int(sys.argv[1]) if len(sys.argv)>1 else 1
        await A.evaluate("(() => { const g=__dmh; g.godMode=true; g.phaseTimer=1e6; })()"); await B.evaluate("__dmh.godMode=true")
        async def both(n):
            for k in range(n): await A.evaluate('__sim(6)'); await B.evaluate('__sim(6)'); await B.wait_for_timeout(30)
        await both(14)


        import json, time
        OUT=sys.argv[2]; os.makedirs(OUT,exist_ok=True)
        ST="()=>{const n=__dmh.net,t=performance.now();return {role:n.role,ghosts:n.ghosts.size,away:!!n.away,quiet:+((t-n.lastTick)/1000).toFixed(1),beat:+((t-n.hostBeat)/1000).toFixed(1),rejoining:!!n.rejoining}}"
        async def guest(sec):   # only the guest's game runs, in real time
            t0=time.time()
            while time.time()-t0<sec: await B.evaluate('__sim(3)'); await B.wait_for_timeout(120)
            return await B.evaluate(ST)
        await B.evaluate("()=>{const g=__dmh;g.tip=()=>{};g.godMode=false;window.__said=[];const t=g.hud.toast.bind(g.hud),b=g.banner.bind(g);g.hud.toast=(x,...a)=>{__said.push(x);t(x,...a)};g.banner=(x,...a)=>{__said.push(x);b(x,...a)}}")
        await A.evaluate("()=>{__dmh.phaseTimer=0}"); await both(40)
        print('playing      ',await B.evaluate(ST), 'enemies',await B.evaluate("__dmh.enemies.length"))
        print('host paused  2 s',await guest(2)); print('host paused  7 s',await guest(5))
        print('  damage in/out while away',await B.evaluate("()=>{const g=__dmh,P=g.player,h=P.health,E=g.enemies.find(e=>e.remote&&!e.dead);P.invuln=0;P.receiveDamage(30,null);const e=E?E.health:0,r=E?E.takeHit(50,E.pos.clone(),new P.pos.constructor(1,0,0),false):null;return {lost:h-P.health,dealt:r,enemyLost:E?e-E.health:null}}"))
        await B.bring_to_front(); await B.wait_for_timeout(600); await B.screenshot(path=f'{OUT}/away.jpg',type='jpeg',quality=90)
        print('host paused 32 s',await guest(25))
        await both(12); print('host back    ',await B.evaluate(ST),await B.evaluate('__said.slice(-3)'))
        print('  damage again',await B.evaluate("()=>{const g=__dmh,P=g.player,h=P.health;P.invuln=0;P.receiveDamage(30,null);const E=g.enemies.find(e=>e.remote&&!e.dead);return {lost:h-P.health,dealt:E?E.takeHit(50,E.pos.clone(),new P.pos.constructor(1,0,0),false):null}}"))
        await A.evaluate("()=>{Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))}")
        print('host tab hidden',await guest(2.5))
        await A.evaluate("()=>{Object.defineProperty(document,'hidden',{get:()=>false,configurable:true});document.dispatchEvent(new Event('visibilitychange'))}"); await both(12)
        print('shown again   ',await B.evaluate(ST))
        # the host's game dies without a word: no steps, no heartbeat
        await A.evaluate("()=>clearInterval(__dmh.net.hbT)")
        print('host dead 12 s',await guest(12)); print('host dead 23 s',await guest(11),await B.evaluate('__said.slice(-2)'))
        print('\n'.join(logs)[-3000:])
        await b.close()
asyncio.run(main())
