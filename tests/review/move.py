# move.py KEY OUT.jpg "JS" "t;x,y,z;tx,ty,tz" ... : one move of a Behemoth's fight, held still at chosen moments, seen from chosen places (the arena's own frame: x, y along it, z up). JS runs once with R (the fight), P, g, V; env T0 (seconds of fight before), COLS, W, H
import asyncio, sys, os, io, http.server, threading, functools, json
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
KEY, OUT, JS = sys.argv[1], sys.argv[2], sys.argv[3]; L = sys.argv[4:]; DIST = os.environ.get('DIST', '/tmp/w33/dist'); W, H = int(os.environ.get('W', '960')), int(os.environ.get('H', '600')); T0 = float(os.environ.get('T0', '5'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
src = open('/tmp/w33/rev.py').read(); ENTER = src[src.index('ENTER = """') + 11:src.index('""" % os.environ')] % os.environ.get('PERF', '0')
GO = """async([t0,js])=>{const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3;for(const E of g.enemies)E.dead=E.remove=true;if(g.vm&&!g.vm.__h){g.vm.__h=1;Object.defineProperty(g.vm,"hidden",{get:()=>true,set(){}});}if(D.raid&&D.raid.begin)D.raid.begin();const rr=g.render;g.render=()=>{};for(let i=0;i<t0*60;i++){P.health=P.maxHealth;P.dead=P.downed=false;__sim(1,{});}const R=D.raid;R.mv=[];R.cd=1e9;for(const s of R.slot||[])s.cd=1e9;R.bothT=1e9;for(let i=0;i<40;i++){P.health=P.maxHealth;__sim(1,{});}const r=(new Function('R','P','g','V','D','return ('+js+')'))(R,P,g,V,D);g.render=rr;window.__mt=0;return JSON.stringify(r===undefined?null:(typeof r==='object'?String(r):r))+' ph '+R.ph;}"""
SHOT = """async([t,a,b])=>{const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3,R=D.raid,rr=g.render;g.render=()=>{};while(window.__mt<t-1e-6){P.health=P.maxHealth;P.dead=P.downed=false;R.cd=1e9;for(const s of R.slot||[])s.cd=1e9;R.bothT=1e9;__sim(1,{});window.__mt+=1/60;}g.render=rr;const e=R.w(...a),q=R.w(...b),x=q.x-e.x,y=q.y-e.y,z=q.z-e.z;const C=g.camera,was=P.pos.clone();P.pos.copy(e).setY(e.y-(C.position.y-P.pos.y));P.vel.set(0,0,0);P.yaw=Math.atan2(-x,-z);P.pitch=Math.atan2(y,Math.hypot(x,z));P.updateCamera(0.016);C.position.copy(e);C.updateMatrixWorld();g.hud.bossIntro=null;g.hud.roundBanner=null;const u=P.updateCamera;P.updateCamera=()=>{};g.render(0.0);P.updateCamera=u;P.pos.copy(was);return Math.round(window.__mt*100)/100;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.on('console', lambda q: print('[shader]', q.text[:600], flush=True) if 'Shader Error' in q.text or 'ERROR:' in q.text else None); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important}')
        await pg.evaluate(ENTER, [KEY, '']); print('js>', await pg.evaluate(GO, [T0, JS]), flush=True); T = []
        for q in L:
            t, e, to = q.split(';'); v = await pg.evaluate(SHOT, [float(t), [float(x) for x in e.split(',')], [float(x) for x in to.split(',')]]); await pg.wait_for_timeout(50); im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=92))).convert('RGB'); ImageDraw.Draw(im).text((6, 4), q, fill=(255, 255, 0)); T.append(im)
        await b.close(); c = int(os.environ.get('COLS', '2')); R = (len(T) + c - 1) // c; S = Image.new('RGB', (c * W, R * H))
        for i, im in enumerate(T): S.paste(im, ((i % c) * W, (i // c) * H))
        S.save(OUT, quality=88); print('js>', OUT, S.size)
    s.shutdown()
asyncio.run(main())
