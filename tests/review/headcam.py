# headcam.py DIST KEY MOVE T OUT.jpg BONE "x,y,z;x,y,z;…" : one boss, one moment of one move, looked at from places given in the frame of one of his bones (x right, y up, z ahead, in units of the game)
# env JS: something to do to the boss just before the pictures (E = the boss, X = his body)
import asyncio, sys, os, io, http.server, threading, functools
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
DIST, KEY, MOVE, T, OUT, BONE, CAMS = sys.argv[1:8]; W, H = int(os.environ.get('W', 960)), int(os.environ.get('H', 640))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'rev.py')).read(); ENTER = src[src.index('ENTER = """') + 11:src.index('""" % os.environ')] % os.environ.get('PERF', '0')
GO = """async([mv,t,dist])=>{const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3;__diffTest&&__diffTest.setDifficulty(0);for(const E of g.enemies)E.dead=E.remove=true;if(g.vm&&!g.vm.__h){g.vm.__h=1;Object.defineProperty(g.vm,"hidden",{get:()=>true,set(){}});}
 const q=D.A().bossAt||[0,0];P.pos.set(D.A().c[0]+q[0],P.pos.y,D.A().c[1]+q[1]-900);const h=g.phys.raycastDown(P.pos.clone().setY((D.A().terrain?D.A().terrain.h(q[0],q[1]-900):0)+600),1500,true);if(h)P.pos.y=h.point.y+90;%PRE%;D.spawnBoss();
 const rr=g.render;g.render=()=>{};for(let i=0;i<240;i++){P.health=P.maxHealth;__sim(1,{});}const E=g.boss;if(!E){g.render=rr;return 'no boss';}
 E.bossAttack=-1;if(E.queue)E.queue.length=0;E.ownNext=mv;E.bossTimer=0.02;const M=mv.replace(/^[A-Z][a-z]+/,'').toLowerCase();let n=0,ok=false;for(;n<1500;n++){P.health=P.maxHealth;P.dead=P.downed=false;__sim(1,{});if(E.act&&(E.act.n===M||E.act.n.startsWith(M))&&E.act.t>=t){ok=true;break;}}g.render=rr;
 return [ok,n,E.act&&E.act.n,E.act&&E.act.t,!!E.puppet,Object.keys(E.puppet&&E.puppet.actor||E.puppet||{}).slice(0,40).join(' ')];}""".replace('%PRE%', os.environ.get('PRE', ''))
CAM = """async([bone,cam,js])=>{const g=__dmh,P=g.player,V=__THREE.Vector3,E=g.boss,X=E.puppet&&(E.puppet.actor||E.puppet);if(js)(new Function('E','X','g','THREE',js))(E,X,g,__THREE);const m=(X.W||[])[+bone]||new __THREE.Matrix4().makeTranslation(E.pos.x,E.pos.y,E.pos.z);const c=new V().setFromMatrixPosition(m),x=new V(),y=new V(),z=new V();m.extractBasis(x,y,z);[x,y,z].forEach(q=>q.normalize());const e=c.clone().addScaledVector(x,cam[0]).addScaledVector(y,cam[1]).addScaledVector(z,cam[2]);
 P.updateCamera(0.0001);const K=g.camera;window.__dmhHold=true;K.position.copy(e);K.up.set(0,1,0);K.lookAt(c.clone().addScaledVector(y,cam[3]||0).addScaledVector(z,cam[4]||0));K.updateMatrixWorld(true);const u=P.updateCamera;P.updateCamera=()=>{};g.hud.bossIntro=null;g.hud.roundBanner=null;g.render(0.0001);P.updateCamera=u;return [c.x|0,c.y|0,c.z|0];}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important}')
        await pg.evaluate(ENTER, [KEY, '']); print(await pg.evaluate(GO, [MOVE, float(T), 520]), flush=True); L = []
        for i, c in enumerate(CAMS.split(';')):
            v = await pg.evaluate(CAM, [BONE, [float(x) for x in c.split(',')], os.environ.get('JS', '')]); await pg.wait_for_timeout(60); im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=92))).convert('RGB'); ImageDraw.Draw(im).text((6, 4), f'{c} {v}', fill=(255, 255, 0)); L.append(im)
        await b.close(); c = min(int(os.environ.get('COLS', '2')), len(L)); R = (len(L) + c - 1) // c; S = Image.new('RGB', (c * W, R * H))
        for i, im in enumerate(L): S.paste(im, ((i % c) * W, (i // c) * H))
        S.save(OUT, quality=88); print(OUT, S.size)
    s.shutdown()
asyncio.run(main())
