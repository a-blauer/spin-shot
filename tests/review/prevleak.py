# prevleak.py DIST MINUTES : the Training page left open: what the moving picture leaves behind in the town. The game's own objects, by kind, and the time of a step, minute after minute (NOTES 553)
import asyncio, sys, re, json, http.server, threading, functools
from playwright.async_api import async_playwright
D = sys.argv[1]; N = int(sys.argv[2]); ml = open('/tmp/w33/menulag.py').read(); SAVE = re.search(r"SAVE = '''(.*?)'''", ml, re.S).group(1); MORE = re.search(r"MORE = '''(.*?)'''", ml, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
COUNT = """()=>{const g=__dmh,C={};let n=0;const kind=(o)=>(o.isSkinnedMesh?'skinned ':o.isInstancedMesh?'many ':o.isMesh?'mesh ':o.isLight?'light ':o.isBone?'bone':o.isGroup?'group ':'object ')+(o.name||'');g.scene.traverse(o=>{n++;});for(const o of g.scene.children){const k=kind(o)+(o.visible?'':' (hidden)');C[k]=(C[k]||0)+1;}
 const L={};const walk=(o,p,d)=>{if(!o||d>2)return;for(const k of Object.keys(o)){let v;try{v=o[k]}catch(e){continue}if(Array.isArray(v)||v instanceof Map||v instanceof Set){const s=v.length??v.size;if(s>40)L[p+k]=s;}else if(v&&typeof v==='object'&&v.constructor===Object&&d<1)walk(v,p+k+'.',d+1);}};walk(g,'g.',0);walk(g.fx,'fx.',0);walk(g.player,'P.',0);walk(g.player.spells,'sp.',0);walk(g.hud,'hud.',0);walk(g.villageRT,'V.',0);walk(g.vm,'vm.',0);
 return {all:n,top:g.scene.children.length,kinds:Object.entries(C).sort((a,b)=>b[1]-a[1]).slice(0,9).map(x=>x.join(':')),lists:L};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc'])
        pg = await b.new_page(viewport={'width': 900, 'height': 480}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); u = f'http://127.0.0.1:{s.server_address[1]}/index.html?test'
        async def boot(): await pg.goto(u); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods', timeout=300000)
        await boot(); await pg.evaluate('()=>{' + SAVE.replace('LVN', '24') + '}'); await boot(); await pg.evaluate('()=>{' + MORE + '}'); await pg.evaluate("async()=>{document.getElementById('title').style.display='none';await __goVillage();window.__rr=__dmh.render;__dmh.render=()=>{};window.__dmhHold=true;}"); await pg.wait_for_timeout(1500)
        print('town', json.dumps(await pg.evaluate(COUNT)).replace('"', '')[:900])
        await pg.evaluate("()=>{__onVillage('trainer');__setMode('craft');}"); print('on', await pg.evaluate("async()=>{for(let i=0;i<80&&!__abPrev.on;i++)await new Promise(r=>setTimeout(r,250));return __abPrev.on}"))
        await pg.evaluate("()=>{const A=__abPrev;window.__set0=A.set;A.set=()=>{};}")
        J = [(c, k) for c in ('gunner', 'mage', 'gunslinger', 'brawler', 'engineer', 'sniper', 'bomber') for k in ('q', 'f', '1', '2', '3', '4')]; i = 0
        for m in range(N):
            r = await pg.evaluate("""async([J,i0])=>{const g=__dmh,A=__abPrev;let ms=0,n=0,shown=0;for(let f=0;f<3600;f++){if(f%600===0){const [c,k]=J[(i0+f/600)%J.length];__set0.call(A,c,k,'',[]);shown++;}const In=A.input(1/60);A.hush(true);const a=performance.now();try{g.step(1/60,In);}catch(e){window.__er=(window.__er||0)+1;window.__em=String(e.stack).slice(0,300);}ms+=performance.now()-a;n++;}return [Math.round(ms/n*100)/100,window.__er||0,window.__em||'']}""", [J, i]); i += 6
            print('minute %d: a step %.2f ms, errors %s %s |' % (m + 1, *r), json.dumps(await pg.evaluate(COUNT)).replace('"', '')[:900], flush=True)
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500); await pg.evaluate("()=>{__abPrev.stop();__setMode('play');}")
        print('page closed', await pg.evaluate("()=>{const a=performance.now();__sim(300,{});return Math.round((performance.now()-a)/300*100)/100}"), 'ms a step', json.dumps(await pg.evaluate(COUNT)).replace('"', '')[:900])
        await b.close()
    s.shutdown()
asyncio.run(main())
