# bridge.py DIST : slides over the town's small bridge, both ways, from many starting places; says where a slide turns back on itself
import asyncio, sys, http.server, threading, functools
from playwright.async_api import async_playwright
D = sys.argv[1]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """()=>{const g=__dmh,P=g.player,out=[];window.__dmhHold=true;const S=g.playerSpawn;__setMode('village');for(let i=0;i<30;i++)__sim(1,()=>({}));
 const V0=[P.pos.x,P.pos.y,P.pos.z].map(Math.round);let bad=0,n=0;const ex=[];
 // the bridge: found by its height over the brook, on the line from the spawn to the square
 const H=(x,z)=>{const h=g.phys.raycastDown(new __THREE.Vector3(x,900,z),2000,true);return h?h.point.y:null;};let by=null,best=-1e9;const prof=[];for(let z=V0[2]-3000;z<V0[2]+3000;z+=40){const h=H(V0[0],z);prof.push([z,h===null?null:Math.round(h)]);}
 window.__prof=prof;return [V0,JSON.stringify(prof.filter((q)=>q[1]!==null))];}"""
RUN = """([bz,L])=>{const g=__dmh,P=g.player,T=__THREE,ex=[];let bad=0,n=0;
 for(const dir of [1,-1])for(let x=-90;x<=90;x+=30)for(const at of [L+260,L+160,L+60,L-40,L-140])for(const yaw of [0,0.12,-0.12]){n++;const z0=bz-dir*(L+520);const X=x+39600;const h=g.phys.raycastDown(new T.Vector3(X,900,z0),2000,true);P.pos.set(X,(h?h.point.y:0)+100,z0);P.vel.set(0,0,0);P.sliding=false;P.slideCd=0;P.pitch=0;
   let y0=0;P.yaw=0;const f0=P.forward();P.yaw=(f0.z*dir>0?0:Math.PI)+yaw;let slid=false,back=0,mn=1e9,trail=[],ended=0;
   for(let i=0;i<150;i++){const s=(P.pos.z-bz)*dir;const go=!slid&&s>-at;if(go)slid=true;__sim(1,()=>({fwd:1,sprint:true,slide:go?1:0,slideHeld:slid}));const v=P.vel.z*dir;if(slid){mn=Math.min(mn,v);if(v<-60)back++;}if(slid&&i%4===0)trail.push([Math.round((P.pos.z-bz)*dir),Math.round(P.pos.y),Math.round(v),P.sliding?1:0]);if((P.pos.z-bz)*dir>L+300)break;}
   if(back>0){bad++;if(ex.length<6)ex.push([dir,x,at,yaw,Math.round(mn),JSON.stringify(trail.slice(0,40))]);}}
 return [n,bad,ex];}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 320, 'height': 200}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        r = await pg.evaluate(JS); print(r[0]); print(r[1][:1400])
        if len(sys.argv) > 3:
            r = await pg.evaluate(RUN, [float(sys.argv[2]), float(sys.argv[3])]); print('slides', r[0], 'turned back', r[1]); [print(e) for e in r[2]]
        await b.close(); s.shutdown()
asyncio.run(main())
