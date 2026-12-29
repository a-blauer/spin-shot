# gparts.py DIST : every live gun's loose parts, magazine box and rests (in the gun's own [forward, right, up])
import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """()=>{const g=__dmh,V=g.vm,P=g.player,out=[];window.__dmhHold=true;const f3=(v)=>[+(-v.z).toFixed(1),+v.x.toFixed(1),+v.y.toFixed(1)];
__DATA.weapons.forEach((w,i)=>{if(w.out||w.legend||w.legendOf)return;V.setWeapon(i,0,false);const o={n:w.name,re:V.feel&&V.feel.reload,sec:w.reload,A:Object.keys(V.A).filter(k=>V.A[k]).join(' '),mag:f3(V.magRest),sup:f3(V.supportRest),box:V.magBox?[f3(V.magBox.min),f3(V.magBox.max)]:null,grab:V.magGrab?f3(V.magGrab):null,m:[]};
V.MagRoot.updateMatrixWorld(true);const inv=V.MagRoot.matrixWorld.clone().invert();V.MagRoot.traverse(m=>{if(!m.isMesh)return;m.geometry.computeBoundingBox();const b=m.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(m.matrixWorld));o.m.push([m.geometry.type.replace('Geometry','').replace('Buffer',''),m.geometry.attributes.position.count,f3(b.min),f3(b.max)]);});out.push(o);});return out;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=sys.argv[1])); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(400000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        await pg.evaluate("()=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent;g.render=()=>{};D.setLevel(1);D.enter(1);}")
        for o in await pg.evaluate(JS): print(o['n'], '|', o['re'], o['sec'], '| A:', o['A'], '| mag', o['mag'], 'sup', o['sup'], 'box', o['box'], 'grab', o['grab'], '| meshes', len(o['m']), o['m'][:5])
        await b.close()
    s.shutdown()
asyncio.run(main())
