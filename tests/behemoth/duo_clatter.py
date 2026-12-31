# duo35.py DIST OUT : Old Clatter on two machines: the whole fight, the guest leaving and coming back in every act. Where he is, what he lives in, what he does, on both; what differs by more than a moment
import asyncio, os, random, sys, json, re, http.server, threading, functools
from playwright.async_api import async_playwright
PORT = random.randint(20000, 40000); MOCK = re.search(r"MOCK = r'''(.*?)'''", open('/home/claude/spin-shot/tests/review/coop_guns.py').read(), re.S).group(1); LV = int(os.environ.get('LV', '35'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
ST = "()=>{const g=__dmh,D=g.descent,F=D.raid;if(!F)return null;return {t:+g.time.toFixed(2),ph:F.ph,act:F.act,kg:F.kg,px:Math.round(F.px),py:Math.round(F.py),pa:+F.pa.toFixed(2),pz:Math.round(F.pz||0),alt:Math.round(F.alt||0),mv:F.mv.map(m=>m.k+'@'+m.t.toFixed(1)),hp:g.boss?+(g.boss.health/g.boss.maxHealth).toFixed(3):null,tow:F.tower&&F.tower.at,ship:F.ship&&F.ship.root?F.ship.root.visible:null,kOut:F.kOut,K:!!(F.C&&F.C.K),over:g.victory||D.cleared};}"
async def main():
    threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Q, directory=sys.argv[1])).serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'])
        ctx = await b.new_context(viewport={'width': 480, 'height': 270}); await ctx.add_init_script(MOCK); errs = []
        async def mk(i):
            pg = await ctx.new_page(); pg.set_default_timeout(300000); pg.on('pageerror', lambda e, i=i: errs.append(f'[{i}] ' + str(e)[:200] + ' ' + (e.stack or '')[:260])); await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__meta)')
            await pg.evaluate("(n)=>{__metaOff();const M=__meta.Meta;M.setCreated&&M.setCreated();for(let k=1;k<n;k++)M.clearLevel(k);M.setLevelPick(n);window.__dmhHold=true;return Promise.all(['gobking','seaclat'].map(k=>__loadFolk(k)));}", LV); return pg
        PRE = "()=>{const g=__dmh;g.godMode=true;g.player.receiveDamage=()=>0;g.net.pruneStale=()=>{};g.net.hostGone=()=>{g.net.lastHost=performance.now()};if(!window.__rr)window.__rr=g.render.bind(g);g.render=()=>{};}"
        A = await mk(0); B = await mk(1); await A.evaluate("async()=>{await __dmh.net.host('Hosty');}"); await A.wait_for_timeout(600); code = await A.evaluate('__dmh.net.code')
        async def join(): await B.evaluate("async(c)=>{await __dmh.net.join(c,'Joiner');}", code); await B.wait_for_timeout(600)
        await join(); await A.evaluate("()=>{__beginRun();}"); await A.wait_for_timeout(2500); await B.evaluate("()=>{__beginRun();}"); await B.wait_for_timeout(2500)
        for pg in (A, B): await pg.evaluate(PRE)
        n = [0]; far = []; shots = []
        async def step(k=1):
            for _ in range(k): await A.evaluate('__sim(3)'); await B.evaluate('__sim(3)'); await B.wait_for_timeout(6)
        async def watch(secs, name, stop=None):
            seen = set(); bad = 0; worst = 0; last = None
            for i in range(int(secs * 4)):
                await step(5); a, c = await A.evaluate(ST), await B.evaluate(ST)
                if not a or not c: print('   no fight', a, c); continue
                d = max(abs(a['px'] - c['px']), abs(a['py'] - c['py'])); worst = max(worst, d); w = [k for k in ('ph', 'act', 'kg', 'tow', 'kOut', 'K') if a[k] != c[k]]
                if [m.split('@')[0] for m in a['mv']] != [m.split('@')[0] for m in c['mv']]: w.append('mv')
                if d > 260: w.append('place ' + str(d))
                if w: bad += 1
                else: bad = 0
                if bad >= 4 and bad % 4 == 0: far.append((name, w, a, c)); print('   DIFFERS', name, w, json.dumps(a)[:260], '|', json.dumps(c)[:260], flush=True)
                for m in a['mv']: seen.add(m.split('@')[0])
                last = (a, c)
                if stop and stop(a): break
            print(f'{name}: moves {sorted(seen)}; furthest apart {worst}; host {json.dumps(last[0])[:230]}', flush=True)
        async def pic(tag, at=(0, -520)):
            for pg, nm in ((A, 'a'), (B, 'b')):
                await pg.bring_to_front(); await pg.evaluate("([dx,dy])=>{const g=__dmh,F=g.descent.raid,P=g.player,c=F.c;const x=c[0]+Math.max(-2600,Math.min(2600,F.px*0.4+dx)),z=c[1]+Math.max(-2600,Math.min(2600,F.py-900+dy*0.4));P.pos.set(x,95,z);P.vel.set(0,0,0);const ex=c[0]+F.px-x,ez=c[1]+F.py-z;P.yaw=Math.atan2(-ex,-ez);P.pitch=Math.atan2(150,Math.hypot(ex,ez));window.__dmhHold=true;g.render=__rr;}", list(at)); await pg.evaluate("__sim(1)"); await pg.wait_for_timeout(700); f = f'/tmp/w40/d35_{len(shots)}_{nm}.png'; await pg.screenshot(path=f); await pg.evaluate("()=>{__dmh.render=()=>{};}")
            shots.append(tag)
        async def hp(k): await A.evaluate("(k)=>{const E=__dmh.boss;E.health=E.maxHealth*k;}", k)
        async def late():
            nonlocal B
            await B.close(); await step_a(20); B = await mk(1); await join(); await B.evaluate("()=>{__beginRun();}"); await B.wait_for_timeout(2500); await B.evaluate(PRE)
        async def step_a(k):
            for _ in range(k): await A.evaluate('__sim(3)'); await A.wait_for_timeout(6)
        await A.evaluate("()=>{__dmh.descent.bossT=0.01}"); await watch(5.2, 'entrance'); await pic('entrance'); await watch(26, 'act 1'); await pic('act 1')
        await late(); await watch(6, 'a latecomer in act 1'); await pic('late 1'); await hp(0.655); await A.evaluate("()=>{const E=__dmh.boss;E.takeHit(E.maxHealth*0.01/12,E.pos,new __dmh.player.pos.constructor(0,1,0),false);}"); await hp(0.60)
        await watch(16, 'ship -> lighthouse', lambda a: a['act'] == 2 and a['tow'] == 'on' and not a['mv']); await pic('act 2'); await watch(20, 'act 2'); await late(); await watch(6, 'a latecomer in act 2'); await pic('late 2'); await hp(0.27)
        await watch(18, 'lighthouse -> crown', lambda a: a['act'] == 3 and a['kg'] == 'ride' and not a['mv']); await pic('act 3'); await watch(26, 'act 3'); await late(); await watch(6, 'a latecomer in act 3'); await pic('late 3')
        await A.evaluate("()=>{const E=__dmh.boss;E.health=1;E.takeHit(1e9,E.pos,new __dmh.player.pos.constructor(0,1,0),false);}"); await watch(5, 'the end'); await pic('end 5 s'); await watch(6, 'the end, later'); await pic('end 11 s'); await watch(5, 'after'); print('host', await A.evaluate(ST), 'guest', await B.evaluate(ST)); print('errors', errs[:6]); print('differences', len(far)); await b.close()
    from PIL import Image, ImageDraw
    S = Image.new('RGB', (480 * 4, 276 * ((len(shots) + 1) // 2)))
    for i, t in enumerate(shots):
        for j, nm in enumerate('ab'):
            im = Image.open(f'/tmp/w40/d35_{i}_{nm}.png').convert('RGB'); ImageDraw.Draw(im).text((6, 254), t + (' host' if j == 0 else ' guest'), fill=(255, 255, 0)); S.paste(im, ((i % 2) * 960 + j * 480, (i // 2) * 276))
    S.save(sys.argv[2], quality=88)
asyncio.run(main())
