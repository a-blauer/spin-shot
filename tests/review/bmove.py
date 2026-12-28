# bmove.py KEY OUT.jpg "MOVE|dist|js|side,fwd,up|t,t,t" ... : a chapter boss's move, held still at chosen moments. Each argument is a row: which move, how far off you stand, js run after every step (E the boss, P you, t how far in, S the move's own notes), where the eye is from the middle between the two of you (to the side, towards you, up), and when. env VX: how fast you walk across him; PH: which of his thirds; W, H
import asyncio, sys, os, io, http.server, threading, functools
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
KEY, OUT = sys.argv[1], sys.argv[2]; L = sys.argv[3:]; DIST = os.environ.get('DIST', '/tmp/w33/dist'); W, H = int(os.environ.get('W', '640')), int(os.environ.get('H', '420'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'rev.py')).read(); ENTER = src[src.index('ENTER = """') + 11:src.index('""" % os.environ')] % os.environ.get('PERF', '0')
GO = """async([ph])=>{const g=__dmh,D=g.descent,P=g.player,q=D.A().bossAt||[0,0];for(const E of g.enemies)E.dead=E.remove=true;if(g.vm&&!g.vm.__h){g.vm.__h=1;Object.defineProperty(g.vm,"hidden",{get:()=>true,set(){}});}
 const H=(x,y)=>{const h=g.phys.raycastDown(new __THREE.Vector3(D.A().c[0]+x,(D.A().terrain?D.A().terrain.h(x,y):0)+600,D.A().c[1]+y),1500,true);return h?h.point.y:0;};window.__H=H;P.pos.set(D.A().c[0]+q[0],H(q[0],q[1]-900)+90,D.A().c[1]+q[1]-900);D.spawnBoss();const rr=g.render;g.render=()=>{};window.__rr=rr;for(let i=0;i<300;i++){P.health=P.maxHealth;__sim(1,{});}window.__Q=q;if(ph>1){const E=g.boss;E.phase=ph;}g.render=rr;return g.boss?g.boss.boss.name+' k '+g.boss.bodyScale:'none';}"""
ROW = """async([mv,dist,js,ph])=>{const g=__dmh,D=g.descent,P=g.player,E=g.boss,q=__Q,A=D.A();g.render=()=>{};for(const e of g.enemies)if(e!==E)e.dead=e.remove=true;E.bossAttack=-1;E.act=null;E.aimAt=null;E.ownNext=null;E.exposedT=0;E.phaseT=0;E.phase=ph;E.collides=true;E.airUp=false;E.stop();for(const h of g.hazards.list)h.age=1e9;
 const put=()=>{E.pos.set(A.c[0]+q[0],__H(q[0],q[1])+E.half,A.c[1]+q[1]);E.vel.set(0,0,0);P.pos.set(A.c[0]+q[0],__H(q[0],q[1]-dist)+90,A.c[1]+q[1]-dist);P.vel.set(0,0,0);};for(let i=0;i<50;i++){put();E.bossTimer=9;P.health=P.maxHealth;P.dead=P.downed=false;__sim(1,{});}put();window.__m0=E.pos.clone().lerp(P.pos,0.5);window.__t=0;E.health=E.maxHealth*[0.95,0.6,0.25][ph-1];E.ownNext=mv;E.bossTimer=0;window.__js=js?new Function('E','P','g','t','S',js):null;window.__n0=[];g.render=__rr;return 1;}"""
SHOT = """async([t,side,fwd,up,vx])=>{const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3,E=g.boss;g.render=()=>{};while(window.__t<t-1e-6){P.health=P.maxHealth;P.dead=P.downed=false;if(vx){P.pos.x+=vx/60;P.vel.x=vx;}__sim(1,{});if(vx)P.vel.x=vx;window.__t+=1/60;if(window.__js)__js(E,P,g,window.__t,E.sv||{});const a=E.act?E.act.n:'-';if(__n0[__n0.length-1]!==a)__n0.push(a);}g.render=__rr;const m=__m0.clone().add(new V(side,up,-fwd)),to=E.pos.clone().lerp(P.pos,0.35),C=g.camera,x=to.x-m.x,y=to.y-m.y,z=to.z-m.z,was=P.pos.clone(),yw=P.yaw,pt=P.pitch;P.pos.copy(m).setY(m.y-(C.position.y-P.pos.y));P.yaw=Math.atan2(-x,-z);P.pitch=Math.atan2(y,Math.hypot(x,z));P.updateCamera(0.016);C.position.copy(m);C.updateMatrixWorld();g.hud.bossIntro=null;g.hud.roundBanner=null;const u=P.updateCamera;P.updateCamera=()=>{};g.render(0.0);P.updateCamera=u;P.pos.copy(was);P.yaw=yw;P.pitch=pt;return (E.act?E.act.n+' '+E.act.t.toFixed(2):'-')+' d'+Math.round(Math.hypot(P.pos.x-E.pos.x,P.pos.z-E.pos.z))+' marks '+g.hazards.list.length+' '+__n0.join('>');}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.on('console', lambda q: print('[shader]', q.text[:600], flush=True) if 'Shader Error' in q.text or 'ERROR:' in q.text else None); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:400], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important}')
        await pg.evaluate(ENTER, [KEY, '']); ph = int(os.environ.get('PH', '1')); print('js>', await pg.evaluate(GO, [ph]), flush=True); R = []
        for q in L:
            mv, d, js, cam, ts = q.split('|'); await pg.evaluate(ROW, [mv, float(d), js, ph]); row = []
            for t in ts.split(','):
                v = await pg.evaluate(SHOT, [float(t), *[float(x) for x in cam.split(',')], float(os.environ.get('VX', '0'))]); await pg.wait_for_timeout(40); im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=92))).convert('RGB'); ImageDraw.Draw(im).text((6, 4), f'{t} {v}', fill=(255, 255, 0)); row.append(im)
            R.append(row); print('js>', q[:60], v, flush=True)
        await b.close(); c = max(len(r) for r in R); S = Image.new('RGB', (c * W, len(R) * H))
        for j, r in enumerate(R):
            for i, im in enumerate(r): S.paste(im, (i * W, j * H))
        S.save(OUT, quality=88); print('js>', OUT, S.size)
    s.shutdown()
asyncio.run(main())
