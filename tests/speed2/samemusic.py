# samesound.py DISTA DISTB : (NOTES 616) the same calls for sounds in two builds, recorded at the very end of the chain (after all compressors): how loud each stretch of 100 ms is in both, and how alike the two curves are
import asyncio, sys, http.server, threading, functools, json
import numpy as np
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """async()=>{const W=(ms)=>new Promise(r=>setTimeout(r,ms)),M=__Meta;__metaOff();M.setCreated&&M.setCreated();for(let k=1;k<40;k++)M.clearLevel(k);M.setLevelPick(26);window.__dmhHold=true;const G=__dmh,A=G.audio;G.render=()=>{};__beginRun();__sim(4);A.unlock();await W(1500);try{await A.ctx.resume();}catch(e){}A.music=()=>{};A.score('off');A.musicMode='off';if(A.learn)for(const m of ['calm','fight','boss','village'])A.learn(m);A.ambience=()=>{};for(const [n,L] of A.loops)L.gain.gain.value=0;A.update=()=>{};
  const sl=A.setListener.bind(A);A.setListener=()=>{};const V=__THREE.Vector3,E=new V(0,160,0);sl(E,new V(0,0,-1),new V(0,1,0));const pre=['S_Coin','S_LevelUp','S_HitMarker','S_Kill','S_Explosion','S_HitFlesh','S_Step0','S_Step1','S_Gib','S_Splat','S_GobPanic','S_UISelect','S_Headshot','S_Attack','S_Dash','S_Zap','S_Ricochet'];for(const n of pre)A.preload([n]);A.ahead(['pk_gob']);const gs=(await Promise.resolve(window.__gsWith));await W(2500);
  for(const g of ['Copperhead','Quarter Horse','Iron Mule','Hellfire Hose','Saloon Six','House Edge'])for(let i=0;i<6;i++){gs(A,g,0.0001,g==='Hellfire Hose');await W(40);}await W(1500);
  const sr=A.ctx.sampleRate,rec=A.ctx.createScriptProcessor(4096,2,2),L=[];rec.onaudioprocess=(e)=>{L.push([new Float32Array(e.inputBuffer.getChannelData(0)),new Float32Array(e.inputBuffer.getChannelData(1))]);};A._out.connect(rec);rec.connect(A.ctx.destination);
  const rnd=Math.random;let seed=1;const S=(n)=>{seed=n*7919+11;Math.random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};};const t0=performance.now(),c0=A.ctx.currentTime,ev=[];let i=0;
  void S;void i;void gs;for(const m of ['calm','fight','boss','village']){ev.push([m,A.ctx.currentTime-c0]);A.musicMode=m;await W(9000);}A.musicMode='off';
  rec.disconnect();const n=L.length*4096,a=new Float32Array(n),b=new Float32Array(n);L.forEach((q,j)=>{a.set(q[0],j*4096);b.set(q[1],j*4096);});const out=[],N=4096,fft=(re,im)=>{for(let i=1,j=0;i<N;i++){let b=N>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]];}}for(let l=2;l<=N;l<<=1){const g=-2*Math.PI/l;for(let i=0;i<N;i+=l)for(let k=0;k<l/2;k++){const c=Math.cos(g*k),s=Math.sin(g*k),q=i+k+l/2,x=re[q]*c-im[q]*s,y=re[q]*s+im[q]*c;re[q]=re[i+k]-x;im[q]=im[i+k]-y;re[i+k]+=x;im[i+k]+=y;}}};
  for(let j=0;j+N<=n;j+=N){const re=new Float64Array(N),im=new Float64Array(N);for(let q=0;q<N;q++)re[q]=a[j+q]*(0.5-0.5*Math.cos(2*Math.PI*q/N));fft(re,im);const B=new Array(20).fill(0);for(let q=1;q<N/2;q++){const f=q*sr/N,bi=Math.floor(Math.log2(f/40)*2);if(bi>=0&&bi<20)B[bi]+=(re[q]*re[q]+im[q]*im[q])/N/N;}out.push(B);}
  return {sr,ev,out,vo:!!A.vo,skew:((performance.now()-t0)/1000-(A.ctx.currentTime-c0)).toFixed(3),ways:A.ways?[A.ways.far.length,A.ways.flat.length]:0};}"""
async def one(p, d):
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=d)); threading.Thread(target=s.serve_forever, daemon=True).start(); b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']); pg = await b.new_page(viewport={'width': 640, 'height': 360}); pg.set_default_timeout(400000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
    await pg.add_init_script("for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])WebGL2RenderingContext.prototype[n]=function(){};"); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000); await pg.mouse.click(300, 200); R = await pg.evaluate(JS); await b.close(); s.shutdown(); return R
async def main():
    async with async_playwright() as p: A = await one(p, sys.argv[1]); B = await one(p, sys.argv[2])
    print('one player:', A['vo'], B['vo'], '| sound clock behind:', A['skew'], B['skew'], '| ways', A['ways'], B['ways'])
    db = lambda v: 10 * np.log10(v + 1e-14)
    for k, (n, t) in enumerate(A['ev']):
        q = []
        for R in (A, B): h = 4096 / R['sr']; t0 = R['ev'][k][1] + 0.6; x = np.array(R['out'][int(t0 / h):int((t0 + 8) / h)]); q.append(db(x.mean(0)))
        print('%-8s %s' % (n, ' '.join('%d:%.0f/%.0f' % (40 * 2 ** (i / 2), a, b) for i, (a, b) in enumerate(zip(*q)))))
asyncio.run(main())
