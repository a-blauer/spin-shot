# can every button that is showing on every menu actually be clicked? clickable.py [DIST]  (uses menus.py's list of screens)
import asyncio,sys,os,re,http.server,threading,functools,random
from playwright.async_api import async_playwright
src=open('/home/claude/dmh-test/menus.py').read(); ns={}; exec(src[src.index("SAVE='''"):src.index('async def main')],ns); SHOTS=ns['SHOTS']; DIST=sys.argv[1] if len(sys.argv)>1 else '/tmp/fldist'; PORT=random.randint(20000,40000)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
AUD="""()=>{const bad=[];let n=0;for(const b of document.querySelectorAll('button,[data-page],[role=button],input,select')){if(!b.offsetParent&&getComputedStyle(b).position!=='fixed')continue;const r=b.getBoundingClientRect();if(r.width<4||r.height<4||b.disabled)continue;let hit=0,on=0;for(const [x,y] of [[.5,.5],[.2,.5],[.8,.5],[.5,.25],[.5,.75]]){const X=r.x+r.width*x,Y=r.y+r.height*y;if(X<0||Y<0||X>=innerWidth||Y>=innerHeight)continue;on++;const e=document.elementFromPoint(X,Y);if(e&&(e===b||b.contains(e)||(e.closest&&e.closest('label')&&e.closest('label').contains(b))))hit++;}if(!on)continue;n++;if(!hit){const e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);bad.push((b.id||b.className||b.tagName)+' "'+(b.textContent||'').trim().slice(0,24)+'" under '+(e?(e.id||e.className||e.tagName):'?')+' pe='+getComputedStyle(b).pointerEvents);}}return [n,bad.slice(0,14)]}"""
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=DIST)); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); c=await b.new_context(viewport={'width':1600,'height':900}); pg=await c.new_page(); pg.set_default_timeout(120000); pg.on('pageerror',lambda e:print('[pe]',e))
        await c.add_init_script('if(!localStorage.getItem("__m")){const S='+open('/tmp/menus_state.json').read()+';for(const k in S)localStorage.setItem(k,S[k]);localStorage.setItem("__m","1")}')
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods',timeout=240000)
        await pg.evaluate("()=>{window.KeyClose=()=>dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}));window.__dmhHold=true}"); print('title',await pg.evaluate(AUD),flush=True)
        for n,js in ((k,v) for k,v in SHOTS.items() if len(sys.argv)<3 or k in sys.argv[2].split(',')):
            try: await pg.evaluate('async()=>{'+js+'}')
            except Exception as e: print(n,'FAIL',str(e)[:200]); continue
            await pg.wait_for_timeout(1200); await pg.evaluate("()=>{const c=document.getElementById('claim');if(c&&c.style.display!=='none'&&c.offsetParent!==undefined)c.style.display='none'}"); await pg.wait_for_timeout(200); print(n,await pg.evaluate(AUD),flush=True); (await pg.screenshot(path=f'/tmp/ng/ck_{n}.jpg',type='jpeg'))
        await b.close()
    s.shutdown()
asyncio.run(main())
