# navsame.py DIST : the walking field as it was (over the whole grid) against the one within the level, at 12 places of every level: the same numbers inside?
import asyncio, sys, http.server, threading, functools
from playwright.async_api import async_playwright
D = sys.argv[1]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """(key)=>{const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3;window.__dmhHold=true;__metaOff();g.godMode=true;g.render=()=>{};D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);__sim(20,()=>({}));const INF=g.navDist.reduce?Math.max(...[...Array(50)].map((_,i)=>g.navDist[i])):1e9;
 const NX=[1,-1,0,0,1,1,-1,-1],NY=[0,0,1,-1,1,-1,1,-1],W=g.navW,H=g.navH,cap=600000,bk=new Int32Array(32),nx_=new Int32Array(cap),id=new Int32Array(cap);
 const old=(B,edge,seeds)=>{const O=new Int32Array(W*H).fill(INF);bk.fill(-1);let n=0,live=0;const put=(i,d)=>{if(n>=cap)return;O[i]=d;id[n]=i;nx_[n]=bk[d%32];bk[d%32]=n++;live++;};let c=0;const S=[];for(let k=0;k<seeds.length;k+=2)S.push(seeds[k+1]);if(!S.length)return [O,0];c=Math.min(...S);for(let k=0;k<seeds.length;k+=2)if(O[seeds[k]]===INF&&seeds[k+1]-c<32)put(seeds[k],seeds[k+1]);
  for(;live>0;c++){const b=c%32;while(bk[b]>=0){const q=bk[b];bk[b]=nx_[q];live--;const i=id[q];if(O[i]!==c)continue;const x=i%W,y=(i/W)|0;for(let k=0;k<8;k++){const ax=x+NX[k],ay=y+NY[k];if(ax<0||ay<0||ax>=W||ay>=H)continue;const j=ay*W+ax;if(B[j]!==0)continue;if(k>=4&&(B[y*W+ax]!==0||B[ay*W+x]!==0))continue;const d=c+(k<4?10:14)+(edge&&edge[j]?5:0);if(d<O[j])put(j,d);}}}return [O,n];};
 const A=D.A(),nf=g._navField.bind(g);let bad=0,cells=0,out=0,calls=0,tn=0;g._navField=(Dd,B,e,s,w)=>{const s2=s.slice(),t=performance.now();nf(Dd,B,e,s,w);tn+=performance.now()-t;const [O,n]=old(B,e,s2);calls++;let o=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,inn=x>=w[0]&&x<=w[2]&&y>=w[1]&&y<=w[3];if(inn){if(O[i]!==INF)cells++;if(O[i]!==Dd[i])bad++;}else{if(O[i]!==INF)o++;if(Dd[i]!==INF)bad++;}}out=Math.max(out,o);};
 const P0=P.pos.clone();for(let i=0;i<12;i++){const x=A.c[0]+(Math.random()*2-1)*A.hx*(i<8?0.8:1.02),y=A.c[1]+(Math.random()*2-1)*A.hy*(i<8?0.8:1.02);g.navRebuild(new V(x,P0.y,y));}g._navField=nf;return [calls,cells,bad,out,+(tn/calls).toFixed(2)];}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(900000); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        for k in await pg.evaluate('__levels().map(q=>q.key)'): r = await pg.evaluate(JS, k); print('%-10s %2d fields, %7d cells, %d differ; the old one went over %d cells outside; %.2f ms each now' % (k, *r), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
