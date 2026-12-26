# pockets.py DIST KEYS OUTDIR [pre js] : where a player's body fits that the horde's walking grid does not go, and dead ends too narrow to get out of.
# floods the level with the player's own capsule on a 50-unit grid; prints  off = off the grid,  dead = narrow dead ends,  slim = narrow ways through  (size in square metres, middle, how deep)
import asyncio, sys, json, http.server, threading, functools, os
import numpy as np, cv2
from playwright.async_api import async_playwright
DIST, KEYS, OUTD = sys.argv[1], sys.argv[2].split(','), sys.argv[3]; PRE = sys.argv[4] if len(sys.argv) > 4 else ''; WIDE = float(os.environ.get('WIDE', '300')); C = int(os.environ.get('CELL', '50'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """async([key,pre,C])=>{window.__dmhHold=true;const JP=+(new URLSearchParams(location.search).get('jp')||0);__metaOff();const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3;g.godMode=true;P.god=true;D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);g.tip=()=>{};g.render=()=>{};const R=D.rule,A=D.A();__sim(30,{});g.toSpawn=0;for(const E of g.enemies){E.dead=true;E.remove=true;}(new Function('g','D','P','R','A','V',pre))(g,D,P,R,A,V);__sim(20,{});g.narrowDirty=true;g.navRebuild(P.pos);
 const X0=A.c[0]-A.hx-400,Z0=A.c[1]-A.hy-400,W=Math.ceil((2*A.hx+800)/C),H=Math.ceil((2*A.hy+800)/C),F=new Uint8Array(W*H),Y=new Float32Array(W*H).fill(NaN);const at=(i)=>[X0+(i%W+0.5)*C,Z0+((i/W|0)+0.5)*C];
 const lab=g.navLab,wl=(()=>{const [cx,cy]=g.cellOf(P.pos.x,P.pos.z);return lab?lab[cy*g.navW+cx]:0;})();
 const ph=g.phys;const fit=(x,y,z)=>!ph.overlapsCapsule(new V(x,y+90+4,z),36,88);const floor=(x,y,z)=>{const h=ph.raycastDown(new V(x,y+75,z),900,true);return h?h.point.y:null;};
 const px=Math.floor((P.pos.x-X0)/C),pz=Math.floor((P.pos.z-Z0)/C);let s=pz*W+px;const q=[s];F[s]=1;Y[s]=P.pos.y-90;let n=0;
 while(q.length){const i=q.pop();n++;const cx=i%W,cz=i/W|0,y=Y[i];for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+a,nz=cz+b;if(nx<0||nz<0||nx>=W||nz>=H)continue;const j=nz*W+nx;if(F[j])continue;const [x,z]=at(j);const f=floor(x,y,z);if(f===null||f<y-420)continue;let ok=fit(x,f,z);if(!ok)continue;/* half way must fit too */const m=[(x+at(i)[0])/2,(z+at(i)[1])/2];if(!fit(m[0],Math.max(f,y),m[1]))continue;F[j]=1;Y[j]=f;q.push(j);}}
 let sf='',sn='';for(let i=0;i<W*H;i++){sf+=F[i];const [x,z]=at(i);const [cx,cy]=g.cellOf(x,z);sn+=(g.navValid(cx,cy)&&g.navFree(cx,cy)&&(!wl||lab[cy*g.navW+cx]===wl))?1:0;}
  /* the same with jumps: up to JP at a step; what is on the floor and only a jump takes you to */
 const G=new Uint8Array(W*H);let sg='';if(JP){const f2=(x,y,z)=>{const h=ph.raycastDown(new V(x,y+JP,z),JP+1200,true);return h?h.point.y:null;};const Q2=[s];G[s]=1;const Y2=new Float32Array(W*H).fill(-1e9);Y2[s]=Y[s];const NB=[];for(let r=1;r<=Math.ceil(75/C);r++)NB.push([r,0],[-r,0],[0,r],[0,-r]);while(Q2.length){const i=Q2.pop(),cx=i%W,cz=i/W|0,y=Y2[i];for(const [a,b] of NB){const nx=cx+a,nz=cz+b;if(nx<0||nz<0||nx>=W||nz>=H)continue;const j=nz*W+nx;const [x,z]=at(j);const f=f2(x,y,z);if(f===null||f<y-1500||f>y+JP)continue;if(G[j]&&Y2[j]>=f-1&&Y2[j]>=0)continue;if(G[j])continue;if(!fit(x,f,z)){continue;}{const top=Math.max(y,f),[x0,z0]=at(i),n=Math.max(1,Math.round(Math.hypot(x-x0,z-z0)/18));let bad=false;for(let k=0;k<=n&&!bad;k++)if(!fit(x0+(x-x0)*k/n,top+(k&&k<n?3:0),z0+(z-z0)*k/n))bad=true;if(bad)continue;}G[j]=1;Y2[j]=f;Q2.push(j);}}
 const base=Y[s];for(let i=0;i<W*H;i++)sg+=(G[i]&&!F[i]&&Y2[i]<base+75)?1:(G[i]&&!F[i]?2:0);}
 return {key,W,H,n,F:sf,N:sn,G:sg,hx:A.hx,hy:A.hy};}"""
def comps(M, minc):
    n, L, S, K = cv2.connectedComponentsWithStats(M.astype(np.uint8), connectivity=8); return [(k, S[k], K[k]) for k in range(1, n) if S[k][4] >= minc], L
async def main():
    os.makedirs(OUTD, exist_ok=True); s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for key in KEYS:
            pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test&jp={os.environ.get("JP","0")}'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=240000)
            r = await pg.evaluate(JS, [key, PRE, C]); await pg.close(); W, H = r['W'], r['H']; F = np.array(list(r['F'])).astype(int).reshape(H, W).astype(bool); N = np.array(list(r['N'])).astype(int).reshape(H, W).astype(bool)
            loc = lambda cx, cy: (int(round((cx + 0.5) * C - r['hx'] - 400)), int(round((cy + 0.5) * C - r['hy'] - 400)))
            dn = cv2.distanceTransform((~N).astype(np.uint8), cv2.DIST_L2, 5) * C; off = F & (dn > 125); lo, Lo = comps(off, 2)
            pad = np.pad(F, 1).astype(np.uint8); d = cv2.distanceTransform(pad, cv2.DIST_L2, 5)[1:-1, 1:-1] * C + 13   # how far a middle can go before the body touches
            rr = WIDE / 2 - 38; core = d >= rr; dc = cv2.distanceTransform((~core).astype(np.uint8), cv2.DIST_L2, 5) * C; thin = F & (dc > rr + 25); L1, LT = comps(thin, 4); big, LB = comps(core, 1); ker = np.ones((3, 3), np.uint8); wide = F & ~thin; nb, Lw = cv2.connectedComponents(wide.astype(np.uint8), connectivity=4)
            dead, slim = [], []
            for k, S, K in L1:
                m = LT == k; ring = cv2.dilate(m.astype(np.uint8), ker).astype(bool) & wide; # how many separate mouths it has
                nm, lm = cv2.connectedComponents(ring.astype(np.uint8), connectivity=8); deep = float((dc * m).max()) - rr; x, y = loc(*K); (dead if nm - 1 <= 1 else slim).append([float(round(S[4] * C * C / 1e4, 1)), x, y, int(deep), nm - 1])
            dead = [q for q in dead if q[3] >= 120]; dead.sort(key=lambda q: -q[3]); slim.sort(key=lambda q: -q[0]); lo = sorted([[float(round(S[4] * C * C / 1e4, 1)), *loc(*K), int((dn * (Lo == k)).max())] for k, S, K in lo], key=lambda q: -q[0])
            pits=[]
            if r['G']:
                G = np.array(list(r['G'])).astype(int).reshape(H, W); lp, LP = comps(G == 1, 1); pits = sorted([[float(round(S[4] * C * C / 1e4, 1)), *loc(*K)] for k, S, K in lp], key=lambda q: -q[0])
            im = np.zeros((H, W, 3), np.uint8); im[N] = (70, 60, 50); im[F & N] = (150, 170, 160); im[F & ~N] = (110, 150, 190); im[thin] = (0, 200, 255); im[off] = (60, 60, 255); 
            if r['G']: im[G == 1] = (255, 0, 255); im[G == 2] = (90, 90, 40)
            im = cv2.resize(cv2.flip(im, 0), None, fx=200 / C, fy=200 / C, interpolation=cv2.INTER_NEAREST)
            for i, q in enumerate(dead[:20]): cx = int((q[1] + r['hx'] + 400) / 12.5); cy = int((H - (q[2] + r['hy'] + 400) / C) * C / 12.5); cv2.circle(im, (cx, cy), 26, (0, 0, 255), 3)
            cv2.imwrite(f'{OUTD}/{key}.png', im); print(key, 'cells', r['n'], '| off', len(lo), lo[:10], '| dead', len(dead), dead[:14], '| slim', len(slim), slim[:8], '| pits', len(pits), pits[:24], flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
