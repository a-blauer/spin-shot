# two pages in one context, a BroadcastChannel-backed mock of the artifact `room` capability
import asyncio, os, random, json, math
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
async def main():
    shot.serve() if False else __import__('threading').Thread(target=__import__('http.server').server.ThreadingHTTPServer(('127.0.0.1',PORT),__import__('functools').partial(QQ,directory=os.environ.get('DIST','/tmp/fldist'))).serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 240, 'height': 135})
        await ctx.add_init_script(MOCK)
        logs = []
        pages = []
        for i in range(3):
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e, i=i: logs.append(f'[pageerror {i}] {e} {(e.stack or "")[:400]}'))
            pg.on('console', lambda m, i=i: logs.append(f'[{m.type} {i}] {m.text}') if m.type == 'error' else None)
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test')
            await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=180000)
            pages.append(pg)
        print('loaded',flush=True)
        A, B, C = pages
        import sys
        LV0=int(sys.argv[1]) if len(sys.argv)>1 else 1
        for pg in (A,B,C): await pg.evaluate("(n)=>{window.__dmhHold=true;__metaOff();const M=__Meta;for(let k=1;k<=24;k++)M.clearLevel(k);M.setLevelPick(n);}",LV0)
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
        ST="""(() => { const g=__dmh,D=g.descent,R=D.rule; if(!R||!R.sk)return 'no rule'; const q=Math.round,A=g.enemies.filter(e=>!e.dead); let out=0;for(const E of A){const [x,y]=R.loc(E.pos);if(E.ai!=='Flyer'&&E.grounded&&(Math.abs(x)>4900||y>6400))out++;} return {role:g.net.role,ph:R.ph,arg:R.arg,pt:+R.pt.toFixed(1),bt:+Math.min(900,R.bt).toFixed(2),open:+R.sk.a.toFixed(3),k:+R.charge.toFixed(2),gold:R.sk.gi,T:[R.T_.shut,q(R.T_.pos.x),q(R.T_.pos.y)],alive:A.length,out,ls:D.ls?+D.ls.t.toFixed(1):null,min:D.ls&&D.ls.min,hp:q(g.player.health),lift:!!R.lift,at:R.loc(g.player.pos).map(q),y:q(g.player.pos.y),marks:R.marks.length,carry:!!g.carry}; })()"""
        L=[A,B]
        async def two(n):
            for k in range(n):
                for pg in L: await pg.evaluate('__sim(4)')
                await B.wait_for_timeout(6)
        async def say(t):
            print('--', t, flush=True)
            for pg in L: print('   ', json.dumps(await pg.evaluate(ST)), flush=True)
        await two(20); await say('at the start'); await two(120); await say('later')
        await A.evaluate("__dmh.descent.rule.pt=1e3"); await two(8); await say('a fang is gold')
        # the guest shoots it with a real bullet
        print(await B.evaluate("""(()=>{const g=__dmh,R=g.descent.rule,P=g.player,p=R.T_.pos;const V=p.clone().set(0,0,0);const [x,y]=R.loc(p);P.pos.copy(R.w(x*0.5,y*0.5,150));P.vel.set(0,0,0);const e=P.eye();const dx=p.x-e.x,dy=p.y+R.T_.h*0.5-e.y,dz=p.z-e.z;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(dy,Math.hypot(dx,dz));return [x,y].map(Math.round);})()"""))
        for k in range(14):
            await B.evaluate("(()=>{const g=__dmh,R=g.descent.rule,P=g.player,p=R.T_.pos;const e=P.eye();const dx=p.x-e.x,dy=p.y+R.T_.h*0.5-e.y,dz=p.z-e.z;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(dy,Math.hypot(dx,dz));__sim(4,{fire:true,firePressed:true});})()"); await A.evaluate('__sim(4)'); await B.wait_for_timeout(8)
        await say('the guest has fired at it'); await two(12); await say('a second on'); await two(40); await say('while she is shut'); await two(90); await say('opening')
        # somebody comes in late
        await C.evaluate("async(c)=>{await __dmh.net.join(c,'Late');}",code); await C.wait_for_timeout(700); await C.evaluate("(()=>{__beginRun();__dmh.godMode=true;const r=__dmh.renderer||(__dmh.R&&__dmh.R.renderer);if(r)r.render=()=>{};})()"); L=[A,B,C]
        await two(60); await say('one has come in late')
        await A.evaluate("__dmh.descent.rule.pt=1e3"); await two(8); await say('gold again'); await A.evaluate("(()=>{const R=__dmh.descent.rule;R.go(2,R.arg);})()"); await two(4); await say('the host has shot it'); await two(30); await say('two seconds later')
        # the guest goes over the edge
        await B.evaluate("(()=>{const g=__dmh,R=g.descent.rule,P=g.player;g.godMode=false;P.pos.copy(R.w(5300,1000,-200));P.vel.set(0,-300,0);P.grounded=false;})()"); await two(10); await say('the guest has fallen'); await two(60); await say('and is back')
        print('\n'.join(sorted(set(logs)))[:1500])
        await b.close()
asyncio.run(main())
