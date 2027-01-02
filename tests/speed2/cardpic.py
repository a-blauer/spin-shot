# cardpic.py DIST OUT : the cards of a ring, clothes and a mod, close up; how long a loot picture takes to come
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
        print(await pg.evaluate("""async()=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();for(let k=1;k<26;k++)M.clearLevel(k);M.setLevelPick(26);window.__dmhHold=true;await __loadFolk('gob1');__beginRun();__sim(30);const g=__dmh,P=g.player;g.render=()=>{};g.pickSpawn=()=>null;for(const E of g.enemies)E.dead=E.remove=true;const J=Object.keys(__jw.JEWEL);window.__J=J;const out=[];for(const l of [{kind:'mod',id:'fire'},{kind:'jewel',it:{b:J[3],x:0}},{kind:'shard',n:1}]){g.pickups.spawn('Loot',P.pos.clone(),l);const K=g.pickups.list?g.pickups.list[g.pickups.list.length-1]:null,m=K&&K.icon&&K.icon.material&&K.icon.material.map;const t=performance.now();let n=0;while(m&&!(m.image&&(m.image.width||m.image.naturalWidth))&&n++<400)await new Promise(r=>setTimeout(r,10));out.push(l.kind+' '+(m?(performance.now()-t).toFixed(0)+' ms, '+(m.image&&m.image.constructor.name)+' '+(m.image&&m.image.width):'no map'));}return out.join('; ');}"""))
        await pg.evaluate("()=>{const P=__dmh.player;__dmh.pickups.clear&&__dmh.pickups.clear();for(const l of [{kind:'jewel',it:{b:__J[3],x:0},name:'Ring'},{kind:'cos',id:'hat:tophat',name:'Top Hat'},{kind:'mod',id:'ice',name:'Frost'}])__lootGrant(P,l);}"); await pg.wait_for_timeout(900); await pg.screenshot(path=OUT + '_a.jpg', type='jpeg', quality=94, clip={'x': 940, 'y': 120, 'width': 340, 'height': 420})
        await pg.evaluate("()=>{document.getElementById('lootpop').innerHTML='';const P=__dmh.player;P.jewelXp&&P.jewelXp(4000);}"); await pg.wait_for_timeout(700); await pg.screenshot(path=OUT + '_b.jpg', type='jpeg', quality=94, clip={'x': 940, 'y': 120, 'width': 340, 'height': 420})
        await b.close()
    s.shutdown()
asyncio.run(main())
