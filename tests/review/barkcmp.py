# barkcmp.py DIST : the bark as it was (blight_gear_old.js) against the bark as it is, triangle by triangle, for every creature's parts; and how long each takes
import asyncio, http.server, threading, functools, subprocess, sys
from playwright.async_api import async_playwright
D = sys.argv[1]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
open('/tmp/w33/barkcmp_in.js', 'w').write("import { barkShell as A } from '/tmp/w33/blight_gear_old.js'; import { barkShell as B } from '/home/claude/dmh-web/src/blight_gear.js'; window.__bA = A; window.__bB = B;")
subprocess.run(['cp', '/tmp/w33/blight_gear_old.js', '/home/claude/dmh-web/src/zz_old_bark.js'], check=True)
open('/tmp/w33/barkcmp_in.js', 'w').write("import { barkShell as A } from '/home/claude/dmh-web/src/zz_old_bark.js'; import { barkShell as B } from '/home/claude/dmh-web/src/blight_gear.js'; window.__bA = A; window.__bB = B;")
subprocess.run(['npx', 'esbuild', '/tmp/w33/barkcmp_in.js', '--bundle', '--format=iife', '--outfile=/tmp/w33/barkcmp_out.js', '--log-level=warning'], cwd='/home/claude/dmh-web', check=True); subprocess.run(['rm', '/home/claude/dmh-web/src/zz_old_bark.js'], check=True)
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.add_script_tag(path='/tmp/w33/barkcmp_out.js')
        print(await pg.evaluate("""()=>{const g=__dmh,V=__THREE.Vector3;__metaOff();let ta=0,tb=0,n=0,worst=0,bad=[],shells=0,va=0,vb=0;const W=[];g.descent.setLevel(1);g.descent.enter(1);for(let i=0;i<__DATA.enemies.length;i++){let E=null;try{E=g.spawnEnemy(i,g.player.pos.clone().add(new V(300,50,-600)),false,-1,1,1,0,false);}catch(e){}if(!E||!E.puppet||!E.puppet.kind)continue;const B=E.puppet;B.parts.forEach((P,j)=>{const K=B.kind[j];if(!K)return;const side=P.rest[0]<0||P.role==='ArmBack'?-1:1;const t0=performance.now(),a=__bA(K.geo,P.role,side,B.beast),t1=performance.now(),b=__bB(K.geo,P.role,side,B.beast),t2=performance.now();ta+=t1-t0;tb+=t2-t1;n++;if(!a!==!b){bad.push([i,P.role,!!a,!!b]);return;}if(!a)return;shells++;W.push(t2-t1);const ia=a.index,ib=b.index;va+=a.attributes.position.count;vb+=b.attributes.position.count;if(ia.count!==ib.count){bad.push([i,P.role,ia.count,ib.count]);return;}for(const k of ['position','normal','color'])for(let q=0;q<ia.count;q++)for(const f of ['getX','getY','getZ'])worst=Math.max(worst,Math.abs(a.attributes[k][f](ia.getX(q))-b.attributes[k][f](ib.getX(q))));});}
            W.sort((x,y)=>x-y);return {parts:n,shells,old_ms:Math.round(ta),new_ms:Math.round(tb),slowest:W.slice(-3).map(Math.round),worst,corners:[va,vb],bad:bad.slice(0,5)};}"""))
        await b.close()
    s.shutdown()
asyncio.run(main())
