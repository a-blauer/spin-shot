# floats_sea.py DIST KEY [GAP]: for a level on the water. Every drawn piece: how far is its foot above the next drawn thing under it (another piece or the ground)? A foot under water is fine. Prints what has no foot nearer than GAP (default 6)
import asyncio, sys, http.server, threading, functools
from playwright.async_api import async_playwright
DIST, KEY, GAP = sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 6
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = r"""([key,GAP])=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent;g.godMode=true;const L=__levels().find(q=>q.key===key);D.setLevel(L.n);D.enter(1);const A=D.A(),T=A.terrain,c=A.c,GE=g.world.constructor.PRIM_GEOS,all=g.world.scanAll;
 const V=__THREE.Vector3,m=new __THREE.Matrix4(),v=new V(),lim=(b)=>Math.abs((b.min.x+b.max.x)/2-c[0])<A.hx+500&&Math.abs((b.min.z+b.max.z)/2-c[1])<A.hy+500,ai=(window.__ARENAS||[]).indexOf(A);
 const mine=all.filter(q=>lim(q[3])&&(ai<0||q[2]===ai||q[2]===null||q[2]===undefined)),W=mine.map(q=>{const G=GE[q[0]],p=G.attributes.position,a=new Float32Array(p.count*3);m.fromArray(q[4]);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);a[i*3]=v.x;a[i*3+1]=v.y;a[i*3+2]=v.z;}return {q,a,ix:G.index?G.index.array:null,n:G.index?G.index.count:p.count,key:(G.userData.shape||('prim'+q[0])).split('|')[0],b:q[3]};});
 const under=(x,y,z,me)=>{let best=T.H(x,z);for(const w of W){if(w===me||w.q[1]||/^twater/.test(w.key))continue;const b=w.b;if(x<b.min.x||x>b.max.x||z<b.min.z||z>b.max.z||b.min.y>y+8||b.max.y<best)continue;const a=w.a,I=w.ix;for(let t=0;t<w.n;t+=3){const i=(I?I[t]:t)*3,j=(I?I[t+1]:t+1)*3,k=(I?I[t+2]:t+2)*3,x1=a[i],z1=a[i+2],x2=a[j],z2=a[j+2],x3=a[k],z3=a[k+2];const d=(z2-z3)*(x1-x3)+(x3-x2)*(z1-z3);if(Math.abs(d)<1e-6)continue;const l1=((z2-z3)*(x-x3)+(x3-x2)*(z-z3))/d,l2=((z3-z1)*(x-x3)+(x1-x3)*(z-z3))/d,l3=1-l1-l2;if(l1<-1e-4||l2<-1e-4||l3<-1e-4)continue;const h=l1*a[i+1]+l2*a[j+1]+l3*a[k+1];if(h<=y+8&&h>best)best=h;}}return best;};
 const out=[];let n=0;for(const w of W){if(w.q[1]||/^twater/.test(w.key)||(w.b.max.x-w.b.min.x>4000&&w.b.max.y-w.b.min.y<4))continue;n++;const a=w.a;let lo=1e9;for(let i=1;i<a.length;i+=3)if(a[i]<lo)lo=a[i];const cut=lo+Math.max(4,Math.min(12,(w.b.max.y-lo)*0.1)),seen={},F=[];for(let i=0;i<a.length;i+=3){if(a[i+1]>cut)continue;const k=Math.round(a[i]/18)+'_'+Math.round(a[i+2]/18);if(seen[k])continue;seen[k]=1;F.push([a[i],a[i+1],a[i+2]]);}
  if(F.length>60)F.splice(0,F.length,...F.filter((_,i)=>i%Math.ceil(F.length/60)===0));let mn=1e9,mx=-1e9,near=0;for(const f of F){const u=under(f[0],f[1],f[2],w),gp=f[1]-u;if(gp<mn)mn=gp;if(gp>mx)mx=gp;if(gp<GAP)near++;}
  out.push([w.key,Math.round(lo),Math.round(mn),Math.round(mx),near+'/'+F.length,[Math.round((w.b.min.x+w.b.max.x)/2-c[0]),Math.round((w.b.min.z+w.b.max.z)/2-c[1])]]);}
 const S=D.rule&&D.rule.sea;return {n,sea:(S&&S.y)||(A.seaY)||null,out};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test&scan=1'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=240000)
        r = await pg.evaluate(JS, [KEY, GAP]); print('pieces', r['n'], 'sea', r['sea'])
        import collections; G = collections.defaultdict(list)
        for k, lo, mn, mx, near, at in r['out']:
            G[k].append((mn, mx, lo, near, at))
        for k, L in sorted(G.items(), key=lambda kv: -max(a[0] for a in kv[1])):
            L.sort(key=lambda a: -a[0]); bad = [a for a in L if a[0] > GAP]
            if bad: print(k, len(L), 'none near', len(bad), bad[:5])
        print('part of the foot in the air:')
        for k, L in sorted(G.items()):
            bad = [a for a in L if a[0] <= GAP and a[1] > 24]
            if bad: bad.sort(key=lambda a: -a[1]); print('  ', k, len(L), len(bad), bad[:4])
        await b.close()
    s.shutdown()
asyncio.run(main())
