# allp.py GLOBAL OUT.jpg [COLS CW CH] [names...] : every piece a prop file makes with its own default measures (or only the names given; NAME=args sets them, e.g. 'bigLog=430,3800,2'), side by side as the levels draw them
import asyncio, sys, json, base64, http.server, threading, functools, os
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
G,OUT=sys.argv[1],sys.argv[2]; C,CW,CH=[int(x) for x in (sys.argv[3:6] if len(sys.argv)>5 else (6,320,260))]; NM=sys.argv[6:]
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=os.environ.get('DIST','/tmp/w33/dist'))); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':320,'height':180}); pg.on('console', lambda q: print('[shader]', q.text[:600], flush=True) if 'Shader Error' in q.text or 'ERROR:' in q.text else None); pg.set_default_timeout(400000); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function(f'window.__dmh && window.__dmh.player && window.{G}',timeout=400000)
        await pg.evaluate('window.__dmhHold=true;window.requestAnimationFrame=()=>0;1')
        r=await pg.evaluate("""([g,nm,yaw,pit])=>{const M=window[g],L=window.__L=[],bad=[],arg={};nm=nm.map(q=>{const [a,b]=q.split('=');if(b)arg[a]=b.split(',').map(Number);return a;});for(const k of nm.length?nm:Object.keys(M)){if(typeof M[k]!=='function')continue;let s;try{s=M[k](...(arg[k]||[]));}catch(e){bad.push(k+': '+String(e).slice(0,60));continue;}if(Array.isArray(s)&&Array.isArray(s[0]))s=s[0];if(!Array.isArray(s)||typeof s[0]!=='string'||typeof s[1]!=='function'){bad.push(k);continue;}let o;try{o=s[1]();}catch(e){bad.push(k+': '+String(e).slice(0,60));continue;}if(!o||!o.idx||!o.idx.length||o.pos.some(v=>v!==v)){bad.push(k+' empty/NaN');continue;}L.push({shape:[s[0]+(s[0].includes('|')?'':'|')+'#s',()=>o],label:k+'  '+Math.round(o.idx.length/3),yaw:+yaw,pitch:+pit});}return [L.length,bad];}""",[G,NM,os.environ.get('YAW','0.8'),os.environ.get('PITCH','0.35')]); print(r)
        d=await pg.evaluate("([c,w,h])=>__shapeSheet(__L,c,w,h)",[C,CW,CH]); open(OUT,'wb').write(base64.b64decode(d.split(',')[1])); await b.close()
    s.shutdown()
asyncio.run(main())
