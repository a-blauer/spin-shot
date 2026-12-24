# where the time goes: prof.py KEY RATE FROM_T SECS  (plays like jrun, profiles SECS of it from FROM_T; top self times by function)
import asyncio, sys, json, os, http.server, threading, functools, collections
from playwright.async_api import async_playwright
sys.argv_ = sys.argv; KEY, RATE, T0, DT = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]); PORT = 0
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
A = """async([key])=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent;g.godMode=true;D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);g.tip=()=>{};window.__acc=0;window.__tt=0;}"""
B = """async([rate,secs])=>{const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3,R=D.rule,A=D.A(),T=A.terrain;const end=window.__tt+secs;const t0=performance.now();let n=0;while(window.__tt<end&&!D.cleared){__sim(30,{});n+=30;window.__tt+=0.5;window.__acc+=rate*0.5;const L=g.enemies.filter(E=>!E.dead&&!E.burrowed).sort((a,b)=>a.pos.distanceTo(P.pos)-b.pos.distanceTo(P.pos));while(window.__acc>=1&&L.length){window.__acc-=1;const E=L.shift();if(E.isBoss){E.health-=E.maxHealth*0.03;}else E.takeHit(1e9,P.pos,new V(0,0,1),false);}window.__acc=Math.min(window.__acc,3);if(R.hv){const H=R.hv[Math.min(3,R.nf)];if(H.st===1&&H.t>5&&H.T.st===0)R.set(H.T,1,[0,0]);}const m=R.bot?R.bot():P.pos,t=window.__tt;for(let q=0;q<12;q++){const a=q*2.4+t*0.3,x=m.x+Math.cos(a)*(520+q*30),z=m.z+Math.sin(a)*(520+q*30),c=g.cellOf(x,z);if(g.navFree(c[0],c[1])&&g.navDist[c[1]*g.navW+c[0]]<1e8){P.pos.set(x,(T?T.H(x,z):0)+95,z);P.vel.set(0,0,0);break;}}}return [window.__tt,g.aliveCount(),((performance.now()-t0)/n).toFixed(2)];}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Q, directory='/tmp/fldist')); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=240000)
        await pg.evaluate(A, [KEY]); print('to', await pg.evaluate(B, [RATE, T0]), flush=True)
        c = await pg.context.new_cdp_session(pg); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', {'interval': 400}); await c.send('Profiler.start'); print('measured', await pg.evaluate(B, [RATE, DT]), flush=True); P = (await c.send('Profiler.stop'))['profile']
        N = {n['id']: n for n in P['nodes']}; dt = P['timeDeltas']; self_ = collections.Counter()
        for i, q in enumerate(P['samples']): self_[q] += dt[i] if i < len(dt) else 0
        par = {}; 
        for n in P['nodes']:
            for ch in n.get('children', []): par[ch] = n['id']
        F = collections.Counter(); I = collections.Counter(); tot = sum(self_.values())
        for q, t in self_.items():
            f = N[q]['callFrame']; nm = f"{f['functionName'] or '?'}:{f['lineNumber']}"; F[nm] += t; seen = set(); x = q
            while x is not None:
                f = N[x]['callFrame']; m = f"{f['functionName'] or '?'}:{f['lineNumber']}"
                if m not in seen: seen.add(m); I[m] += t
                x = par.get(x)
        print('SELF'); [print(f'{t/tot*100:5.1f}%', n) for n, t in F.most_common(24)]; print('WITH WHAT IT CALLS'); [print(f'{t/tot*100:5.1f}%', n) for n, t in I.most_common(46)]
        await b.close()
    s.shutdown()
asyncio.run(main())
