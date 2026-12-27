# close.py KEYS OUTDIR: every kind of piece a level is built of, seen in its place, from the nearest ground one can stand on that has it in sight. Kinds already shown for an earlier level are left out (seen.json); ALL=1 shows them again; ONLY=a,b these alone
import asyncio, sys, json, os, io, http.server, threading, functools, math
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
KEYS, OUT = sys.argv[1].split(','), sys.argv[2]; os.makedirs(OUT, exist_ok=True); SEEN = '/tmp/w33/seen.json'; seen = json.load(open(SEEN)) if os.path.exists(SEEN) and not os.environ.get('ALL') else {}; ONLY = [q for q in os.environ.get('ONLY', '').split(',') if q]; W, H = 1120, 700; TW, TH = 480, 300
sys.path.insert(0, '/tmp/w33')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
src = open('/tmp/w33/rev.py').read(); ENTER = src[src.index('ENTER = """') + 11:src.index('""" % os.environ')] % os.environ.get('PERF', '0')
PICK = """([seen,only,pts])=>{const g=__dmh,W=g.world,G=W.constructor.PRIM_GEOS,T=__THREE,V=T.Vector3,A=g.descent.A(),K=new Map(),vv=+(new URLSearchParams(location.search).get('var')||1);
 for(const [key,all] of W.inst){const [id,glow,ch]=key.split('|').map(Number),geo=G[id];if(ch!==W.lxShown||glow||!geo||!geo.userData.shape)continue;const nm=geo.userData.shape,k=nm.split('|')[0];if(only.length?!only.some(q=>k===q||nm===q):seen[k])continue;if(!geo.boundingBox)geo.computeBoundingBox();const c0=geo.boundingBox.getCenter(new V()),sz=geo.boundingBox.getSize(new V());for(const it of all){const e=it.m.elements,s=Math.hypot(e[0],e[1],e[2]);const c=c0.clone().applyMatrix4(it.m),r=s*sz.length()/2;(K.get(k)||K.set(k,{L:[],n:0,tri:0}).get(k)).L.push({nm,c,r,tri:(geo.index?geo.index.count:geo.attributes.position.count)/3});}}
 const out=[];for(const [k,q] of K){q.L.sort((a,b)=>b.r-a.r);const R=q.L[0].r;let best=null,names=new Set();const tryL=q.L.filter(o=>o.r>R*0.55).slice(0,10);
  for(const o of tryL){const want=Math.max(150,o.r*1.55),fl=[];for(const p of pts){const x=A.c[0]+p[0],z=A.c[1]+p[1],d=Math.hypot(x-o.c.x,z-o.c.z);if(d<o.r*0.75+60||d>want*3.4+500)continue;fl.push([Math.abs(d-want),x,z,d]);}fl.sort((a,b)=>a[0]-b[0]);for(const f of fl.slice(0,8)){const h=A.terrain?A.terrain.h(f[1]-A.c[0],f[2]-A.c[1]):0,hit=g.phys.raycastDown(new V(f[1],h+420,f[2]),900,true),y=(hit?hit.point.y:h)+150,eye=new V(f[1],y,f[2]);let bad=0;for(const a of [0,0.5,-0.4]){const t=o.c.clone();t.y+=o.r*a*0.6;const dir=t.clone().sub(eye),L=dir.length();dir.normalize();const q2=g.phys.raycast(eye,dir,L,true);if(q2&&(q2.distance??q2.dist??1e9)<L-o.r*0.95-20)bad++;}const sc=f[0]/want+bad*2+(o.nm===q.L[0].nm?0:0.02);if(!best||sc<best.sc)best={sc,o,x:f[1],y,z:f[2]};if(sc<0.15)break;}if(best&&best.sc<0.15)break;}
  if(!best){out.push({k,nm:q.L[0].nm,n:q.L.length,r:Math.round(R),none:1});continue;}
  out.push({k,nm:best.o.nm,n:q.L.length,r:Math.round(best.o.r),tri:Math.round(best.o.tri),bad:best.sc>1.9,eye:[best.x,best.y,best.z],at:best.o.c.toArray(),rad:best.o.r,loc:[Math.round(best.o.c.x-A.c[0]),Math.round(best.o.c.z-A.c[1])]});}
 out.sort((a,b)=>b.r-a.r);return out;}"""
SEE = """([e,t])=>{const g=__dmh,P=g.player,V=__THREE.Vector3;P.pos.set(e[0],e[1]-60,e[2]);P.vel.set(0,0,0);P.updateCamera(0.016);const c=g.camera||g.cam;const E=c.position.clone();const dx=t[0]-E.x,dy=t[1]-E.y,dz=t[2]-E.z;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(dy,Math.hypot(dx,dz));P.updateCamera(0.016);g.hud.bossIntro=null;g.hud.roundBanner=null;if(g.vm&&g.vm.root)g.vm.root.visible=false;__sim&&0;g.render(0.016);return [c.fov,Math.hypot(dx,dy,dz)];}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=os.environ.get('DIST', '/tmp/fldist'))); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for KEY in KEYS:
            pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important}')
            r = await pg.evaluate(ENTER, [KEY, os.environ.get('PRE', '')]); L = await pg.evaluate(PICK, [seen, ONLY, r['pts']]); print(KEY, r['name'], len(L), 'kinds;', 'not in sight:', [q['nm'] + ' x' + str(q['n']) for q in L if q.get('none')], flush=True); T = []
            for q in L:
                if q.get('none'): continue
                if not ONLY: seen[q['k']] = KEY
                f, d = await pg.evaluate(SEE, [q['eye'], q['at']]); await pg.wait_for_timeout(50); im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=93))).convert('RGB'); a = math.asin(min(.98, q['rad'] / max(d, q['rad'] * 1.02))); hh = min(H / 2, math.tan(a) / math.tan(math.radians(f / 2)) * H / 2 * 1.12); hh = max(hh, 60); ww = min(W / 2, hh * 1.6); im = im.crop((int(W / 2 - ww), int(H / 2 - hh), int(W / 2 + ww), int(H / 2 + hh))).resize((TW, TH), Image.LANCZOS)
                dr = ImageDraw.Draw(im); t = f"{q['nm'][:44]} r{q['r']} x{q['n']} t{q['tri']} @{q['loc'][0]},{q['loc'][1]}{' ?' if q['bad'] else ''}"; dr.rectangle((0, 0, 6 + 6.2 * len(t), 13), fill=(0, 0, 0)); dr.text((3, 1), t, fill=(255, 255, 0)); T.append(im)
            cols = 4; per = 20
            for k in range(0, len(T), per):
                B = T[k:k + per]; S = Image.new('RGB', (TW * cols, TH * math.ceil(len(B) / cols))); [S.paste(im, (i % cols * TW, i // cols * TH)) for i, im in enumerate(B)]; S.save(f'{OUT}/{KEY}_c{k // per}.jpg', quality=86); print(f'  {OUT}/{KEY}_c{k // per}.jpg', S.size, flush=True)
            await pg.close()
            if not ONLY and not os.environ.get('ALL'): json.dump(seen, open(SEEN, 'w'))
        await b.close()
    s.shutdown()
asyncio.run(main())
