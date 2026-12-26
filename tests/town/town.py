# stills in the town: town.py OUT steps.json. A(x,y,z,tx,ty,tz) puts the eye there (world), PPL = the people
import asyncio, sys, json, os, http.server, threading, functools
from playwright.async_api import async_playwright
OUT, STEPS = sys.argv[1], json.loads(open(sys.argv[2]).read())
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=os.environ.get('DIST', '/tmp/w22/dist'))); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': int(os.environ.get('W', '960')), 'height': int(os.environ.get('H', '540'))}); pg.set_default_timeout(600000)
        pg.on('pageerror', lambda e: print('[pageerror]', str(e)[:300], (e.stack or '')[:500], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=120000)
        await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important} #hud,.hud,#mb{visibility:hidden!important}')
        r = await pg.evaluate("""()=>{window.__dmhHold=true;const g=__dmh,P=g.player;g.godMode=true;__metaOff();__sim(10);g.villageRT.enter();__sim(60);if(g.vm)Object.defineProperty(g.vm,'hidden',{get:()=>true,set(){}});const VR=g.villageRT;window.VR=VR;window.S=(n)=>__sim(n,{});
          window.A=(x,y,z,tx,ty,tz)=>{const V=__THREE.Vector3,dx=tx-x,dy=ty-y,dz=tz-z;P.pos.set(x,y-60,z);P.vel.set(0,0,0);P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(dy,Math.hypot(dx,dz));P.updateCamera(0.016);const e=g.camera.position;P.pos.add(new V(x-e.x,y-e.y,z-e.z));P.updateCamera(0.016);window.__hold=[P.pos.clone(),P.yaw,P.pitch];};
          window.K=()=>{const h=window.__hold;if(h){P.pos.copy(h[0]);P.yaw=h[1];P.pitch=h[2];P.vel.set(0,0,0);P.updateCamera(0.016);}};
          return Object.keys(VR).slice(0,60).join(' ');}"""); print(r, flush=True)
        i = 0
        for js in STEPS:
            still = not js.startswith('~'); js = js.lstrip('~')
            try: r = await pg.evaluate('async()=>{const g=__dmh,P=g.player,VR=g.villageRT;' + js + (';if(window.K)K();}' if 'return' not in js else '}'))
            except Exception as e: print('FAIL', js[:80], str(e)[:600], flush=True); continue
            if r is not None: print(i, json.dumps(r)[:int(os.environ.get('C','2400'))], flush=True)
            if still: await pg.evaluate("async()=>{K&&K();const c=__renderer.getContext(),b=new Uint8Array(4);for(let i=0;i<3;i++){await new Promise(r=>requestAnimationFrame(r));K&&K();c.readPixels(0,0,1,1,c.RGBA,c.UNSIGNED_BYTE,b);}}"); await pg.screenshot(path=f'{OUT}{i}.jpg', type='jpeg', quality=90); i += 1
        await b.close()
    s.shutdown()
asyncio.run(main())
