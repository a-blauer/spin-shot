# oldsound.py DIST : (NOTES 616) where there is no AudioWorklet, or it breaks, the sounds come piece by piece as before; and a level after a level: recordings of the last one go, those of the next come
import asyncio, sys, http.server, threading, functools
from playwright.async_api import async_playwright
D = sys.argv[1]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
GO = """async([mode])=>{const W=(ms)=>new Promise(r=>setTimeout(r,ms)),M=__Meta,out=[];__metaOff();M.setCreated&&M.setCreated();for(let k=1;k<41;k++)M.clearLevel(k);M.setLevelPick(26);window.__dmhHold=true;const G=__dmh,A=G.audio;G.render=()=>{};__beginRun();__sim(4);A.unlock();await W(1500);try{await A.ctx.resume();}catch(e){}
  const an=A.ctx.createAnalyser();an.fftSize=32768;const F=new Float32Array(32768);A.sfxBus.connect(an);A.sfxGun.connect(an);A.sfxDry.connect(an);const loud=()=>{an.getFloatTimeDomainData(F);let s=0;for(const x of F)s+=x*x;return (10*Math.log10(s/F.length+1e-12)).toFixed(0)+' dB';},V=__THREE.Vector3;A.ambience=()=>{};for(const [n,L] of A.loops)L.gain.gain.value=0;A.setListener(new V(0,150,0),new V(0,0,-1),new V(0,1,0));A.setListener=()=>{};
  const four=async(t,n)=>{A.preload(['S_Coin','S_Explosion',n]);await W(1200);const q=loud();A.last.clear();A.play('S_Coin',0.8);await W(350);const a=loud();await W(900);A.playAt('S_Explosion',new V(400,0,-300),1);await W(400);const b=loud();await W(1500);A.playAt(n,new V(300,50,-300),1);await W(400);const c=loud();await W(900);__gsWith(A,'Copperhead',1,false);await W(200);const d=loud();await W(900);out.push(t+': one player '+!!A.vo+', silence '+q+', coin '+a+', boom '+b+', '+n+' '+c+', shot '+d+' | recordings '+A.buffers.size+', of them with the player '+[...A.buffers.values()].filter(x=>x.voice).length+', ways '+(A.ways?A.ways.far.length:0));};
  __gsWith(A,'Copperhead',0.001,false);await W(600);A.ahead(['pk_gob']);await four('level 26','S_GobPanic');if(mode==='break'){A.voicesOff();await W(300);await four('it broke','S_GobPanic');}
  A.ahead(['pk_hollow']);await W(2500);await four('level 36','S_CulHey'in A.TRIM?'S_CulHey':'S_GateGreat');A.ahead(['pk_gob']);await W(1500);await four('26 again','S_GobPanic');return out.join(String.fromCharCode(10));}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        for mode in ('new', 'break', 'none'):
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']); pg = await b.new_page(viewport={'width': 640, 'height': 360}); pg.set_default_timeout(400000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300])); pg.on('console', lambda m: print('[c]', m.text[:200]) if m.type == 'error' and 'ERR_' not in m.text else None)
            await pg.add_init_script("for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])WebGL2RenderingContext.prototype[n]=function(){};" + ("delete window.AudioWorkletNode;" if mode == 'none' else '')); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000); await pg.mouse.click(300, 200); print('==', mode); print(await pg.evaluate(GO, [mode])); await b.close()
    s.shutdown()
asyncio.run(main())
