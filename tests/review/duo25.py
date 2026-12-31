# duo25.py DIST OUT.jpg : level 25 on two machines: do both step up alike, before and after five minutes
import asyncio, os, random, sys, json, re, http.server, threading, functools
from playwright.async_api import async_playwright
PORT = random.randint(20000, 40000); MOCK = re.search(r"MOCK = r'''(.*?)'''", open('/home/claude/spin-shot/tests/review/coop_guns.py').read(), re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Q, directory=sys.argv[1])).serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'])
        ctx = await b.new_context(viewport={'width': 1032, 'height': 432}); await ctx.add_init_script(MOCK); pages = []
        for i in range(2):
            pg = await ctx.new_page(); pg.set_default_timeout(300000); pg.on('pageerror', lambda e, i=i: print('[pe]', i, str(e)[:300])); await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__meta)'); pages.append(pg)
        A, B = pages
        for pg in pages: await pg.evaluate("()=>{__metaOff();const M=__meta.Meta;M.setCreated&&M.setCreated();for(let k=1;k<25;k++)M.clearLevel(k);M.setLevelPick(25);window.__dmhHold=true;}")
        await A.evaluate("async()=>{await __dmh.net.host('Hosty');}"); await A.wait_for_timeout(600); code = await A.evaluate('__dmh.net.code'); await B.evaluate("async(c)=>{await __dmh.net.join(c,'Joiner');}", code); await B.wait_for_timeout(600)
        await A.evaluate("()=>{__beginRun();}"); await A.wait_for_timeout(3000); await B.evaluate("()=>{__beginRun();}"); await B.wait_for_timeout(3000)
        for pg in pages: await pg.evaluate("()=>{const g=__dmh;g.godMode=true;g.player.receiveDamage=()=>0;g.net.pruneStale=()=>{};g.net.hostGone=()=>{g.net.lastHost=performance.now()};window.__rr=g.render.bind(g);g.render=()=>{};}")
        async def run(n):
            for k in range(n): await A.evaluate('__sim(3)'); await B.evaluate('__sim(3)'); await B.wait_for_timeout(8)
        ST = "()=>{const g=__dmh,D=g.descent;return [D.ls&&+D.ls.t.toFixed(1),D.ls&&D.ls.min,D.depth,g.round,g.enemies.filter(E=>!E.dead).length,g.enemies.filter(E=>!E.dead&&E.ai==='Flyer').length]}"
        await run(40); print('start', await A.evaluate(ST), await B.evaluate(ST))
        for t in (270, 318, 365, 600, 780, 900):
            await A.evaluate('(t)=>{__dmh.descent.ls.t=t}', t); await run(140); print('at', t, 'host', await A.evaluate(ST), 'guest', await B.evaluate(ST), flush=True)
            if t == 600:
                for pg, nm in ((A, 'a'), (B, 'b')): await pg.bring_to_front(); await pg.evaluate("()=>{const g=__dmh;g.render=__rr;}"); await pg.evaluate("__sim(2)"); await pg.wait_for_timeout(1500); await pg.screenshot(path=f'/tmp/w40/duo25_{nm}.png'); await pg.evaluate("()=>{__dmh.render=()=>{};}")
        await b.close()
    from PIL import Image
    a, c = Image.open('/tmp/w40/duo25_a.png').convert('RGB'), Image.open('/tmp/w40/duo25_b.png').convert('RGB'); S = Image.new('RGB', (a.size[0], a.size[1] * 2 + 6)); S.paste(a, (0, 0)); S.paste(c, (0, a.size[1] + 6)); S.save(sys.argv[2], quality=90)
asyncio.run(main())
