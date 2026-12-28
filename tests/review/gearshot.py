# gearshot.py DIST OUT.jpg "JS that returns an Object3D (g = the game, T = three)" [VIEWS "yaw,pitch;..."] : one model alone against grey, seen from several sides, in the game's own light. env KEY=a level to be in first, W H DIST (how far, in its own radii)
import asyncio, sys, io, os, re, http.server, threading, functools
from PIL import Image
from playwright.async_api import async_playwright
D, OUT, JS = sys.argv[1:4]; V = [tuple(map(float, q.split(','))) for q in (sys.argv[4] if len(sys.argv) > 4 else '30,20;120,20;210,20;300,20;0,85;30,-30').split(';')]; W, H = int(os.environ.get('W', 640)), int(os.environ.get('H', 480)); DD = float(os.environ.get('DIST', 2.5)); COLS = int(os.environ.get('COLS', 3)); KEY = os.environ.get('KEY'); src = open('/tmp/w33/rev.py').read(); ENTER = eval(re.search(r'ENTER = (""".*?""" % os\.environ\.get\(\'PERF\', \'0\'\))', src, re.S).group(1))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start(); pics = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        if KEY: await pg.evaluate(ENTER, [KEY, '']); await pg.evaluate("()=>__sim(30,()=>({}))")
        await pg.add_style_tag(content='#hud,.hud,#ui,#menu,#hudroot{opacity:0!important}')
        r = await pg.evaluate("""(js)=>{const g=__dmh,T=__THREE;window.__dmhHold=true;g.state='playing';if(g.vm)Object.defineProperty(g.vm,'hidden',{get:()=>true,set(){},configurable:true});for(const o of g.scene.children.slice())if(o.isMesh||o.isGroup||o.isPoints||o.isInstancedMesh)o.visible=false;
          const o=new Function('g','T',js)(g,T),w=new T.Group();w.add(o);g.scene.add(w);w.updateMatrixWorld(true);const B=new T.Box3().setFromObject(w),c=B.getCenter(new T.Vector3()),R=B.getSize(new T.Vector3()).length()/2,y=(g.player.pos.y||0)+4000;w.position.set(-c.x,y-c.y,-c.z);w.scale.setScalar(1);
          const m=new T.Mesh(new T.SphereGeometry(9000,16,12),new T.MeshBasicMaterial({color:0x8a8f96,side:T.BackSide,fog:false}));m.position.set(0,y,0);g.scene.add(m);window.__gs={o:w,y,R,m};let tr=0;w.traverse((q)=>{if(q.isMesh)tr+=(q.geometry.index?q.geometry.index.count:q.geometry.attributes.position.count)/3;});return [R,B.getSize(new T.Vector3()).toArray().map((v)=>+v.toFixed(1)),tr];}""", JS)
        print('radius, size, triangles', r, flush=True)
        for yaw, pit in V:
            await pg.evaluate("""([yaw,pit,k])=>{const g=__dmh,S=__gs,c=g.camera,T=__THREE,a=yaw*Math.PI/180,b=pit*Math.PI/180,d=S.R*k;c.near=0.5;c.position.set(Math.sin(a)*Math.cos(b)*d,S.y+Math.sin(b)*d,Math.cos(a)*Math.cos(b)*d);c.up.set(0,1,0);c.lookAt(0,S.y,0);c.fov=45;c.updateProjectionMatrix();c.updateMatrixWorld(true);S.o.visible=true;S.m.visible=true;for(const o of g.scene.children)if((o.isMesh||o.isGroup||o.isPoints||o.isInstancedMesh)&&o!==S.o&&o!==S.m)o.visible=false;const RR=g.renderer||g.R||window.__R;(RR.renderer||RR).render(g.scene,c);}""", [yaw, pit, DD])
            pics.append(Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=94))).convert('RGB'))
        await b.close()
    rows = (len(pics) + COLS - 1) // COLS; S = Image.new('RGB', (W * COLS, H * rows))
    for i, im in enumerate(pics): S.paste(im, (i % COLS * W, i // COLS * H))
    S.save(OUT, quality=90); s.shutdown()
asyncio.run(main())
