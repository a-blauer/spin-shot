# samesound.py DISTA DISTB : (NOTES 616) the same calls for sounds in two builds, recorded at the very end of the chain (after all compressors): how loud each stretch of 100 ms is in both, and how alike the two curves are
import asyncio, sys, http.server, threading, functools, json
import numpy as np
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """async()=>{const W=(ms)=>new Promise(r=>setTimeout(r,ms)),M=__Meta;__metaOff();M.setCreated&&M.setCreated();for(let k=1;k<40;k++)M.clearLevel(k);M.setLevelPick(26);window.__dmhHold=true;const G=__dmh,A=G.audio;G.render=()=>{};__beginRun();__sim(4);A.unlock();await W(1500);try{await A.ctx.resume();}catch(e){}A.music=()=>{};A.score('off');A.musicMode='off';A.ambience=()=>{};for(const [n,L] of A.loops)L.gain.gain.value=0;A.update=()=>{};
  const sl=A.setListener.bind(A);A.setListener=()=>{};const V=__THREE.Vector3,E=new V(0,160,0);sl(E,new V(0,0,-1),new V(0,1,0));const pre=['S_Coin','S_LevelUp','S_HitMarker','S_Kill','S_Explosion','S_HitFlesh','S_Step0','S_Step1','S_Gib','S_Splat','S_GobPanic','S_UISelect','S_Headshot','S_Attack','S_Dash','S_Zap','S_Ricochet'];for(const n of pre)A.preload([n]);A.ahead(['pk_gob']);const gs=(await Promise.resolve(window.__gsWith));await W(2500);
  for(const g of ['Copperhead','Quarter Horse','Iron Mule','Hellfire Hose','Saloon Six','House Edge'])for(let i=0;i<6;i++){gs(A,g,0.0001,g==='Hellfire Hose');await W(40);}await W(1500);
  const sr=A.ctx.sampleRate,rec=A.ctx.createScriptProcessor(4096,2,2),L=[];rec.onaudioprocess=(e)=>{L.push([new Float32Array(e.inputBuffer.getChannelData(0)),new Float32Array(e.inputBuffer.getChannelData(1))]);};A._out.connect(rec);rec.connect(A.ctx.destination);
  const rnd=Math.random;let seed=1;const S=(n)=>{seed=n*7919+11;Math.random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};};const t0=performance.now(),c0=A.ctx.currentTime,ev=[];let i=0;
  const P=[];for(const g of ['Hellfire Hose','Frostbite Beam','Tesla Coil',"Will-o'-Wisp",'Buzzsaw','Whaler'])for(const q of [true,false])P.push([g+(q?' (held)':''),()=>gs(A,g,1,q)]);
  for(const [n,f] of P){ev.push([n,A.ctx.currentTime-c0]);for(let k=0;k<8;k++){S(++i);f();Math.random=rnd;await W(450);}await W(300);}
  rec.disconnect();const n=L.length*4096,a=new Float32Array(n),b=new Float32Array(n);L.forEach((q,j)=>{a.set(q[0],j*4096);b.set(q[1],j*4096);});const H=Math.round(sr*0.02),out=[];for(let j=0;j+H<=n;j+=H){let x=0,y=0;for(let q=j;q<j+H;q++){x+=a[q]*a[q];y+=b[q]*b[q];}out.push([x/H,y/H]);}
  return {sr,ev,out,vo:!!A.vo,skew:((performance.now()-t0)/1000-(A.ctx.currentTime-c0)).toFixed(3),ways:A.ways?[A.ways.far.length,A.ways.flat.length]:0};}"""
async def one(p, d):
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=d)); threading.Thread(target=s.serve_forever, daemon=True).start(); b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']); pg = await b.new_page(viewport={'width': 640, 'height': 360}); pg.set_default_timeout(400000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
    await pg.add_init_script("for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])WebGL2RenderingContext.prototype[n]=function(){};"); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000); await pg.mouse.click(300, 200); R = await pg.evaluate(JS); await b.close(); s.shutdown(); return R
async def main():
    async with async_playwright() as p: A = await one(p, sys.argv[1]); B = await one(p, sys.argv[2])
    print('one player:', A['vo'], B['vo'], '| sound clock behind:', A['skew'], B['skew'], '| ways', A['ways'], B['ways'])
    def seg(R, k):
        t = R['ev'][k][1]; t2 = R['ev'][k + 1][1] if k + 1 < len(R['ev']) else len(R['out']) * 0.02; x = np.array(R['out'][int(t / 0.02):int(t2 / 0.02)]); return x
    db = lambda v: 10 * np.log10(v + 1e-12)
    for k, (n, _) in enumerate(A['ev']):
        a, b = seg(A, k), seg(B, k); m = min(len(a), len(b)); best = None
        for lag in range(-8, 9):
            i, j = max(0, lag), max(0, -lag); q = min(len(a) - i, len(b) - j); u, v = db(a[i:i + q].sum(1)), db(b[j:j + q].sum(1)); w = (u > -75) | (v > -75); e = np.abs(u - v)[w].mean() if w.any() else 99
            if best is None or e < best[0]: best = (e, lag)
        print('%-22s all in all %6.1f  %6.1f dB   loudest 20 ms %6.1f  %6.1f   left to right %5.1f  %5.1f   curve apart %.1f dB (shifted %d ms)' % (n, db(a.sum(1).mean()), db(b.sum(1).mean()), db(a.sum(1).max()), db(b.sum(1).max()), db(a[:, 0].sum()) - db(a[:, 1].sum()), db(b[:, 0].sum()) - db(b[:, 1].sum()), best[0], best[1] * 20))
asyncio.run(main())
