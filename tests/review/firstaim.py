# firstaim.py DIST SETS : every carved creature, aimed at before its first step and just after it was made: does anything throw?
import asyncio, sys, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=sys.argv[1])); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio']); pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(300000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200]))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)'); await pg.evaluate('async(L)=>{for(const q of L)await __loadFolk(q)}', sys.argv[2].split(','))
        print(await pg.evaluate("""()=>{const g=__dmh,D=__DATA.enemies,P=g.player,V=__THREE.Vector3,out=[];__metaOff();window.__dmhHold=true;const seen=new Set();D.forEach((E,i)=>{if(!E.folk||seen.has(E.model))return;seen.add(E.model);try{const at=P.pos.clone().add(new V(300,0,0)),q=g.spawnEnemy(i,at,false,-1,1,1,0,false);if(!q){out.push(E.model+' none');return;}const o=P.pos.clone(),d=q.pos.clone().sub(o).normalize();q.emerge=0;g.rayEnemy(o,d,5000,q);out.push(E.model+' ok');q.remove=true;}catch(e){out.push(E.model+' THROWS '+String(e).slice(0,120));}});return out.join('\\n');}"""))
        await b.close()
    s.shutdown()
asyncio.run(main())
