# progs.py DIST KEY,KEY,...|all : which shader programs each level needs (what the graphics card has to make the first time), and what tells them apart
import asyncio, sys, os, json, collections, http.server, threading, functools
from playwright.async_api import async_playwright
D, KEYS = sys.argv[1], sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """()=>{const M=new Map(),R=__renderer;const L=[];for(const p of R.info.programs){L.push([p.id,p.name||'',p.usedTimes,p.cacheKey]);}return L;}"""
DEF = """()=>{const out={};const g=__dmh;const see=(o)=>{const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms){if(!m)continue;const p=__renderer.properties?__renderer.properties.get(m):null;const d=m.defines?JSON.stringify(m.defines):'-';const k=[m.type,d,m.side,o.isInstancedMesh?1:0,o.instanceColor?1:0,m.vertexColors?1:0,m.transparent?1:0,(m.fragmentShader||'').length].join('~');out[k]=(out[k]||0)+1;}};g.scene.traverse(o=>{if(o.material)see(o);});return out;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        ks = await pg.evaluate('__levels().map(q=>q.key)') if KEYS == 'all' else KEYS.split(','); had = {q[3]: q for q in await pg.evaluate(JS)}; print('at the start', len(had), flush=True); ALL = {'start': list(had)}
        for k in ks:
            await pg.evaluate("""async(key)=>{const g=__dmh,D=g.descent;window.__dmhHold=true;__metaOff();g.godMode=true;D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);for(let i=0;i<8;i++)__sim(2,{});if(g.render)g.render(0.016);}""", k)
            now = {q[3]: q for q in await pg.evaluate(JS)}; new = [c for c in now if c not in had]; had.update(now); ALL[k] = new; print(k, 'new', len(new), 'all so far', len(had), flush=True)
        json.dump(ALL, open('/tmp/w33/progs.json', 'w')); await b.close()
    s.shutdown()
asyncio.run(main())
