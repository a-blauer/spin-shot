# samebones.py DIST KEYS.. : every body's bones and its rows in the book, worked out by the new code and by the code as shipped, in the same moment: are they the same
import asyncio, sys, http.server, threading, functools
from playwright.async_api import async_playwright
D, KEYS = sys.argv[1], sys.argv[2:]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def run(p, KEY):
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
    await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000); await pg.add_script_tag(path='/tmp/perf/old/old.js')
    r = await pg.evaluate("""async(key)=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();const n=__levels().find(q=>q.key===key).n;for(let k=1;k<n;k++)M.clearLevel(k);M.setLevelPick(n);__beginRun();
      for(let q=0;q<900;q++){await new Promise(r=>setTimeout(r,100));const g=window.__dmh;if(q>12&&g&&g.descent&&g.descent.rule&&g.phase==='Round'&&g.descent.level&&(g.descent.level.key===key||g.descent.level.n===n))break;}await new Promise(r=>setTimeout(r,2500));
      const G=__dmh,P=G.player,V=__THREE.Vector3;window.__dmhHold=true;P.god=true;G.godMode=true;const stat={},bad=[];let n0=0,nGo=0,worst=0,worstB=0;
      const look=(i)=>{for(const E of [...G.enemies,...(G.corpses||[])]){const B=E.puppet;if(!B||!B.gait||!B.feet||!B.gait.S||!B.gait.P||!B.gait.P.length||!B.gait.same)continue;const g=B.gait;if(!g.F)g.bones(1e6);if(!g.F)continue;__old.FOLK.set(B.creature,g.F);const o=__old.gaitFor(B);const keep={M:null};for(const k of Object.keys(g))if(!['M','v_','sp_','key','keyG'].includes(k))o[k]=g[k];o.M=null;o.v_=null;o.sp_=null;o.key=-1;
          g.key=-1;g.hold=false;const fr=2e6+i;const A=g.bones(fr).map(m=>Array.from(m.elements));const wA=new Float32Array(23*12),wB=new Float32Array(23*12),root=new __THREE.Matrix4().compose(new V(310,-20,77),new __THREE.Quaternion().setFromEuler(new __THREE.Euler(0.2,1.3,-0.3)),new V(1.3,1.3,1.3));g.write(wA,0,root);
          B.gait=o;const C=o.bones(fr).map(m=>Array.from(m.elements));__old.folkFrame(fr);o.key=-1;o.write(wB,0,root);B.gait=g;
          let d=0;for(let m=0;m<A.length;m++)for(let e=0;e<16;e++){const q=Math.abs(A[m][e]-C[m][e]);if(!(q<=d))d=q;}let w=0;for(let e=0;e<wA.length;e++){const q=Math.abs(wA[e]-wB[e]);if(!(q<=w))w=q;}
          const c=B.creature;stat[c]=stat[c]||[0,0,0,0];stat[c][0]++;if(B.go){stat[c][1]++;nGo++;}stat[c][2]=Math.max(stat[c][2],d);stat[c][3]=Math.max(stat[c][3],w);if(!(d<1e-2)||!(w<1e-2))bad.length<6&&bad.push([c,!!B.go,d,w,g.stn||'','new',Array.from(wA).map((x,i)=>Number.isNaN(x)?i:-1).filter(i=>i>=0).slice(0,14).join(' '),'old',Array.from(wB).map((x,i)=>Number.isNaN(x)?i:-1).filter(i=>i>=0).slice(0,14).join(' '),B.parts.map(P=>P.role+(P.fly?'F':'')+(P.visible?'':'-')).join(' '),JSON.stringify(g.F.spread||{})]);n0++;worst=Math.max(worst,d);worstB=Math.max(worstB,w);}};
      for(let i=0;i<46;i++)G.spawnOne();
      for(let i=0;i<60*16;i++){P.health=P.maxHealth;P.dead=P.downed=false;if(i%50===49){const L=G.enemies.filter(E=>!E.dead&&!E.isBoss);for(let k=0;k<7&&L.length;k++){const E=L.splice(Math.floor(Math.random()*L.length),1)[0];E.takeHit(1e9,E.pos.clone(),new V(Math.random()-0.5,1,0).normalize(),false);}for(let k=0;k<7;k++)G.spawnOne();}__sim(1,{});if(i%9===8)look(i);}
      if(!n0){const B=G.enemies[0]&&G.enemies[0].puppet;bad.push(['none',JSON.stringify(G.descent.level||{}).slice(0,160),G.enemies.length,G.phase,B&&Object.keys(B).length,B&&B.creature,B&&!!B.gait,B&&!!B.feet,B&&B.gait&&!!B.gait.same,B&&B.gait&&!!B.gait.P,B&&B.gait&&B.gait.P&&B.gait.P.length]);}return {n0,nGo,worst,worstB,stat,bad};}""", KEY); await b.close(); s.shutdown()
    print(KEY, 'bodies', r['n0'], 'falling', r['nGo'], 'worst bone', round(r['worst'], 6), 'worst row', round(r['worstB'], 6)); print('   ', '  '.join(f"{k} {v[0]}/{v[1]} {v[2]:.5f} {v[3]:.5f}" for k, v in r['stat'].items())[:900])
    if r['bad']: print('   BAD', r['bad'])
async def main():
    async with async_playwright() as p:
        for k in KEYS:
            try: await run(p, k)
            except Exception as e: print(k, 'FAIL', str(e)[-400:])
asyncio.run(main())
