# beyes.py DIST KEY OUT.jpg ACT SECS N : a Behemoth from the player's own eyes while he runs round it (ACT 1..3, N pictures over SECS): does it look at him, do the later hits of a move still come where he is. Env ONLY=m_x,m_y only those moves; DO=js run once at the start (F the fight: DO="F.draw=()=>'hose'" makes it choose one move all the time); W H COLS SPD (how fast he runs) R (how far off) SEED
# under each picture: the time, the moves going on, how far its face is turned from him (degrees). At the end every mark on the floor: when, which move, how far from him when it appeared, how long it lies there
import asyncio, sys, os, json, io, http.server, threading, functools
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
DIST, KEY, OUT, ACT, SECS, N = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), float(sys.argv[5]), int(sys.argv[6]); W, H, COLS = int(os.environ.get('W', 480)), int(os.environ.get('H', 300)), int(os.environ.get('COLS', 8)); SPD, R = float(os.environ.get('SPD', 780)), float(os.environ.get('R', 1500)); ONLY = [k for k in os.environ.get('ONLY', '').split(',') if k]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'rev.py')).read(); ENTER = src[src.index('ENTER = """') + 11:src.index('""" % os.environ')] % '4'
GO = """async([act,only,r0])=>{const g=__dmh,D=g.descent,P=g.player;window.__rr=g.render.bind(g);g.render=()=>{};g.godMode=true;P.god=true;const F=D.raid;for(let i=0;i<900&&F.ph===0;i++){P.health=P.maxHealth;__sim(1,{});}const E=F.bossE?F.bossE():g.boss;
 window.__mk=[];window.__tt=0;const mk=F.mark.bind(F);F.mark=(k,x,y,o)=>{const m=mk(k,x,y,o),q=F.loc(P.pos),now=(F.mv.length?F.mv[F.mv.length-1].k:'-');window.__mk.push([+__tt.toFixed(2),window.__cur||now,Math.round(Math.hypot(q[0]-x,q[1]-y)),+(o.life/(F.vn||1)).toFixed(2)]);return m;};
 if(only.length){const c=F.cast.bind(F);F.cast=(k,...r)=>{if(!only.includes(k)&&!/scream|tear|rise|grow|raise|fall|_go|walk|_in$|_out|lumps|ball|grab|lash|drop|spike/.test(k)){F.cd=0.02;if(F.slot)for(const s of F.slot)s.cd=Math.min(s.cd,.05);return;}return c(k,...r);};}
 window.__E=E;window.__want=[0,.95,.5,.2][act];window.__side=1;for(let i=0;i<60*14;i++){E.health=E.maxHealth*__want;P.health=P.maxHealth;__step(1/60,0);if(F.act>=act&&!F.mv.some(M=>/scream|tear|rise|grow|raise|fall/.test(M.k))&&i>30)break;}window.__mk.length=0;window.__tt=0;return [D.level.name,F.ph,F.act];}"""
STEP = """([spd,r0])=>{const g=__dmh,P=g.player,F=g.descent.raid,A=g.descent.A();window.__step=(dt)=>{for(const e of g.enemies)if(!e.dead&&!e.isBoss&&!e.raidHeart&&!F.has('m_rank'))e.dead=e.remove=true;__E&&(__E.health=__E.maxHealth*__want);P.health=P.maxHealth;P.dead=P.downed=false;const B=F.U?F.w((F.U[0].x+(F.mode===2?F.U[1].x:F.U[0].x))/2,(F.U[0].y+(F.mode===2?F.U[1].y:F.U[0].y))/2,0):F.lv?F.lv.mid(0):F.B?F.w(F.B.x,F.B.y,0):__E.pos,dx=P.pos.x-B.x,dz=P.pos.z-B.z,r=Math.hypot(dx,dz)||1,o=Math.max(-1,Math.min(1,(r0-r)/300));let vx=-dz/r*__side+dx/r*o,vz=dx/r*__side+dz/r*o;const m=Math.hypot(vx,vz)||1;vx/=m;vz/=m;const free=(x,z)=>{try{const [cx,cy]=g.cellOf(x,z);return g.navFree(cx,cy);}catch(e){return true;}};if(!free(P.pos.x+vx*170,P.pos.z+vz*170)){let ok=0;for(const a of [.6,-.6,1.2,-1.2,1.8,-1.8,2.6]){const c=Math.cos(a),s=Math.sin(a),x=vx*c-vz*s,z=vx*s+vz*c;if(free(P.pos.x+x*170,P.pos.z+z*170)){vx=x;vz=z;ok=1;break;}}if(!ok)__side=-__side;}
 const f=P.forward(),q=P.right();P.yaw=Math.atan2(dx,dz);const ff=P.forward(),qq=P.right();__sim(1,{fwd:vx*ff.x+vz*ff.z,right:vx*qq.x+vz*qq.z,sprint:1});window.__tt+=1/60;};}"""
