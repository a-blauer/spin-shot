# xpball.py DIST [W H] : opens the Training Yard with XP balls in the bag, clicks each with the real mouse and says what happened
import asyncio, sys, os, re, http.server, threading, functools
from playwright.async_api import async_playwright
D = sys.argv[1]; sizes = [(1600, 900), (2117, 882), (3175, 1323), (1280, 720)] if len(sys.argv) < 4 else [(int(sys.argv[2]), int(sys.argv[3]))]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
src = open('/home/claude/dmh-test/menus.py').read(); SAVE = re.search(r"SAVE='''(.*?)'''", src, re.S).group(1).replace('LVN', '12'); MORE = re.search(r"MORE='''(.*?)'''", src, re.S).group(1)
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for W, H in sizes:
            c = await b.new_context(viewport={'width': W, 'height': H}); pg = await c.new_page(); pg.set_default_timeout(240000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); u = f'http://127.0.0.1:{s.server_address[1]}/index.html?test'
            await pg.goto(u); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.evaluate('()=>{' + SAVE + '}'); await pg.reload(); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
            await pg.evaluate("()=>{const M=__meta.Meta;M.addXpBall(1,3);M.addXpBall(2,2);M.addXpBall(3,1);window.__dmhHold=false;document.getElementById('title').style.display='none';(__village.goVillage||__village.enterVillage)();}"); await pg.wait_for_timeout(1500); await pg.evaluate("()=>{__onVillage('trainer');__setMode('craft');}"); await pg.wait_for_timeout(1200); print('preview on:', await pg.evaluate("async()=>{for(let i=0;i<60&&!(window.__abPrev&&__abPrev.on);i++)await new Promise(r=>setTimeout(r,250));return [!!(window.__abPrev&&__abPrev.on),__meta.Meta.practice()]}"), flush=True); await pg.evaluate("()=>{const c=[...document.querySelectorAll('.cbox button, #ready button')].find((b)=>/continue|start|ok/i.test(b.textContent));for(let i=0;i<6;i++){const b=[...document.querySelectorAll('.cbox button')].find((q)=>/continue/i.test(q.textContent)&&q.getBoundingClientRect().width>0);if(!b)break;b.click();}}"); await pg.wait_for_timeout(500); await pg.evaluate("()=>{const b=document.querySelector('[data-cls=CLS]');if(b)b.click();}".replace('CLS',os.environ.get('CLS','brawler'))); await pg.wait_for_timeout(400)
            for i in range(3):
                r = await pg.evaluate("""(i)=>{const M=__meta.Meta,L=[...document.querySelectorAll('[data-xpb]')],b=L[i];if(!b)return ['no button',L.length];const q=b.getBoundingClientRect(),x=q.left+q.width/2,y=q.top+q.height/2,t=document.elementFromPoint(x,y);
                  return [x,y,q.width,q.height,b.disabled,t?t.tagName+'.'+t.className+' in '+(t.closest('[data-xpb]')?'the button':(t.parentElement&&t.parentElement.className)):'nothing',M.xpBalls(1)+'/'+M.xpBalls(2)+'/'+M.xpBalls(3),JSON.stringify(M.clsLevelInfo('brawler')),b.textContent.slice(0,60)];}""", i); print(W, H, i, r, flush=True)
                if len(r) > 2:
                    await pg.mouse.click(r[0], r[1]); await pg.wait_for_timeout(250); print('   after', await pg.evaluate("()=>{const M=__meta.Meta;return [M.xpBalls(1)+'/'+M.xpBalls(2)+'/'+M.xpBalls(3),JSON.stringify(M.clsLevelInfo('brawler'))]}"), flush=True)
            await pg.screenshot(path=f'/tmp/w33/xpball_{W}.jpg', type='jpeg', quality=85); await c.close()
        await b.close(); s.shutdown()
asyncio.run(main())
