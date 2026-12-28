# rev.py KEY OUTDIR [N points] [shapes|walk|both]: a level looked at: N places spread over the ground it has, four ways each, at eye height; and every shape it is built of, alone
import asyncio, sys, json, os, io, base64, http.server, threading, functools, math
import numpy as np
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
KEY, OUT = sys.argv[1], sys.argv[2]; N = int(sys.argv[3]) if len(sys.argv) > 3 else 12; WHAT = sys.argv[4] if len(sys.argv) > 4 else 'both'; TW, TH = int(os.environ.get('W', 640)), int(os.environ.get('H', 360)); PRE = os.environ.get('PRE', ''); os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
ENTER = """async([key,pre])=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3;g.godMode=true;P.god=true;Object.defineProperty(__dmh,'perfLv',{get:()=>%s,set(){}});D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);g.tip=()=>{};const rr=g.render.bind(g);g.render=()=>{};for(let i=0;i<20;i++)__sim(2,{});await new Promise(r=>setTimeout(r,4000));for(let i=0;i<20;i++)__sim(2,{});g.pickSpawn=()=>null;g.toSpawn=1e6;for(const E of g.enemies)E.dead=E.remove=true;__sim(4,{});const R=D.raid||D.rule,A=D.A();if(pre)await (new (Object.getPrototypeOf(async()=>{}).constructor)('g','D','P','R','A','V',pre))(g,D,P,R,A,V);g.hud.bossIntro=null;g.hud.roundBanner=null;g.render=rr;if(g.vm){const v=g.vm.root||g.vm.group||g.vm.scene;if(v)v.visible=false;}
 g.narrowDirty=true;g.navRebuild(P.pos);const C=150,X0=A.c[0]-A.hx,Z0=A.c[1]-A.hy,W=Math.floor(2*A.hx/C),H=Math.floor(2*A.hy/C),pts=[];for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=X0+(i+.5)*C,z=Z0+(j+.5)*C,[cx,cy]=g.cellOf(x,z);let ok=true;for(let a=-1;a<2&&ok;a++)for(let b=-1;b<2&&ok;b++)ok=g.navValid(cx+a*2,cy+b*2)&&g.navFree(cx+a*2,cy+b*2);if(ok)pts.push([Math.round(x-A.c[0]),Math.round(z-A.c[1])]);}
 const st=[P.pos.x-A.c[0],P.pos.z-A.c[1]];return {name:D.level.name,pts,st,hx:A.hx,hy:A.hy};}""" % os.environ.get('PERF', '0')
