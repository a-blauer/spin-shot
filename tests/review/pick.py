# pick.py KEY "x,y,yaw,pitch" "px,py;px,py;..." : what is drawn at those dots of the picture (W x H as given, 900 x 560): name, how far, where; from the real scene, the rule's own pieces too
import asyncio, sys, os, re, json, http.server, threading, functools
from playwright.async_api import async_playwright
src = open('/tmp/w33/rev.py').read(); ENTER = eval(re.search(r'ENTER = (""".*?""" % os\.environ\.get\(\'PERF\', \'0\'\))', src, re.S).group(1)); LOOK = eval(re.search(r'LOOK = (""".*?""")', src, re.S).group(1)).replace('SIMN', '0').replace('TOPZ', os.environ.get('TOPZ', '420'))
W, H = int(os.environ.get('W', 900)), int(os.environ.get('H', 560))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """([L,W,H])=>{const g=__dmh,T=__THREE,D=g.descent,A=D.A(),cam=g.camera||g.cam3||window.__CAM;const rc=new T.Raycaster();rc.far=60000;const objs=[];g.scene.updateMatrixWorld(true);g.scene.traverse(o=>{if((o.isMesh)&&o.visible&&o.material&&!(o.material.uniforms&&o.material.uniforms.skyTop)){let p=o,v=true;while(p){if(!p.visible)v=false;p=p.parent;}if(v)objs.push(o);}});
return L.map(([x,y])=>{rc.setFromCamera(new T.Vector2(x/W*2-1,1-y/H*2),cam);const h=rc.intersectObjects(objs,false).slice(0,3);return [x,y,h.map(q=>[((q.object.geometry.userData&&q.object.geometry.userData.shape)||q.object.name||q.object.type).slice(0,30),Math.round(q.distance),Math.round(q.point.x-A.c[0]),Math.round(q.point.z-A.c[1]),Math.round(q.point.y),q.object.frustumCulled,q.object.layers.mask,q.object.material.side])];});}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=os.environ.get('DIST', '/tmp/w33/dist'))); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200]))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.evaluate(ENTER, [sys.argv[1], '']); v = list(map(float, sys.argv[2].split(','))); await pg.evaluate(LOOK, v[:4] + [0])
        for r in await pg.evaluate(JS, [[list(map(float, q.split(','))) for q in sys.argv[3].split(';')], W, H]): print(r)
        await b.close()
    s.shutdown()
asyncio.run(main())
