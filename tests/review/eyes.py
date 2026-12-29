# eyes.py KEY OUT.jpg "MOVE|dist|SECS" ... : a chapter boss's moves seen from the player's own eyes while he runs round the boss (SPD units a second, turning back never): does the boss look at him, does every blow come where he is? One row a move, N pictures. On each: the move, how far in, and how far off his face is (his head's own forward against the way to the player), if the actor tells (A.eyes). env PH its third, N, W, H, SPD, SEED (NOTES 555)
import asyncio, sys, os, io, http.server, threading, functools
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
KEY, OUT = sys.argv[1], sys.argv[2]; L = sys.argv[3:]; DIST = os.environ.get('DIST', '/tmp/w33/dist'); W, H = int(os.environ.get('W', '480')), int(os.environ.get('H', '300')); N = int(os.environ.get('N', '8')); SPD = float(os.environ.get('SPD', '520'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
here = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(here, 'rev.py')).read(); ENTER = src[src.index('ENTER = """') + 11:src.index('""" % os.environ')] % os.environ.get('PERF', '0')
bm = open(os.path.join(here, 'bmove.py')).read(); GO = bm[bm.index('GO = """') + 8:bm.index('"""\nROW')]
ROW = """async([mv,dist,ph,spd])=>{const g=__dmh,D=g.descent,P=g.player,E=g.boss,q=__Q,A=D.A();g.render=()=>{};for(const e of g.enemies)if(e!==E)e.dead=e.remove=true;E.bossAttack=-1;E.act=null;E.aimAt=null;E.ownNext=null;E.exposedT=0;E.phaseT=0;E.phase=ph;E.ownHist=[];E.collides=true;E.airUp=false;E.stop();for(const h of g.hazards.list)h.age=1e9;
 window.__a=-Math.PI/2;window.__r=dist;window.__spd=spd;window.__c0=[A.c[0]+q[0],A.c[1]+q[1]];const put=()=>{E.pos.set(A.c[0]+q[0],__H(q[0],q[1])+E.half,A.c[1]+q[1]);E.vel.set(0,0,0);P.pos.set(A.c[0]+q[0],__H(q[0],q[1]-dist)+90,A.c[1]+q[1]-dist);P.vel.set(0,0,0);};for(let i=0;i<50;i++){put();E.bossTimer=9;P.health=P.maxHealth;P.dead=P.downed=false;__sim(1,{});}put();window.__t=0;E.health=E.maxHealth*[0.95,0.6,0.25][ph-1];E.ownNext=mv;E.bossTimer=0;window.__mk=[];if(!g.hazards.__w){g.hazards.__w=1;const m=g.hazards.marker.bind(g.hazards);g.hazards.marker=(at,...a)=>{const H=m(at,...a);const s=a[5]||a[6];__mk.push([+__t.toFixed(2),Math.round(Math.hypot(at.x-P.pos.x,at.z-P.pos.z)),E.act?E.act.n:'-',+(a[2]||0).toFixed(2)]);return H;};}g.render=__rr;return 1;}"""
SHOT = """async([t])=>{const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3,E=g.boss,A=D.A();g.render=()=>{};while(window.__t<t-1e-6){P.health=P.maxHealth;P.dead=P.downed=false;P.timeSinceHit=9;const cx=E.pos.x,cz=E.pos.z,dx=P.pos.x-cx,dz=P.pos.z-cz,r=Math.hypot(dx,dz)||1,o=(r-__r)*-1.5;let vx=-dz/r*__spd+dx/r*o,vz=dx/r*__spd+dz/r*o;const nx=P.pos.x+vx/60,nz=P.pos.z+vz/60;P.pos.set(nx,__H(nx-A.c[0],nz-A.c[1])+90,nz);P.vel.set(vx,0,vz);const keep=P.pos.clone();__sim(1,{});P.pos.copy(keep);P.vel.set(vx,0,vz);window.__t+=1/60;}
 g.render=__rr;const C=g.camera,h=E.pos.y+(E.half||150)*__UP__;P.updateCamera(0.016);const x=E.pos.x-C.position.x,z=E.pos.z-C.position.z,y=h-C.position.y;P.yaw=Math.atan2(-x,-z);P.pitch=Math.atan2(y,Math.hypot(x,z));P.updateCamera(0.016);g.hud.bossIntro=null;g.hud.roundBanner=null;const u=P.updateCamera;P.updateCamera=()=>{};g.render(0.0);P.updateCamera=u;
 let off='';const a=E.puppet&&(E.puppet.actor||E.puppet.act||E.puppet);const f=a&&a.eyes?a.eyes(new V()):null;if(f){const d=new V(P.pos.x-E.pos.x,0,P.pos.z-E.pos.z).normalize();f.y=0;f.normalize();off=' face '+Math.round(Math.acos(Math.max(-1,Math.min(1,f.dot(d))))*57.3);}const al=a&&a.alive;if(al)off+=' miss '+(al.miss===undefined?'-':Math.round(al.miss));return (E.act?E.act.n+' '+E.act.t.toFixed(2):'-')+off;}""".replace('__UP__', os.environ.get('UP', '0.55'))
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.on('console', lambda q: print('[shader]', q.text[:600], flush=True) if 'Shader Error' in q.text or 'ERROR:' in q.text else None); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:400], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important}')
        if os.environ.get('SEED'): await pg.evaluate("(s)=>{let a=s>>>0;Math.random=()=>{a=(a*1664525+1013904223)>>>0;return a/4294967296;}}", int(os.environ['SEED']))
        await pg.evaluate(ENTER, [KEY, '']); ph = int(os.environ.get('PH', '1')); print('js>', await pg.evaluate(GO, [ph]), flush=True); R = []
        for q in L:
            mv, d, T = q.split('|'); await pg.evaluate(ROW, [mv, float(d), ph, SPD]); row = []
            for i in range(N):
                t = float(T) * i / (N - 1); v = await pg.evaluate(SHOT, [t]); await pg.wait_for_timeout(40); im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=92))).convert('RGB'); ImageDraw.Draw(im).text((6, 4), (mv + ' ' if i == 0 else '') + f'{t:.2f} {v}', fill=(255, 255, 0)); row.append(im)
            R.append(row); print('js>', mv, 'marks [when, how far from you, blow, lands in]:', await pg.evaluate("()=>JSON.stringify(__mk.slice(0,16))"), flush=True)
        await b.close(); c = max(len(r) for r in R); S = Image.new('RGB', (c * W, len(R) * H))
        for j, r in enumerate(R):
            for i, im in enumerate(r): S.paste(im, (i * W, j * H))
        S.save(OUT, quality=86); print('js>', OUT, S.size)
    s.shutdown()
asyncio.run(main())
