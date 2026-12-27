# boss.py KEY OUT.jpg [dist] : a level's boss or Behemoth in its fight, eight moments, seen from where one stands to fight it
import asyncio, sys, os, io, http.server, threading, functools
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
KEY, OUT = sys.argv[1], sys.argv[2]; DD = float(sys.argv[3]) if len(sys.argv) > 3 else 620; DIST = os.environ.get('DIST', '/tmp/w33/dist'); W, H = 960, 600; EV = float(os.environ.get('EVERY', '1.6')); T0 = float(os.environ.get('T0', '3'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
src = open('/tmp/w33/rev.py').read(); ENTER = src[src.index('ENTER = """') + 11:src.index('""" % os.environ')] % os.environ.get('PERF', '0')
GO = """async([t0])=>{const g=__dmh,D=g.descent,P=g.player,R=D.raid||D.rule;for(const E of g.enemies)E.dead=E.remove=true;if(g.vm&&!g.vm.__h){g.vm.__h=1;Object.defineProperty(g.vm,"hidden",{get:()=>true,set(){}});}if(R&&R.k!==undefined&&R.steps){}
 if(D.raid&&D.raid.begin)D.raid.begin();else{const q=D.A().bossAt||[0,0];P.pos.set(D.A().c[0]+q[0],P.pos.y,D.A().c[1]+q[1]-900);const h=g.phys.raycastDown(P.pos.clone().setY((D.A().terrain?D.A().terrain.h(q[0],q[1]-900):0)+600),1500,true);if(h)P.pos.y=h.point.y+90;%PRE%;D.spawnBoss();}const rr=g.render;g.render=()=>{};for(let i=0;i<t0*60;i++){P.health=P.maxHealth;__sim(1,{});}g.render=rr;const b=g.boss;return b?[b.def&&b.def.name||b.name,b.pos.toArray().map(Math.round),Math.round(b.half||0)]:null;}""".replace("%PRE%", os.environ.get("PRE", ""))
SHOT = """async([dt,d,a])=>{const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3,A=D.A(),rr=g.render;g.render=()=>{};const b=()=>g.boss;for(let i=0;i<dt*60;i++){P.health=P.maxHealth;P.dead=P.downed=false;__sim(1,{});}g.render=rr;const B=b();if(!B)return 'gone';const R=D.raid,c=(R&&R.B&&R.w)?R.w(R.B.x,R.B.y,(B.half||300)):B.pos.clone();const to=P.pos.clone().sub(c).setY(0);if(to.length()<1)to.set(0,0,1);to.normalize();const e=c.clone().addScaledVector(to,d);const h=g.phys.raycastDown(new V(e.x,c.y+900,e.z),2600,true);P.pos.set(e.x,(h?h.point.y:c.y-90)+90,e.z);P.vel.set(0,0,0);P.updateCamera(0.016);const k=g.camera.position,dx=c.x-k.x,dy=c.y+(a||0)-k.y,dz=c.z-k.z;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.max(-0.4,Math.min(0.55,Math.atan2(dy,Math.hypot(dx,dz))));P.updateCamera(0.016);g.hud.bossIntro=null;g.hud.roundBanner=null;g.render(0.016);return [Math.round(Math.hypot(dx,dz))];}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.on('console', lambda q: print('[shader]', q.text[:600], flush=True) if 'Shader Error' in q.text or 'ERROR:' in q.text else None); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important}')
        await pg.evaluate(ENTER, [KEY, '']); print(await pg.evaluate(GO, [T0]), flush=True); T = []
        for i in range(int(os.environ.get('N', '8'))):
            if os.environ.get('NEXT') and i % int(os.environ.get('NEVERY', '4')) == 0: await pg.evaluate('(n)=>{const E=__dmh.boss;if(!E)return;const L=n.split(",");window.__nx=(window.__nx||0);E.bossAttack=-1;if(E.queue)E.queue.length=0;E.exposedT=0;E.graftT=0;E.graftDue=false;E.ownNext=L[window.__nx++%L.length];E.bossTimer=0.02;}', os.environ['NEXT'])
            v = await pg.evaluate(SHOT, [EV, DD, float(os.environ.get('UP', '0'))]); await pg.wait_for_timeout(60); im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=92))).convert('RGB'); ImageDraw.Draw(im).text((6, 4), f'{i} {v}', fill=(255, 255, 0)); T.append(im)
        await b.close(); c = 2; R = (len(T) + c - 1) // c; S = Image.new('RGB', (c * W, R * H))
        for i, im in enumerate(T): S.paste(im, ((i % c) * W, (i // c) * H))
        S.save(OUT, quality=88); print(OUT, S.size)
    s.shutdown()
asyncio.run(main())
