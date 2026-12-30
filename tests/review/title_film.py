# The title as a player meets it: title_film.py DIST OUTDIR [W H]   (NOTES 581)
# loading screen, film, song and film on one beat, Settings, Play into the town, back again; the console's errors
import asyncio,sys,os,http.server,threading,functools,random,time,json
from playwright.async_api import async_playwright
DIST,OUT=sys.argv[1],sys.argv[2]; W,H=(int(sys.argv[3]),int(sys.argv[4])) if len(sys.argv)>4 else (1588,662); PORT=random.randint(20000,40000); MISS=os.environ.get('MISS','').split(',') if os.environ.get('MISS') else []
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def do_GET(self):
        if any(m in self.path for m in MISS): self.send_error(404); return
        return super().do_GET()
ST='''()=>{const v=document.querySelector('#tfilm video'),q=v?{src:v.getAttribute('src'),t:+v.currentTime.toFixed(2),paused:v.paused,rs:v.readyState,rate:+v.playbackRate.toFixed(3),go:v.parentElement.classList.contains('rolling'),shown:v.parentElement.style.display}:null;return JSON.stringify({ready:document.body.classList.contains('ready'),film:q})}'''
async def main():
    os.makedirs(OUT,exist_ok=True)
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=DIST)); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=user-gesture-required'])
        cx=await b.new_context(viewport={'width':W,'height':H},reduced_motion='reduce' if os.environ.get('STILL') else 'no-preference',device_scale_factor=float(os.environ.get('DPR','1'))); pg=await cx.new_page(); pg.set_default_timeout(240000)
        pg.on('pageerror',lambda e: print('[pe]',str(e)[:300],(e.stack or '')[:400])); pg.on('console',lambda m: print('[err]',m.text[:300]) if m.type in('error','warning') and 'ERR_' not in m.text and 'GPU stall' not in m.text and '404' not in m.text else None)
        async def shot(n): await pg.screenshot(path=f'{OUT}/{n}.jpg',type='jpeg',quality=88,timeout=120000)
        async def st(n): print(n, await pg.evaluate(ST),flush=True)
        if os.environ.get('SAVE'):   # somebody who has played: a gnome is made, six levels are done
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function("!!(document.body.classList.contains('ready')&&window.__Meta)",timeout=240000)
            print('saved', await pg.evaluate("()=>{const M=__Meta;for(let k=1;k<7;k++)M.clearLevel(k);if(M.setCreated)M.setCreated();else if(M.markCreated)M.markCreated();M.save&&M.save();return M.created()+' '+Object.keys(localStorage).join(',')}"))
        t0=time.time(); await pg.goto(f'http://127.0.0.1:{PORT}/index.html'+os.environ.get('Q','')); await pg.wait_for_timeout(1500); await shot('0_loading')
        await pg.wait_for_function("document.body.classList.contains('ready')",timeout=240000); print('ready after',round(time.time()-t0,1),'s'); await st('at ready')
        await pg.wait_for_timeout(3500); await shot('1_title'); await st('3.5 s later')
        if os.environ.get('ONLY'): await b.close(); s.shutdown(); return
        await pg.mouse.click(W-30,30); await pg.wait_for_timeout(2500); await st('after a click'); print('song', await pg.evaluate("()=>{const L=window.__menuSong?window.__menuSong():null;return L?JSON.stringify(L):'-'}"))
        for n in ('settings',):
            r=await pg.evaluate("()=>{const B=[...document.querySelectorAll('#title .menu button')].map(q=>q.textContent.trim());return B.join(' | ')}"); print('menu:',r)
        await pg.evaluate("()=>{const B=[...document.querySelectorAll('#title .menu button')].find(q=>/settings/i.test(q.textContent));B&&B.click()}"); await pg.wait_for_timeout(2500); await shot('2_settings'); await st('settings open')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(1500); await shot('3_back'); await st('closed again')
        await pg.evaluate("()=>{document.getElementById('playbtn').click()}"); await pg.wait_for_timeout(4000); await shot('4_play'); await st('after Play')
        if os.environ.get('SAVE'):
            await pg.wait_for_function("()=>{const t=document.getElementById('title');return !t||getComputedStyle(t).display==='none'}",timeout=240000); await pg.wait_for_timeout(5000); await shot('5_town'); await st('in the town')
            await pg.evaluate("()=>{const q=document.getElementById('pquit');q&&q.click()}"); await pg.wait_for_timeout(9000); await shot('6_title_again'); await st('title again'); print('song', await pg.evaluate("()=>{const L=window.__menuSong?window.__menuSong():null;return L?JSON.stringify(L):'-'}"))
        await b.close()
    s.shutdown()
asyncio.run(main())
