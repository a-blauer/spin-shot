# radio_cost.py DIST KEY : (NOTES 615) what a song of the radio costs when it begins (the player's own files): the longest pictures in the 6 seconds after, three songs, and the memory outside the heap
import asyncio, sys, os, re, json, http.server, threading, functools, base64
from playwright.async_api import async_playwright
D, KEY = sys.argv[1], sys.argv[2]; SONG = '/home/claude/dmh-web/public/audio/menu_song.mp3' if os.path.exists('/home/claude/dmh-web/public/audio/menu_song.mp3') else sys.argv[3]
src = open('/tmp/perf/hitch.py').read(); STUB = re.search(r'STUB = """(.*?)"""', src, re.S).group(1); WAIT = re.search(r'await pg\.wait_for_function\("(\(\(\)=>\{const g=window\.__dmh,c=.*?)", timeout', src, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def translate_path(self, p): return SONG if p.startswith('/song.mp3') else super().translate_path(p)
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']); pg = await b.new_page(viewport={'width': 1000, 'height': 520}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        await pg.add_init_script(STUB); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
        await pg.evaluate("""([key])=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();const n=__levels().find(q=>q.key===key).n;for(let k=1;k<n;k++)M.clearLevel(k);M.setLevelPick(n);__beginRun();}""", [KEY]); await pg.wait_for_function(WAIT, timeout=300000); await pg.wait_for_timeout(5000); await pg.mouse.click(400, 300)
        print(await pg.evaluate("""async()=>{const A=__dmh.audio,R=A.radio;try{await A.ctx.resume();}catch(e){}const d=await (await fetch('/song.mp3')).arrayBuffer();R.active=true;R.tracks=[0,1,2].map(i=>({key:'s'+i,title:'Song '+i,data:d.slice(0)}));__dmh.player.god=__dmh.godMode=true;const out=['song '+Math.round(d.byteLength/1024)+' KB, '+(A.ctx?A.ctx.state:'no sound')];
          for(let i=0;i<4;i++){const a=__fr.length;window.__rec=true;const t=performance.now();if(i)R.play(i-1,0);const own=performance.now()-t;await new Promise(r=>setTimeout(r,7000));const L=__fr.slice(a),G=L.slice(1).map((x,j)=>x[0]-L[j][0]).sort((x,y)=>y-x),J=L.map(x=>x[1]-x[0]).sort((x,y)=>y-x);out.push((i?'song '+i:'nothing')+': own '+own.toFixed(1)+' ms, longest way from picture to picture '+G.slice(0,5).map(x=>x.toFixed(0)).join(' ')+', own '+J.slice(0,4).map(x=>x.toFixed(0)).join(' ')+', plays at '+R.pos().toFixed(1)+' s of '+(R.dur||0).toFixed(0)+(R.el?', streamed':''));}return out.join('\\n');}"""))
        await b.close()
    s.shutdown()
asyncio.run(main())
