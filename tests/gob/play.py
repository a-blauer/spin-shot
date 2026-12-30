# play.py KEY OUT.jpg SCRIPT.js : a level played by a script. SCRIPT.js: an async function body with (g, D, P, A, R, T, V, sim, shot): sim(seconds, each) steps (nothing drawn), shot(label, [eye x,y,z, at x,y,z] or nothing = his own eyes) takes a picture
import asyncio, sys, os, io, http.server, threading, functools
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
KEY, OUT, SCR = sys.argv[1:4]; DIST = os.environ.get('DIST', '/tmp/w33/dist'); W, H = int(os.environ.get('W', 960)), int(os.environ.get('H', 540))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
src = open('/tmp/w33/rev.py').read(); ENTER = src[src.index('ENTER = """') + 11:src.index('""" % os.environ')] % os.environ.get('PERF', '0'); L = []
RUN = """async([code,gun])=>{const g=__dmh,D=g.descent,P=g.player,A=D.A(),R=D.rule,T=__THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);__diffTest&&__diffTest.setDifficulty(0);if(g.vm&&!gun&&!g.vm.__h){g.vm.__h=1;Object.defineProperty(g.vm,"hidden",{get:()=>true,set(){}});}window.__dmhHold=false;const real=g.render.bind(g);let inp={};
 const sim=(s,f)=>{g.render=()=>{};const n=Math.round(s*60);for(let i=0;i<n;i++){P.health=P.maxHealth;P.dead=P.downed=false;if(f)f(i/60);__sim(1,inp);}g.render=real;};
 const shot=async(l,c)=>{const u=P.updateCamera;if(c){P.updateCamera(0.0001);window.__dmhHold=true;const K=g.camera;K.position.set(c[0],c[1],c[2]);K.up.set(0,1,0);K.lookAt(V(c[3],c[4],c[5]));K.updateMatrixWorld(true);P.updateCamera=()=>{};}else{P.updateCamera(0.016);}real();window.__dmhHold=true;await window.__snap(l);P.updateCamera=u;window.__dmhHold=false;};
 return JSON.stringify(await (new (Object.getPrototypeOf(async function(){}).constructor)('g','D','P','A','R','T','V','sim','shot','inp','setInp',code))(g,D,P,A,R,T,V,sim,shot,inp,(o)=>{inp=o;}))}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:500], flush=True)); pg.on('console', lambda q: print('[c]', q.text[:400], flush=True) if (q.type == 'error' or q.text.startswith('LOG')) and '403' not in q.text and 'ERR_' not in q.text else None)
        async def snap(l): await pg.wait_for_timeout(50); im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=92))).convert('RGB'); ImageDraw.Draw(im).text((6, 4), str(l), fill=(255, 255, 0)); L.append(im)
        await pg.expose_function('__snap', snap); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000); 
        if not os.environ.get('HUD'): await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important}')
        await pg.evaluate("async(k)=>{for(const q of k)await __loadFolk(q)}", [q for q in os.environ.get('FOLK', 'gob1').split(',') if q]); (await pg.evaluate("(o)=>{const M=__meta.Meta,w=M.look.bind(M);M.look=()=>Object.assign({},w(),o)}", __import__('json').loads(os.environ['LOOK']))) if os.environ.get('LOOK') else None; await pg.evaluate(ENTER, [KEY, '']); print(await pg.evaluate(RUN, [open(SCR).read(), bool(os.environ.get('GUN'))]), flush=True); await b.close()
        if os.environ.get('KEEP'): os.makedirs(os.environ['KEEP'], exist_ok=True); [im.convert('RGB').save(f"{os.environ['KEEP']}/{n:02d}.png") for n, im in enumerate(L)]
        if L: c = int(os.environ.get('COLS', '3')); c = min(c, len(L)); R = (len(L) + c - 1) // c; S = Image.new('RGB', (c * W, R * H)); [S.paste(im, ((i % c) * W, (i // c) * H)) for i, im in enumerate(L)]; k = min(1, 1920 / S.width); S = S.resize((int(S.width * k), int(S.height * k)), Image.LANCZOS) if k < 1 else S; S.save(OUT, quality=88); print(OUT, S.size)
    s.shutdown()
asyncio.run(main())
