# mix.py DIST KEYS : what the horde is made of on each level (600 of them as they come)
import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """async(key)=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3;g.godMode=true;P.god=true;D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);g.tip=()=>{};g.render=()=>{};const n={},el={};let tot=0,hp=0;const seen=new WeakSet();for(let t=0;t<900&&tot<600;t++){__sim(20,{});for(const E of g.enemies){if(seen.has(E)||E.isBoss)continue;seen.add(E);tot++;n[E.ai]=(n[E.ai]||0)+1;hp+=E.maxHealth;if(E.elite||E.champion)el[E.ai]=(el[E.ai]||0)+1;}for(const E of g.enemies)if(!E.dead&&!E.isBoss)E.takeHit(1e9,E.pos,new V(0,0,1),false);for(const K of D.rule&&D.rule.buds||[])if(K.lit&&K.T.st===0)D.rule.set(K.T,1,[0,0]);}
 const o={};for(const k of Object.keys(n).sort((a,b)=>n[b]-n[a]))o[k]=Math.round(n[k]/tot*100);return {key,tot,pct:o,hp:Math.round(hp/tot),el};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=sys.argv[1])); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], (e.stack or '')[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=240000)
        for k in sys.argv[2].split(','): print(json.dumps(await pg.evaluate(JS, k)), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
