# cold.py DIST OUTDIR KEY [W H] : a level exactly as a player first comes to it: a fresh page, nothing loaded ahead, through the board's own Play button and the loading screen. Pictures all round at the start, and every sort of creature that lives there, close up (NOTES 586)
import asyncio, sys, re, os, http.server, threading, functools, json
from playwright.async_api import async_playwright
D, OUT, KEY = sys.argv[1:4]; W = int(sys.argv[4]) if len(sys.argv) > 4 else 960; H = int(sys.argv[5]) if len(sys.argv) > 5 else 540
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
src = open('/home/claude/dmh-test/menus.py').read(); SAVE = re.search(r"SAVE='''(.*?)'''", src, re.S).group(1).replace('LVN', '25'); os.makedirs(OUT, exist_ok=True)
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(300000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:400], flush=True)); pg.on('console', lambda m: print('[c]', m.text[:300], flush=True) if m.type in ('error', 'warning') and not re.search('accounts|403|ERR_|GPU stall|GL Driver', m.text) else None)
        U = f'http://127.0.0.1:{s.server_address[1]}/index.html?test'; await pg.goto(U); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=300000); await pg.evaluate('()=>{' + SAVE + '}'); await pg.reload(); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=300000)
        n = await pg.evaluate("(k)=>{const M=__meta.Meta,L=__levels(),n=L.find(q=>q.key===k).n;M.setUnlockAll(false);for(let i=1;i<n;i++)M.clearLevel(i);for(const g of ['Copperhead','Saloon Six','Quarter Horse','Homesteader','Rustler','Iron Mule','Thresher','Sawbuck','Lawman','Intervention','Long Rider','Gusher','Sidewinders'])M.addGunKill(g,4e6);M.setLevelPick(n);return n;}", KEY)
        await pg.evaluate("()=>{document.getElementById('title').style.display='none';window.__curtain=true;window.__loaded=null;__openLobby();}"); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{const e=document.querySelector('#lbnext');if(e&&e.offsetParent)e.click();}"); await pg.wait_for_timeout(500); await pg.evaluate("()=>document.querySelector('#lbstart').click()")
        await pg.wait_for_function('!!window.__loaded', timeout=300000); await pg.wait_for_timeout(2500); print(KEY, n, 'loaded in', round(await pg.evaluate('__loaded.all') / 1000, 1), 's'); await pg.evaluate("()=>{window.__dmhHold=true;const g=__dmh;g.godMode=true;}")
        async def shot(nm): open(f'{OUT}/{nm}.jpg', 'wb').write(await pg.screenshot(type='jpeg', quality=88))
        for k in range(4):
            await pg.evaluate("(k)=>{const g=__dmh,P=g.player;if(k===0)window.__y0=P.yaw;P.yaw=window.__y0+k*Math.PI/2;P.pitch=-0.03;P.updateCamera(0.016);g.render();}", k); await pg.wait_for_timeout(200); await shot(f'{KEY}_{k}')
        # one of each creature of the level, in a row in front of you
        T = await pg.evaluate("""()=>{const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3,R=[...new Set(Object.values(D.roster||{}).flat().filter(i=>Number.isInteger(i)&&__DATA.enemies[i]))];P.yaw=window.__y0;P.pitch=-0.08;for(const E of g.enemies.slice())E.remove=true;const f=new V(-Math.sin(P.yaw),0,-Math.cos(P.yaw)),r=new V(-f.z,0,f.x),out=[];R.forEach((i,k)=>{const at=P.pos.clone().addScaledVector(f,620+(k%2)*260).addScaledVector(r,(k-(R.length-1)/2)*230);const E=g.spawnEnemy(i,at,false,-1,1,1,0,true);if(E){E.emerge=0;E.hold=true;}out.push((__DATA.enemies[i]||{}).name||i);});return out;}""")
        await pg.evaluate("()=>{__sim(20);const P=__dmh.player;P.yaw=window.__y0;P.pitch=-0.08;P.updateCamera(0.016);__dmh.render();}"); await pg.wait_for_timeout(300); await shot(f'{KEY}_who'); print('  ', T)
        if os.environ.get('JS'):   # a look of one's own: JS puts things there, then the picture <KEY>_x
            await pg.evaluate("(js)=>{const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3;document.getElementById('hud')&&(document.getElementById('hud').style.opacity=0);new Function('g','D','P','V',js)(g,D,P,V);g.render();}", os.environ['JS']); await pg.wait_for_timeout(300); await shot(f'{KEY}_x')
        print('   flat bodies:', await pg.evaluate("()=>{const g=__dmh,D=g.descent,out=[];for(const E of g.enemies)if(E.puppet&&!E.puppet.is3D)out.push(E.def&&E.def.name);const B=D.rule&&D.rule.boars;if(B)out.push(B.L.filter(q=>!q.body.is3D).length+' of '+B.L.length+' boars');return out;}"))
        await b.close()
    s.shutdown()
asyncio.run(main())
