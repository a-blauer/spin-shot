# latecls.py DIST KEY CLASS "ability,ability|f" : programs that are made only when a class's abilities are first used (should be 0) and how long the first use takes
import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """([key,cls,sp])=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player;g.godMode=true;P.setClass(cls);window.__diffTest&&__diffTest.setDifficulty(0);D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);const R=__renderer;P.setClass(cls);for(let k=0;k<40;k++)__sim(1,()=>({}));g.render();__sim(2,()=>({}));g.render();const keys=()=>new Set(R.info.programs.map(p=>p.cacheKey));const a=keys(),names=(s)=>R.info.programs.filter(p=>!s.has(p.cacheKey)).map(p=>{const u=p.getUniforms(),k=(u.seq||[]).map(q=>q.id).join(' '),id=String(p.cacheKey).split(',').slice(0,2).join(',')+',';const tw=R.info.programs.filter(q=>q!==p&&s.has(q.cacheKey)&&String(q.cacheKey).startsWith(id)).map(q=>String(q.cacheKey).split(',').slice(2).join(','))[0];return [k.slice(0,220),String(p.cacheKey).split(',').slice(2).join(','),'twin: '+(tw||'none')];});const out={before:a.size,steps:[]};const kinds=(D.beats&&g.map&&g.map.enemies)||[0];const p=P.pos.clone();p.z+=P.yaw>1?500:-500;const E=g.spawnEnemy(kinds[0],p,false,-1,1,1,0,true);E.maxHealth=E.health=1e6;E.emerge=0;__sim(4,()=>({}));g.render();const b=keys();out.withEnemy=b.size;
for(const s of sp.split(',')){const t0=performance.now();if(s==='f'){P.abilityCd=0;P.useAbility();}else{P.spells.add(s,0);P.spells.cd[s]=0;P.spells.cast(0);}const t1=performance.now();let mx=0;const was=keys();for(let k=0;k<100;k++){const q=performance.now();__sim(1,()=>({}));mx=Math.max(mx,performance.now()-q);if(k%5===0)g.render();}out.steps.push([s,'cast ms '+(t1-t0).toFixed(1),'slowest step '+mx.toFixed(1),names(was)]);}return out;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=sys.argv[1])); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 320, 'height': 160}); pg.set_default_timeout(400000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        print(json.dumps(await pg.evaluate(JS, sys.argv[2:5]), indent=1)[:9000]); await b.close()
asyncio.run(main())