LOOK = """([x,y,yaw,pitch,dz])=>{const g=__dmh,D=g.descent,P=g.player,A=D.A(),V=__THREE.Vector3;const h=A.terrain?A.terrain.h(x,y):0;let py=h;const hit=g.phys.raycastDown(new V(A.c[0]+x,h+TOPZ,A.c[1]+y),TOPZ+480,true);if(hit)py=hit.point.y;P.pos.set(A.c[0]+x,py+90+(dz||0),A.c[1]+y);P.vel.set(0,0,0);P.yaw=yaw;P.pitch=pitch;if(SIMN){for(let i=0;i<SIMN;i++)__sim(1,{});P.pos.set(A.c[0]+x,py+90+(dz||0),A.c[1]+y);P.vel.set(0,0,0);P.yaw=yaw;P.pitch=pitch;for(const E of g.enemies)E.dead=E.remove=true;}P.updateCamera(0.016);g.hud.bossIntro=null;g.hud.roundBanner=null;if(window.__UNI){const n=D.level.n;__UNI.surf.value.z=Math.min(0.6,0.1+0.5*Math.min(1,(n-1)/18));}g.render(0.016);return 1;}""".replace("SIMN", os.environ.get("SIM", "0")).replace("TOPZ", os.environ.get("TOPZ", "420"))
SHAPES = """()=>{const g=__dmh,W=g.world,G=W.constructor.PRIM_GEOS,T=__THREE,S=new Map();for(const [key,all] of W.inst){const [id,glow,ch]=key.split('|').map(Number),geo=G[id];if(ch!==W.lxShown)continue;if(!geo||!geo.userData.shape)continue;const nm=geo.userData.shape;if(!geo.boundingSphere)geo.computeBoundingSphere();let big=0;for(const it of all){const e=it.m.elements;big=Math.max(big,Math.hypot(e[0],e[1],e[2]));}const q=S.get(nm)||{nm,n:0,r:0,glow:!!glow,tri:(geo.index?geo.index.count:geo.attributes.position.count)/3};q.n+=all.length;q.r=Math.max(q.r,big*geo.boundingSphere.radius);S.set(nm,q);}return [...S.values()];}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=os.environ.get('DIST', '/tmp/fldist'))); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': TW, 'height': TH}); pg.on('console', lambda q: print('[shader]', q.text[:600], flush=True) if 'Shader Error' in q.text or 'ERROR:' in q.text else None); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important}')
        r = await pg.evaluate(ENTER, [KEY, PRE]); pts = np.array(r['pts'], float); print(r['name'], len(pts), 'places', r['st'], r['hx'], r['hy'], flush=True)
        if WHAT != 'shapes':
            only = os.environ.get('AT')
            if only: L = [tuple(map(float, q.split(','))) for q in only.split(';')]
            else:
                sel = [int(np.argmin(np.hypot(pts[:, 0] - r['st'][0], pts[:, 1] - r['st'][1])))]; d = np.hypot(*(pts - pts[sel[0]]).T)
                while len(sel) < N: k = int(np.argmax(d)); sel.append(k); d = np.minimum(d, np.hypot(*(pts - pts[k]).T))
                L = sorted([tuple(pts[k]) for k in sel], key=lambda q: q[1])
            T = []
            for q in L:
                yaws = [q[2]] if len(q) > 2 else [math.pi, math.pi * 1.5, 0, math.pi * .5]          # along +y, to -x, back, to +x
                for y in yaws:
                    await pg.evaluate(LOOK, [q[0], q[1], y, q[3] if len(q) > 3 else -0.02, q[4] if len(q) > 4 else 0]); await pg.wait_for_timeout(60); im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=90))).convert('RGB'); ImageDraw.Draw(im).text((6, 4), f'{int(q[0])},{int(q[1])} {["+y","-x","-y","+x"][yaws.index(y)] if len(q) < 3 else round(y,2)}', fill=(255, 255, 0)); T.append(im)
            cols = int(os.environ.get('COLS', 4)); per = cols * int(os.environ.get('ROWS', 4))
            for k in range(0, len(T), per):
                B = T[k:k + per]; S = Image.new('RGB', (TW * cols, TH * math.ceil(len(B) / cols)));
                for i, im in enumerate(B): S.paste(im, (i % cols * TW, i // cols * TH))
                S.save(f'{OUT}/{KEY}_walk{k // per}.jpg', quality=86); print(f'{OUT}/{KEY}_walk{k // per}.jpg', S.size, flush=True)
        if WHAT != 'walk':
            Z = await pg.evaluate(SHAPES); fam = {}; Z.sort(key=lambda q: -q['r'])
            for q in Z: fam.setdefault(q['nm'].split('|')[0] + ('*' if q['glow'] else ''), []).append(q)
            pick = []; [pick.extend(v[:int(os.environ.get('VAR', 1))]) for k, v in fam.items() if not k.endswith('*')]; print(len(Z), 'shapes', len(fam), 'kinds', len(pick), 'shown', flush=True); json.dump(Z, open(f'{OUT}/{KEY}_shapes.json', 'w'))
            cols, cw, ch, per = 6, 330, 260, 30
            for k in range(0, len(pick), per):
                B = pick[k:k + per]; d = await pg.evaluate("([L,c,w,h])=>__shapeSheet(L.map(q=>({shape:[q.nm],label:q.nm.slice(0,24)+' r'+Math.round(q.r)+' x'+q.n+' t'+Math.round(q.tri)})),c,w,h)", [B, cols, cw, ch]); open(f'{OUT}/{KEY}_shapes{k // per}.jpg', 'wb').write(base64.b64decode(d.split(',')[1])); print(f'{OUT}/{KEY}_shapes{k // per}.jpg', len(B), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
