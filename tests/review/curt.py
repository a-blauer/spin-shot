# curt.py DIST KEY OUTPREFIX : goes into a level through its loading screen; pictures of it as it goes, how long it took, how many programs were made behind it, and how many had to be made afterwards all the same (creatures, the boss, guns, spells)
import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
D, KEY, OUT = sys.argv[1:4]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
PR = "()=>__renderer.info.programs.map(p=>p.cacheKey)"
def lab(c):
    import re
    q = c.split(','); d = []; k = 2
    while k < len(q) - 1 and re.match(r'^[A-Z][A-Z0-9_]*$', q[k]): d.append(q[k].replace('LX_', '') + ('=' + q[k + 1] if q[k + 1] != '1' else '')); k += 2
    return q[0] + '/' + q[1] + ' ' + ' '.join(d)
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 660}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); pg.on('console', lambda m: print('[log]', m.text[:300], flush=True) if m.type in ('error', 'warning') and '404' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); p0 = set(await pg.evaluate(PR))
        await pg.evaluate("""(key)=>{window.__curtain=true;window.__loaded=null;const g=__dmh,D=g.descent;g.godMode=true;__metaOff();D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);}""", KEY)
        for i in range(3): await pg.wait_for_timeout(700); await pg.screenshot(path=f'{OUT}{i}.jpg', type='jpeg', quality=88)
        await pg.wait_for_function('window.__loaded', timeout=300000); w = await pg.evaluate('__loaded'); p1 = set(await pg.evaluate(PR)); await pg.wait_for_timeout(1500); await pg.screenshot(path=f'{OUT}3.jpg', type='jpeg', quality=88)
        print(KEY, 'loaded', json.dumps(w), 'programs before', len(p0), 'made behind the screen', len(p1 - p0), flush=True)
        async def after(nm, js):
            nonlocal p1
            await pg.evaluate("async(js)=>{const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3;window.__dmhHold=true;await (new (Object.getPrototypeOf(async()=>{}).constructor)('g','D','P','V',js))(g,D,P,V);for(let i=0;i<4;i++)g.render();}", js); n = set(await pg.evaluate(PR)); print('  then', nm, len(n - p1), [lab(c) for c in n - p1][:14], flush=True)
            for c in n - p1:
                if not lab(c).startswith('0/1'): print('      ', await pg.evaluate("(c)=>{const G=__renderer.getContext(),p=__renderer.info.programs.find(q=>q.cacheKey===c);if(!p)return '';const S=G.getAttachedShaders(p.program).map(x=>G.getShaderSource(x)||'').sort((a,b)=>b.includes('gl_FragColor')-a.includes('gl_FragColor'));const f=S[0]||'';const i=f.lastIndexOf('uniform');const u=[...f.matchAll(/uniform \\w+ (\\w+)/g)].map(m=>m[1]).slice(-8).join(' ');return u;}", c), flush=True)
            p1 = n
        await after('its creatures', "const R=D.roster;for(const k of ['s','m','h','f','o'])for(const i of (R[k]||[])){const at=P.pos.clone().add(new V(Math.random()*600-300,60,-700));g.spawnEnemy(i,at,false,-1,1,1,0,false);}__sim(30);")
        await after('shooting', "__sim(40,(i)=>({fire:true,firePressed:i%8===0?1:0}));")
        await after('killing', "for(const E of g.enemies)if(!E.dead)E.takeHit&&E.takeHit(1e6,E.pos,new V(0,0,-1),false);__sim(40);")
        await after('blast', "g.fx.explosion(P.pos.clone().add(new V(0,0,-600)),300,[1,.6,.2],true,true);__sim(8);")
        await after('spells', "if(P.classSpells)P.classSpells();for(let k=0;k<4;k++){try{P.castSlot&&P.castSlot(k);}catch(e){}__sim(30);}")
        await after('boss', "try{D.spawnBoss();}catch(e){}__sim(60);await new Promise(r=>setTimeout(r,1500));__sim(300);")
        await b.close()
    s.shutdown()
asyncio.run(main())
