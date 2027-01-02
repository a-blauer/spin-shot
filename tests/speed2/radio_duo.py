# radio_duo.py DIST : (NOTES 616) host and guest of the radio, wired to each other in one page: the host's song comes from the browser's own player, the guest gets it in pieces and plays at the same place
import asyncio, sys, http.server, threading, functools, subprocess, os
from playwright.async_api import async_playwright
D = sys.argv[1]
if not os.path.exists('/tmp/perf/s9.mp3'): subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'sine=frequency=330:duration=40', '-b:a', '128k', '/tmp/perf/s9.mp3'], check=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def translate_path(self, p): return '/tmp/perf/' + p[1:] if p.startswith('/s') and p.endswith('.mp3') else super().translate_path(p)
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']); pg = await b.new_page(viewport={'width': 800, 'height': 450}); pg.set_default_timeout(300000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300])); pg.on('console', lambda m: print('[c]', m.text[:200]) if m.type == 'error' else None)
        await pg.add_init_script("for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])WebGL2RenderingContext.prototype[n]=function(){};"); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000); await pg.mouse.click(400, 300)
        print(await pg.evaluate("""async()=>{const W=(ms)=>new Promise(r=>setTimeout(r,ms)),M=__Meta;__metaOff();M.setCreated&&M.setCreated();M.setLevelPick(1);window.__dmhHold=true;__beginRun();const G=__dmh,A=G.audio,R0=A.radio;for(let i=0;i<40&&!A.musicBus;i++){__sim(2);await W(100);}try{await A.ctx.resume();}catch(e){}
          const C=R0.constructor,H=new C(A),U=new C(A);await H.ready;await U.ready;H.tracks=[];U.tracks=[];const say=[];const pl=(n)=>({toast:(t)=>say.push(n+': '+t)});
          H.game={player:pl('host'),net:{role:'host',direct:true,emit(){},room:{emit:(k,d)=>{const m=JSON.parse(JSON.stringify(d));setTimeout(()=>U.net(m.a,true),5);}}}};U.game={player:pl('guest'),net:{role:'client',emit:(k,d)=>{const m=JSON.parse(JSON.stringify(d));setTimeout(()=>H.net(m.a,false),5);},room:{}}};
          const a=await (await fetch('/s9.mp3')).arrayBuffer(),c=await (await fetch('/song.mp3')).arrayBuffer();H.tracks=[{key:'aaa',title:'Long one',data:a},{key:'bbb',title:'Other',data:a.slice(0)}];void c;H.active=true;U.active=true;const out=[];let off=[];const t0=performance.now();H.play(0,0);
          const tk=setInterval(()=>{H.tick(0.016);},16),sy=setInterval(()=>{U.sync(JSON.parse(JSON.stringify(H.state())));if(U.src&&H.src)off.push(U.pos()-H.pos());},250);
          for(let k=0;k<5;k++){await W(2500);out.push(((performance.now()-t0)/1000).toFixed(1)+' s: host '+(H.src?(H.src.el?'player':'whole'):'-')+' '+H.pos().toFixed(2)+'/'+(+H.dur).toFixed(1)+' | guest '+(U.src?(U.src.el?'player':'whole'):'-')+' '+U.pos().toFixed(2)+'/'+(+U.dur).toFixed(1));}
          out.push('guest off the host by '+off.slice(-20).map(x=>x.toFixed(2)).join(' '));H.command(1);await W(5000);out.push('next: host '+H.tracks[H.cur].title+' '+H.pos().toFixed(2)+' | guest '+U.streamKey+' '+U.pos().toFixed(2));clearInterval(tk);clearInterval(sy);H.stop();U.stop();return out.concat(say).join(String.fromCharCode(10));}"""))
        await b.close()
    s.shutdown()
asyncio.run(main())
