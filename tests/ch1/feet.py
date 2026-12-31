# do the gnomes who walk with something stand on the ground? feet.py DIST KEY[,KEY]: the level run through from start to end, every gnome of the rule measured against the ground under their feet. In units; a gnome is 160 tall. Those on a wall or a tower are left out
import asyncio, sys, json, http.server, threading, functools, random
from playwright.async_api import async_playwright
DIST, KEYS = sys.argv[1], sys.argv[2].split(','); PORT = random.randint(20000, 40000)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """(key)=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player;g.godMode=true;const L=__levels().find(q=>q.key===key);D.setLevel(L.n);D.enter(1);g.tip=()=>{};g.pickSpawn=()=>null;__sim(20,{});const R=D.rule,T=D.A().terrain,V=__THREE.Vector3;R.count=function(){return this.fr;};const seen={};let worst=[],n=0;const N=140;
 for(let k=0;k<N;k++){R.fr=Math.min(0.79,k/N*0.85);for(let s=0;s<6;s++){for(const E of g.enemies)E.dead=E.remove=true;const m0=R.bot&&R.bot(),m=(m0&&m0.at)||m0||(R.ram?R.ram.position:P.pos);P.pos.set(m.x+300,T.H(m.x+300,m.z)+95,m.z);P.vel.set(0,0,0);__sim(6,{});}
  R.root.traverse((o)=>{if(!o.userData||!o.userData.rig)return;let v=true;for(let q=o;q;q=q.parent)if(!q.visible)v=false;if(!v)return;const p=o.getWorldPosition(new V());const d=p.y-T.H(p.x,p.z);if(d>300)return;n++;if(Math.abs(d)>6)worst.push([Math.round(d),+R.fr.toFixed(2),Math.round(p.x-D.A().c[0]),Math.round(p.z-D.A().c[1])]);});}
 worst.sort((a,b)=>Math.abs(b[0])-Math.abs(a[0]));return {key,looked:n,off:worst.length,worst:worst.slice(0,6)};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=240000)
        for k in KEYS: print(json.dumps(await pg.evaluate(JS, k)), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
