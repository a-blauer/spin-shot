# duo_candle.py OUT.jpg: level 39 on two machines, side by side: both run over the keys (the same ones burn on both screens, and the friend's fire kills what the host keeps), the friend shoots the candle off the door, red keys, the seal and the gate, Father Tallow (what he does, where he is, his lamps), somebody who joins in the middle of the fight, the end (NOTES 611)
import asyncio, io, json, os, re, sys, http.server, threading, functools
from PIL import Image
from playwright.async_api import async_playwright
SRC = open(os.path.dirname(os.path.abspath(__file__)) + '/../review/coop_guns.py').read(); MOCK = re.search(r"MOCK = r'''(.*?)'''", SRC, re.S).group(1); OUT = sys.argv[1]; W, H = 960, 540
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
PREP = "async()=>{window.__dmhHold=true;__metaOff();const M=__Meta;for(let k=1;k<=40;k++)M.clearLevel(k);M.setLevelPick(39);for(const q of ['bon1','cul1','wax1','wax2'])await __loadFolk(q);const g=__dmh;window.__rr=g.render.bind(g);g.render=()=>{};}"
SAFE = "()=>{const g=__dmh;g.godMode=true;g.phaseTimer=0;g.player.god=true;g.hud.helpT=99;const R=g.descent.rule;if(R){R.playT=999;const c=R.cued.bind(R);window.__cu=[];R.cued=(k,a)=>{__cu.push([k,JSON.stringify(a)]);return c(k,a);};}}"
ST = "()=>{const g=__dmh,R=g.descent.rule,q=Math.round,A=g.descent.A(),o={};for(const E of g.enemies)if(!E.dead&&E.puppet&&!E.isBoss){const k=E.def.model;o[k]=(o[k]||0)+1;}const K=R.keys,S=[...K.st],p=R.panel()||{},e=g.boss||R.foe,Q=e&&e.puppet&&e.puppet.actor;return {k:R.k,held:S.map((s,i)=>s===1?i:-1).filter(i=>i>=0),burn:S.map((s,i)=>s===2?i:-1).filter(i=>i>=0),red:[...K.red].filter(v=>v>=0).length,kin:o,panel:[p.text,p.how].join(' / '),buds:R.buds.map(b=>b.T.st),bar:R.bar.map(b=>[q(b.G.position.z-A.c[1]),!!b.rest]),gate:q(R.scr.z),still:R.still.filter(s=>s.on).length,lamps:R.drops.map(d=>d.m?d.m+' '+q(d.G.position.x-A.c[0])+','+q(d.G.position.z-A.c[1]):'-').filter(x=>x!=='-'),boss:e&&!e.dead?{act:e.act?e.act.n+' '+(+e.act.t||0).toFixed(1):'-',x:q(e.pos.x-A.c[0]),y:q(e.pos.z-A.c[1]),yaw:Q?+e.puppet.yaw3.toFixed(1):null,hp:+(e.health/e.maxHealth).toFixed(2),four:!!(Q&&Q.four)}:null,won:!!R.won,fin:R.ves.fin?+(R.ves.ft||R.ves.t||0).toFixed(1):0,dark:+(R.dark||0).toFixed(2)};}"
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
        PUT = "([x,y,yaw,pitch,n,dx,dy])=>{const g=__dmh,A=g.descent.A(),P=g.player;for(let i=0;i<n;i++){const X=A.c[0]+x+dx*i,Z=A.c[1]+y+dy*i;P.pos.set(X,g.zoneZ(X,Z)+92,Z);P.vel.set(dx*60,0,dy*60);P.health=P.maxHealth;P.dead=P.downed=false;P.yaw=yaw;P.pitch=pitch;__sim(1,{});}}"
        async def two(n, x, y, yaw, pitch, apart=300, dx=0, dy=0):
            for k in range(n):
                for j, pg in enumerate(L): await pg.evaluate(PUT, [x + (apart if j else -apart) + dx * 4 * k, y + dy * 4 * k, yaw, pitch, 4, dx, dy])
                await B.wait_for_timeout(5)
        rows = []; prev = {}
        async def shot(name, pic=True):
            r = []
            if pic:
                for pg in L: await pg.evaluate("()=>{__rr(0.016);__rr(0.016);}"); r.append(Image.open(io.BytesIO(await pg.screenshot(type='png'))).convert('RGB'))
                rows.append(r)
            a, c = [await pg.evaluate(ST) for pg in L]; print(name, '\n   host  ', json.dumps(a), '\n   friend', json.dumps(c), flush=True); return a, c
        pi = 3.14159; WIPE = "()=>{const g=__dmh;for(const E of g.enemies)if(!E.isBoss)E.dead=E.remove=true;g.pickSpawn=()=>null;g.descent.rule.cxTick=()=>{};}"
        for pg in L: await pg.evaluate(WIPE)
        await two(14, 0, -10200, pi, 0.0, 700, 0, 12.5); await shot('both run up the keys')
        # wax people behind the friend: his fire has to kill what the host keeps
        await A.evaluate("()=>{const g=__dmh,A=g.descent.A(),V=__THREE.Vector3;const i=g.data.enemies.findIndex(e=>e.folk&&e.model==='Waxling');window.__wx=[];for(const k of [-1,0,1]){const X=A.c[0]+700+k*90,Z=A.c[1]-7180,E=g.spawnEnemy(i,new V(X,g.zoneZ(X,Z)+60,Z),false,-1,1,1,0,false);if(E){E.hereT=1;E.emerge=0;E.attackCd=9;E.think=()=>{};__wx.push(E);}}}")
        await two(20, 0, -7150, pi, 0.0, 700, 0, 13); print('   waxlings behind the friend, alive at the host:', await A.evaluate("()=>__wx.filter(E=>!E.dead&&E.health>0).length"), flush=True); await shot('fire behind them')
        await two(10, 0, -5300, pi, 0.10, 200); await A.evaluate("()=>{const K=__dmh.descent.rule.buds[0];K.T.st=0;K.T.hp=K.T.hp0;}"); await two(8, 0, -5300, pi, 0.10, 200); await shot('the candle on the door glows')
        await B.evaluate("()=>{const R=__dmh.descent.rule,T=R.buds[0].T;for(let i=0;i<30;i++)R.took(T,1e6,new __THREE.Vector3(0,0,1),T.pos.clone(),1e7);}"); await two(10, 0, -5300, pi, 0.10, 200); await shot('the friend has shot it'); await two(40, 0, -5300, pi, 0.10, 200); await shot('the door is open')
        await two(16, 0, -700, pi, 0.05, 250); await A.evaluate("()=>{const R=__dmh.descent.rule;R.phrase(null,0,false);R.cue('ph',[4,2]);}"); await two(10, 0, -700, pi, -0.1, 250); await shot('red keys in the nave')
        await two(10, 0, 1700, pi, 0.10, 250); await A.evaluate("()=>{const K=__dmh.descent.rule.buds[1];K.T.st=0;K.T.hp=K.T.hp0;}"); await two(8, 0, 1700, pi, 0.1, 250); await B.evaluate("()=>{const R=__dmh.descent.rule,T=R.buds[1].T;for(let i=0;i<30;i++)R.took(T,1e6,new __THREE.Vector3(0,0,1),T.pos.clone(),1e7);}"); await two(30, 0, 1700, pi, 0.1, 250); await shot('the gate')
        await two(16, 0, 5900, pi, 0.10, 350); await A.evaluate("()=>{__dmh.descent.bossT=0.05;}"); await two(40, 0, 5900, pi, 0.10, 350); await shot('he turns round'); await two(40, 0, 5900, pi, 0.10, 350)
        NEXT = "([n,h])=>{const g=__dmh,e=g.descent.rule.foe;if(!e)return 'no boss';e.health=e.maxHealth*h;e.bossAttack=-1;e.act=null;e.ownHist=[];e.ownNext=n;e.bossTimer=0;return n;}"
        for n, h, k in [('TalFlick', 0.9, 16), ('TalReach', 0.9, 12), ('TalLights', 0.9, 24), ('TalPour', 0.9, 22)]:
            await A.evaluate(NEXT, [n, h]); await two(k, 0, 5900, pi, 0.10, 350); await shot(n)
        await A.evaluate("()=>{const e=__dmh.descent.rule.foe;e.health=e.maxHealth*0.5;}"); await two(64, 0, 5900, pi, 0.10, 350); await shot('two more hands')
        for n, h, k in [('TalMelt', 0.5, 26), ('TalPlay', 0.5, 60)]: await A.evaluate(NEXT, [n, h]); await two(k, 0, 5900, pi, 0.10, 350); await shot(n)
        if os.environ.get('LATE', '1') == '1':
            await B.evaluate("()=>{try{__dmh.net.leave&&__dmh.net.leave();}catch(e){}}"); await B.close(); await A.evaluate('__sim(20)'); await A.wait_for_timeout(300); B = await page(2); L[1] = B; await B.evaluate("async(c)=>{await __dmh.net.join(c,'Late');}", code); await B.wait_for_timeout(600); await A.evaluate('__sim(20)'); await B.evaluate('__beginRun()'); await B.wait_for_timeout(400); await B.evaluate(SAFE); await two(40, 0, 5900, pi, 0.10, 350); await shot('a third one comes in late')
        await A.evaluate("()=>{const g=__dmh,e=g.descent.rule.foe;if(e){e.health=1;e.takeHit(1e9,e.pos,new __THREE.Vector3(0,0,-1),false);}}")
        for T in (20, 60, 60, 60, 60): await two(T, 0, 5900, pi, 0.10, 350); await shot('the end')
        im = Image.new('RGB', (2 * W, H * len(rows)))
        for j, r in enumerate(rows):
            for i, q in enumerate(r): im.paste(q, (i * W, j * H))
        im = im.resize((im.width // 2, im.height // 2)); im.save(OUT, quality=86)
        for l in logs[:12]: print(l[:500])
        print('errors', len(logs)); await b.close()
    s.shutdown()
asyncio.run(main())
