# menuclicks.py DIST ROUNDS CLICKS : (no test mode) the menu's pages clicked through at random for a long time, without playing: does a click cost more as time goes on? ms of the program and until the next picture, per page and round; page elements, listeners, memory (NOTES 553)
import asyncio, sys, re, json, os, http.server, threading, functools
from playwright.async_api import async_playwright
D = sys.argv[1]; N, C = int(sys.argv[2]), int(sys.argv[3]); lp = open('/tmp/w33/longplay.py').read(); ml = open('/tmp/w33/menulag.py').read(); SAVE = re.search(r"SAVE = '''(.*?)'''", ml, re.S).group(1); MORE = re.search(r"MORE = '''(.*?)'''", ml, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
CLICK = """async([n,seed])=>{let s=seed;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;const J=[],T=[];const bad=/start|delete|reset|back|leave|quit|exit|clear|import|export|join|create|host|full/i;for(let i=0;i<n;i++){const L=[...document.querySelectorAll('button,[data-page],[data-k],[data-id],[data-cls],[data-tab],[data-slot],.wit,[data-lvl]')].filter(e=>e.offsetParent&&!bad.test(e.textContent||'')&&!bad.test(e.id||'')&&!e.closest('#shellbar')&&!e.closest('#shell')&&!e.dataset.close&&!e.dataset.x);if(!L.length)break;const e=L[Math.floor(rnd()*L.length)];const t0=performance.now();try{e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));e.click();}catch(x){}J.push(performance.now()-t0);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));T.push(performance.now()-t0);const c=document.querySelector('#cok');if(c&&c.offsetParent)c.click();}const m=(L)=>{L.sort((a,b)=>a-b);return L.length?[Math.round(L[L.length>>1]*10)/10,Math.round(L[Math.floor(L.length*0.95)])]:[0,0]};return [J.length,...m(J),...m(T)];}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc'])
        cx = await b.new_context(viewport={'width': 1280, 'height': 660}); pg = await cx.new_page(); pg.set_default_timeout(900000); base = f'http://127.0.0.1:{s.server_address[1]}/index.html'
        await pg.goto(base + '?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods', timeout=300000); await pg.evaluate('()=>{' + SAVE.replace('LVN', '24') + '}'); await pg.goto(base + '?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods', timeout=300000); await pg.evaluate('()=>{' + MORE + '}'); await pg.close()
        pg = await cx.new_page(); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); await pg.add_init_script(path='/tmp/w33/glmem.js')
        await pg.goto(base); await pg.wait_for_function("document.body.classList.contains('ready')", timeout=300000); await pg.wait_for_timeout(1500); await pg.click('#playbtn'); await pg.wait_for_timeout(3000)
        if await pg.evaluate("!!document.querySelector('#lclose')&&document.querySelector('#lclose').offsetParent!==null"): await pg.click('#lclose')
        cdp = await cx.new_cdp_session(pg); await cdp.send('Performance.enable'); await pg.wait_for_timeout(2500)
        for r in range(N):
            row = []
            for i, k in enumerate(os.environ.get('PAGES','gate,mods,gunshop,lectern,wardrobe,records,settings').split(',')):
                await pg.evaluate("(k)=>{const c=document.querySelector('#cok');if(c&&c.offsetParent)c.click();__dmh.onVillage(k)}", k); await pg.wait_for_timeout(200); v = await pg.evaluate(CLICK, [C, 1 + r * 29 + i]); row.append('%s %d: %s/%s, %s/%s' % (k[:5], *v)); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
            await pg.evaluate('()=>{gc();gc();}'); await pg.wait_for_timeout(300); m = {q['name']: q['value'] for q in (await cdp.send('Performance.getMetrics'))['metrics']}; e = await pg.evaluate("()=>{const m=__mem();return [m.dom,m.texMB,m.cv2dMB,m.canv,m.gl,m.bufMB,m.bufN,m.prog,m.rbMB]}")
            print('%d |' % r, ' | '.join(row)); print('    elements %d (nodes %d), listeners %d, heap %d MB, textures %d MB, canvases %d MB (%d), contexts %d, shapes %d MB (%d), programs %d, targets %d MB' % (e[0], m['Nodes'], m['JSEventListeners'], m['JSHeapUsedSize'] / 1048576, *e[1:]), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
