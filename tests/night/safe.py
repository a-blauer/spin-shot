# safe.py DIST KEYS [pre js] : (NOTES 613) where a player can stand and nobody can hit him: every place his body gets to, from which no place of the horde's walking grid is within an arm's length (R, default 185) with nothing in between.
# prints, by level: size in square metres, middle (level's frame), how far the nearest place of the horde with a free line is
import asyncio, sys, json, http.server, threading, functools, os
import numpy as np, cv2
from playwright.async_api import async_playwright
DIST, KEYS = sys.argv[1], sys.argv[2].split(','); OUTD = sys.argv[3] if len(sys.argv) > 3 else '-'; PRE = sys.argv[4] if len(sys.argv) > 4 else ''; WIDE = float(os.environ.get('WIDE', '300')); C = int(os.environ.get('CELL', '50'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """async([key,pre,C])=>{window.__dmhHold=true;const JP=+(new URLSearchParams(location.search).get('jp')||0);__metaOff();const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3;g.godMode=true;P.god=true;D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);g.tip=()=>{};g.render=()=>{};const R=D.rule,A=D.A();__sim(30,{});g.toSpawn=0;for(const E of g.enemies){E.dead=true;E.remove=true;}(new Function('g','D','P','R','A','V',pre))(g,D,P,R,A,V);__sim(20,{});g.narrowDirty=true;g.navRebuild(P.pos);
 const X0=A.c[0]-A.hx-400,Z0=A.c[1]-A.hy-400,W=Math.ceil((2*A.hx+800)/C),H=Math.ceil((2*A.hy+800)/C),F=new Uint8Array(W*H),Y=new Float32Array(W*H).fill(NaN);const at=(i)=>[X0+(i%W+0.5)*C,Z0+((i/W|0)+0.5)*C];
 const lab=g.navLab,wl=(()=>{const [cx,cy]=g.cellOf(P.pos.x,P.pos.z);return lab?lab[cy*g.navW+cx]:0;})();
 const ph=g.phys;const fit=(x,y,z)=>!ph.overlapsCapsule(new V(x,y+90+4,z),36,88);const floor=(x,y,z)=>{const h=ph.raycastDown(new V(x,y+75,z),900,true);return h?h.point.y:null;};
 const px=Math.floor((P.pos.x-X0)/C),pz=Math.floor((P.pos.z-Z0)/C);let s=pz*W+px;const q=[s];F[s]=1;Y[s]=P.pos.y-90;let n=0;
 while(q.length){const i=q.pop();n++;const cx=i%W,cz=i/W|0,y=Y[i];for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+a,nz=cz+b;if(nx<0||nz<0||nx>=W||nz>=H)continue;const j=nz*W+nx;if(F[j])continue;const [x,z]=at(j);const f=floor(x,y,z);if(f===null||f<y-420)continue;let ok=fit(x,f,z);if(!ok)continue;/* half way must fit too */const m=[(x+at(i)[0])/2,(z+at(i)[1])/2];if(!fit(m[0],Math.max(f,y),m[1]))continue;F[j]=1;Y[j]=f;q.push(j);}}
 const RR=%R%,ray=(x0,y0,z0,x1,y1,z1)=>{const d=new V(x1-x0,y1-y0,z1-z0),l=d.length();if(l<1)return true;d.multiplyScalar(1/l);const h=ph.raycast(new V(x0,y0,z0),d,l,true);return !h;};
 const nv=new Uint8Array(W*H);for(let i=0;i<W*H;i++){const [x,z]=at(i);const [cx,cy]=g.cellOf(x,z);nv[i]=(g.navValid(cx,cy)&&g.navFree(cx,cy)&&(!wl||lab[cy*g.navW+cx]===wl))?1:0;}
 let sf='';const cells=[];const K=Math.ceil(RR/C);for(let i=0;i<W*H;i++){if(!F[i]){sf+='0';continue;}if(nv[i]){sf+='1';continue;}const cx=i%W,cz=i/W|0,[x,z]=at(i);let ok=false;for(let r=1;r<=K&&!ok;r++)for(let b=-r;b<=r&&!ok;b++)for(let a=-r;a<=r&&!ok;a++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;const nx=cx+a,nz=cz+b;if(nx<0||nz<0||nx>=W||nz>=H)continue;const j=nz*W+nx;if(!nv[j]||!F[j])continue;const [u,v]=at(j);if(Math.hypot(u-x,v-z)>RR||Math.abs(Y[j]-Y[i])>150)continue;if(ray(u,Y[j]+85,v,x,Y[i]+85,z))ok=true;}if(!ok){const f2=(x,y,z)=>!ph.overlapsCapsule(new V(x,y+98,z),42,86),K2=Math.ceil(460/C);for(let r=K;r<=K2&&!ok;r++)for(let q=0;q<r*8&&!ok;q++){const s_=q/(r*8)*6.2832,nx=cx+Math.round(Math.cos(s_)*r),nz=cz+Math.round(Math.sin(s_)*r);if(nx<0||nz<0||nx>=W||nz>=H)continue;const j=nz*W+nx;if(!nv[j]||!F[j]||Math.abs(Y[j]-Y[i])>150)continue;const [u,v]=at(j),l=Math.hypot(u-x,v-z),n=Math.ceil(l/40);let g2=true;for(let k=1;k<n&&g2;k++){const t=k/n,d=l*(1-t);if(d<110)break;g2=f2(u+(x-u)*t,Y[j]+(Y[i]-Y[j])*t,v+(z-v)*t);}if(g2&&ray(u,Y[j]+85,v,x,Y[i]+85,z))ok=true;}}sf+=ok?'2':'3';}
 return {key,W,H,n,F:sf,hx:A.hx,hy:A.hy};}"""
def comps(M, minc):
    n, L, S, K = cv2.connectedComponentsWithStats(M.astype(np.uint8), connectivity=8); return [(k, S[k], K[k]) for k in range(1, n) if S[k][4] >= minc], L
async def main():
    os.makedirs(OUTD, exist_ok=True); s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for key in KEYS:
            pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test&jp={os.environ.get("JP","0")}'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=240000)
            r = await pg.evaluate(JS.replace('%R%', os.environ.get('R', '185')), [key, PRE, C]); await pg.close(); W, H = r['W'], r['H']; F = np.array(list(r['F'])).astype(int).reshape(H, W)
            loc = lambda cx, cy: (int(round((cx + 0.5) * C - r['hx'] - 400)), int(round((cy + 0.5) * C - r['hy'] - 400)))
            L, _ = comps(F == 3, 1); out = sorted([[float(round(S[4] * C * C / 1e4, 1)), *loc(*K)] for k, S, K in L], key=lambda q: -q[0]); print(key, 'cells', r['n'], '| safe', len(out), out[:24], flush=True)
            if OUTD and OUTD != '-': im = np.zeros((H, W, 3), np.uint8); im[F == 1] = (150, 170, 160); im[F == 2] = (110, 150, 190); im[F == 3] = (60, 60, 255); cv2.imwrite(f'{OUTD}/{key}_safe.png', cv2.resize(cv2.flip(im, 0), None, fx=4, fy=4, interpolation=cv2.INTER_NEAREST))
        await b.close()
    s.shutdown()
asyncio.run(main())
