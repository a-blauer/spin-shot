# mo.py OUT.jpg STEPS.json : stills of the Mother Mold's fight. STEPS: a list of [js, cam or null, name]; cam = [x,y,z, tx,ty,tz] in the map's frame (z up). env DIST W H COLS CW; SEP=1 also writes each still as OUT_name.jpg
# window.__orb={x,y,r,w,a}: you run round (x,y) at r, w radians a second; __run=[vx,vy]: straight on (NOTES 553)
# in js: R the fight, P you, g the game; HX(n) steps, AT(x,y) stand there, FIGHT() begin and hold her, ACT(n), MV(k,p) one of her moves, TO(t) on to there in it
import asyncio, sys, io, os, re, json, http.server, threading, functools
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
E = os.environ; src = open('/tmp/w33/rev.py').read(); ENTER = eval(re.search(r'ENTER = (""".*?""" % os\.environ\.get\(\'PERF\', \'0\'\))', src, re.S).group(1))
D = E.get('DIST', '/tmp/w33/dist'); OUT, STEPS = sys.argv[1], json.load(open(sys.argv[2])); W, H = int(E.get('W', 1200)), int(E.get('H', 675)); COLS = int(E.get('COLS', 3)); CW = int(E.get('CW', 800))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
PRE = """()=>{const g=__dmh,D=g.descent,P=g.player,A=D.A(),V=__THREE.Vector3;window.g=g;window.P=P;window.R=D.raid;window.W=(x,y,z)=>new V(A.c[0]+x,z,A.c[1]+y);window.V=V;g.godMode=true;P.god=true;Object.defineProperty(g.vm,'hidden',{get:()=>true,set(){}});
 window.HX=(n=1)=>{for(let i=0;i<n;i++){if(window.__orb){const o=__orb;o.a=(o.a||0)+o.w/60;const c=Math.cos(o.a),q=Math.sin(o.a);window.__pp=W((o.x||0)+c*o.r,(o.y||0)+q*o.r,90);window.__v=[-q*o.r*o.w,c*o.r*o.w];}else if(window.__run){__pp.x+=__run[0]/60;__pp.z+=__run[1]/60;window.__v=__run;}else window.__v=[0,0];if(window.__pp)P.pos.copy(window.__pp);P.vel.set(__v[0],0,__v[1]);P.health=P.maxHealth;__sim(1,()=>({}));P.vel.set(__v[0],0,__v[1]);if(window.__pp)P.pos.copy(window.__pp);}g.hud.bossIntro=null;g.hud.roundBanner=null;};
 window.AT=(x,y)=>{window.__pp=W(x,y,90);P.pos.copy(window.__pp);};AT(0,-2500);
 window.FIGHT=()=>{for(let i=0;i<1500&&R.ph!==1;i+=10)HX(10);R.run0=R.run;R.run=function(){};R.mv=[];R.then=null;return [R.ph,R.t,!!g.boss];};
 window.ACT=(n)=>{R.act=n;if(n>1&&R.mode==='sit'){R.mode='walk';R.hour=R.hourW=1;R.ember.k=R.ember.want=0.85;(R.felt||R.cloth).set(1500);R.bx=0;R.by=-600;R.sk.forEach((s)=>{const e=s.i?-1:1;s.x=s.tx=e*-430;s.y=s.ty=-930;s.u=1;s.z=0;});R.yawT=Math.PI;R.mo.snap();HX(40);}if(n>2&&R.hung3)R.hung3();return [R.act,R.mode];};
 window.MV=(k,p)=>{R.mv=[];R.marks.forEach(m=>m.free());R.marks=[];R.arcs=[];R.burns=[];R.tp=null;R.cast(k,p);window.MM=R.mv[R.mv.length-1];};
 window.TO=(t)=>{let i=0;while(MM.t<t&&!MM.done&&i++<900)HX(1);return [MM.k,Math.round(MM.t*100)/100,!!MM.done];};return [!!R,R&&R.ph];}"""
SHOT = """([x,y,z,X,Y,Z])=>{if(x===9998&&R.cb){/* beside the dragon: y ahead of him to the side… (y,z,X) = off him across, along, up in the hall's frame */const c=R.cb,oy=y,oz=z,oX=X;X=c.x;Y=c.y;Z=(c.h||0)+(window.__cz||190);x=c.x+oy;y=c.y+oz;z=(c.h||0)*0.6+oX;}else if(X===9997&&R.cb){const [px,py]=R.loc(P.pos);x=px;y=py;z=(z||170);X=R.cb.x;Y=R.cb.y;Z=(R.cb.h||0)+300;}if(X===9999){/* from where you stand, x behind you, y to the side, z high; looking at her at the height Z, Y = how far toward you from her */const [px,py]=R.loc(P.pos),dx=px-R.bx,dy=py-R.by,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l;const s=y;X=R.bx+ux*Y;Y=R.by+uy*Y;y=py+uy*x+ux*s;x=px+ux*x-uy*s;}const C=g.camera,u=P.updateCamera;P.updateCamera=()=>{};C.position.copy(W(x,y,z));C.lookAt(W(X,Y,Z));C.updateMatrixWorld();{const v=g.vm.root||g.vm.group||g.vm.scene;if(v)v.visible=false;}g.render(0.016);P.updateCamera=u;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start(); ims = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:400], flush=True)); pg.on('console', lambda m: print('[c]', m.text[:700], flush=True) if (m.type == 'error' and 'Failed to load' not in m.text) or 'Shader' in m.text else None)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        if not E.get('HUD'): await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important} #hud,.hud,#mb,#lootpop{visibility:hidden!important}')
        await pg.evaluate(ENTER, ['pit', '']); print('pre', await pg.evaluate(PRE))
        for i, (js, cam, name) in enumerate(STEPS):
            try: r = await pg.evaluate("async()=>{" + js + "}") if js else None
            except Exception as e: print(name, 'ERR', str(e)[:400]); continue
            print(name, json.dumps(r)[:1500] if r is not None else '', flush=True)
            if not cam: continue
            await pg.evaluate(SHOT, cam); await pg.wait_for_timeout(60); im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=93))).convert('RGB')
            if E.get('SEP'): im.save(OUT.replace('.jpg', f'_{name}.jpg'), quality=92)
            im = im.resize((CW, CW * H // W), Image.LANCZOS); ImageDraw.Draw(im).text((6, 4), name, fill=(255, 255, 0)); ims.append(im)
        await b.close()
    if ims:
        h = CW * H // W; rows = -(-len(ims) // COLS); S = Image.new('RGB', (CW * COLS, h * rows))
        for i, im in enumerate(ims): S.paste(im, (i % COLS * CW, i // COLS * h))
        S.save(OUT, quality=88); print(OUT, S.size)
    s.shutdown()
asyncio.run(main())
