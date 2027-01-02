# looks.py DISTA DISTB OUT.jpg : (NOTES 615) the same moments of a fight in two builds: blood, chips, spots on the ground, a reload
import asyncio, sys, http.server, threading, functools, io
from PIL import Image
from playwright.async_api import async_playwright
A, B, OUT = sys.argv[1:4]; W, H = 960, 540
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def shots(p, d):
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=d)); threading.Thread(target=s.serve_forever, daemon=True).start(); b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(400000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
    await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
    await pg.evaluate("""async()=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();for(let k=1;k<26;k++)M.clearLevel(k);M.setLevelPick(26);window.__dmhHold=true;await __loadFolk('gob1');__beginRun();__sim(30);const g=__dmh,P=g.player,V=__THREE.Vector3;window.__rr=g.render.bind(g);g.render=()=>{};g.phaseTimer=99;g.pickSpawn=()=>null;for(const E of g.enemies)E.dead=E.remove=true;__sim(2);g.hud.helpT=99;P.god=true;g.hud.toasts=[];g.hud.tipQ=[];g.hud.ann=[];const f=new V(-Math.sin(P.yaw),0,-Math.cos(P.yaw)),r=new V(Math.cos(P.yaw),0,-Math.sin(P.yaw));for(let i=0;i<5;i++){const at=P.pos.clone().addScaledVector(f,420+(i%2)*160).addScaledVector(r,(i-2)*150);const d=__DATA.enemies.findIndex(e=>/Nipper|Basher|Slinger/.test(e.model||''));const E=g.spawnEnemy(d+(i%2),at,false,-1,1,1e3,0,true);if(E){E.emerge=0;E.attackCd=99;}}P.pitch=-0.15;__sim(3);}""")
    r = []
    async def pic(): await pg.evaluate("()=>{__rr(0.016);__rr(0.016);}"); r.append(Image.open(io.BytesIO(await pg.screenshot(type='png'))).convert('RGB'))
    await pic(); await pg.evaluate("()=>{const V=__THREE.Vector3;for(const E of __dmh.enemies)if(!E.dead)E.takeHit(1e9,E.pos.clone(),new V(0,0.3,-1).normalize(),false);__sim(6);}"); await pic(); await pg.evaluate("()=>__sim(18)"); await pic(); await pg.evaluate("()=>__sim(90)"); await pic()
    for n in (14, 14, 14, 14): await pg.evaluate("(n)=>{const P=__dmh.player;if(!window.__rl){window.__rl=1;P.slot.ammo=3;__sim(1,{reload:1});}__sim(n);}", n); await pic()
    await b.close(); s.shutdown(); return r
async def main():
    async with async_playwright() as p:
        a = await shots(p, A); c = await shots(p, B); S = Image.new('RGB', (W * 4 // 2, H * 4 // 2))
        for i in range(8):
            for j, L in enumerate((a, c)): S.paste(L[i].resize((W // 2, H // 2)), ((i % 4) * W // 2, ((i // 4) * 2 + j) * H // 2))
        S.save(OUT, quality=90)
asyncio.run(main())
