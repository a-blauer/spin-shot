# radio2.py DIST : (NOTES 616) the radio through the browser's own player: the next song at the end of one, the keys, off and on, a file that is no song, a guest's way (begins in the middle)
import asyncio, sys, http.server, threading, functools, subprocess, os
from playwright.async_api import async_playwright
D = sys.argv[1]
for i, f in enumerate((330, 440, 550)):
    if not os.path.exists(f'/tmp/perf/s{i}.mp3'): subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', f'sine=frequency={f}:duration={3 + i}', '-b:a', '128k', f'/tmp/perf/s{i}.mp3'], check=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def translate_path(self, p): return '/tmp/perf/' + p[1:] if p.startswith('/s') and p.endswith('.mp3') else super().translate_path(p)
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']); pg = await b.new_page(viewport={'width': 800, 'height': 450}); pg.set_default_timeout(300000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300])); pg.on('console', lambda m: print('[c]', m.text[:200]) if m.type == 'error' else None)
        await pg.add_init_script("for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])WebGL2RenderingContext.prototype[n]=function(){};"); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000); await pg.mouse.click(400, 300)
        print(await pg.evaluate("""async()=>{const W=(ms)=>new Promise(r=>setTimeout(r,ms)),M=__Meta;__metaOff();M.setCreated&&M.setCreated();M.setLevelPick(1);window.__dmhHold=true;__beginRun();const G=__dmh,A=G.audio,R=A.radio;try{A.init&&A.init();}catch(e){}for(let i=0;i<40&&!A.musicBus;i++){__sim(2);await W(100);}try{await A.ctx.resume();}catch(e){}
          const L=[];for(let i=0;i<3;i++)L.push(await (await fetch('/s'+i+'.mp3')).arrayBuffer());const out=[];R.active=false;R.tracks=L.map((d,i)=>({key:'s'+i,title:'Song '+i,data:d}));R.active=true;const say=(t)=>out.push(t+': '+(R.src?(R.src.el?'player':'whole'):'nothing')+' song '+R.cur+' at '+R.pos().toFixed(1)+' of '+(R.dur||0).toFixed(1)+', busy '+R.busy());
          const an=A.ctx.createAnalyser();an.fftSize=4096;let hooked=false;const tone=()=>{if(!R.gain)return 0;if(!hooked){R.gain.connect(an);hooked=true;return 0;}const F=new Float32Array(an.frequencyBinCount);an.getFloatFrequencyData(F);let k=0;for(let i=1;i<F.length;i++)if(F[i]>F[k])k=i;return Math.round(k*A.ctx.sampleRate/4096)+' Hz '+F[k].toFixed(0)+' dB';};
          await R.play(0,0);await W(800);tone();await W(700);say('first '+tone());await W(3200);say('after its end '+tone());R.command(1);await W(900);say('next '+tone());R.command(0);await W(700);say('again '+tone());R.setVol(0);await W(300);say('turned down '+tone());R.setVol(0.5);R.setActive(false);await W(400);say('off '+tone());R.setActive(true);await W(900);say('on '+tone());
          out.push('state '+JSON.stringify(R.state()));R.play(0,0);R.play(1,0);R.play(2,0);await W(900);say('three at once: the last '+tone());R.play(1,0);R.stop();await W(900);say('stopped while it came '+tone()+' paused '+R.el.paused+' url '+(R.url||'none'));
          R.tracks.push({key:'bad',title:'Bad',data:new Uint8Array(5000).fill(7).buffer});await R.play(3,0);await W(1500);say('no song at all: goes on '+tone());await R.play(1,2);await W(600);say('from the middle (a guest) '+tone());return out.join('\\n');}"""))
        await b.close()
    s.shutdown()
asyncio.run(main())
