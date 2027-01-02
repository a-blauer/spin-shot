# nanpos.py DIST SECS KEYS.. : does any enemy's place or speed stop being a number while many die and come in? Who, when, out of what
import asyncio, sys, os, http.server, threading, functools, json
from playwright.async_api import async_playwright
D, SECS, KEYS = sys.argv[1], float(sys.argv[2]), sys.argv[3:]; N = int(os.environ.get('N', '12')); EV = int(os.environ.get('EV', '24'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def run(p, KEY):
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(900000); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
    r = await pg.evaluate("""async([key,secs,n,ev])=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();const nn=__levels().find(q=>q.key===key).n;for(let k=1;k<nn;k++)M.clearLevel(k);M.setLevelPick(nn);__beginRun();
      for(let q=0;q<900;q++){await new Promise(r=>setTimeout(r,100));const g=window.__dmh;if(q>12&&g&&g.descent&&g.descent.rule&&g.phase==='Round'&&g.descent.level&&(g.descent.level.key===key||g.descent.level.n===nn))break;}await new Promise(r=>setTimeout(r,2500));
      const G=__dmh,P=G.player,V=__THREE.Vector3;window.__dmhHold=true;P.god=true;G.godMode=true;if(G.descent.ls)G.descent.ls.t=480;const log=[],seen=new Set(),kinds={};let tot=0;const ok=(v)=>Number.isFinite(v.x)&&Number.isFinite(v.y)&&Number.isFinite(v.z),T=performance.now();
      const was=new Map(),SS=[],KK=[];for(let i=0;i<secs*60;i++){P.health=P.maxHealth;P.dead=P.downed=false;if(i%ev===ev-1){const L=G.enemies.filter(E=>!E.dead&&!E.isBoss);if(L.length>n+4){L.sort((x,y)=>x.pos.distanceToSquared(P.pos)-y.pos.distanceToSquared(P.pos));const k0=performance.now();for(const E of L.slice(0,n)){try{E.takeHit(1e9,E.pos.clone(),new V(0,1,0),false);}catch(e){if(log.length<20)log.push(['THROW in kill',String(e).slice(0,160),(e.stack||'').split('\\n').slice(1,7).map(s=>(s.trim().match(/at ([^ ]+)/)||[])[1]).join('<')]);}}KK.push(performance.now()-k0);}}
        const t0=performance.now();try{__sim(1,{});}catch(e){if(log.length<20)log.push(['THROW in step',String(e).slice(0,160),(e.stack||'').split('\\n').slice(1,7).map(s=>(s.trim().match(/at ([^ ]+)/)||[])[1]).join('<')]);}const ms=performance.now()-t0;SS.push(ms);
        for(const E of G.enemies){if(!seen.has(E)&&!(ok(E.pos)&&ok(E.vel||E.pos))){seen.add(E);tot++;const k=(E.def.name||E.def.creature||E.ckind||'?');kinds[k]=(kinds[k]||0)+1;if(log.length<20){const w=was.get(E);log.push([k,'step '+i,'age '+(E.age!==undefined?(+E.age).toFixed(2):E.t),'dead '+!!E.dead,'pos '+[E.pos.x,E.pos.y,E.pos.z].map(x=>Number.isFinite(x)?Math.round(x):'NaN').join(','),'vel '+(E.vel?[E.vel.x,E.vel.y,E.vel.z].map(x=>Number.isFinite(x)?Math.round(x):'NaN').join(','):'-'),'before '+JSON.stringify(w||null),'step took '+ms.toFixed(1)+' ms',Object.keys(E).filter(q=>typeof E[q]==='number'&&Number.isNaN(E[q])).join(' '),JSON.stringify(E.act||E.st||E.mode||null)]);}}
          if(!seen.has(E))was.set(E,{p:[Math.round(E.pos.x),+E.pos.y.toFixed(1),Math.round(E.pos.z)],v:E.vel?[Math.round(E.vel.x),Math.round(E.vel.y),Math.round(E.vel.z)]:0,g:E.grounded,k:E.knock&&[E.knock.x,E.knock.y,E.knock.z].map(x=>Math.round(x))});}
        if(i%60===0)await new Promise(r=>setTimeout(r,0));}
      return {tot,kinds,log,n:G.enemies.length,ms:SS.reduce((a,b)=>a+b,0)/SS.length,q:(S=>[0.5,0.9,0.99,1].map(k=>S[Math.min(S.length-1,Math.floor(k*S.length))]))(SS.slice().sort((a,b)=>a-b)),kk:(S=>[0.5,0.9,1].map(k=>S[Math.min(S.length-1,Math.floor(k*S.length))]||0))(KK.slice().sort((a,b)=>a-b))};}""", [KEY, SECS, N, EV]); await b.close(); s.shutdown()
    print(f"== {KEY}: not a number {r['tot']} {r['kinds']} | alive {r['n']} | step {r['ms']:.2f} ms (half under {r['q'][0]:.1f}, 90% {r['q'][1]:.1f}, 99% {r['q'][2]:.1f}, worst {r['q'][3]:.1f}), {N} deaths {r['kk'][0]:.1f} ms (90% {r['kk'][1]:.1f}, worst {r['kk'][2]:.1f}) | page errors {len(errs)} {sorted(set(errs))[:3]}", flush=True)
    for l in r['log'][:int(os.environ.get('SHOW', '8'))]: print('   ', ' | '.join(str(x) for x in l)[:600], flush=True)
async def main():
    async with async_playwright() as p:
        for k in KEYS:
            try: await run(p, k)
            except Exception as e: print(k, 'FAIL', str(e)[-400:], flush=True)
asyncio.run(main())
