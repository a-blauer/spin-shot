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
        ST="""(() => { const g=__dmh,R=g.descent.raid; if(!R)return 'no fight'; const E=g.boss,q=Math.round; return {role:g.net.role,ph:R.ph,t:+R.t.toFixed(1),act:R.act,mode:R.mode,at:[q(R.bx),q(R.by),+R.mo.yaw.x.toFixed(2)],hx:[q(R.hx),q(R.hy)],hip:q(R.mo.hip.p.y),cut:+(R.mo.cutK||0).toFixed(2),cloth:q((R.felt||R.cloth).r),hour:+R.hour.toFixed(1),top:R.tp?[q(R.tp.x),q(R.tp.y),+R.tp.t.toFixed(1)]:0,mv:R.mv.map(m=>m.k.slice(2)+m.t.toFixed(1)).join(','),pup:Object.keys(R.pup.on).join(''),hp:E?+(E.health/E.maxHealth).toFixed(2):null,door:+R.door.k.toFixed(1),cl:g.descent.cleared?1:0,hurt:q(g.player.maxHealth-g.player.health)}; })()"""
        async def two(n):
            for k in range(n):
                for pg in L: await pg.evaluate('__sim(4)')
                await B.wait_for_timeout(6)
        async def say(t):
            print('--', t, flush=True)
            for pg in L: print('   ', json.dumps(await pg.evaluate(ST)), flush=True)
        L=[A,B]; far=[]
        async def gap(sec=''):
            a=await A.evaluate(ST); b=await B.evaluate(ST)
            if isinstance(a,dict) and isinstance(b,dict) and a['ph']==1:
                d=math.hypot(a['at'][0]-b['at'][0],a['at'][1]-b['at'][1]); far.append(round(d))
                if a['top'] and b['top']: tops.append(round(math.hypot(a['top'][0]-b['top'][0],a['top'][1]-b['top'][1])))
        tops=[]
        await two(30); await say('at the start'); await two(100); await say('she turns round'); await two(60); await say('first moves')
        for i in range(30): await two(12); await gap()
        await say('a while later'); print('how far apart she is on the two:', far, 'her spindle:', tops, flush=True)
        await A.evaluate("(()=>{const R=__dmh.descent.raid;R.stop();R.cast('m_top',[0,-1200,3.1]);R.wait={top:1e9};})()"); await two(20); await say('a spindle'); await B.evaluate("(()=>{for(let i=0;i<6;i++)__dmh.descent.raid.shove2(1,0,300);})()"); await two(6); await say('the guest has shot it to the left')
        await B.evaluate("(()=>{const R=__dmh.descent.raid,s=R.str;R.shot(R.w(0,-2500,150),new __THREE.Vector3(0,0,1),10);__dmh.net.emit('rl',{q:['s',3]});window.__pl=s.pluck.bind(s);window.__pn=[];s.pluck=(...a)=>{__pn.push(a[0]);return __pl(...a);};})()"); await two(8); print('strings that sounded at the guest', await B.evaluate('__pn'))
        await A.evaluate("(()=>{const E=__dmh.boss;E.health=E.maxHealth*0.6;})()"); far.clear(); tops.clear()
        for i in range(10): await two(20); await gap()
        await say('second act')
        for i in range(30): await two(20); await gap()
        await say('later in it'); print('apart:', far, 'spindle', tops, flush=True)
        await A.evaluate("(()=>{const E=__dmh.boss;E.health=E.maxHealth*0.3;})()"); far.clear()
        for i in range(12): await two(22); await gap()
        await say('third act')
        for i in range(12): await two(22); await gap()
        await say('later in it'); print('apart:', far, flush=True)
        await C.evaluate("async(c)=>{await __dmh.net.join(c,'Late');}",code); await C.wait_for_timeout(700); await C.evaluate("__beginRun()"); await C.wait_for_timeout(400); await C.evaluate("__dmh.godMode=true"); L.append(C)
        await two(50); await say('a third one has come in'); await two(80); await say('and is with it')
        await B.evaluate("(()=>{const g=__dmh,E=g.boss;g.player.dealDamage(E,1000,E.pos.clone(),new __THREE.Vector3(0,-1,0),false,1);})()"); await two(10); await say('the guest has shot her')
        await A.evaluate("(()=>{const E=__dmh.boss;E.takeHit(1e9,E.pos,new __THREE.Vector3(0,1,0),false);})()"); await two(40); await say('she comes undone'); await two(80); await say('the dragon'); await two(120); await say('over')
        for pg in L: print(await pg.evaluate("(()=>{const R=__dmh.descent.raid,D=R.dd||{};return JSON.stringify({hat:D.h0?(R.mo.capAt?[12,13,14].map(i=>Math.round(R.mo.capAt.elements[i])):R.mo.hat.position.toArray().map(Math.round)):0,brim:Math.round(D.br||0),cub:D.c?[Math.round(D.c.x),Math.round(D.c.y)]:0,eaten:!!D.eaten,cloth:Math.round((R.felt||R.cloth).r),door:R.door.k,box:R.door.box.enabled})})()"))
        for l in logs: 
            if 'ERR_' not in l and '404' not in l: print(l[:500])
        await b.close()
asyncio.run(main())
