# patches.py DIST KEY... : (NOTES 613) surfaces that read as squares: patches of one colour, about as long as wide, beside others of another brightness in nearly the same plane. By shape: how much of it there is (area x contrast x how often it stands there), how big the squares, how strong. TOP=16 MINC=0.02
import asyncio, sys, json, os, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = r"""([key,TOP,MINC])=>{window.__dmhHold=true;const g=__dmh,D=g.descent;g.godMode=true;if(key!=='town'){D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);}const W=g.world,G=W.constructor.PRIM_GEOS,out={};const cache=window.__pc||(window.__pc=new Map());
const meas=(geo,id)=>{if(cache.has(id))return cache.get(id);const P=geo.attributes.position.array,C=geo.attributes.color&&geo.attributes.color.array,r={a:0,c:0,s:0,n:0,all:0};cache.set(id,r);if(!C||!geo.index)return r;const ix=geo.index.array,N=Math.min(geo.index.count,180000),T=N/3|0,V=new Map(),vid=(i)=>{const k=Math.round(P[i*3]*4)+','+Math.round(P[i*3+1]*4)+','+Math.round(P[i*3+2]*4);let q=V.get(k);if(q===undefined)V.set(k,q=V.size);return q;};
 const nx=new Float32Array(T),ny=new Float32Array(T),nz=new Float32Array(T),A=new Float32Array(T),L=new Float32Array(T),par=new Int32Array(T);const E=new Map();const ed=[];
 for(let t=0;t<T;t++){par[t]=t;const a=ix[t*3],b=ix[t*3+1],c=ix[t*3+2],ux=P[b*3]-P[a*3],uy=P[b*3+1]-P[a*3+1],uz=P[b*3+2]-P[a*3+2],vx=P[c*3]-P[a*3],vy=P[c*3+1]-P[a*3+1],vz=P[c*3+2]-P[a*3+2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=Math.hypot(x,y,z);A[t]=l/2;if(l>0){nx[t]=x/l;ny[t]=y/l;nz[t]=z/l;}r.all+=l/2;L[t]=[a,b,c].reduce((s,i)=>s+0.3*C[i*3]+0.55*C[i*3+1]+0.15*C[i*3+2],0)/3;
  const va=vid(a),vb=vid(b),vc=vid(c);for(const [p,q,i,j] of [[va,vb,a,b],[vb,vc,b,c],[vc,va,c,a]]){if(p===q)continue;const k=p<q?p*1e6+q:q*1e6+p;const o=E.get(k);const len=Math.hypot(P[i*3]-P[j*3],P[i*3+1]-P[j*3+1],P[i*3+2]-P[j*3+2]);if(o===undefined)E.set(k,t);else if(o>=0){ed.push([o,t,len]);E.set(k,-1);}}}
 const f=(t)=>{while(par[t]!==t)t=par[t]=par[par[t]];return t;};
 for(const [s,t] of ed){const d=nx[s]*nx[t]+ny[s]*ny[t]+nz[s]*nz[t];if(d>0.985&&Math.abs(L[s]-L[t])<0.012*Math.max(0.1,L[s]))par[f(s)]=f(t);}
 const pa=new Map();for(let t=0;t<T;t++){const q=f(t);let o=pa.get(q);if(!o)pa.set(q,o={A:0,L:0,p:0,d:0,c:0});o.A+=A[t];o.L+=L[t]*A[t];}for(const o of pa.values())o.L/=o.A||1;
 const per=new Map();for(let t=0;t<T;t++){const a=ix[t*3],b=ix[t*3+1],c=ix[t*3+2],q=pa.get(f(t));for(const [i,j] of [[a,b],[b,c],[c,a]])q.p+=Math.hypot(P[i*3]-P[j*3],P[i*3+1]-P[j*3+1],P[i*3+2]-P[j*3+2]);}
 for(const [s,t,len] of ed){const a=f(s),b=f(t);if(a===b){pa.get(a).p-=2*len;continue;}const d=nx[s]*nx[t]+ny[s]*ny[t]+nz[s]*nz[t];if(d<0.9)continue;const p=pa.get(a),q=pa.get(b),c=Math.abs(p.L-q.L)/Math.max(0.12,(p.L+q.L)/2);if(c<MINC)continue;p.d+=len;p.c+=c*len;q.d+=len;q.c+=c*len;}
 for(const o of pa.values()){if(o.A<160||o.A>160000||!(o.p>0))continue;if(o.p*o.p/o.A>24||o.d/o.p<0.62)continue;const c=o.c/o.d;r.a+=o.A*c;r.c+=c*o.A;r.s+=Math.sqrt(o.A)*o.A;r.n+=o.A;}return r;};
for(const [k,all] of W.inst){const [id,gl,ch]=k.split('|').map(Number),geo=G[id];if(!geo||(key!=='town'&&ch!==W.lxShown)||gl)continue;const nm=(geo.userData.shape||('prim'+id)),lk=nm.split('|')[0],r=meas(geo,id);let s2=0,n=0;for(const q of all){const e=(q.m||q).elements;if(!e)continue;const s=Math.hypot(e[0],e[1],e[2]);s2+=s*s;n++;}
 const o=out[lk]||(out[lk]={a:0,c:0,s:0,n:0,all:0,i:0});o.a+=r.a*s2;o.c+=r.c*s2;o.s+=r.s*s2;o.n+=r.n*s2;o.all+=r.all*s2;o.i+=n;}
return Object.entries(out).filter(([k,o])=>o.n>0).map(([k,o])=>[k,Math.round(o.a/1e4),'squares',Math.round(o.s/o.n),'wide, contrast',(o.c/o.n).toFixed(3),'share',Math.round(o.n/o.all*100)+'%','x'+o.i]).sort((a,b)=>b[1]-a[1]).slice(0,TOP)}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=sys.argv[1])); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(400000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000); await pg.evaluate("()=>{window.__dmhHold=true;__metaOff();}")
        for k in sys.argv[2:]:
            r = await pg.evaluate(JS, [k, int(os.environ.get('TOP', '16')), float(os.environ.get('MINC', '0.02'))]); print('==', k, flush=True)
            for q in r: print('  ', *q)
        await b.close()
    s.shutdown()
asyncio.run(main())
