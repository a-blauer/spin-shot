# duo_reef.py OUT.jpg : level 33 on two machines, side by side: what the host sees and what his friend sees at the same moment (swimmers, a house going up with its net, the end), and how far apart each enemy is on the two
import asyncio, io, json, os, random, re, sys, http.server, threading, functools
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
        for pg in L: await pg.evaluate("async()=>{window.__dmhHold=true;__metaOff();const M=__Meta;for(let k=1;k<=40;k++)M.clearLevel(k);M.setLevelPick(33);for(const q of ['sea1','sea2'])await __loadFolk(q);const g=__dmh;window.__rr=g.render.bind(g);g.render=()=>{};}")
        await A.evaluate("async()=>{await __dmh.net.host('Hosty');}"); await A.wait_for_timeout(500); code = await A.evaluate('__dmh.net.code'); await B.evaluate("async(c)=>{await __dmh.net.join(c,'Joiner');}", code); await B.wait_for_timeout(500)
        await A.evaluate('__beginRun()'); await A.evaluate('__sim(20)'); await B.wait_for_timeout(400); await B.evaluate('__beginRun()'); await B.wait_for_timeout(400)
        for pg in L: await pg.evaluate("()=>{const g=__dmh;g.godMode=true;g.phaseTimer=0;g.player.god=true;g.descent.rule.sw.dive=false;g.hud.helpT=99;}")
        async def two(n, x, y, z, yaw, pitch):
            for _ in range(n):
                for j, pg in enumerate(L): await pg.evaluate("([x,y,z,yaw,pitch,n])=>{const g=__dmh,A=g.descent.A(),R=g.descent.rule,P=g.player;for(let i=0;i<n;i++){P.pos.set(A.c[0]+x,R.gh(x,y)+z,A.c[1]+y);P.vel.set(0,0,0);P.health=P.maxHealth;P.yaw=yaw;P.pitch=pitch;__sim(1,{});}}", [x + (170 if j else 0), y, z, yaw, pitch, 4])
                await B.wait_for_timeout(5)
        rows = []
        async def shot(name):
            r = []
            for pg in L: await pg.evaluate("()=>{const g=__dmh;__rr(0.016);__rr(0.016);}"); r.append(Image.open(io.BytesIO(await pg.screenshot(type='png'))).convert('RGB'))
            rows.append(r); E = [await pg.evaluate("()=>{const g=__dmh,o={};for(const E of g.enemies)if(!E.dead)o[E.id]=[E.pos.x,E.pos.y,E.pos.z,E.def.model,E.stance?E.stance.n:'-',!!(g.water&&g.water.swims(E))];return o;}") for pg in L]
            same = [k for k in E[0] if k in E[1]]; d = sorted(round(sum((E[0][k][i] - E[1][k][i]) ** 2 for i in range(3)) ** 0.5) for k in same); st = sum(E[0][k][4] == E[1][k][4] for k in same); sw = sum(E[0][k][5] == E[1][k][5] for k in same)
            print(name, 'alive', len(E[0]), len(E[1]), '| apart middle', d[len(d) // 2] if d else None, '90%', d[int(len(d) * 0.9)] if d else None, 'most', d[-1] if d else None, f'| same stance {st}/{len(same)}, both say it swims {sw}/{len(same)}', flush=True)
        pi = 3.14159
        await two(170, 200, -8900, 300, pi, 0.1); await shot('horde')
        for pg in L: print('  bodies', await pg.evaluate("()=>{const g=__dmh,o={};for(const E of g.enemies)if(!E.dead&&E.puppet){const k=E.def.model+'>'+E.puppet.creature+(E.puppet.kind?':'+(E.puppet.kind.name||E.puppet.kind.set||''):'');o[k]=(o[k]||0)+1;}return JSON.stringify(o);}"))
        if os.environ.get('FEW'): await b.close(); return
        await A.evaluate("()=>{const g=__dmh;for(const E of g.enemies)E.dead=E.remove=true;}"); await two(6, 0, -5600, 95, pi, 0.45); await A.evaluate("__dmh.descent.rule.cue('free',0)"); await two(50, 0, -5600, 95, pi, 0.45); await shot('house goes up')
        print('  freed', await A.evaluate('__dmh.descent.rule.freed.join()'), await B.evaluate('__dmh.descent.rule.freed.join()'), 'k', await A.evaluate('__dmh.descent.rule.k'), await B.evaluate('__dmh.descent.rule.k'))
        for i in (1, 2, 3, 4): await A.evaluate(f"__dmh.descent.rule.cue('free',{i})"); await two(4, 0, 5200, 95, pi, 0.3)
        await two(60, 0, 5200, 95, pi, 0.3); await A.evaluate("__dmh.descent.rule.cue('free',5)"); await two(66, 0, 5200, 95, pi, 0.35); await shot('end')
        print('  won', await A.evaluate('!!__dmh.descent.rule.won'), await B.evaluate('!!__dmh.descent.rule.won'), 'king', await A.evaluate('!!__dmh.descent.rule.kg.on'), await B.evaluate('!!__dmh.descent.rule.kg.on'))
        im = Image.new('RGB', (2 * W, H * len(rows)))
        for j, r in enumerate(rows):
            for i, q in enumerate(r): im.paste(q, (i * W, j * H))
        im.save(OUT, quality=86)
        for l in logs[:6]: print(l[:400])
        await b.close()
    s.shutdown()
asyncio.run(main())
