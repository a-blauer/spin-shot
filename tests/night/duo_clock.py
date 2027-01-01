# duo_clock.py OUT.jpg: level 37 on two machines, side by side: a friend shoots a clock and time stands still on both, the gates, the Headless Knight's moves, the fall from his horse, the head on his neck, the end (NOTES 607). env BOSS=1: only the boss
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
        for pg in L: await pg.evaluate("async()=>{window.__dmhHold=true;__metaOff();const M=__Meta;for(let k=1;k<=40;k++)M.clearLevel(k);M.setLevelPick(37);for(const q of ['bon1','cul1','bon2'])await __loadFolk(q);const g=__dmh;window.__rr=g.render.bind(g);g.render=()=>{};}")
        await A.evaluate("async()=>{await __dmh.net.host('Hosty');}"); await A.wait_for_timeout(500); code = await A.evaluate('__dmh.net.code'); await B.evaluate("async(c)=>{await __dmh.net.join(c,'Joiner');}", code); await B.wait_for_timeout(500)
        await A.evaluate('__beginRun()'); await A.evaluate('__sim(20)'); await B.wait_for_timeout(400); await B.evaluate('__beginRun()'); await B.wait_for_timeout(400)
        for pg in L: await pg.evaluate("()=>{const g=__dmh;g.godMode=true;g.phaseTimer=0;g.player.god=true;g.hud.helpT=99;window.__fl={};const p=g.projectiles,sp=p.spawn.bind(p);p.spawn=(c)=>{if(c&&/^(Ember|Bone|Skull|Orb)/.test(c.kind||''))__fl[c.kind]=(__fl[c.kind]||0)+1;return sp(c);};const au=g.audio,pa=au.playAt.bind(au);window.__bad=[];au.playAt=(n,p,v,r,...q)=>{if(!(Number.isFinite(p.x+p.y+p.z)&&Number.isFinite(v??1)&&Number.isFinite(r??1))){if(__bad.length<8)__bad.push([n,p.x,p.y,p.z,v,r,g.boss&&g.boss.act?g.boss.act.n+' '+g.boss.act.t:'-',g.time]);return;}return pa(n,p,v,r,...q);};window.__mk=[];const H=g.hazards,m=H.marker.bind(H);H.marker=(at,d,r,de,c,look,...q)=>{__mk.push([look,Math.round(at.x),Math.round(at.z),Math.round(r),+(+de).toFixed(2)]);return m(at,d,r,de,c,look,...q);};}")
        # both stand at a place and look at another; n steps of four frames. boss: look at her
        async def two(n, x, y, z, yaw, pitch, boss=False):
            for _ in range(n):
                for j, pg in enumerate(L): await pg.evaluate("([x,y,z,yaw,pitch,n,boss])=>{const g=__dmh,A=g.descent.A(),R=g.descent.rule,P=g.player;for(let i=0;i<n;i++){P.pos.set(A.c[0]+x,Math.max(0,R.landed?R.T_.H(A.c[0]+x,A.c[1]+y):R.gh(x,y))+z,A.c[1]+y);P.vel.set(0,0,0);P.health=P.maxHealth;P.dead=P.downed=false;P.yaw=yaw;P.pitch=pitch;const E=g.boss;if(boss&&E&&!E.dead){P.yaw=Math.atan2(-(E.pos.x-P.pos.x),-(E.pos.z-P.pos.z));}__sim(1,{});}}", [x + (190 if j else -190), y, z, yaw, pitch, 4, boss])
                await B.wait_for_timeout(5)
        rows = []; ST = "()=>{const g=__dmh,E=g.boss,R=g.descent.rule,q=Math.round,A=g.descent.A();const Q=E&&E.puppet&&E.puppet.actor,H=g.halt;const L=(v)=>v?[q(v.x-A.c[0]),q(v.z-A.c[1]),q(v.y)]:null;return {k:R.k,halt:H&&H.on?+H.t.toFixed(2):0,clocks:R.clocks.bits,kin:g.enemies.filter(e=>!e.dead&&!e.isBoss).length,boss:E&&!E.dead?{at:L(E.pos),act:E.act?E.act.n+' '+E.act.t.toFixed(2):'-',ph:E.phase,hp:+(E.health/E.maxHealth).toFixed(2),yaw:q(E.puppet.yaw3*57.3),foot:!!(Q&&Q.foot),gone:!!(Q&&Q.gone),head:Q&&Q.head,hat:Q&&Q.last?L(Q.spot('head')):null}:null,strike:+R.thir.t.toFixed(2),riders:R.thir.hunt.length,fin:R.thir.fin?+R.thir.fin.t.toFixed(2):null,won:!!R.won};}"
        async def shot(name):
            r = []
            for pg in L: await pg.evaluate("()=>{__rr(0.016);__rr(0.016);}"); r.append(Image.open(io.BytesIO(await pg.screenshot(type='png'))).convert('RGB'))
            rows.append(r); a, c = [await pg.evaluate(ST) for pg in L]; print(name, '\n   host  ', json.dumps(a), '\n   friend', json.dumps(c), flush=True)
        pi = 3.14159
        if not os.environ.get('BOSS'):
            await two(70, 0, -10300, 95, pi, 0.05); await shot('street')
            for pg in L: print('  kinds', await pg.evaluate("()=>{const g=__dmh,o={};for(const E of g.enemies)if(!E.dead&&E.puppet){const k=E.def.model;o[k]=(o[k]||0)+1;}return JSON.stringify(o);}"))
            await B.evaluate("()=>{const R=__dmh.descent.rule,T=R.clocks.L[0].T;R.took(T,5,new __THREE.Vector3(0,0,1),T.pos.clone(),1e7);}"); await two(5, 0, -10300, 95, pi, 0.05); await shot('the friend has shot the clock'); 
            for k in range(7): await two(13, 0, -10300, 95, pi, 0.05); await shot('time %d' % k)
        await A.evaluate("()=>{const g=__dmh,R=g.descent.rule;for(const E of g.enemies)E.dead=E.remove=true;g.toSpawn=g.spawned=0;g.pickSpawn=()=>null;R.cxTick=()=>{};R.spawnAt=()=>null;R.cue('gate',0);}"); await two(30, 0, -5800, 95, pi, 0.1); await shot('gate 1')
        await A.evaluate("()=>{const g=__dmh,R=g.descent.rule;R.cue('gate',1);}"); await two(30, 0, 1700, 95, pi, 0.1); await shot('gate 2')
        await A.evaluate("()=>{const g=__dmh,D=g.descent;for(const E of g.enemies)E.dead=E.remove=true;g.toSpawn=g.spawned=g.killed=0;D.bossT=2.6;}")
        for k in range(7): await two(19, 0, 5600, 95, pi, 0.12, k > 3); await shot('he comes %d' % k)
        async def act(n, ts, x=0, y=5600):
            if os.environ.get('ONLY') and n not in os.environ['ONLY'].split(','): return
            await A.evaluate("()=>{const E=__dmh.boss;E.queue=[];}")
            for _ in range(80):
                if await A.evaluate("()=>{const E=__dmh.boss;return !(E.enterT>0)&&!(E.phaseT>0)&&E.bossAttack<0;}"): break
                await two(4, x, y, 95, pi, 0.12, True)
            for pg in L: await pg.evaluate("()=>{__mk.length=0;for(const k in __fl)delete __fl[k];}")
            await A.evaluate("(n)=>{const E=__dmh.boss;E.ownNext=n;E.bossTimer=0;}", n); t = 0
            for T in ts: k = max(1, round((T - t) * 15)); await two(k, x, y, 95, pi, 0.12, True); t = T; await shot(n + ' ' + str(T))
            m = [await pg.evaluate("()=>[__mk.slice(),Object.assign({},__fl)]") for pg in L]; print('   marks', len(m[0][0]), len(m[1][0]), 'first', m[0][0][:2], m[1][0][:2], 'thrown', m[0][1], m[1][1], flush=True)
        await act('HdlPass', [1.1, 2.0]); await act('HdlHead', [0.8, 1.9]); await act('HdlEmbers', [1.5]); await act('HdlLeap', [0.9]); await act('HdlClose', [0.8])
        await A.evaluate("()=>{const E=__dmh.boss;E.health=E.maxHealth*0.49;}"); await two(26, 0, 5600, 95, pi, 0.12, True); await shot('thrown off'); await two(16, 0, 5600, 95, pi, 0.12, True); await shot('on his feet'); await two(24, 0, 5600, 95, pi, 0.12, True)
        await act('HdlCuts', [0.8, 1.5]); await act('HdlBowl', [1.4, 2.8, 4.6]); await act('HdlHunt', [1.5, 2.2]); await act('HdlPlunge', [0.8])
        # a clock with the boss there: short
        await B.evaluate("()=>{const R=__dmh.descent.rule,L=R.clocks.L,c=L.map((q,i)=>[i,q]).filter(([i])=>R.clocks.ready(L[i].T))[0];window.__c=c&&c[0];if(c)R.took(c[1].T,5,new __THREE.Vector3(0,0,1),c[1].T.pos.clone(),1e7);}"); await two(8, 0, 5600, 95, pi, 0.12, True); await shot('a clock with him there'); await two(40, 0, 5600, 95, pi, 0.12, True); await shot('and on')
        await A.evaluate("()=>{const E=__dmh.boss;E.health=E.maxHealth*0.21;}"); await two(18, 0, 5600, 95, pi, 0.12, True); await shot('head on'); await two(14, 0, 5600, 95, pi, 0.12, True); await shot('the right way round'); await two(20, 0, 5600, 95, pi, 0.12, True)
        await act('HdlDash', [0.5, 0.9])
        await two(30, 0, 5300, 95, pi, 0.12, True); await A.evaluate("()=>{const E=__dmh.boss;E.takeHit(E.maxHealth*2,E.pos,E.pos.clone().set(0,0,1),false);}")
        for T in (14, 20, 26, 30, 30): await two(T, 0, 5300, 95, pi, 0.12); await shot('end')
        im = Image.new('RGB', (2 * W, H * len(rows)))
        for j, r in enumerate(rows):
            for i, q in enumerate(r): im.paste(q, (i * W, j * H))
        im = im.resize((im.width // 2, im.height // 2)); im.save(OUT, quality=86)
        for l in logs[:8]: print(l[:500])
        print('errors', len(logs)); [print('  sounds with a broken number', await pg.evaluate('()=>JSON.stringify(__bad)')) for pg in L]; await b.close()
    s.shutdown()
asyncio.run(main())
