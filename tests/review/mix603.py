# mix603.py DIST LEVEL SECS : (NOTES 603) who is out at once: the most flyers, all of them, elites big and small; and what the horde is worth (spores, mods) per kill. God mode; every enemy older than LIFE s is killed, so that new ones come
import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
D, N, SECS = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = '''async([n,secs])=>{window.__dmhHold=true;const g=__dmh,D=g.descent,M=__meta.Meta;for(let k=1;k<n;k++)M.clearLevel(k);__metaOff();M.setLevelPick(n);__beginRun();g.godMode=true;g.render=()=>{};g.tip=()=>{};const P=g.player;P.receiveDamage=()=>0;const S=[];const seen=new Map();const T={n:0,el:0,big:0,small:0,fly:0,hvy:0};const BIG=['Bloater','Burrower','Shield','Brute'];const out={fly:0,alive:0,elMax:0,bigMax:0,flyAvg:0,aliveAvg:0,k:0};
 const t0=g.time;let nx=0;while(g.time-t0<secs){__sim(6,{});for(const E of g.enemies){if(E.dead||E.isBoss||E.champion)continue;if(!seen.has(E)){seen.set(E,g.time);T.n++;const b=BIG.includes(E.ai);if(b)T.hvy++;if(E.ai==='Flyer')T.fly++;if(E.elite){T.el++;if(b)T.big++;else T.small++;}}else if(g.time-seen.get(E)>LIFE&&Math.random()<0.03){E.kill?E.kill(P,false):E.takeHit(1e9,E.pos,{x:0,y:1,z:0},false);}}
  const A=g.enemies.filter(E=>!E.dead&&!E.isBoss);const f=A.filter(E=>E.ai==='Flyer').length,e=A.filter(E=>E.elite).length,b=A.filter(E=>E.elite&&BIG.includes(E.ai)).length;out.fly=Math.max(out.fly,f);out.alive=Math.max(out.alive,A.length);out.elMax=Math.max(out.elMax,e);out.bigMax=Math.max(out.bigMax,b);out.flyAvg+=f;out.aliveAvg+=A.length;out.k++;}
 out.flyAvg=+(out.flyAvg/out.k).toFixed(1);out.aliveAvg=Math.round(out.aliveAvg/out.k);delete out.k;const pct=(x)=>+(100*x/T.n).toFixed(1);return {level:n,out,spawned:T.n,elites:pct(T.el)+'%',big:pct(T.big)+'%',small:pct(T.small)+'%',flyers:pct(T.fly)+'%',heavy:pct(T.hvy)+'%',ls:D.ls?[+D.ls.t.toFixed(0),D.depth]:null,roster:['s','m','h'].map(k=>(D.roster[k]||[]).map(i=>__DATA.enemies[i].name+':'+__DATA.enemies[i].ai).join(','))};}'''
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio']); pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(560000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__meta)', timeout=240000)
        print(json.dumps(await pg.evaluate(JS.replace('LIFE', sys.argv[4] if len(sys.argv) > 4 else '9'), [N, SECS]))); await b.close()
    s.shutdown()
asyncio.run(main())
