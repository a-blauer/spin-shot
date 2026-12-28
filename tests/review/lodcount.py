# lodcount.py DIST: what the town's folk are made of, step by step, and how many of them stand how far from the square
import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=sys.argv[1])); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':640,'height':360}); pg.set_default_timeout(400000); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player',timeout=240000)
        r=await pg.evaluate("""async()=>{window.__dmhHold=true;const g=__dmh;__metaOff();__sim(5);g.villageRT.enter();__sim(30);await new Promise(r=>setTimeout(r,3000));const out=[],T=__THREE,by=new Map();let sc=g.scene;while(sc.parent)sc=sc.parent;sc.traverse(o=>{if(!o.isMesh||!o.geometry||!o.geometry.userData.lod)return;let v=true;for(let p=o;p;p=p.parent)if(!p.visible)v=false;const L=o.geometry.userData.lod;let r=o;while(r.parent&&r.parent!==g.scene&&r.parent.parent&&!r.userData.npc)r=r.parent;const k=(o.isInstancedMesh?'inst ':'')+(o.geometry.userData.shape||'')+(o.isInstancedMesh?'':' root:'+(r.name||r.uuid.slice(0,5)));const q=by.get(k)||{n:0,v:0,L:L.map(()=>0),d:L.map(a=>a[0])};q.n++;if(v)q.v++;L.forEach((a,i)=>{if(q.L[i]===undefined)q.L[i]=0;q.L[i]+=a[2]/3;});by.set(k,q);});return [...by.entries()].map(([k,q])=>[k,q.n,q.v,q.L.map(Math.round),q.d]).sort((a,b)=>b[3][0]-a[3][0]).slice(0,60);}""")
        for q in r: print(*q)
        await b.close()
    s.shutdown()
asyncio.run(main())
