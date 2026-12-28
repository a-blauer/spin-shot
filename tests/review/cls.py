# cls.py DIST OUTDIR [classes] : the class screen, one picture for each ability tab
import asyncio, sys, os, re, http.server, threading, functools
from playwright.async_api import async_playwright
D, OUT = sys.argv[1:3]; CL = (sys.argv[3] if len(sys.argv) > 3 else 'gunner,mage,gunslinger,brawler,engineer,sniper,bomber').split(','); W, H = int(os.environ.get('W', 1600)), int(os.environ.get('H', 860)); os.makedirs(OUT, exist_ok=True)
src = open('/tmp/w33/menulag.py').read(); SAVE = re.search(r"SAVE = '''(.*?)'''", src, re.S).group(1); MORE = re.search(r"MORE = '''(.*?)'''", src, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); u = f'http://127.0.0.1:{s.server_address[1]}/index.html?test'
        async def boot(): await pg.goto(u); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods', timeout=300000)
        await boot(); await pg.evaluate('()=>{' + SAVE.replace('LVN', '24') + '}'); await boot(); await pg.evaluate('()=>{' + MORE + '}')
        await pg.evaluate("()=>{const M=__meta.Meta;for(const c of ['gunner','mage','gunslinger','brawler','engineer','sniper','bomber'])M.addClsXp(c,4000000);document.getElementById('title').style.display='none';__setMode('village');}")
        for c in CL:
            await pg.evaluate("(c)=>{__meta.Meta.setCls(c);__onVillage('trainer');const b=document.querySelector(`[data-cls=\"${c}\"]`);if(b)b.click();}", c); await pg.wait_for_timeout(600)
            for i in range(4): await pg.evaluate("()=>{const b=[...document.querySelectorAll('#claim button, .cbox button')].find((q)=>/continue|claim|ok/i.test(q.textContent)&&q.getBoundingClientRect().width>0);if(b)b.click();}")
            n = await pg.evaluate("()=>document.querySelectorAll('[data-vslot]').length")
            for i in range(n):
                await pg.evaluate("(i)=>document.querySelectorAll('[data-vslot]')[i].click()", i); await pg.wait_for_timeout(500); await pg.screenshot(path=f'{OUT}/{c}_{i}.jpg', type='jpeg', quality=82)
                o = await pg.evaluate("()=>[...document.querySelectorAll('.yd-sheet p, .yd-sheet h4, .yd-tabs b')].filter((q)=>q.scrollHeight>q.clientHeight+2||q.scrollWidth>q.clientWidth+2).map((q)=>q.textContent.slice(0,50))")
                sc = await pg.evaluate("()=>{const q=document.querySelector('.yd-sheet');return [q.scrollHeight,q.clientHeight]}"); print(c, i, 'cut:', o, 'sheet', sc, flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
