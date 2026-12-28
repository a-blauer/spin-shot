# ads.py DIST [OUT.jpg GUN,GUN] : does a gun get in the way of what you shoot at? Every gun, fired as fast as it goes for a second and a half while aiming down its sights: how much of a small circle round the aim point, above its middle, the gun covers at rest, on average while firing, and at its worst; and how far the view itself jumps. With guns named: a strip of pictures of each
import asyncio, sys, io, json, http.server, threading, functools
from PIL import Image
from playwright.async_api import async_playwright
D = sys.argv[1]; OUT = sys.argv[2] if len(sys.argv) > 2 else None; ONLY = sys.argv[3].split(',') if len(sys.argv) > 3 else None
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
PREP = """()=>{const g=__dmh,D=g.descent,P=g.player;window.__dmhHold=true;__metaOff();g.godMode=true;window.__rn=g.render.bind(g);g.render=()=>{};D.setLevel(1);D.enter(1);__sim(4,{});g.toSpawn=0;g.spawnTimer=1e9;for(const E of g.enemies)E.remove=true;P.pos.x+=0;P.pitch=0.05;
 window.__cover=()=>{const V=g.vm,R=__renderer,W=256,H=144;if(!window.__rt)window.__rt=new __THREE.WebGLRenderTarget(W,H);const T=R.getRenderTarget(),c=new __THREE.Color();R.getClearColor(c);const a=R.getClearAlpha(),cam=V.camera,as=cam.aspect;cam.aspect=W/H;cam.updateProjectionMatrix();R.setRenderTarget(__rt);R.setClearColor(0,0);R.clear();const vis=V.flash?V.flash.map(q=>q.visible):[];if(V.flash)V.flash.forEach(q=>q.visible=false);if(!V.scoped&&!V.hidden)R.render(V.scene,cam);if(V.flash)V.flash.forEach((q,i)=>q.visible=vis[i]);const b=new Uint8Array(W*H*4);R.readRenderTargetPixels(__rt,0,0,W,H,b);R.setRenderTarget(T);R.setClearColor(c,a);cam.aspect=as;cam.updateProjectionMatrix();
  let n=0,k=0;const r=H*0.11;for(let y=0;y<=r;y++)for(let x=-r;x<=r;x++){if(x*x+y*y>r*r||y<2)continue;n++;if(b[(((H/2+y)|0)*W+((W/2+x)|0))*4+3]>40)k++;}return k/n;};}"""
GUN = """([i,secs])=>{const g=__dmh,P=g.player,W=g.data.weapons[i];for(let q=1;q<P.weapons.length;q++)P.weapons[q].def=-1;P.weapons[0].def=i;P.weapons[0].tier=0;P.active=0;P.recompute&&P.recompute();P.refillAll();g.vm.setWeapon(i,0,false);const f0=P.yaw;P.pitch=0.05;__sim(80,()=>({aim:true}));const rest=__cover();const L=[],V=[];const per=60/Math.max(0.5,W.rate);let nx=0,shots=0,am=P.slot.ammo;for(let k=0;k<Math.round(secs*60);k++){const fp=W.auto?(k===0?1:0):(k>=nx?1:0);if(fp)nx+=per;P.slot.ammo=Math.max(P.slot.ammo,2);const a0=P.slot.ammo;__sim(1,()=>({aim:true,fire:true,firePressed:fp}));if(P.slot.ammo<a0)shots++;if(k%2===0)L.push(__cover());V.push(P.camKick?Math.hypot(P.camKick.x,P.camKick.y):0);}__sim(30,()=>({}));const s=L.slice().sort((a,b)=>a-b);return {rest:+rest.toFixed(2),mean:+(L.reduce((a,b)=>a+b,0)/L.length).toFixed(2),worst:+s[s.length-1].toFixed(2),view:+Math.max(...V).toFixed(2),shots};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 640, 'height': 330}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.evaluate(PREP)
        W = await pg.evaluate("__DATA.weapons.map((w,i)=>[i,w.name,w.out||0,w.legend||w.legendOf?1:0,w.auto?1:0,w.rate])"); rows = []
        if not ONLY:
            for i, n, out, leg, auto, rate in W:
                if out or leg: continue
                try: r = await pg.evaluate(GUN, [i, 1.5]); rows.append((r['mean'] - r['rest'], n, auto, rate, r))
                except Exception as e: print(n, 'FAIL', str(e)[:200], flush=True)
            for d, n, a, rate, r in sorted(rows, reverse=True): print('%-18s %s %5.1f/s  covered at rest %.2f, firing %.2f, worst %.2f; view %.2f deg; %d shots' % (n, 'auto' if a else 'semi', rate, r['rest'], r['mean'], r['worst'], r['view'], r['shots']), flush=True)
        else:
            await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important}'); ims = []
            for i, n, *_ in [q for q in W if q[1] in ONLY]:
                await pg.evaluate("([i])=>{const g=__dmh,P=g.player;for(let q=1;q<P.weapons.length;q++)P.weapons[q].def=-1;P.weapons[0].def=i;P.weapons[0].tier=0;P.active=0;P.refillAll();g.vm.setWeapon(i,0,false);P.pitch=0.05;__sim(80,()=>({aim:true}));window.__k=0;window.__nx=0;}", [i])
                for k in range(12):
                    await pg.evaluate("([i,m])=>{const g=__dmh,P=g.player,W=g.data.weapons[i],per=60/W.rate;for(let j=0;j<m;j++){const fp=W.auto?1:(window.__k>=window.__nx?1:0);if(fp&&!W.auto)window.__nx+=per;P.slot.ammo=Math.max(P.slot.ammo,2);__sim(1,()=>({aim:true,fire:true,firePressed:fp}));window.__k++;}window.__rn(0.016);}", [i, 0 if k == 0 else 2]); await pg.wait_for_timeout(15); ims.append(Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=88))).convert('RGB').crop((140, 20, 500, 310)))
            R = Image.new('RGB', (6 * 362, 292 * (len(ims) // 6))); [R.paste(im, ((q % 6) * 362, (q // 6) * 292)) for q, im in enumerate(ims)]; R.save(OUT, quality=86)
        await b.close()
    s.shutdown()
asyncio.run(main())
