# gatecost.py DIST : what the card has to do for the first picture of the figure on the level page (and the wardrobe), visit after visit: calls to the card since the last picture, by kind, and how long it takes to finish them (NOTES 553)
import asyncio, sys, re, json, os, http.server, threading, functools
from playwright.async_api import async_playwright
D = sys.argv[1]; ml = open('/tmp/w33/menulag.py').read(); SAVE = re.search(r"SAVE = '''(.*?)'''", ml, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
HOOK = """(()=>{const P=WebGL2RenderingContext.prototype;window.__n=new Map();const ids=new WeakMap();let k=0;
 for(const n of Object.getOwnPropertyNames(P)){let d;try{d=Object.getOwnPropertyDescriptor(P,n);}catch(e){continue;}if(!d||typeof d.value!=='function')continue;const f=d.value;P[n]=function(...a){if(window.__cnt){let id=ids.get(this);if(!id){ids.set(this,id=++k);}const m=window.__n;const key=id+' '+n;m.set(key,(m.get(key)||0)+1);if(n==='bufferData'){const s=a[1]&&a[1].byteLength||a[1]||0;m.set(id+' bytes',(m.get(id+' bytes')||0)+s);}if(n==='texImage2D'||n==='texStorage2D'||n==='texSubImage2D'){m.set(id+' '+n+' '+(a.length>6?a[3]+'x'+a[4]:''),1);}}return f.apply(this,a);};}
 const di=CanvasRenderingContext2D.prototype.drawImage;window.__log=[];CanvasRenderingContext2D.prototype.drawImage=function(src,...a){if(window.__cnt&&src instanceof HTMLCanvasElement){const g=src.getContext('webgl2');if(g){const t0=performance.now();P.finish.call?0:0;g.finish();const t1=performance.now();const r=di.call(this,src,...a);const t2=performance.now();if(t2-t0>20)window.__log.push({fin:Math.round(t1-t0),draw:Math.round(t2-t1),w:src.width,h:src.height,cw:this.canvas.width,ch:this.canvas.height,calls:[...window.__n].filter(q=>q[1]>40||/link|compile|bytes|tex.*x|Storage/.test(q[0])).sort((x,y)=>y[1]-x[1]).slice(0,40)});window.__n=new Map();return r;}}return di.call(this,src,...a);};})()"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        cx = await b.new_context(viewport={'width': 1000, 'height': 520}); pg = await cx.new_page(); pg.set_default_timeout(900000); base = f'http://127.0.0.1:{s.server_address[1]}/index.html'
        await pg.goto(base + '?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__meta && window.__mods)', timeout=300000); await pg.evaluate('()=>{' + SAVE.replace('LVN', '24') + '}'); await pg.close()
        pg = await cx.new_page(); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); await pg.add_init_script(HOOK)
        await pg.goto(base); await pg.wait_for_function("document.body.classList.contains('ready')", timeout=300000); await pg.wait_for_timeout(1500); await pg.click('#playbtn'); await pg.wait_for_timeout(6000)
        for r in range(3):
            for k in ('gate', 'wardrobe'):
                await pg.evaluate("(k)=>{const c=document.querySelector('#cok');if(c&&c.offsetParent)c.click();window.__n=new Map();window.__log.length=0;window.__cnt=true;__dmh.onVillage(k)}", k); await pg.wait_for_timeout(4000)
                L = await pg.evaluate("()=>{window.__cnt=false;return window.__log}"); print(r, k, len(L))
                for q in L[:3]: print('   finish %d ms, drawImage %d ms, card %dx%d page %dx%d' % (q['fin'], q['draw'], q['w'], q['h'], q['cw'], q['ch'])); print('     ' + ', '.join('%s %d' % (a, n) for a, n in q['calls'])[:900])
                await pg.keyboard.press('Escape'); await pg.wait_for_timeout(1500)
    s.shutdown()
asyncio.run(main())
