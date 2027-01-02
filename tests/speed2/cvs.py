# cvs.py DIST KEY SECS : (NOTES 615) which calls of the display's canvas (HUD) hold a picture up: every call that takes more than MIN ms, with who made it; guns start at level 1, so that they level up while the enemies die. env MIN=2 SKIN=1 (guns with skins)
import asyncio, sys, os, re, json, http.server, threading, functools, collections
from playwright.async_api import async_playwright
D, KEY, SECS = sys.argv[1], sys.argv[2], float(sys.argv[3]); MIN = float(os.environ.get('MIN', '2'))
src = open('/tmp/perf/hitch.py').read(); STUB = re.search(r'STUB = """(.*?)"""', src, re.S).group(1); WAIT = re.search(r'await pg\.wait_for_function\("(\(\(\)=>\{const g=window\.__dmh,c=.*?)", timeout', src, re.S).group(1)
HOOK = """(()=>{const P=CanvasRenderingContext2D.prototype;window.__cv=[];window.__cvOn=false;window.__cvN={};for(const n of Object.getOwnPropertyNames(P)){const d=Object.getOwnPropertyDescriptor(P,n);if(!d||typeof d.value!=='function')continue;const o=d.value;P[n]=function(...a){if(!window.__cvOn)return o.apply(this,a);const t=performance.now(),r=o.apply(this,a),e=performance.now()-t;if(e>__MIN)window.__cv.push([Math.round(t),n,+e.toFixed(1),new Error().stack.split('\\n').slice(2,6).map(s=>(s.trim().match(/at ([^ ]+)/)||[])[1]).join('<'),a.map(x=>typeof x==='string'?x.slice(0,40):typeof x==='number'?Math.round(x):x&&x.constructor?x.constructor.name+(x.width?' '+x.width+'x'+x.height:''):'').join(' ').slice(0,120)]);return r;};}
 const DU=HTMLCanvasElement.prototype.toDataURL;HTMLCanvasElement.prototype.toDataURL=function(...a){const t=performance.now(),r=DU.apply(this,a),e=performance.now()-t;if(window.__cvOn)window.__cv.push([Math.round(t),'toDataURL',+e.toFixed(1),new Error().stack.split('\\n').slice(2,8).map(s=>(s.trim().match(/at ([^ ]+)/)||[])[1]).join('<'),this.width+'x'+this.height]);return r;};})()""".replace('__MIN', str(MIN))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 1280, 'height': 720}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        await pg.add_init_script(STUB); await pg.add_init_script(HOOK); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000); await pg.wait_for_timeout(int(os.environ.get('TOWN', '1500')))
        await pg.evaluate("""([key,skin])=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();const n=__levels().find(q=>q.key===key).n;for(let k=1;k<n;k++)M.clearLevel(k);if(skin){for(const G of ['Copperhead','Quarter Horse'])try{M.setGunSkin(G,skin);}catch(e){window.__se=String(e);}}M.setLevelPick(n);__beginRun();}""", [KEY, os.environ.get('SKIN', '')])
        await pg.wait_for_function(WAIT, timeout=300000); await pg.wait_for_timeout(100)
        await pg.evaluate("""()=>{const G=__dmh,P=G.player,V=__THREE.Vector3;P.god=G.godMode=true;window.__cvOn=true;window.__rec=true;window.__lv=0;const H=G.hud,lu=H.levelUp.bind(H);H.levelUp=(o)=>{const t=performance.now();const r=lu(o);window.__lv++;return r;};const gt=G.gunThumb;G.gunThumb=(n)=>{const t=performance.now(),r=gt(n),e=performance.now()-t;if(e>1)window.__cv.push([Math.round(t),'gunThumb',+e.toFixed(1),n,String(r).length+' chars']);return r;};
          setInterval(()=>{P.health=P.maxHealth;P.dead=P.downed=false;const L=G.enemies.filter(E=>!E.dead&&!E.isBoss);L.sort((x,y)=>x.pos.distanceToSquared(P.pos)-y.pos.distanceToSquared(P.pos));for(const E of L.slice(0,8)){const W=P.weapon||P.gun;E.takeHit(1e9,E.pos.clone(),new V(0,1,0),false,W);try{const n=P.cur&&P.cur.def&&P.cur.def.name||'Copperhead';__Meta.addGunKill(n,60);}catch(e){}}},400);}""")
        await pg.wait_for_timeout(int(SECS * 1000)); R = await pg.evaluate("()=>({cv:window.__cv,lv:window.__lv,fr:window.__fr.map(a=>a[1]-a[0]),se:window.__se||''})"); fr = sorted(R['fr']); print('pictures', len(fr), 'middle %.1f 99%% %.1f worst %.1f' % (fr[len(fr) // 2], fr[int(len(fr) * .99)], fr[-1]), 'level-ups', R['lv'], R['se'])
        C = collections.defaultdict(list)
        for t, n, e, st, a in R['cv']: C[(n, st)].append((e, a))
        for (n, st), L in sorted(C.items(), key=lambda x: -max(q[0] for q in x[1]))[:22]: print('  %-12s x%-4d worst %6.1f ms, together %7.1f  %s | %s' % (n, len(L), max(q[0] for q in L), sum(q[0] for q in L), st[:130], max(L)[1]))
        await b.close()
    s.shutdown()
asyncio.run(main())
