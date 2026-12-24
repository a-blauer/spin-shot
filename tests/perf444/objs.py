import asyncio,http.server,threading,functools,random,json,sys
from playwright.async_api import async_playwright
exec(open('/tmp/ng/pf/perf4.py').read().split('def prof')[0].replace("DIST,LV,N=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])","DIST,LV,N=sys.argv[1],20,250"))
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=DIST)); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio'])
        pg=await b.new_page(viewport={'width':320,'height':180}); pg.set_default_timeout(600000)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player',timeout=240000); print(await pg.evaluate(SETUP,[LV,N]))
        print(await pg.evaluate("""()=>{const g=__dmh;__F();const c={},k=[];let n=0,vis=0,auto=0;const chain=(o)=>{for(;o;o=o.parent)if(!o.visible)return false;return true;};g.scene.traverse(o=>{n++;if(chain(o))vis++;if(o.matrixAutoUpdate)auto++;});for(const o of g.scene.children){let m=0;o.traverse(()=>m++);const nm=(o.type+' '+(o.name||Object.keys(o.userData).join())+' vis'+o.visible+' auto'+o.matrixAutoUpdate);const e=c[nm]||(c[nm]=[0,0]);e[0]++;e[1]+=m;}return JSON.stringify({n,vis,auto,top:Object.entries(c).sort((a,b)=>b[1][1]-a[1][1]).slice(0,18)});}"""))
        await b.close()
    s.shutdown()
asyncio.run(main())
