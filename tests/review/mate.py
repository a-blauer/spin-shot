# mate.py DIST OUT.jpg GUN,GUN : a teammate with each gun, as you see him; and how many things are drawn for it
import asyncio, sys, json, io, http.server, threading, functools
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
DIST, OUT, GUNS = sys.argv[1], sys.argv[2], sys.argv[3].split(',')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start(); ims = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'])
        pg = await b.new_page(viewport={'width': 720, 'height': 520}); pg.set_default_timeout(400000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200]))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__Meta)')
        await pg.evaluate("()=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();window.__dmhHold=true;M.setLevelPick(1);__beginRun();}")
        for _ in range(200):
            await pg.wait_for_timeout(250)
            if await pg.evaluate('!!(__dmh.descent&&__dmh.descent.level&&__dmh.player.pos)'): break
        await pg.evaluate("""()=>{const g=__dmh,P=g.player;g.toSpawn=0;g.pickSpawn=()=>null;for(const E of g.enemies)E.dead=E.remove=true;__sim(30,{});g.vm.hidden=true;for(const c of document.querySelectorAll('canvas'))if(c!==document.querySelector('canvas'))c.style.visibility='hidden';const h=document.getElementById('hud');if(h)h.style.visibility='hidden';
          const net={role:'host',emit(){},me:'me'};const G=window.__G=new __Ghost(net,'x');G.name='Bo';G.fresh=true;G.dead=false;G.inTown=false;const f=P.forward();G.pos.copy(P.pos).addScaledVector(f,190);G.build(g.scene,__Meta.lookStr());G.group.position.set(G.pos.x,G.pos.y-95,G.pos.z);G.group.rotation.y=P.yaw+0.9;G.group.visible=true;}""")
        await pg.evaluate("()=>{const g=__dmh,G=window.__G,N=g.net;window.__N=N;}")
        for n in [x for w in (1, 0) for x in [('off' if not w else 'on')] + GUNS]:
            if n in ('off', 'on'): await pg.evaluate("(w)=>{const C=__dmh.vm.constructor;window.__w0=window.__w0||C.weld;C.weld=w?window.__w0:(g)=>g;window.__G.guns=new Map();}", n == 'on'); continue
            r = await pg.evaluate("""(n)=>{const g=__dmh,G=window.__G,R=g.renderer;G.wdef=g.data.weapons.findIndex(w=>w.name===n);G.wskin='';const t=performance.now();G.fitGun(g);const ms=performance.now()-t;__poseHeld(G.char,0,0);R.info.autoReset=false;R.info.reset();g.render();const c=R.info.render.calls;let m=0;const H=G.char.userData.rig.held;if(H)H.model.traverse(o=>{if(o.isMesh&&o.visible)m++;});return [n,Math.round(ms),'meshes',m,'draws',c];}""", n); print(r)
            await pg.evaluate("()=>{__dmh.render();}"); ims.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB').crop((160, 60, 560, 460)))
        await b.close()
    s.shutdown(); k = len(GUNS); S = Image.new('RGB', (400 * k, 800)); [S.paste(im, ((i % k) * 400, (i // k) * 400)) for i, im in enumerate(ims)]; S.save(OUT, quality=90)
asyncio.run(main())
