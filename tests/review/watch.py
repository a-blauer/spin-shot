# coop_whole.py KEY,KEY|all [SECS=420] : whole levels on two machines (NOTES 562): the host plays with a helped bot (what is near drops dead, it goes where the level wants it), the guest is beside him. Every few seconds: do both read the same objective, the same number of kills, the same boss; does the level end on both; any errors
# two pages in one context, a BroadcastChannel-backed mock of the artifact `room` capability
import asyncio, os, random, json, math, re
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
import io
from PIL import Image, ImageDraw
import numpy as np
FR = []
SNAP = '''async(cam)=>{const g=__dmh,P=g.player,C=g.camera;window.__draw=true;g.vm.hidden=true;P.updateCamera(0.016);const u=P.updateCamera;P.updateCamera=()=>{};if(cam){const f=C.getWorldDirection(new __THREE.Vector3());f.y=0;f.normalize();const p=P.pos.clone().addScaledVector(f,-1500);p.y+=850;C.position.copy(p);C.lookAt(P.pos.x+f.x*900,P.pos.y,P.pos.z+f.z*900);C.updateMatrixWorld();}g.render(0.016);g.render(0.016);P.updateCamera=u;window.__draw=false;}'''
def save():
    import math
    out = []
    for n, im in FR:
        a = np.asarray(im).astype(int); o = (a[..., 0] > 190) & (a[..., 1] > 70) & (a[..., 1] < 190) & (a[..., 2] < 110) & (a[..., 0] - a[..., 2] > 110); tall = o.sum(0).max() / a.shape[0]; out.append((tall, o.mean(), n, im))
    print('tallest orange column', [(round(t, 2), n) for t, m, n, im in sorted(out, key=lambda q: -q[0])[:14]], flush=True)
    k = 0; per = 40
    for i in range(0, len(out), per):
        S = out[i:i + per]; W = Image.new('RGB', (320 * 5, 180 * math.ceil(len(S) / 5)))
        for j, (t, m, n, im) in enumerate(S): q = im.resize((320, 180)); ImageDraw.Draw(q).text((3, 3), n + ' %.2f' % t, fill=(255, 255, 0)); W.paste(q, (320 * (j % 5), 180 * (j // 5)))
        W.save(os.environ.get('SHEET', '/tmp/w36/watch') + '_%d.jpg' % k, quality=85); k += 1
    print('sheets', k, flush=True)
async def main():
    shot.serve() if False else __import__('threading').Thread(target=__import__('http.server').server.ThreadingHTTPServer(('127.0.0.1',PORT),__import__('functools').partial(QQ,directory=os.environ.get('DIST','/tmp/fldist'))).serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b_ = b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 480, 'height': 270})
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
        A, B = pages; KEYS = _s.argv[1]; SECS = float(_s.argv[2]) if len(_s.argv) > 2 else 420
        ks = await A.evaluate('__levels().map(q=>[q.key,q.n])'); ks = [k for k in ks if KEYS == 'all' or k[0] in KEYS.split(',')]
        for pg in (A, B): await pg.evaluate("()=>{window.__dmhHold=true;__metaOff();const M=__Meta;for(let k=1;k<=40;k++)M.clearLevel(k);}"); await pg.evaluate("(()=>{const r=__dmh.renderer;if(r&&!r.__real){r.__real=r.render.bind(r);r.render=(...a)=>{if(window.__draw)r.__real(...a);};}document.querySelectorAll('#hud,.hud').forEach(e=>e.style.visibility='hidden');})()")
        ST = """()=>{const g=__dmh,D=g.descent,R=D&&D.rule,T=(f)=>{try{return f();}catch(e){return 'ERR '+e.message;}},p=R&&R.panel?T(()=>R.panel()):null;return {lv:D&&D.level?D.level.n:0,ph:g.phase,k:g.killed,n:g.toSpawn,al:g.enemies.filter(e=>!e.dead).length,p:p?[p.title,p.text,p.prog].join(' / '):null,done:!!(D&&D.cleared),vic:!!g.victory,boss:g.boss&&!g.boss.dead?[g.boss.boss?g.boss.boss.name:g.boss.name,Math.round(g.boss.health/g.boss.maxHealth*100)]:null};}"""
        HELP = """(n)=>{const g=__dmh,D=g.descent,P=g.player,A=D.A(),V=__THREE.Vector3,TT=A.terrain;g.godMode=true;P.god=true;for(let i=0;i<n&&!D.cleared&&!g.victory;i++){if(i%6===0){const R=D.rule;let b=null;try{b=R&&R.bot?R.bot():null;}catch(e){}if(b){const dx=b.x-P.pos.x,dz=b.z-P.pos.z,d=Math.hypot(dx,dz);if(d>250){const s=Math.min(d,110);P.pos.x+=dx/d*s;P.pos.z+=dz/d*s;P.pos.y=(TT?TT.H(P.pos.x,P.pos.z):0)+95;P.vel.set(0,0,0);}}
          if(b&&R.behind&&i===0&&(window.__beh=(window.__beh||0)+1)%30===0)try{if(R.behind()){P.pos.set(b.x,(TT?TT.H(b.x,b.z):0)+95,b.z);P.vel.set(0,0,0);}}catch(e){}
          let m=0;for(const E of g.enemies){if(E.dead||E.burrowed||E.emerge>0.4)continue;if(E.isBoss){E.health-=E.maxHealth*0.004;if(E.health<=0)E.takeHit(1e9,E.pos,new V(0,0,1),false);continue;}const d=Math.hypot(E.pos.x-P.pos.x,E.pos.z-P.pos.z);if(d<5200&&m<7&&Math.random()<0.8){m++;E.takeHit(1e9,P.pos,new V(0,0,1),false);}}
          if(g.boss&&g.boss.parts)for(const q of g.boss.parts)if(!q.dead&&q.hp>0)q.hp-=q.maxHp*0.002;if(R&&R.hurtAll)R.hurtAll(0.002);if(R&&R.T)for(const T of R.T)if(T.knot&&T.st===0)try{R.hurt(T,(T.max||T.hp0||400)*0.05,new V(0,0,1));}catch(e){}}__sim(1,window.__bot.input);P.health=P.maxHealth;}return [P.pos.x,P.pos.y,P.pos.z];}"""
        first = True
        for key, n in ks:
            del logs[:]
            for pg in (A, B): await pg.evaluate("(n)=>{__Meta.setLevelPick(n);}", n)
            for pg in (A, B): await pg.evaluate("async(k)=>{const D=(__levels().find(q=>q.key===k)||{}),A=__dmh&&window.__ARENAS?__ARENAS[D.arena]:null,F={redroad:['gob1'],fling:['gob1','gob2','gobwolf'],bowl:['gob1','gob2','gob3','gobtiny'],granny:['gob1','gob2','gob3','gobgran']}[k]||[];for(const q of F)try{await __loadFolk(q);}catch(e){}if(k==='fling')await __loadBoss('B_Skarn');void A;}", key)
            if first:
                await A.evaluate("async()=>{await __dmh.net.host('Hosty');}"); await A.wait_for_timeout(600); code = await A.evaluate('__dmh.net.code'); await B.evaluate("async(c)=>{await __dmh.net.join(c,'Joiner');}", code); await B.wait_for_timeout(600); first = False
            await A.evaluate("__beginRun()"); await A.evaluate("__sim(20)"); await B.wait_for_timeout(500); await B.evaluate("__beginRun()"); await B.wait_for_timeout(500)
            await A.evaluate("(() => { const g=__dmh; g.godMode=true; g.phaseTimer=0; })()"); await B.evaluate("()=>{const g=__dmh;g.godMode=true;g.player.god=true;}")
            for pg in (A, B): await pg.evaluate("(()=>{const r=__dmh.renderer;if(r&&!r.__real){r.__real=r.render.bind(r);r.render=(...a)=>{if(window.__draw)r.__real(...a);};}document.querySelectorAll('#hud,.hud').forEach(e=>e.style.visibility='hidden');})()")
            await A.evaluate(open('/home/claude/dmh-test/bot/bot.js').read()); await A.evaluate('()=>{__bot.reset();__dmh.tip=()=>{};}')
            T = 0.0; bad = {}; seen = []; samples = 0; last = None
            while T < SECS:
                p = await A.evaluate(HELP, 12); await B.evaluate("([p,m])=>{const P=__dmh.player;if(m){P.pos.set(p[0]+90,p[1]+10,p[2]+60);P.vel.set(0,0,0);}P.health=P.maxHealth;__sim(12);}", [p, round(T * 5) % 4 == 0]); await B.wait_for_timeout(3); T += 0.2
                if round(T * 5) % int(os.environ.get('EVERY', '20')) == 0:
                    for who, pg in (('H', A), ('G', B)):
                        for cam in (0, 1): await pg.evaluate(SNAP, cam); im = Image.open(io.BytesIO(await pg.screenshot(type='png'))).convert('RGB'); FR.append((who + str(cam) + ' ' + str(round(T)), im))
                if round(T * 5) % 15 == 0:
                    a, b = await A.evaluate(ST), await B.evaluate(ST); samples += 1
                    for q in ('p', 'lv', 'ph', 'boss'):
                        va, vb = a[q], b[q]
                        if q == 'boss' and va and vb: va, vb = va[0], vb[0]
                        if q == 'p' and va and vb and re.sub(r'\d+', '#', va) == re.sub(r'\d+', '#', vb): va = vb = None
                        if va != vb: bad.setdefault(q, []).append((round(T), str(va)[:90], str(vb)[:90]))
                    if a['p'] != last: last = a['p']; seen.append(last)
                    if a['done'] or a['vic']: break
            for _ in range(20): await A.evaluate('__sim(6)'); await B.evaluate('__sim(6)'); await B.wait_for_timeout(5)
            a, b = await A.evaluate(ST), await B.evaluate(ST)
            print('%d %s: %d s, last read: %s | host done %s/%s, guest done %s/%s, kills %s/%s and %s, objectives read %d' % (n, key, T, str(last)[:70], a['done'], a['vic'], b['done'], b['vic'], a['k'], a['n'], b['k'], len(seen)), flush=True)
            for q, L in bad.items(): print('    %s differs in %d of %d: %s' % (q, len(L), samples, L[:4]), flush=True)
            for l in [x for x in logs if 'ERR_' not in x and '404' not in x and '403' not in x][:4]: print('    ', l[:400], flush=True)
            for pg in (A, B): await pg.evaluate("()=>{const g=__dmh;try{g.net.leave&&0;}catch(e){}}")
            if len(ks) > 1:   # the next level in fresh pages
                for pg in (B, A): await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=180000); await pg.evaluate("()=>{window.__dmhHold=true;__metaOff();const M=__Meta;for(let k=1;k<=40;k++)M.clearLevel(k);}")
                first = True
        save(); await b_.close()
asyncio.run(main())
