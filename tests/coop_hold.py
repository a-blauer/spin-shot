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

        import json
        OUT=sys.argv[2]; os.makedirs(OUT,exist_ok=True)
        for pg in (A,B): await pg.evaluate("()=>{const g=__dmh;g.net.pruneStale=()=>{};window.__gone=0;g.net.hostGone=()=>{window.__gone++;g.net.lastHost=performance.now()};g.tip=()=>{};g.vm.scene.visible=false;document.getElementById('hud').style.visibility='hidden';g.phaseTimer=1e6}")
        SET="""([gun,pitch,extra])=>{const g=__dmh,P=g.player,i=g.data.weapons.findIndex(w=>w.name===gun);P.weapons[P.active].def=i;g.vm.setWeapon(i,0,true);P.pitch=pitch;P.vel.set(0,0,0);if(extra)(new Function('g','P',extra))(g,P);return P.pos.toArray()}"""
        # stand at an angle round the other one's gnome (0: in front of it) and look at it
        SEE="""([a,d,up])=>{const g=__dmh,P=g.player,G=[...g.net.ghosts.values()][0];if(!G||!G.char)return 'no gnome, ghosts '+g.net.ghosts.size;const V=P.pos.constructor,y=G.yaw+Math.PI+a,p=G.group.position;const at=new V(p.x+Math.sin(y)*d,p.y+95+up,p.z+Math.cos(y)*d);P.pos.copy(at);P.vel.set(0,0,0);const dx=p.x-at.x,dz=p.z-at.z;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(p.y+88-(at.y+60),d);P.updateCamera(.016);const R=G.char.userData.rig;return {gun:G.wdef>=0?g.data.weapons[G.wdef].name:null,held:!!(R.held&&R.held.holder.visible),key:R.held&&R.held.key,turn:R.held&&R.held.turn,spd:Math.round(G.spd||0),down:G.down,visible:G.group.visible,fresh:G.fresh,dead:G.dead,kick:+(G.kick||0).toFixed(2),turret:!!(G.stM&&G.stM.visible),parts:R.held?R.held.model.children.length:0}}"""
        CASES=json.loads(open(sys.argv[3]).read())
        VW=json.loads(sys.argv[4]) if len(sys.argv)>4 else [(0.55,300,0),(-1.35,300,0),(1.35,300,0),(3.0,320,0)]
        for n,c in enumerate(CASES):
            who,other=(B,A) if c.get('who','B')=='B' else (A,B)
            home=await who.evaluate(SET,[c['gun'],c.get('pitch',0),c.get('js','')])
            far="(h)=>{const P=__dmh.player;P.pos.set(h[0]+400,h[1],h[2]+400);P.vel.set(0,0,0)}"
            await other.evaluate(far,home); await both(10)
            for v,(a,d,up) in enumerate(VW):
                for k in range(c.get('steps',3)):
                    if c.get('each'): await who.evaluate("(js)=>{const g=__dmh,P=g.player;(new Function('g','P',js))(g,P)}",c['each'])
                    await who.evaluate('__sim(4)'); await other.evaluate('__sim(4)'); await other.wait_for_timeout(40)
                r=await other.evaluate(SEE,[a,d,up]); 
                print(n,v,c.get('note',''),json.dumps(r))
                await other.bring_to_front(); await other.wait_for_timeout(700); await other.screenshot(path=f'{OUT}/c{n}_{v}.jpg',type='jpeg',quality=88)
        print('guest would have left',await B.evaluate('window.__gone'),'times')
        print('\n'.join(logs)[-3000:])
        await b.close()
asyncio.run(main())
