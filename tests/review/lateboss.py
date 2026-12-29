# lateboss.py DIST : into the Mother Mold's hall through the loading screen, then every move of hers, and which programs had to be made after the screen had lifted (each is a hitch)
import asyncio, sys, json, re, http.server, threading, functools
from playwright.async_api import async_playwright
D = sys.argv[1]; src = open('/tmp/w33/mo.py').read(); PRE = re.search(r'PRE = """(.*?)"""', src, re.S).group(1); curt = open('/tmp/w33/curt.py').read(); exec(re.search(r'def lab\(c\):.*?\n(?=async def)', curt, re.S).group(0))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
Z = "const S=(n,k)=>{for(let i=0;i<n;i+=k){HX(k);g.render(0.016);}};"
hang = "ACT(2);HX(5);R.act=3;R.hx=700;R.hy=500;R.hung(true);if(R.mo.snap)R.mo.snap();"
M = [["rise", "FIGHT();AT(250,-2300);S(30,10);"], ["stitch", "MV('m_stitch',[200,-2000,-400,-2000]);S(200,10);"], ["cross", "MV('m_cross',[0,-2000,1,300,-2100,-1]);S(150,10);"], ["cradle", "MV('m_cradle',[0,20,165,1,60,128]);S(240,10);"], ["pins", "MV('m_pins',[0,-1700,400,-2000,-300,-2100,200,-2500,700,-1700,-600,-1500,-200,-1300]);S(230,10);"], ["top", "MV('m_top',[0,-980,3.14]);S(200,10);"], ["getup", "MV('m_rise',[0,-2000]);S(200,10);"], ["act2", "ACT(2);S(40,10);"], ["stride", "MV('m_stride',[R.bx,R.by,0,-280,-1150,300,-1700,-200,-2200]);S(140,10);"], ["vault", "MV('m_vault',[R.bx,R.by,R.bx+300,R.by+1500]);S(120,10);"], ["whips", "MV('m_shears',[R.bx,R.by,3.1416,2]);S(90,10);"], ["coal", "MV('m_ball',[0,-1300,-700,-3000,2200,-2300,2900,900]);S(400,20);"], ["floor", "MV('m_rug',[-1571]);S(280,10);"], ["undo", "MV('m_undo',[700,500]);S(260,10);"], ["hang", hang + "S(60,10);"], ["fists", "MV('m_fists',[0,-1500,600,-1700,200,-1600]);S(260,10);"], ["engine", "MV('m_engine',[-4200,-1500,4200,-1200]);S(260,10);"], ["swim", "MV('m_swim',[-3000,-3300,-2500,-2200,-1600,-1700,-300,-1700,900,-1500,1700,-600,2300,900,3200,3000]);S(330,10);"], ["dolls", "MV('m_dolls',[-600,-1700,0,-1500,600,-1500,1100,-1200,1500,-700]);S(330,10);"], ["death", "R.go(6);S(900,20);"]]
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 640, 'height': 360}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        await pg.evaluate("""()=>{window.__curtain=true;window.__loaded=null;const g=__dmh,D=g.descent;g.godMode=true;__metaOff();__diffTest.setDifficulty(0);D.setLevel(__levels().find(q=>q.key==='pit').n);D.enter(1);}""")
        await pg.wait_for_function('window.__loaded', timeout=300000); await pg.evaluate("()=>{window.__dmhHold=true;}"); await pg.evaluate(PRE); PR = "()=>__renderer.info.programs.map(p=>p.cacheKey)"; p1 = set(await pg.evaluate(PR)); print('loaded', len(p1), flush=True); tot = 0
        for nm, js in M:
            try: await pg.evaluate("()=>{" + Z + js + "}")
            except Exception as e: print(nm, 'ERR', str(e)[:200])
            n = set(await pg.evaluate(PR)); new = n - p1; p1 |= n; tot += len(new)
            if new: print(nm, len(new), flush=True)
            for c in new: print('    ', lab(c), await pg.evaluate("(c)=>{const G=__renderer.getContext(),p=__renderer.info.programs.find(q=>q.cacheKey===c);if(!p)return '';const S=G.getAttachedShaders(p.program).map(x=>G.getShaderSource(x)||'').sort((a,b)=>b.includes('gl_FragColor')-a.includes('gl_FragColor'));const f=S[0]||'';const u=[...f.matchAll(/uniform \\w+ (\\w+)/g)].map(m=>m[1]).filter(x=>!/^(viewMatrix|cameraPosition|isOrthographic|toneMappingExposure)$/.test(x));return u.slice(-14).join(' ');}", c), flush=True)
        print('made late', tot); await b.close()
    s.shutdown()
asyncio.run(main())
