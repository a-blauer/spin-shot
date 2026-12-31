# duo_stage.py OUT.jpg [part]: level 34 on two machines, side by side: what the host sees and what his friend sees at the same moment (a conch on the stairs, the shell coming down, the Siren's attacks, the lights out, the fish, the end), what she does on each and where (NOTES 599)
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
        for pg in L: await pg.evaluate("async()=>{window.__dmhHold=true;__metaOff();const M=__Meta;for(let k=1;k<=40;k++)M.clearLevel(k);M.setLevelPick(34);for(const q of ['sea1','sea2','seasir'])await __loadFolk(q);const g=__dmh;window.__rr=g.render.bind(g);g.render=()=>{};}")
        await A.evaluate("async()=>{await __dmh.net.host('Hosty');}"); await A.wait_for_timeout(500); code = await A.evaluate('__dmh.net.code'); await B.evaluate("async(c)=>{await __dmh.net.join(c,'Joiner');}", code); await B.wait_for_timeout(500)
        await A.evaluate('__beginRun()'); await A.evaluate('__sim(20)'); await B.wait_for_timeout(400); await B.evaluate('__beginRun()'); await B.wait_for_timeout(400)
        for pg in L: await pg.evaluate("()=>{const g=__dmh;g.godMode=true;g.phaseTimer=0;g.player.god=true;g.hud.helpT=99;window.__fl={};const p=g.projectiles,sp=p.spawn.bind(p);p.spawn=(c)=>{if(c&&/^Sir/.test(c.kind||''))__fl[c.kind]=(__fl[c.kind]||0)+1;return sp(c);};const au=g.audio,pa=au.playAt.bind(au);window.__bad=[];au.playAt=(n,p,v,r,...q)=>{if(!(Number.isFinite(p.x+p.y+p.z)&&Number.isFinite(v??1)&&Number.isFinite(r??1))){if(__bad.length<8)__bad.push([n,p.x,p.y,p.z,v,r,g.boss&&g.boss.act?g.boss.act.n+' '+g.boss.act.t:'-',g.time]);return;}return pa(n,p,v,r,...q);};window.__mk=[];const H=g.hazards,m=H.marker.bind(H);H.marker=(at,d,r,de,c,look,...q)=>{__mk.push([look,Math.round(at.x),Math.round(at.z),Math.round(r),+(+de).toFixed(2)]);return m(at,d,r,de,c,look,...q);};}")
        # both stand at a place and look at another; n steps of four frames. boss: look at her
        async def two(n, x, y, z, yaw, pitch, boss=False):
            for _ in range(n):
                for j, pg in enumerate(L): await pg.evaluate("([x,y,z,yaw,pitch,n,boss])=>{const g=__dmh,A=g.descent.A(),R=g.descent.rule,P=g.player;for(let i=0;i<n;i++){P.pos.set(A.c[0]+x,Math.max(0,R.landed?R.T_.H(A.c[0]+x,A.c[1]+y):R.gh(x,y))+z,A.c[1]+y);P.vel.set(0,0,0);P.health=P.maxHealth;P.dead=P.downed=false;P.yaw=yaw;P.pitch=pitch;const E=g.boss;if(boss&&E&&!E.dead){P.yaw=Math.atan2(-(E.pos.x-P.pos.x),-(E.pos.z-P.pos.z));}__sim(1,{});}}", [x + (190 if j else -190), y, z, yaw, pitch, 4, boss])
                await B.wait_for_timeout(5)
        rows = []; ST = "()=>{const g=__dmh,E=g.boss,R=g.descent.rule,q=Math.round;const Q=E&&E.puppet&&E.puppet.actor;return {k:R.k,open:R.show.open,she:Q&&Q.lure?[q(Q.L.x),q(Q.L.y),q(Q.L.z)]:null,seats:[R.aud.left(0),R.aud.left(1)],boss:E&&!E.dead?{at:[q(E.pos.x),q(E.pos.y),q(E.pos.z)],act:E.act?E.act.n+' '+E.act.t.toFixed(2):'-',ph:E.phase,hp:+(E.health/E.maxHealth).toFixed(2),yaw:q(E.puppet.yaw3*57.3)}:null,dark:+R.show.k.toFixed(2),moon:R.show.m.L?R.show.m.L.t.toFixed(2):'-',waves:+R.show.wt.toFixed(2),fin:R.show.fin?+R.show.fin.t.toFixed(2):null,won:!!R.won};}"
        async def shot(name):
            r = []
            for pg in L: await pg.evaluate("()=>{__rr(0.016);__rr(0.016);}"); r.append(Image.open(io.BytesIO(await pg.screenshot(type='png'))).convert('RGB'))
            rows.append(r); a, c = [await pg.evaluate(ST) for pg in L]; print(name, '\n   host  ', json.dumps(a), '\n   friend', json.dumps(c), flush=True)
        pi = 3.14159
        if not os.environ.get('BOSS'):
            await two(100, 0, -9300, 95, pi, 0.05); await shot('stairs')
            for pg in L: print('  kinds', await pg.evaluate("()=>{const g=__dmh,o={};for(const E of g.enemies)if(!E.dead&&E.puppet){const k=E.def.model;o[k]=(o[k]||0)+1;}return JSON.stringify(o);}"))
            await A.evaluate("()=>{const R=__dmh.descent.rule;R.con.fire(0);}"); await two(8, 0, -9300, 95, pi, 0.05); await shot('conch')
        await A.evaluate("()=>{const g=__dmh,R=g.descent.rule;for(const E of g.enemies)E.dead=E.remove=true;g.toSpawn=g.spawned=0;R.cue('door');}"); await two(40, 0, -5200, 95, pi, 0.1); await shot('doors'); await two(6, 0, -3000, 95, pi, 0.1)
        await A.evaluate("()=>{const g=__dmh,R=g.descent.rule;for(const E of g.enemies)E.dead=E.remove=true;R.cue('shell');}"); await two(36, 0, 1000, 95, pi, 0.25); await shot('shell falls'); await two(30, 0, 1000, 95, pi, 0.25); await shot('stage')
        await A.evaluate("()=>{const g=__dmh,D=g.descent;for(const E of g.enemies)E.dead=E.remove=true;g.toSpawn=g.spawned=g.killed=0;g.pickSpawn=()=>null;D.spawnBoss();}"); await two(30, 0, 3500, 95, pi, 0.12, True); await shot('she comes'); await two(70, 0, 3500, 95, pi, 0.12, True)
        async def act(n, ts, x=0, y=3500):
            await A.evaluate("()=>{const E=__dmh.boss;E.queue=[];}")
            for _ in range(60):
                if await A.evaluate("()=>{const E=__dmh.boss;return !(E.enterT>0)&&!(E.phaseT>0)&&E.bossAttack<0;}"): break
                await two(4, x, y, 95, pi, 0.12, True)
            for pg in L: await pg.evaluate("()=>{__mk.length=0;for(const k in __fl)delete __fl[k];}")
            await A.evaluate("(n)=>{const E=__dmh.boss;E.ownNext=n;E.bossTimer=0;}", n); t = 0
            for T in ts: k = max(1, round((T - t) * 15)); await two(k, x, y, 95, pi, 0.12, True); t = T; await shot(n + ' ' + str(T))
            m = [await pg.evaluate("()=>[__mk.slice(),Object.assign({},__fl)]") for pg in L]; print('   marks', len(m[0][0]), len(m[1][0]), 'first', m[0][0][:2], m[1][0][:2], 'thrown', m[0][1], m[1][1], flush=True)
        await act('SirNotes', [1.2]); await act('SirAria', [1.0]); await act('SirBouquet', [1.3]); await act('SirWaves', [2.6]); await act('SirMoon', [1.7])
        await A.evaluate("()=>{const E=__dmh.boss;E.health=E.maxHealth*0.6;}"); await two(40, 0, 3500, 95, pi, 0.12, True); await shot('lights out'); await two(20, 0, 3500, 95, pi, 0.12, True); await shot('it comes out'); await two(34, 0, 3500, 95, pi, 0.12, True)
        await act('MawBite', [0.8]); await act('MawGulp', [1.5]); await act('MawWhip', [0.6]); await act('MawFlop', [0.8]); await act('MawDark', [2.0, 3.1])
        await two(30, 0, 3300, 95, pi, 0.12, True); await A.evaluate("()=>{const E=__dmh.boss;E.takeHit(E.maxHealth*2,E.pos,E.pos.clone().set(0,0,1),false);}")
        for T in (22, 34, 40, 24): await two(T, 0, 3300, 95, pi, 0.12); await shot('end')
        im = Image.new('RGB', (2 * W, H * len(rows)))
        for j, r in enumerate(rows):
            for i, q in enumerate(r): im.paste(q, (i * W, j * H))
        im = im.resize((im.width // 2, im.height // 2)); im.save(OUT, quality=86)
        for l in logs[:8]: print(l[:500])
        print('errors', len(logs)); [print('  sounds with a broken number', await pg.evaluate('()=>JSON.stringify(__bad)')) for pg in L]; await b.close()
    s.shutdown()
asyncio.run(main())
