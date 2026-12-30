# simprof.py DIST KEY SECS : the horde of a level as it comes, somebody shooting it at 3.5 a second; how long a step of the game takes, and where the time goes (Chrome's own profiler)
import asyncio, sys, json, http.server, threading, functools, collections
from playwright.async_api import async_playwright
D, KEY, SECS = sys.argv[1], sys.argv[2], float(sys.argv[3])
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
        await pg.evaluate("async()=>{for(const q of ['gob1'])await __loadFolk(q)}")
        await pg.evaluate("""async(key)=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player;__diffTest&&__diffTest.setDifficulty(0);g.godMode=true;P.god=true;D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);g.tip=()=>{};window.__rr=g.render;g.render=()=>{};window.__acc=0;
          window.__go=(s)=>{const T=[];const V=__THREE.Vector3;for(let i=0;i<s*60;i++){P.health=P.maxHealth;const t=performance.now();__sim(1,{});T.push(performance.now()-t);if(i%6===0){__acc=Math.min(3,__acc+0.35);const L=g.enemies.filter(E=>!E.dead&&!(E.emerge>0.3)&&!E.isBoss).sort((a,b)=>a.pos.distanceTo(P.pos)-b.pos.distanceTo(P.pos));while(__acc>=1&&L.length){__acc-=1;L.shift().takeHit(1e9,P.pos,new V(0,0,1),false);}}}T.sort((a,b)=>a-b);return [g.enemies.filter(E=>!E.dead).length,+(T.reduce((a,b)=>a+b,0)/T.length).toFixed(2),+T[Math.floor(T.length*0.95)].toFixed(1)];};}""", KEY)
        for _ in range(int(SECS // 15)): print(await pg.evaluate("__go(15)"), flush=True)
        c = await pg.context.new_cdp_session(pg); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', {'interval': 400}); await c.send('Profiler.start'); print('measured', await pg.evaluate("__go(8)")); pr = (await c.send('Profiler.stop'))['profile']
        N = {n['id']: n for n in pr['nodes']}; self_ = collections.Counter(); 
        for i, dt in zip(pr['samples'], pr['timeDeltas']): f = N[i]['callFrame']; self_[(f['functionName'] or '(anon)') + ':' + str(f['lineNumber'] + 1)] += dt
        tot = sum(self_.values()); par = {}
        for n in pr['nodes']:
            for q in n.get('children', []): par[q] = n['id']
        incl = collections.Counter()
        for i, dt in zip(pr['samples'], pr['timeDeltas']):
            seen = set(); q = i
            while q:
                f = N[q]['callFrame']; k = (f['functionName'] or '(anon)') + ':' + str(f['lineNumber'] + 1)
                if k not in seen: incl[k] += dt; seen.add(k)
                q = par.get(q)
        print('own time:', ', '.join(f'{k} {v / tot * 100:.1f}%' for k, v in self_.most_common(26))); print('with what it calls:', ', '.join(f'{k} {v / tot * 100:.1f}%' for k, v in incl.most_common(44)))
        await b.close()
    s.shutdown()
asyncio.run(main())
