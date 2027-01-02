# lootpic.py DIST OUT : loot of every kind lying before the player, then the cards when it is taken, and the badge of a gun's new level
import asyncio, sys, http.server, threading, functools
from playwright.async_api import async_playwright
D, OUT = sys.argv[1], sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 1280, 'height': 720}); pg.set_default_timeout(400000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300])); pg.on('console', lambda q: print('[c]', q.text[:200]) if q.type == 'error' and '403' not in q.text and 'ERR_' not in q.text else None)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
        print(await pg.evaluate("""async()=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();for(let k=1;k<26;k++)M.clearLevel(k);M.setLevelPick(26);window.__dmhHold=true;await __loadFolk('gob1');__beginRun();__sim(30);const g=__dmh,P=g.player,V=__THREE.Vector3;g.phaseTimer=99;g.pickSpawn=()=>null;for(const E of g.enemies)E.dead=E.remove=true;g.hud.helpT=99;P.god=true;const J=Object.keys(__jw.JEWEL),f=new V(-Math.sin(P.yaw),0,-Math.cos(P.yaw)),r=new V(Math.cos(P.yaw),0,-Math.sin(P.yaw));const L=[{kind:'jewel',it:{b:J[3],x:0},name:'A'},{kind:'jewel',it:{b:J[20],x:0},name:'B'},{kind:'mod',id:'fire',name:'Fire'},{kind:'cos',id:'hat:tophat',name:'Hat'},{kind:'shard',n:1,name:'Shard'},{kind:'xp',id:2,name:'XP'},{kind:'gun',id:'Buzzsaw',name:'Buzzsaw'}];L.forEach((l,i)=>g.pickups.spawn('Loot',P.pos.clone().addScaledVector(f,420).addScaledVector(r,(i-3)*105),l));P.pitch=-0.12;window.__L=L;return J[3]+' '+J[20];}"""))
        await pg.wait_for_timeout(1500); await pg.evaluate("()=>{const g=__dmh;__sim(20);g.render(0.016);g.render(0.016);}"); await pg.wait_for_timeout(300); await pg.screenshot(path=OUT + '_1.jpg', type='jpeg', quality=92)
        await pg.evaluate("()=>{const P=__dmh.player;for(const l of [__L[0],__L[3],__L[2]])__lootGrant(P,l);}"); await pg.wait_for_timeout(700); await pg.evaluate("()=>{const g=__dmh;__sim(4);g.render(0.016);g.hud.levelUp({key:'gCopperhead',name:'Copperhead',level:12,line:'+40% damage',col:'#f2bb3c',gun:true,src:g.gunThumb('Copperhead')});}"); await pg.wait_for_timeout(500); await pg.evaluate("()=>{const g=__dmh;__sim(30);g.render(0.016);for(let i=0;i<12;i++)g.hud.draw(g,0.05,'play');}"); await pg.wait_for_timeout(200); await pg.screenshot(path=OUT + '_2.jpg', type='jpeg', quality=92)
        await b.close()
    s.shutdown()
asyncio.run(main())