SHOT = """async([t])=>{const g=__dmh,P=g.player,F=g.descent.raid,V=__THREE.Vector3;g.render=()=>{};while(window.__tt<t-1e-6)__step();const q=(o)=>{const w=new V(),d=new V();o.getWorldPosition(w);d.set(0,0,1).transformDirection(o.matrixWorld);return [w,d];};let L=[];
 if(F.si)L=F.si.map(S=>q(S.B.head));else if(F.lv){const e=F.lv.G[0].elements,m=F.lv.mid(0).clone();L=[[m,new V(e[8],e[9],e[10])]];}else if(F.K&&F.G&&F.G.M){const m=F.root_().clone().multiply(F.G.M[3]);L=[[new V(0,150,20).applyMatrix4(m),new V(0,0,1).transformDirection(m)]];}else if(F.head)L=[q(F.head)];else if(F.brainAt)L=[[F.mp(0,-3400,2600),F.dir(0,0,1)]];
 const eye=P.pos.clone();L.sort((a,b)=>a[0].distanceTo(eye)-b[0].distanceTo(eye));const [h,d]=L[0];g.render=__rr;const C=g.camera;P.updateCamera(.016);const x=h.x-C.position.x,z=h.z-C.position.z,y=(h.y-C.position.y)*.72;P.yaw=Math.atan2(-x,-z);P.pitch=Math.max(-1.2,Math.min(1.2,Math.atan2(y,Math.hypot(x,z))));P.updateCamera(.016);const u=P.updateCamera;P.updateCamera=()=>{};g.render(0);P.updateCamera=u;
 const f=L.map(([a,b])=>{const e=new V(eye.x-a.x,0,eye.z-a.z).normalize(),k=b.clone().setY(0).normalize();return Math.round(Math.acos(Math.max(-1,Math.min(1,k.dot(e))))*57.3);});return (F.mv.map(M=>M.k.slice(2)+' '+M.t.toFixed(1)).join(', ')||'-')+' | face '+f.join(' ');}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(600000); pg.on('console', lambda q: print('[shader]', q.text[:600], flush=True) if 'Shader Error' in q.text or 'ERROR:' in q.text else None); pg.on('pageerror', lambda e: print('[pe]', str(e)[:400], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important}')
        if os.environ.get('SEED'): await pg.evaluate("(s)=>{let a=s>>>0;Math.random=()=>{a=(a*1664525+1013904223)>>>0;return a/4294967296;}}", int(os.environ['SEED']))
        await pg.evaluate('__diffTest.setDifficulty(0)'); await pg.evaluate(ENTER, [KEY, '']); await pg.evaluate(STEP, [SPD, R]); print('js>', await pg.evaluate(GO, [ACT, ONLY, R]), flush=True); L = []
        if os.environ.get('DO'): await pg.evaluate('(js)=>{const g=__dmh,F=g.descent.raid,P=g.player;(new Function("F","g","P",js))(F,g,P);}', os.environ['DO'])
        for i in range(N):
            t = SECS * i / (N - 1); v = await pg.evaluate(SHOT, [t]); await pg.wait_for_timeout(40); im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=92))).convert('RGB'); ImageDraw.Draw(im).text((6, 4), f'{t:.2f} {v}', fill=(255, 255, 0)); L.append(im)
        print('js> marks [when, move, how far from him, how long]:', await pg.evaluate("()=>JSON.stringify(__mk.slice(0,60))"), flush=True)
        await b.close(); rows = (N + COLS - 1) // COLS; S = Image.new('RGB', (COLS * W, rows * H))
        for i, im in enumerate(L): S.paste(im, (i % COLS * W, i // COLS * H))
        S.save(OUT, quality=86); print('js>', OUT, S.size)
    s.shutdown()
asyncio.run(main())
