# statues.py DIST: every carved figure of every level, looked at from 16 places round it: is it drawn whenever it is in sight?
import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
JS="""async([n])=>{const g=__dmh,D=g.descent,T=__THREE,V=T.Vector3;D.setLevel(n);D.enter(1);__sim(3,{});await new Promise(r=>setTimeout(r,2500));__sim(2,{});const W=g.world,cam=g.camera||g.cam3||window.__CAM,L=(W.chunkMeshes||[]).filter(m=>m.geometry.userData.shape&&/^figure/.test(m.geometry.userData.shape)&&m.userData.chunk===W.lxShown);let bad=0,all=0;const F=new T.Frustum(),P=new T.Matrix4(),c0=new T.PerspectiveCamera(75,16/9,10,60000),b=new T.Sphere(),names=new Set();for(const m of L){b.copy(m.geometry.boundingSphere).applyMatrix4(m.matrixWorld);for(let k=0;k<16;k++){const a=k/16*6.283,d=b.radius*(1.6+(k%4));c0.position.set(b.center.x+Math.cos(a)*d,b.center.y,b.center.z+Math.sin(a)*d);c0.lookAt(b.center.x+Math.sin(k*7)*d*0.5,b.center.y,b.center.z+Math.cos(k*5)*d*0.5);c0.updateMatrixWorld(true);P.multiplyMatrices(c0.projectionMatrix,c0.matrixWorldInverse);F.setFromProjectionMatrix(P);if(!F.intersectsSphere(b))continue;all++;if(!F.intersectsObject(m)){bad++;names.add(m.geometry.userData.shape);}}}return [L.length,all,bad,[...names].slice(0,6)];}"""
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=sys.argv[1])); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':320,'height':180}); pg.set_default_timeout(400000); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels',timeout=240000)
        L=await pg.evaluate("()=>__levels().map(q=>[q.key,q.n])"); await pg.evaluate("()=>{window.__dmhHold=true;__metaOff();__dmh.godMode=true;__dmh.player.god=true;}")
        for k,n in L:
            r=await pg.evaluate(JS,[n])
            if r[0]: print(k,'figures',r[0],'looks',r[1],'missing',r[2],*r[3],flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
