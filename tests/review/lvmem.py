# lvmem.py DIST KEY,KEY… : town, a level, home, the next level … as a player goes (no test mode); after each what every part of the browser holds, in MB (here the graphics card is the gpu-process), and what the page itself says it holds. MENUS=1: the pages of the menu opened in between (NOTES 553)
import asyncio, sys, re, json, os, time, http.server, threading, functools
from playwright.async_api import async_playwright
sys.path.insert(0, '/tmp/w33'); from procmem import procmem
D = sys.argv[1]; KEYS = sys.argv[2].split(','); SECS = float(os.environ.get('SECS', '6')); W, H = int(os.environ.get('W', 640)), int(os.environ.get('H', 340)); MENUS = os.environ.get('MENUS') == '1'
ml = open('/tmp/w33/menulag.py').read(); SAVE = re.search(r"SAVE = '''(.*?)'''", ml, re.S).group(1); MORE = re.search(r"MORE = '''(.*?)'''", ml, re.S).group(1)
ORD = ['', 'kingsroad', 'gate', 'wards', 'keep', 'court', 'wood', 'reed', 'bough', 'oak', 'crown', 'depot', 'market', 'brew', 'iron', 'web', 'mine', 'caves', 'hold', 'cata', 'cistern', 'sporefall', 'abbey', 'garden', 'pit', 'root']
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc', '--autoplay-policy=no-user-gesture-required'])
        cx = await b.new_context(viewport={'width': W, 'height': H}); pg = await cx.new_page(); pg.set_default_timeout(900000); base = f'http://127.0.0.1:{s.server_address[1]}/index.html'
        await pg.goto(base + '?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods', timeout=300000); await pg.evaluate('()=>{' + SAVE.replace('LVN', '24') + '}'); await pg.goto(base + '?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods', timeout=300000); await pg.evaluate('()=>{' + MORE + '}'); await pg.close()
        pg = await cx.new_page(); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); await pg.add_init_script(path='/tmp/w33/glmem.js')
        await pg.goto(base); await pg.wait_for_function("document.body.classList.contains('ready')", timeout=300000); await pg.wait_for_timeout(1500); await pg.click('#playbtn'); await pg.wait_for_timeout(3000)
        if await pg.evaluate("!!document.querySelector('#lclose')&&document.querySelector('#lclose').offsetParent!==null"): await pg.click('#lclose')
        cdp = await cx.new_cdp_session(pg)
        async def say(what):
            await pg.evaluate('()=>{gc();gc();}'); await pg.wait_for_timeout(1200); await pg.evaluate('()=>{gc();}'); await pg.wait_for_timeout(400); m = await pg.evaluate("()=>{const m=__mem();return [m.texMB,m.bufMB,m.rbMB,m.prog,m.cv2dMB,m.canv,m.audioMB]}"); h = await cdp.send('Runtime.getHeapUsage'); print('%-26s %s | page: textures %d, shapes %d, buffers %d, programs %d, canvases %d MB (%d), sounds %d, js heap %d + %d' % (what, procmem(), *m, h['usedSize'] / 1048576, h.get('backingStorageSize', 0) / 1048576), flush=True)
        await pg.wait_for_timeout(4000); await say('town')
        for k in KEYS:
            n = ORD.index(k); await pg.evaluate("()=>{window.__loaded=null;__dmh.onVillage('gate');}"); await pg.wait_for_timeout(500); await pg.evaluate("(n)=>{const c=document.querySelector('[data-lvl=\"'+n+'\"]');if(c)c.click();}", n); await pg.wait_for_timeout(300)
            for i in range(5):
                if await pg.evaluate("!!document.querySelector('#lbstart')&&document.querySelector('#lbstart').offsetParent!==null"): break
                await pg.evaluate("()=>{const L=[...document.querySelectorAll('#lobby button')].filter(b=>b.offsetParent&&/next|solo|play|choose|loadout|on|go/i.test(b.textContent));if(L.length)L[L.length-1].click();}"); await pg.wait_for_timeout(500)
            await pg.evaluate("()=>{const b=document.querySelector('#lbstart');if(b)b.click();}"); await pg.wait_for_function('window.__loaded', timeout=300000); await pg.wait_for_timeout(500)
            await pg.evaluate("(n)=>{const g=__dmh,P=g.player;g.godMode=true;P.god=true;for(let i=0;i<n;i++)__sim(1,()=>({fire:(i>>3)%2,firePressed:i%9===0?1:0,fwd:1,right:Math.sin(i/70)>0?1:-1,lookX:6}));}", int(SECS * 60)); await pg.wait_for_timeout(2500); await say('in ' + k)
            await pg.evaluate("()=>{const g=__dmh;g.levelDone=true;g.victory=true;}"); await pg.wait_for_timeout(1200); await pg.evaluate("()=>{const b=document.querySelector('[data-home]');if(b)b.click();}"); await pg.wait_for_timeout(1200); await pg.wait_for_function("window.__dmh&&__dmh.built&&__dmh.village&&__dmh.village.on", timeout=200000); await pg.wait_for_timeout(2500)
            if MENUS:
                for q in ('gate', 'mods', 'gunshop', 'lectern', 'wardrobe', 'records', 'settings'): await pg.evaluate("(k)=>{const c=document.querySelector('#cok');if(c&&c.offsetParent)c.click();__dmh.onVillage(k)}", q); await pg.wait_for_timeout(500); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
            await say('home from ' + k)
        await b.close()
    s.shutdown()
asyncio.run(main())
