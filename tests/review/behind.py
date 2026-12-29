# behind.py DIST CLICKS PAGE… : (no test mode) random clicks in a page of the menu: is the town ever drawn behind it? says after which click (NOTES 553)
import asyncio, sys, re, json, os, http.server, threading, functools
from playwright.async_api import async_playwright
D = sys.argv[1]; C = int(sys.argv[2]); PAGES = sys.argv[3:]; ml = open('/tmp/w33/menulag.py').read(); SAVE = re.search(r"SAVE = '''(.*?)'''", ml, re.S).group(1); MORE = re.search(r"MORE = '''(.*?)'''", ml, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
CLICK = """async([n,seed])=>{let s=seed;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;const OUT=[];const g=__dmh;if(!g.__rc){const r=g.render.bind(g);g.__rc=0;g.render=(...a)=>{g.__rc++;return r(...a)};window.__lk=[];const o=HTMLCanvasElement.prototype.requestPointerLock;HTMLCanvasElement.prototype.requestPointerLock=function(...a){__lk.push(new Error().stack.split('\\n').slice(2,6).map(l=>(l.match(/at (?:new )?([\\w.$]+)/)||[])[1]).join('<'));return o.apply(this,a)};}
 const bad=/start|delete|reset|back|leave|quit|exit|clear|import|export|join|create|host|full/i;let was=0;for(let i=0;i<n;i++){const L=[...document.querySelectorAll('button,[data-page],[data-k],[data-id],[data-cls],[data-tab],[data-slot],.wit,[data-lvl]')].filter(e=>e.offsetParent&&!bad.test(e.textContent||'')&&!bad.test(e.id||'')&&!e.closest('#shellbar')&&!e.closest('#shell')&&!e.dataset.close&&!e.dataset.x);if(!L.length){OUT.push('no buttons left');break;}const e=L[Math.floor(rnd()*L.length)],nm=(e.id||e.className||e.tagName)+' '+JSON.stringify(Object.assign({},e.dataset))+' '+(e.textContent||'').trim().slice(0,30);const r0=g.__rc,k0=__lk.length;try{e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));e.click();}catch(x){}await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))));await new Promise(r=>setTimeout(r,60));const d=g.__rc-r0,now=d>0;if(now!==was){OUT.push((now?'DRAWN after click '+i+': ':'not drawn after click '+i+': ')+nm+' | hub '+document.body.classList.contains('hub')+' '+(document.body.dataset.hub||'')+' lock '+__lk.slice(k0).join(' ; '));was=now;}const c=document.querySelector('#cok');if(c&&c.offsetParent){c.click();OUT.push('(unlock window closed after '+i+')');}}return OUT;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc'])
        cx = await b.new_context(viewport={'width': 900, 'height': 480}); pg = await cx.new_page(); pg.set_default_timeout(900000); base = f'http://127.0.0.1:{s.server_address[1]}/index.html'
        await pg.goto(base + '?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods', timeout=300000); await pg.evaluate('()=>{' + SAVE.replace('LVN', '24') + '}'); await pg.goto(base + '?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods', timeout=300000); await pg.evaluate('()=>{' + MORE + '}'); await pg.close()
        pg = await cx.new_page(); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(base); await pg.wait_for_function("document.body.classList.contains('ready')", timeout=300000); await pg.wait_for_timeout(1500); await pg.click('#playbtn'); await pg.wait_for_timeout(3000)
        if await pg.evaluate("!!document.querySelector('#lclose')&&document.querySelector('#lclose').offsetParent!==null"): await pg.click('#lclose')
        await pg.wait_for_timeout(2000)
        for r in range(4):
            for i, k in enumerate(PAGES):
                await pg.evaluate("(k)=>{const c=document.querySelector('#cok');if(c&&c.offsetParent)c.click();__dmh.onVillage(k)}", k); await pg.wait_for_timeout(400); print(r, k, '\n   ' + '\n   '.join(await pg.evaluate(CLICK, [C, 1 + r * 29 + i])), flush=True); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        await b.close()
    s.shutdown()
asyncio.run(main())
