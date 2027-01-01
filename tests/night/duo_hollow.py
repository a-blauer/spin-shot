# duo_hollow.py OUT.jpg: level 36 on two machines, side by side: what the host sees and what his friend sees at the same moment: every kind of enemy and what it does, a grave lamp and whom it raises, the gate, the procession (NOTES 605)
import asyncio, io, json, os, re, sys, http.server, threading, functools
from PIL import Image
from playwright.async_api import async_playwright
SRC = open(os.path.dirname(os.path.abspath(__file__)) + '/../review/coop_guns.py').read(); MOCK = re.search(r"MOCK = r'''(.*?)'''", SRC, re.S).group(1); OUT = sys.argv[1]; W, H = 960, 540
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=os.environ.get('DIST', '/tmp/w33/dist'))); threading.Thread(target=s.serve_forever, daemon=True).start(); logs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); ctx = await b.new_context(viewport={'width': W, 'height': H}); await ctx.add_init_script(MOCK); L = []
        for i in range(2):
            pg = await ctx.new_page(); pg.set_default_timeout(400000); pg.on('pageerror', lambda e, i=i: logs.append(f'[pageerror {i}] {e} {(e.stack or "")[:300]}')); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player)', timeout=240000); L.append(pg)
        A, B = L
        for pg in L: await pg.evaluate("async()=>{window.__dmhHold=true;__metaOff();const M=__Meta;for(let k=1;k<=40;k++)M.clearLevel(k);M.setLevelPick(36);for(const q of ['bon1','cul1'])await __loadFolk(q);const g=__dmh;window.__rr=g.render.bind(g);g.render=()=>{};}")
        await A.evaluate("async()=>{await __dmh.net.host('Hosty');}"); await A.wait_for_timeout(500); code = await A.evaluate('__dmh.net.code'); await B.evaluate("async(c)=>{await __dmh.net.join(c,'Joiner');}", code); await B.wait_for_timeout(500)
        await A.evaluate('__beginRun()'); await A.evaluate('__sim(20)'); await B.wait_for_timeout(400); await B.evaluate('__beginRun()'); await B.wait_for_timeout(400)
        for pg in L: await pg.evaluate("()=>{const g=__dmh;g.godMode=true;g.phaseTimer=0;g.player.god=true;g.hud.helpT=99;window.__fl={};const p=g.projectiles,sp=p.spawn.bind(p);p.spawn=(c)=>{if(c)__fl[c.kind]=(__fl[c.kind]||0)+1;return sp(c);};const au=g.audio,pa=au.playAt.bind(au);window.__bad=[];au.playAt=(n,p,v,r,...q)=>{if(!(Number.isFinite(p.x+p.y+p.z)&&Number.isFinite(v??1)&&Number.isFinite(r??1))){if(__bad.length<8)__bad.push([n,p.x,p.y,p.z,v,r,g.boss&&g.boss.act?g.boss.act.n+' '+g.boss.act.t:'-',g.time]);return;}return pa(n,p,v,r,...q);};window.__mk=[];const H=g.hazards,m=H.marker.bind(H);H.marker=(at,d,r,de,c,look,...q)=>{__mk.push([look,Math.round(at.x),Math.round(at.z),Math.round(r),+(+de).toFixed(2)]);return m(at,d,r,de,c,look,...q);};}")
        async def two(n, x, y, z, yaw, pitch, at=None):
            for _ in range(n):
                for j, pg in enumerate(L): await pg.evaluate("([x,y,z,yaw,pitch,n,at])=>{const g=__dmh,A=g.descent.A(),R=g.descent.rule,P=g.player;for(let i=0;i<n;i++){P.pos.set(A.c[0]+x,R.gh(x,y)+z,A.c[1]+y);P.vel.set(0,0,0);P.health=P.maxHealth;P.dead=P.downed=false;P.yaw=yaw;P.pitch=pitch;if(at)P.yaw=Math.atan2(-(A.c[0]+at[0]-P.pos.x),-(A.c[1]+at[1]-P.pos.z));__sim(1,{});}}", [x + (110 if j else -110), y, z, yaw, pitch, 4, at])
                await B.wait_for_timeout(5)
        rows = []; ST = "()=>{const g=__dmh,R=g.descent.rule,o={},st={};for(const E of g.enemies)if(!E.dead&&E.puppet){const k=E.def.model;o[k]=(o[k]||0)+1;if(E.stance&&E.stance.n)st[k+':'+E.stance.n]=(st[k+':'+E.stance.n]||0)+1;}return {k:R.k,won:!!R.won,kinds:o,doing:st,lamps:R.lamps.L.map(e=>e.st).join(''),up:R.lamps.up.L.map(a=>a.st+(a.k||'')),walk:+R.pc.t.toFixed(1),goal:R.panel()?R.panel().text+' '+R.panel().prog:null};}"
        async def shot(name):
            r = []
            for pg in L: await pg.evaluate("()=>{__rr(0.016);__rr(0.016);}"); r.append(Image.open(io.BytesIO(await pg.screenshot(type='png'))).convert('RGB'))
            rows.append(r); a, c = [await pg.evaluate(ST) for pg in L]; print(name, '\n   host  ', json.dumps(a), '\n   friend', json.dumps(c), flush=True)
        pi = 3.14159; SP = "([L,x,y])=>{const g=__dmh,A=g.descent.A(),R=g.descent.rule,V=__THREE.Vector3;for(const E of g.enemies)E.dead=E.remove=true;g.pickSpawn=()=>null;return L.map(([m,dx,dy],i)=>{const d=__DATA.enemies.findIndex(e=>e.model===m),E=g.spawnEnemy(d,new V(A.c[0]+x+dx,R.gh(x+dx,y+dy)+110,A.c[1]+y+dy),false,-1,1,40,0,true);if(E){E.emerge=0;E.noLoot=true;E.attackCd=99;}return !!E;});}"
        X, Y = -300, -8300; await two(6, X, Y, 95, pi, 0)
        await A.evaluate(SP, [[['Rattler', -380, 760], ['Rattler', -190, 820], ['BoneHound', 0, 640], ['Headpitcher', 230, 980], ['GraveGuard', 420, 800], ['Candlehead', -520, 900], ['Mourner', 120, 1100], ['Pallbearer', -60, 1250], ['Moneybones', 600, 900]], X, Y]); await two(3, X, Y, 95, pi, 0); await shot('everybody')
        for k in range(5): await two(6, X, Y, 95, pi, 0); await shot('they come %d' % k)
        await A.evaluate("()=>{for(const E of __dmh.enemies)if(!E.dead){const m=E.def.model;E.attackCd=9;if(m!=='Rattler'&&m!=='Candlehead')E.dead=E.remove=true;else{E.k=E.k||{};E.k.cd=0;if(m==='Rattler')E.k.do=E.id%2+1;}}}"); await A.evaluate("([x,y])=>{const g=__dmh,A=g.descent.A(),R=g.descent.rule;for(const E of g.enemies)if(!E.dead){E.pos.set(A.c[0]+x+(E.id%5-2)*170,R.gh(x,y+1000)+100,A.c[1]+y+1000);}}", [X, Y])
        for k in range(6): await two(3, X, Y, 95, pi, 0); await shot('ribs, all fours, the knife %d' % k)
        # the lamp: lit by the friend, and who dies in its light
        LX, LY = 760, -9650; await two(4, LX - 60, LY - 620, 95, pi, 0, [LX, LY]); await A.evaluate(SP, [[['Rattler', -200, 120], ['Rattler', 160, 220], ['GraveGuard', -30, 330], ['Rattler', 260, 60], ['Rattler', -60, 900], ['Candlehead', 180, 980]], LX, LY]); await two(2, LX - 60, LY - 620, 95, pi, 0, [LX, LY]); await B.evaluate("()=>{const R=__dmh.descent.rule,T=R.lamps.L[0].T;R.took(T,5,new __THREE.Vector3(0,0,1),T.pos.clone(),1e7);}"); await two(4, LX - 60, LY - 620, 95, pi, 0, [LX, LY]); await shot('the friend has shot the lamp')
        await A.evaluate("([x,y])=>{const g=__dmh,R=g.descent.rule;for(const E of g.enemies)if(!E.dead){const [a,b]=R.loc(E.pos);if(Math.hypot(a-x,b-y)<600)E.takeHit(1e9,E.pos,E.pos.clone().set(0,0,1),false);}}", [LX, LY])
        for k in range(5): await two(6, LX - 60, LY - 620, 95, pi, 0, [LX, LY]); await shot('raised %d' % k)
        # the seal, the gate, the way on
        await A.evaluate("()=>{const g=__dmh;for(const E of g.enemies)E.dead=E.remove=true;const R=g.descent.rule;g.toSpawn=g.spawned=g.hordeK=Math.max(g.hordeK,g.toSpawn);R.stK=g.hordeK;}"); await two(40, 0, -5900, 95, pi, 0.05); await shot('the seal'); await B.evaluate("()=>{const R=__dmh.descent.rule;if(R.budLit)for(let i=0;i<30;i++)R.took(R.budLit.T,5,new __THREE.Vector3(0,0,1),R.budLit.T.pos.clone(),1e7);}"); await two(14, 0, -5900, 95, pi, 0.05); await shot('the friend has shot it'); await A.evaluate("()=>{const R=__dmh.descent.rule;if(!R.k&&R.budLit)R.hurt(R.budLit.T,99,new __THREE.Vector3(0,0,1));}"); await two(24, 0, -5900, 95, pi, 0.05); await shot('open')
        im = Image.new('RGB', (2 * W, H * len(rows)))
        for j, r in enumerate(rows):
            for i, q in enumerate(r): im.paste(q, (i * W, j * H))
        n = (len(rows) + 2) // 3; S = Image.new('RGB', (W * 2, n * H // 3 * 1)); 
        for j, r in enumerate(rows):
            for i, q in enumerate(r): S.paste(q.resize((W // 3, H // 3)), ((j % 3) * (W * 2 // 3) + i * (W // 3), (j // 3) * (H // 3)))
        S.save(OUT, quality=88)
        for l in logs[:8]: print(l[:500])
        print('errors', len(logs)); [print('  sounds with a broken number', await pg.evaluate('()=>JSON.stringify(__bad)'), 'thrown', await pg.evaluate('()=>JSON.stringify(__fl)')) for pg in L]; await b.close()
    s.shutdown()
asyncio.run(main())
