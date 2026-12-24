# does the guard (guard.js) shut any way through? Every open square is walked to its neighbours by the player's own capsule, with it and
# without: what hung together before and does not now.   reach.py DIST KEYS
import asyncio, sys, os, json, http.server, threading, functools
from playwright.async_api import async_playwright
DIST, KEYS = sys.argv[1], sys.argv[2].split(',')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """([key])=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player;g.godMode=true;const VI=key==='village';if(VI){g.villageRT.enter();g.villageRT.A.vi=g.guard.ch;}else{const L=__levels().find(q=>q.key===key);D.setLevel(L.n);D.enter(1);}g.tip=()=>{};g.pickSpawn=()=>null;g.toSpawn=1e6;__sim(20,{});for(const E of g.enemies)E.dead=E.remove=true;__sim(3,{});
 const A=VI?g.villageRT.A:D.A(),T=VI?null:A.terrain,c=A.c,V3=P.pos.constructor,Gd=g.guard,S=100,nx=Math.round(2*A.hx/S),ny=Math.round(2*A.hy/S),id=(i,j)=>j*nx+i,_hc=new Map(),H=(x,z)=>{if(T)return T.H(x,z);const k=x+','+z;if(_hc.has(k))return _hc.get(k);const h=g.phys.raycastDown(new V3(x,VI?700:260,z),1200,true),y=h?h.point.y:0;_hc.set(k,y);return y;},cx=(i)=>c[0]-A.hx+(i+0.5)*S,cz=(j)=>c[1]-A.hy+(j+0.5)*S;
 if(Gd.ch!==(key==='village'?A.vi:D.arena))Gd.enter(D.arena,A);Gd.sweep();{const all=new Set(Gd.L.map(q=>q.geo));for(const d of Gd.dyn)all.add(d.geo);for(const q of all){Gd.want.length=0;Gd.want.push(q);Gd.start=0;Gd.warmT=1e9;Gd.warm({pos:P.pos});}}
 const ok=new Uint8Array(nx*ny);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const q=g.cellOf(cx(i),cz(j));if(VI||g.navFree(q[0],q[1])){const p=new V3(cx(i),H(cx(i),cz(j))+94,cz(j));if(!g.phys.overlapsCapsule(p,34,86))ok[id(i,j)]=1;}}
 const FP={pos:null,vel:null,eyeZ:66,dead:false,chop:null,grounded:true,inFwd:1,inRight:0};const go=(i,j,di,dj,gu)=>{const p=new V3(cx(i),H(cx(i),cz(j))+94,cz(j)),v=new V3();if(gu){Gd.has=false;FP.pos=p;FP.vel=v;Gd.warmT=1e9;Gd.dynT=1e9;Gd.want.length=0;Gd.step(FP,0.03);}const bx=cx(i+di),bz=cz(j+dj);let gr=true;for(let s=0;s<9;s++){const dx=bx-p.x,dz=bz-p.z,d=Math.hypot(dx,dz);if(d<26)return true;const k=Math.min(500,d/0.03);v.set(dx/d*k,gr?-120:Math.min(-120,v.y-60),dz/d*k);const o=g.phys.moveCapsule(p,v,0.03,38,90,{stepHeight:64,wasGrounded:gr});gr=o.grounded;if(gu){FP.pos=p;FP.vel=v;FP.grounded=gr;Gd.warmT=1e9;Gd.dynT=1e9;Gd.free=0;Gd.held=0;Gd.step(FP,0.03);}}return Math.hypot(bx-p.x,bz-p.z)<48;};
 const comp=(gu)=>{const par=new Int32Array(nx*ny).map((_,k)=>k),f=(a)=>{while(par[a]!==a){par[a]=par[par[a]];a=par[a];}return a;};for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)if(ok[id(i,j)])for(const [di,dj] of [[1,0],[0,1],[1,1],[-1,1]]){const a=i+di,b=j+dj;if(a<0||a>=nx||b>=ny||!ok[id(a,b)])continue;if(f(id(i,j))===f(id(a,b)))continue;if(go(i,j,di,dj,gu)||go(a,b,-di,-dj,gu))par[f(id(i,j))]=f(id(a,b));}return f;};
 const f0=comp(false),f1=comp(true),G0=new Map(),lost=[];for(let k=0;k<nx*ny;k++)if(ok[k]){const a=f0(k);if(!G0.has(a))G0.set(a,new Map());const M=G0.get(a),b=f1(k);if(!M.has(b))M.set(b,[]);M.get(b).push(k);}
 let cells=0,cut=0;for(const [a,M] of G0){const parts=[...M.values()].sort((x,y)=>y.length-x.length);for(const p of parts)cells+=p.length;for(const p of parts.slice(1)){cut+=p.length;if(p.length>5){const mi=p.reduce((s,k)=>s+k%nx,0)/p.length,mj=p.reduce((s,k)=>s+Math.floor(k/nx),0)/p.length;lost.push([p.length,Math.round(cx(mi)-c[0]),Math.round(cz(mj)-c[1])]);}}}
 let uses=0;if(VI)uses=g.villageRT.uses.map(u=>{let best=1e9;const f=f1(ok[id(Math.floor((P.pos.x-c[0]+A.hx)/S),Math.floor((P.pos.z-c[1]+A.hy)/S))]?id(Math.floor((P.pos.x-c[0]+A.hx)/S),Math.floor((P.pos.z-c[1]+A.hy)/S)):0);for(let k=0;k<nx*ny;k++)if(ok[k]&&f1(k)===f){const d=Math.hypot(cx(k%nx)-u.pos.x,cz(Math.floor(k/nx))-u.pos.z);if(d<best)best=d;}return u.village+' '+Math.round(best);});
 return {key,uses,cells,cut,lost:lost.sort((a,b)=>b[0]-a[0]).slice(0,12)};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=240000)
        for k in KEYS: print(json.dumps(await pg.evaluate(JS, [k])), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
