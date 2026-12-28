# newfolk.py DIST OUT.jpg : the gnomes that are made behind the loading screen (NOTES 542), each where it belongs: the golden thieves, the miners, those who cheer at the end of three levels, the train's welcome
import asyncio, sys, io, re, os, http.server, threading, functools
from PIL import Image
from playwright.async_api import async_playwright
src = open('/tmp/w33/rev.py').read(); ENTER = eval(re.search(r'ENTER = (""".*?""" % os\.environ\.get\(\'PERF\', \'0\'\))', src, re.S).group(1))
D, OUT = sys.argv[1:3]; W, H = 760, 430
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JOBS = [('abbey', "__sim(120,()=>({}));", "look(1050,-9150,560,60,160)"), ('mine', "__sim(150,()=>({}));", "lookO(R.folk[0].H,520)"), ('brew', "R.burstDoors();__sim(240,()=>({}));", "lookO(R.folk[0].H,760)"), ('iron', "R.burstDoors();__sim(330,()=>({}));", "lookO(R.folk[0].H,620)"),
  ('market', "R.fell_([0,0,0]);__sim(420,()=>({}));", "lookO(R.folk[0].H,620)"), ('depot', "R.home.visible=true;__sim(150,()=>({}));", "lookO(R.folk[0].H,560)")]
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start(); P = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important}')
        for k, pre, look in JOBS:
            await pg.evaluate(ENTER, [k, '']); r = await pg.evaluate("""([pre,look])=>{const g=__dmh,D=g.descent,R=D.rule,P=g.player,A=D.A(),V=__THREE.Vector3;g.godMode=true;window.__dmhHold=true;let e='';try{eval(pre);}catch(x){e=String(x.stack||x).slice(0,300);}const c=g.camera;const at=(p,d,up,sd)=>{const q=new V(p.x+Math.sin(sd)*d,p.y+up,p.z+Math.cos(sd)*d);c.position.copy(q);c.lookAt(p.x,p.y+70,p.z);c.updateMatrixWorld(true);};
              const look_=(x,y,d,up)=>{const p=new V(A.c[0]+x,(A.terrain?A.terrain.h(x,y):0),A.c[1]+y);at(p,d,up,2.6);};const lookO=(H,d)=>{H.updateWorldMatrix(true,false);const p=new V().setFromMatrixPosition(H.matrixWorld),yaw=new __THREE.Euler().setFromQuaternion(H.getWorldQuaternion(new __THREE.Quaternion()),'YXZ').y;at(p,d,150,yaw);};
              try{if(look.startsWith('look('))eval(look.replace('look(','look_('));else eval(look);}catch(x){e+=' LOOK '+x;}if(g.vm)g.vm.hidden=true;const uc=P.updateCamera;P.updateCamera=()=>{};g.render();P.updateCamera=uc;const L=R.folk||[];return [e,L.length,L.filter(q=>q.H.visible).length,(R.made||[]).length,(R.soonQ||[]).length];}""", [pre, look]); print(k, r, flush=True)
            P.append(Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=90))).convert('RGB'))
        await b.close()
    S = Image.new('RGB', (W * 3, H * 2))
    for i, q in enumerate(P): S.paste(q, (i % 3 * W, i // 3 * H))
    S.save(OUT, quality=88); s.shutdown()
asyncio.run(main())
