# bare.py KEY OUT.jpg [N] [name,name…] : go up to the big blank faces of a level, as a player can: for each kind of piece the one that shows most of itself from a place one can stand on. env DIST W H COLS HI (how high a face may be, 560)
import asyncio, sys, json, os, io, http.server, threading, functools, math
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
KEY, OUT = sys.argv[1], sys.argv[2]; N = int(sys.argv[3]) if len(sys.argv) > 3 else 16; NM = sys.argv[4].split(',') if len(sys.argv) > 4 else []; TW, TH = int(os.environ.get('W', 640)), int(os.environ.get('H', 400)); PRE = ''; TOPZ = os.environ.get('TOPZ')
src = open('/tmp/w33/rev.py').read(); ns = {'os': os}
i = src.index('ENTER = """'); j = src.index('SHAPES = """'); exec(src[i:j], ns); ENTER, LOOK = ns['ENTER'], ns['LOOK']
FIND = r"""([pts,names,HI,TOP])=>{const g=__dmh,D=g.descent,A=D.A(),W=g.world,FL=pts.map((p)=>{const h=A.terrain?A.terrain.h(p[0],p[1]):0,q=g.phys.raycastDown(new __THREE.Vector3(A.c[0]+p[0],h+TOP,A.c[1]+p[1]),TOP+480,true);return q?q.point.y:h;}),G=W.constructor.PRIM_GEOS,T=__THREE,best=new Map(),V=T.Vector3,q0=new V(),n0=new V(),nm3=new T.Matrix3(),cell=300,grid=new Map();for(const p of pts){p[2]=FL[pts.indexOf(p)];const k=Math.floor(p[0]/cell)+','+Math.floor(p[1]/cell);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(p);}
const near=(x,y)=>{const o=[];const cx=Math.floor(x/cell),cy=Math.floor(y/cell);for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const L=grid.get((cx+a)+','+(cy+b));if(L)for(const p of L)o.push(p);}return o;};
for(const [k,all] of W.inst){const [id,gl,ch]=k.split('|').map(Number),geo=G[id];if(!geo||ch!==W.lxShown||gl)continue;const nm=(geo.userData.shape||('prim'+id)),lk=nm.split('|')[0];if(names.length&&!names.includes(lk))continue;const P=geo.attributes.position.array,C=geo.attributes.color&&geo.attributes.color.array,K=geo.attributes.aCut&&geo.attributes.aCut.array,KD=geo.attributes.aKind&&geo.attributes.aKind.array,MT=geo.attributes.aMat&&geo.attributes.aMat.array,look=__lookOf?__lookOf(nm):{};if(!C||!geo.index)continue;if(!names.length&&(look.rock||look.bark||look.wall||look.brick))continue;
 const ix=geo.index.array,F=[];for(let i=0;i<ix.length;i+=3){const a=ix[i],b=ix[i+1],c=ix[i+2],A0=new V(P[a*3],P[a*3+1],P[a*3+2]),B0=new V(P[b*3],P[b*3+1],P[b*3+2]),C0=new V(P[c*3],P[c*3+1],P[c*3+2]),N0=B0.clone().sub(A0).cross(C0.clone().sub(A0)),ar=N0.length()/2;if(ar<3500)continue;if(KD&&KD[a]>0.3)continue;if(MT&&MT[a*4]>0.5)continue;const inr=2*ar/(A0.distanceTo(B0)+B0.distanceTo(C0)+C0.distanceTo(A0));if(inr<22)continue;const cr=(C[a*3]+C[b*3]+C[c*3])/3,cg=(C[a*3+1]+C[b*3+1]+C[c*3+1])/3,cb=(C[a*3+2]+C[b*3+2]+C[c*3+2])/3,rg=cr/Math.max(cg,.01),gb=cg/Math.max(cb,.01),wood=rg>1.14&&gb>1.12&&rg<2.1&&gb<2.4;const cut=K&&(Math.abs(K[a*4+2])>=0.2||K[a*4+3]>2);if(cut&&wood)continue;F.push([ar,A0.add(B0).add(C0).divideScalar(3),N0.normalize()]);}
 if(!F.length)continue;F.sort((a,b)=>b[0]-a[0]);
 for(const qq of all.slice(0,40)){const M=qq.m||qq;if(!M.elements)continue;nm3.getNormalMatrix(M);for(const [ar,c,n] of F.slice(0,14)){q0.copy(c).applyMatrix4(M);n0.copy(n).applyMatrix3(nm3).normalize();const x=q0.x-A.c[0],y=q0.z-A.c[1],Z=q0.y;for(const p of near(x,y)){const z=Z-p[2];if(z<-60||z>HI)continue;const dx=p[0]-x,dy=p[1]-y,d=Math.hypot(dx,dy);if(d<170||d>620)continue;const f=Math.abs(n0.x*dx+n0.z*dy)/d;if(f<0.55&&Math.abs(n0.y)<0.7)continue;const s=Math.min(ar,90000)*f/(d*d);const o=best.get(lk);if(o&&o[0]>=s)continue;best.set(lk,[s,p[0],p[1],Math.atan2(-(x-p[0]),-(y-p[1])),Math.atan2(z-150,d),Math.round(ar),lk]);}}}
}
return [...best.values()].sort((a,b)=>b[0]-a[0]);}"""
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=os.environ.get('DIST', '/tmp/w33/dist'))); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': TW, 'height': TH}); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important} #hud,.hud,#mb{visibility:hidden!important}')
        r = await pg.evaluate(ENTER, [KEY, PRE]); L = await pg.evaluate(FIND, [r['pts'], NM, int(os.environ.get('HI', '560')), int(TOPZ or 420)]); print(r['name'], len(r['pts']), 'places;', len(L), 'kinds'); L = L[:N]; T = []
        if not L: await b.close(); s.shutdown(); return
        for q in L:
            await pg.evaluate(LOOK, [q[1], q[2], q[3], q[4], 0]); await pg.wait_for_timeout(60); im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=90))).convert('RGB'); d = ImageDraw.Draw(im); d.rectangle((0, 0, 330, 16), fill=(0, 0, 0)); d.text((4, 2), f'{q[6]}  {q[5]}  at {int(q[1])},{int(q[2])},{q[3]:.2f},{q[4]:.2f}', fill=(255, 255, 0)); T.append(im)
        cols = int(os.environ.get('COLS', 4)); S = Image.new('RGB', (TW * cols, TH * math.ceil(len(T) / cols)))
        for i, im in enumerate(T): S.paste(im, (i % cols * TW, i // cols * TH))
        S.save(OUT, quality=86); print(OUT, S.size); await b.close()
    s.shutdown()
asyncio.run(main())
