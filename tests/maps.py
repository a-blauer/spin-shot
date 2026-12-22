# In-game stills of levels: maps.py OUTDIR lv,lv,.. ; each level: start view, mid-road view, high view
import asyncio, sys, json, os, http.server, threading, functools
from playwright.async_api import async_playwright
OUT=sys.argv[1]; LV=[int(x) for x in sys.argv[2].split(',')]; PORT=int(os.environ.get('PORT') or __import__('random').randint(20000,40000)); os.makedirs(OUT,exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
TW=json.loads(os.environ.get('TW','null'))   # extra stills after each of these js snippets
VIEWS={'p1':[-1500,-3900,1050,-22,-14],'p2':[1300,-2600,700,30,-10],'p3':[0,-3400,520,0,-5],'start':[0,-5200,170,0,0.0],'mid':[300,-1500,190,20,-2],'far':[-600,2300,200,-10,0],'high':[0,-4600,1500,0,-24],'west':[2200,300,230,75,-2],'v1':[0,-3300,170,0,0],'v2':[0,-900,170,0,0],'v3':[900,600,170,-60,0],'v4':[0,-3600,1500,0,-22]}
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=os.environ.get('DIST','/tmp/fldist'))); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':960,'height':540})
        pg.on('pageerror',lambda e: print('[pageerror]',e,(e.stack or '')[:300]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test')
        await pg.wait_for_function('window.__dmh && window.__dmh.player',timeout=240000)
        for lv in LV:
            r=await pg.evaluate('''async(lv)=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent;g.godMode=true;if(lv===0){__sim(10,{});g.villageRT.enter();__sim(30,{});document.getElementById('hud').style.visibility=window.__SH?'visible':'hidden';g.vm.hidden=true;for(const p of g.villageRT.people)p.root.visible=true;const A=g.villageRT.A;window.__cn=[A.c[0],0,A.c[1]];return JSON.stringify({p:[0,0,0]});}D.setLevel(lv);D.enter(1);__sim(30,{});for(const E of g.enemies){E.dead=true;E.remove=true;}__sim(3,{});g.toSpawn=g.spawned=0;document.getElementById('hud').style.visibility='hidden';g.vm.scene.visible=false;const A=__ARENAS[D.arena];window.__cn=[A.c[0],0,A.c[1]];window.__sgn=Math.sign(g.player.pos.z-A.c[1]);return JSON.stringify({lv:D.level.name,p:[g.player.pos.x,g.player.pos.y,g.player.pos.z],yaw:g.player.yaw,A:A.c,sp:A.spots.spawn})}''',lv)
            print(lv,r,flush=True); J=json.loads(r)
            vs=os.environ.get('VIEWS','start,mid,far,high').split(',')
            if lv==0: vs=[k for k in VIEWS if k[0]=='v'] if 'VV' not in os.environ else os.environ['VV'].split(',')
            for v in vs:
                x,y,z,yaw,pit=VIEWS[v]
                await pg.evaluate('''([lv,x,y,z,yaw,pit])=>{const g=__dmh,P=g.player,V=__THREE.Vector3;const A=window.__arenaC?window.__arenaC():null;const o=window.__org||(window.__org={});if(!o[lv])o[lv]=[P.pos.x,P.pos.y,P.pos.z,P.yaw];const [ox,oy,oz,oyaw]=o[lv];
 const c=window.__cn;for(const E of g.enemies){E.dead=true;E.remove=true;}__sim(1,{});P.vel.set(0,0,0);P.pos.set(c[0]+x,c[1]+z-30,c[2]+y);P.yaw=Math.PI-yaw*Math.PI/180;P.pitch=pit*Math.PI/180;g.updateCamera&&g.updateCamera(0);g.camera.position.set(c[0]+x,c[1]+z,c[2]+y);g.camera.rotation.set(P.pitch,P.yaw,0,'YXZ');window.__camLock=[c[0]+x,c[1]+z,c[2]+y,P.pitch,P.yaw];}''',[lv,x,y,z,yaw,pit])
                for n,js in enumerate(TW or ['0']):
                    r=await pg.evaluate('async()=>{const g=__dmh;'+(js if js.startswith('{') else 'return '+js)+'}')
                    if TW: print(n,r,flush=True)
                    await pg.wait_for_timeout(700)
                    await pg.screenshot(path=f'{OUT}/L{lv:02d}_{v}'+(f'_{n}' if TW else '')+'.jpg',type='jpeg',quality=88)
        await b.close()
    s.shutdown()
asyncio.run(main())
