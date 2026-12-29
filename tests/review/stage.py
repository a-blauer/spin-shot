# stage.py DIST KEY OUT.jpg "SETUP_JS" "CAM_JS" N STEP : anything in a level, filmed. SETUP_JS runs once (g, D, P, A, R = the level's rule or fight, THREE, S = a place to keep things);
# then N pictures, STEP seconds apart; CAM_JS gives [eye x, y, z, looking at x, y, z] in the world, or nothing to look out of the player's eyes. env W H COLS PRE (seconds before the first), KEEP=1 leaves the creatures in
import asyncio, sys, os, io, http.server, threading, functools
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
DIST, KEY, OUT, SETUP, CAM, N, STEP = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5], int(sys.argv[6]), float(sys.argv[7]); W, H = int(os.environ.get('W', 960)), int(os.environ.get('H', 600))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'rev.py')).read(); ENTER = src[src.index('ENTER = """') + 11:src.index('""" % os.environ')] % os.environ.get('PERF', '0')
GO = """async([setup,pre,keep])=>{const g=__dmh,D=g.descent,P=g.player,A=D.A(),R=D.raid||D.rule;__diffTest&&__diffTest.setDifficulty(0);if(!keep)for(const E of g.enemies)E.dead=E.remove=true;if(g.vm&&!g.vm.__h){g.vm.__h=1;Object.defineProperty(g.vm,"hidden",{get:()=>true,set(){}});}
 window.__S={};const v=await (new (Object.getPrototypeOf(async function(){}).constructor)('g','D','P','A','R','THREE','S',setup))(g,D,P,A,R,__THREE,window.__S);const rr=g.render;g.render=()=>{};for(let i=0;i<pre*60;i++){P.health=P.maxHealth;P.dead=P.downed=false;__sim(1,{});}g.render=rr;return JSON.stringify(v===undefined?null:v).slice(0,600);}"""
SHOT = """async([dt,cam,first])=>{const g=__dmh,D=g.descent,P=g.player,A=D.A(),R=D.raid||D.rule,V=__THREE.Vector3,rr=g.render;window.__dmhHold=false;g.render=()=>{};if(!first)for(let i=0;i<Math.max(1,Math.round(dt*60));i++){P.health=P.maxHealth;P.dead=P.downed=false;__sim(1,{});}g.render=rr;
 const c=cam?(new Function('g','D','P','A','R','THREE','S',cam))(g,D,P,A,R,__THREE,window.__S):null;g.hud.bossIntro=null;g.hud.roundBanner=null;const u=P.updateCamera;if(c){P.updateCamera(0.0001);window.__dmhHold=true;const K=g.camera;K.position.set(c[0],c[1],c[2]);K.up.set(0,1,0);K.lookAt(new V(c[3],c[4],c[5]));K.updateMatrixWorld(true);P.updateCamera=()=>{};}g.render(0.0001);P.updateCamera=u;return JSON.stringify(window.__S.say===undefined?'':window.__S.say).slice(0,160);}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); pg.on('console', lambda q: print('[c]', q.text[:300], flush=True) if q.type == 'error' and '403' not in q.text and 'ERR_' not in q.text else None)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important}')
        await pg.evaluate(ENTER, [KEY, '']); print(await pg.evaluate(GO, [SETUP, float(os.environ.get('PRE', '0')), os.environ.get('KEEP', '')]), flush=True); L = []
        for i in range(N):
            v = await pg.evaluate(SHOT, [STEP, CAM, i == 0]); await pg.wait_for_timeout(60); im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=92))).convert('RGB'); ImageDraw.Draw(im).text((6, 4), f'{i} {i * STEP:.2f} {v}', fill=(255, 255, 0)); L.append(im)
        await b.close(); c = min(int(os.environ.get('COLS', '3')), len(L)); R = (len(L) + c - 1) // c; S = Image.new('RGB', (c * W, R * H))
        for i, im in enumerate(L): S.paste(im, ((i % c) * W, (i // c) * H))
        S.save(OUT, quality=88); print(OUT, S.size)
    s.shutdown()
asyncio.run(main())
