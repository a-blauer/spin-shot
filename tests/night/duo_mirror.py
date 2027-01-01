# duo_mirror.py OUT.jpg: level 38 on two machines, side by side: a friend shoots a mirror and both are on the other side, the same ghosts for both and what they do, back again, the doorbell and the gong, the ballroom, somebody who joins while they are over there, the end (NOTES 609)
import asyncio, io, json, os, re, sys, http.server, threading, functools
from PIL import Image
from playwright.async_api import async_playwright
SRC = open(os.path.dirname(os.path.abspath(__file__)) + '/../review/coop_guns.py').read(); MOCK = re.search(r"MOCK = r'''(.*?)'''", SRC, re.S).group(1); OUT = sys.argv[1]; W, H = 960, 540
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
PREP = "async()=>{window.__dmhHold=true;__metaOff();const M=__Meta;for(let k=1;k<=40;k++)M.clearLevel(k);M.setLevelPick(38);for(const q of ['bon1','cul1','gho1'])await __loadFolk(q);const g=__dmh;window.__rr=g.render.bind(g);g.render=()=>{};}"
SAFE = "()=>{const g=__dmh;g.godMode=true;g.phaseTimer=0;g.player.god=true;g.hud.helpT=99;const R=g.descent.rule;if(R&&R.mir)R.mir.lazy=true;window.__cu=[];if(R){const c=R.cued.bind(R);R.cued=(k,a)=>{__cu.push([k,JSON.stringify(a),+g.time.toFixed(2)]);return c(k,a);};}window.__mk=[];const H=g.hazards,m=H.marker.bind(H);H.marker=(at,d,r,de,c,look,...q)=>{__mk.push([look,Math.round(at.x),Math.round(at.z),Math.round(r),+(+de).toFixed(2)]);return m(at,d,r,de,c,look,...q);};window.__fl={};const p=g.projectiles,sp=p.spawn.bind(p);p.spawn=(c)=>{if(c&&/^(Kiss|Tray|Goblet|Broadside|Bone|Skull)/.test(c.kind||''))__fl[c.kind]=(__fl[c.kind]||0)+1;return sp(c);};}"
ST = "()=>{const g=__dmh,R=g.descent.rule,q=Math.round,A=g.descent.A(),o={};let here=0,n=0,da=0;for(const E of g.enemies)if(!E.dead&&E.puppet){const k=E.def.model;o[k]=(o[k]||0)+1;if(E.ghost){n++;here+=E.puppet.here||0;}if(E.dance||E.danced)da++;}const p=R.panel()||{};return {k:R.k,side:R.sd,cool:+R.mir.cool.toFixed(1),there:R.there,go:!!R.go,kin:o,here:n?+(here/n).toFixed(2):null,dancing:da,panel:[p.text,p.how].join(' / '),doors:R.doors.map(d=>!!d.open+' '+q(d.a)),won:!!R.won,fin:R.fin?+R.fin.t.toFixed(1):null,thrown:Object.assign({},window.__fl)};}"
POSN = "()=>{const g=__dmh,A=g.descent.A();return g.enemies.filter(E=>!E.dead&&E.puppet&&E.def.folk==='gho1').map(E=>[E.netId||E.nid||E.id,E.def.model,Math.round(E.pos.x-A.c[0]),Math.round(E.pos.z-A.c[1]),E.puppet.yaw3?+E.puppet.yaw3.toFixed(2):0]);}"
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=os.environ.get('DIST', '/tmp/w33/dist'))); threading.Thread(target=s.serve_forever, daemon=True).start(); logs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); ctx = await b.new_context(viewport={'width': W, 'height': H}); await ctx.add_init_script(MOCK); L = []
        async def page(i):
            pg = await ctx.new_page(); pg.set_default_timeout(400000); pg.on('pageerror', lambda e, i=i: logs.append(f'[pageerror {i}] {e} {(e.stack or "")[:300]}')); pg.on('console', lambda m, i=i: logs.append(f'[{m.type} {i}] {m.text[:300]}') if m.type == 'error' and 'ERR_' not in m.text and '40' not in m.text else None)
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player)', timeout=240000); await pg.evaluate(PREP); return pg
        for i in range(2): L.append(await page(i))
        A, B = L
        await A.evaluate("async()=>{await __dmh.net.host('Hosty');}"); await A.wait_for_timeout(500); code = await A.evaluate('__dmh.net.code'); await B.evaluate("async(c)=>{await __dmh.net.join(c,'Joiner');}", code); await B.wait_for_timeout(500)
        await A.evaluate('__beginRun()'); await A.evaluate('__sim(20)'); await B.wait_for_timeout(400); await B.evaluate('__beginRun()'); await B.wait_for_timeout(400)
        for pg in L: await pg.evaluate(SAFE)
        async def two(n, x, y, yaw, pitch, apart=190):
            for _ in range(n):
                for j, pg in enumerate(L): await pg.evaluate("([x,y,yaw,pitch,n])=>{const g=__dmh,A=g.descent.A(),T=A.terrain,P=g.player;for(let i=0;i<n;i++){P.pos.set(A.c[0]+x,T.H(A.c[0]+x,A.c[1]+y)+95,A.c[1]+y);P.vel.set(0,0,0);P.health=P.maxHealth;P.dead=P.downed=false;P.yaw=yaw;P.pitch=pitch;__sim(1,{});}}", [x + (apart if j else -apart), y, yaw, pitch, 4])
                await B.wait_for_timeout(5)
        rows = []
        async def shot(name, pic=True):
            r = []
            if pic:
                for pg in L: await pg.evaluate("()=>{__rr(0.016);__rr(0.016);}"); r.append(Image.open(io.BytesIO(await pg.screenshot(type='png'))).convert('RGB'))
                rows.append(r)
            a, c = [await pg.evaluate(ST) for pg in L]; print(name, '\n   host  ', json.dumps(a), '\n   friend', json.dumps(c), flush=True)
        async def same(tol=170):
            a, c = [dict((q[0], q) for q in await pg.evaluate(POSN)) for pg in L]; both = [k for k in a if k in c]; off = [(k, a[k], c[k]) for k in both if ((a[k][2] - c[k][2]) ** 2 + (a[k][3] - c[k][3]) ** 2) ** 0.5 > tol]; print('   ghosts: host', len(a), 'friend', len(c), 'the same', len(both), 'far apart', len(off), off[:3], flush=True)
        pi = 3.14159
        await two(40, 900, -9700, pi + 0.9, 0.06); await shot('the garden')
        await B.evaluate("()=>{const R=__dmh.descent.rule,T=R.T.find(t=>t.mirror===0);R.took(T,50,new __THREE.Vector3(0,0,1),T.pos.clone(),1e7);}"); await two(2, 900, -9700, pi + 0.9, 0.06); await shot('the friend has shot the mirror'); await two(3, 900, -9700, pi + 0.9, 0.06); await shot('it breaks')
        await two(30, 900, -9700, pi + 0.15, 0.06); await shot('the other side'); await same(); await two(60, 200, -9300, pi, 0.06); await shot('they have seen us'); await same()
        for m in ('Belle', 'Footman', 'Duchess', 'Beau', 'Portrait'):
            await A.evaluate("(m)=>{const g=__dmh,P=g.player,V=__THREE.Vector3;for(const E of g.enemies)E.dead=E.remove=true;g.descent.rule.comes=()=>null;const i=g.data.enemies.findIndex(e=>e.folk&&e.model===m);for(const k of [-1,1]){const E=g.spawnEnemy(i,P.pos.clone().add(new V(k*300+190,40,760)),false,-1,1,1,0,false);if(E){E.hereT=1;E.attackCd=0.2;}}}", m)
            await two(26, 200, -9300, pi, 0.06); await shot(m + ' 1'); await two(16, 200, -9300, pi, 0.06); await shot(m + ' 2', False)
        await A.evaluate("()=>{const g=__dmh,R=g.descent.rule;delete R.comes;for(const E of g.enemies)E.dead=E.remove=true;R.cue('mx',[0,0]);}"); await two(30, 200, -9300, pi, 0.06); await shot('back again')
        await B.evaluate("()=>{const R=__dmh.descent.rule;}"); await A.evaluate("()=>{const g=__dmh,R=g.descent.rule;R.cue('door',0);}"); await two(30, 0, -5500, pi, 0.06); await shot('the front door')
        await two(16, 0, -2600, pi, 0.06); await A.evaluate("()=>{const g=__dmh,R=g.descent.rule;for(const E of g.enemies)E.dead=E.remove=true;R.cue('mx',[3,1]);}"); await two(44, 0, -3600, pi, 0.12); await shot('the ball'); await same()
        # somebody comes in while they are over there
        if os.environ.get('LATE', '1') == '1':
            await B.evaluate("()=>{try{__dmh.net.leave&&__dmh.net.leave();}catch(e){}}"); await B.close(); await A.evaluate('__sim(20)'); await A.wait_for_timeout(300); B = await page(2); L[1] = B; await B.evaluate("async(c)=>{await __dmh.net.join(c,'Late');}", code); await B.wait_for_timeout(600); await A.evaluate('__sim(20)'); await B.evaluate('__beginRun()'); await B.wait_for_timeout(400); await B.evaluate(SAFE); await two(40, 0, -3600, pi, 0.12); await shot('a third one comes in late'); await same()
        await A.evaluate("()=>{const g=__dmh,R=g.descent.rule;for(const E of g.enemies)E.dead=E.remove=true;R.cue('mx',[3,0]);R.cue('door',1);}"); await two(30, 0, 1500, pi, 0.06); await shot('the terrace door'); await two(20, 0, 4300, pi, 0.06); await shot('the lake')
        await A.evaluate("()=>{const g=__dmh,R=g.descent.rule;for(const E of g.enemies)E.dead=E.remove=true;g.pickSpawn=()=>null;R.cue('end',0);}")
        for T in (16, 60, 60, 60, 90): await two(T, 0, 4300, pi, 0.10); await shot('end')
        im = Image.new('RGB', (2 * W, H * len(rows)))
        for j, r in enumerate(rows):
            for i, q in enumerate(r): im.paste(q, (i * W, j * H))
        im = im.resize((im.width // 2, im.height // 2)); im.save(OUT, quality=86)
        for l in logs[:12]: print(l[:500])
        print('errors', len(logs)); await b.close()
    s.shutdown()
asyncio.run(main())
