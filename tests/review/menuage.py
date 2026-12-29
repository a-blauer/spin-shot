# menuage.py DIST ROUNDS [KEY,KEY…] : do the menus get slower the longer you play? Every page of the menu opened, looked through and closed, round after round (with KEYS: a level played and left between two rounds): time to open, and what is still held after a sweep: page elements, listeners, memory, graphics card memory, sounds, timers (NOTES 553)
import asyncio, sys, re, json, os, http.server, threading, functools
from playwright.async_api import async_playwright
D = sys.argv[1]; N = int(sys.argv[2]); KEYS = sys.argv[3].split(',') if len(sys.argv) > 3 else []
src = open('/tmp/w33/rev.py').read(); ENTER = eval(re.search(r'ENTER = (""".*?""" % os\.environ\.get\(\'PERF\', \'0\'\))', src, re.S).group(1))
ml = open('/tmp/w33/menulag.py').read(); SAVE = re.search(r"SAVE = '''(.*?)'''", ml, re.S).group(1); MORE = re.search(r"MORE = '''(.*?)'''", ml, re.S).group(1)
PLAY = re.search(r'PLAY = """(.*?)"""', open('/tmp/w33/memleak.py').read(), re.S).group(1).split(' const S=__held')[0] + '}'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
OPEN = """async(k)=>{const t0=performance.now();window.__onVillage(k);const js=performance.now()-t0;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const pic=performance.now()-t0;return [Math.round(js*10)/10,Math.round(pic)];}"""
REST = """async()=>{const a=window.__raf,t0=performance.now();let n=0;while(n<40){await new Promise(r=>setTimeout(r,0));n++;}return 0;}"""
PAGES = ('gate', 'mods', 'trainer', 'gunshop', 'lectern', 'wardrobe', 'records', 'settings')
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 660}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); await pg.add_init_script(path='/tmp/w33/glmem.js')
        u = f'http://127.0.0.1:{s.server_address[1]}/index.html?test'
        async def boot(): await pg.goto(u); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods', timeout=300000)
        await boot(); await pg.evaluate('()=>{' + SAVE.replace('LVN', '24') + '}'); await boot(); print('guns, mods, levels', await pg.evaluate('()=>{' + MORE + '}')); await pg.evaluate("async()=>{document.getElementById('title').style.display='none';await __goVillage();window.__rr=__dmh.render;__dmh.render=()=>{};}"); await pg.wait_for_timeout(1500)
        cdp = await pg.context.new_cdp_session(pg); await cdp.send('Performance.enable')
        async def met(): return {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}
        for r in range(N):
            await pg.evaluate('(r)=>{window.__rd=r}', r); row = []
            if KEYS and r:
                k = KEYS[(r - 1) % len(KEYS)]; await pg.evaluate("()=>{__dmh.render=window.__rr;}"); await pg.evaluate(ENTER, [k, '']); await pg.evaluate(PLAY)
                await pg.evaluate("async()=>{await __goVillage();__dmh.render=()=>{};}"); await pg.wait_for_timeout(1200)
            for k in PAGES:
                await pg.evaluate("()=>{const c=document.querySelector('#cok');if(c&&c.offsetParent)c.click();}"); m0 = await met(); v = await pg.evaluate(OPEN, k); m1 = await met()
                row.append('%s %s/%s' % (k[:5], v[0], v[1]))
                for q in range(4):   # look through it a little
                    await pg.mouse.move(200 + 220 * q, 200 + 60 * q); await pg.wait_for_timeout(30)
                await pg.keyboard.press('Escape'); await pg.wait_for_timeout(250)
            await pg.evaluate('()=>{gc();gc();}'); await pg.wait_for_timeout(300); await pg.evaluate('()=>{gc();}'); m = await met(); mem = await pg.evaluate('()=>{const i=__dmh.renderer?__dmh.renderer.info:null;return Object.assign(__mem(),{geo:i?i.memory.geometries:0,tx:i?i.memory.textures:0})}')
            print('%d js/picture ms:' % r, ', '.join(row)); print('   nodes %d, listeners %d, heap %d MB |' % (m['Nodes'], m['JSEventListeners'], m['JSHeapUsedSize'] / 1048576), json.dumps(mem).replace('"', ''), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
