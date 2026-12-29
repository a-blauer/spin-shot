# (NOTES 551) yardprev.py DIST OUT.jpg "cls:key,cls:key" [N STEP_MS] : the Training Yard's page with its moving picture, a strip of stills of the picture for each ability
import asyncio, sys, io, re, http.server, threading, functools
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
D, OUT, L = sys.argv[1], sys.argv[2], sys.argv[3].split(','); N = int(sys.argv[4]) if len(sys.argv) > 4 else 8; ST = int(sys.argv[5]) if len(sys.argv) > 5 else 500
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
src = open('/home/claude/dmh-test/menus.py').read(); SAVE = re.search(r"SAVE='''(.*?)'''", src, re.S).group(1).replace('LVN', '12'); MORE = re.search(r"MORE='''(.*?)'''", src, re.S).group(1)
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start(); rows = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'])
        c = await b.new_context(viewport={'width': 1280, 'height': 720}); pg = await c.new_page(); pg.set_default_timeout(400000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); pg.on('console', lambda m: print('[c]', m.text[:300], flush=True) if m.type == 'error' and 'Failed to load' not in m.text else None)
        u = f'http://127.0.0.1:{s.server_address[1]}/index.html?test'
        await pg.goto(u); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.evaluate('()=>{' + SAVE + '}'); await pg.reload(); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.evaluate('()=>{' + MORE + '}')
        await pg.evaluate("()=>{window.__dmhHold=false;document.getElementById('title').style.display='none';(__village.goVillage||__village.enterVillage)();}"); await pg.wait_for_timeout(1500); await pg.evaluate("()=>{__onVillage('trainer');__setMode('craft');}"); await pg.wait_for_timeout(1200); print('preview on:', await pg.evaluate("async()=>{for(let i=0;i<80&&!__abPrev.on;i++)await new Promise(r=>setTimeout(r,250));return __abPrev.on}"), flush=True)
        for q in L:
            cls, key = q.split(':')[:2]; form = (q.split(':') + [''])[2]
            await pg.evaluate("([c,k,f])=>{const A=__abPrev;A.set(c,k,f,[]);if(!window.__set0){window.__set0=A.set;A.set=()=>{};}else window.__set0.call(A,c,k,f,[]);}", [cls, key, form])
            ims = []
            for i in range(N):
                await pg.wait_for_timeout(ST); d = await pg.evaluate("()=>{const c=document.querySelector('.yp-scr canvas');return c&&c.width?c.toDataURL('image/jpeg',0.85):null}")
                if d:
                    import base64; ims.append(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB').resize((420, 236)))
            print(q, len(ims), flush=True); rows.append((q, ims))
        await pg.screenshot(path=OUT.replace('.jpg', '_page.jpg'), type='jpeg', quality=85); await b.close()
    s.shutdown(); S = Image.new('RGB', (N * 420, max(1, len(rows)) * 236), (20, 16, 10)); d = ImageDraw.Draw(S)
    for y, (q, ims) in enumerate(rows):
        for x, im in enumerate(ims): S.paste(im, (x * 420, y * 236))
        d.text((8, y * 236 + 6), q, fill=(255, 240, 120))
    S.save(OUT, quality=88); print(OUT, S.size)
asyncio.run(main())
