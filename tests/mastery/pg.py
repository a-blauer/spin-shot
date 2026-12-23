# pg.py OUTDIR "name=js" ... : one page with the mid-game save, only these steps. W H DPR env
import asyncio,sys,os,http.server,threading,functools,random
from playwright.async_api import async_playwright
W,H=int(os.environ.get('W',1600)),int(os.environ.get('H',900)); OUT=sys.argv[1]; PORT=random.randint(20000,40000)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
async def main():
    os.makedirs(OUT,exist_ok=True); s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory='/tmp/fldist')); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio'])
        c=await b.new_context(viewport={'width':W,'height':H},device_scale_factor=float(os.environ.get('DPR','1'))); pg=await c.new_page(); pg.set_default_timeout(200000)
        pg.on('pageerror',lambda e: print('[pe]',e,(e.stack or '')[:500]))
        if not os.environ.get('NEW'): await c.add_init_script('if(!localStorage.getItem("__m")){const S='+open('/tmp/menus_state.json').read()+';for(const k in S)localStorage.setItem(k,S[k]);localStorage.setItem("__m","1")}')
        if os.environ.get('INIT'): await c.add_init_script(os.environ['INIT'])
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods',timeout=240000)
        await pg.evaluate("()=>{window.KeyClose=()=>dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}));window.__dmhHold=true;window.sl=(t)=>new Promise(r=>setTimeout(r,t));document.getElementById('title').style.display='none'}")
        for f in sys.argv[2:]:
            n,js=f.split('=',1)
            try: r=await pg.evaluate('async()=>{'+js+'}'); print(n,r) if r is not None else None
            except Exception as e: print(n,'ERR',str(e)[:400])
            if n[0]!='_': await pg.screenshot(path=f'{OUT}/{n}.jpg',type='jpeg',quality=88,timeout=120000)
        await b.close()
    s.shutdown()
asyncio.run(main())
