# nanwho.py DIST KEY KIND : where in the code the place of a KIND stops being a number: a trap on its height
import asyncio, sys, os, http.server, threading, functools, json
from playwright.async_api import async_playwright
D, KEY, KIND = sys.argv[1:4]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200]))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
        r = await pg.evaluate("""async([key,kind])=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();const nn=__levels().find(q=>q.key===key).n;for(let k=1;k<nn;k++)M.clearLevel(k);M.setLevelPick(nn);__beginRun();
          for(let q=0;q<900;q++){await new Promise(r=>setTimeout(r,100));const g=window.__dmh;if(q>12&&g&&g.descent&&g.descent.rule&&g.phase==='Round'&&g.descent.level&&(g.descent.level.key===key||g.descent.level.n===nn))break;}await new Promise(r=>setTimeout(r,1500));
          const G=__dmh,P=G.player,V=__THREE.Vector3;window.__dmhHold=true;P.god=true;G.godMode=true;const log=[];const st=()=>new Error().stack.split('\\n').slice(3,14).map(s=>(s.trim().match(/at ([^ ]+ [^ ]*)/)||[])[1]).join(' < ');
          const sp=G.spawnEnemy.bind(G);G.spawnEnemy=(def,loc,...r)=>{const bad=!Number.isFinite(loc.y);const E=sp(def,loc,...r);if(E&&E.def&&E.def.name===kind&&log.length<6){if(bad)log.push(['loc is bad already',[loc.x,loc.y,loc.z].map(Math.round).join(','),st()]);else if(!Number.isFinite(E.pos.y))log.push(['bad after the constructor',JSON.stringify(loc),Object.keys(E).filter(q=>typeof E[q]==='number'&&Number.isNaN(E[q])).join(' '),st()]);else{let y=E.pos.y;Object.defineProperty(E.pos,'y',{get(){return y;},set(v){if(!Number.isFinite(v)&&Number.isFinite(y)&&log.length<6)log.push(['set later, from '+y+' at '+[E.pos.x,E.pos.z].map(Math.round).join(','),st()]);y=v;},configurable:true});}}return E;};
          const type=(D=>{const i=window.__DATA.enemies.findIndex(e=>e.name===kind);return i;})();for(let k=0;k<30;k++)G.spawnOne();for(let i=0;i<600&&log.length<6;i++){P.health=P.maxHealth;P.dead=P.downed=false;if(i%24===23){const L=G.enemies.filter(E=>!E.dead&&!E.isBoss).slice(0,10);for(const E of L){try{E.takeHit(1e9,E.pos.clone(),new V(0,1,0),false);}catch(e){}}}try{__sim(1,{});}catch(e){}}return log;}""", [KEY, KIND]); await b.close(); s.shutdown()
        for l in r: print(' | '.join(str(x) for x in l)[:1500]); print()
asyncio.run(main())
