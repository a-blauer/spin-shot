# killcost.py DIST KEY [RICH=1] : what one death costs the processor, and what of it: 12 die every 24 steps, 1500 steps; only what happens inside the blow is counted. Then the same for the step after it
import asyncio, sys, os, http.server, threading, functools, json, collections
from playwright.async_api import async_playwright
D, KEY = sys.argv[1], sys.argv[2]; RICH = os.environ.get('RICH', '1') == '1'; STEPS = int(os.environ.get('STEPS', '1500')); N = int(os.environ.get('N', '12'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']); pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200]))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
        print(await pg.evaluate("""async([key,rich])=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();const nn=__levels().find(q=>q.key===key).n;for(let k=1;k<nn;k++)M.clearLevel(k);
          if(rich){const W=__DATA.weapons;W.forEach((w,i)=>{try{M.addGunKill(w.name,i%3?300000:20000);M.addGun&&M.addGun(w.name);}catch(e){}});for(const c of ['gunner','mage','gunslinger','brawler','engineer','sniper','bomber'])M.addClsXp(c,20000);const S=M.state;for(const k of ['kills','heads','runs','lvClears'])S.stats[k]=90000;for(const id of ['rate','reload','mag','crit','pierce','fire','shock']){try{M.giveMod(id);M.addSpores(4000);for(let i=0;i<3;i++)M.upgradeMod(id);}catch(e){}}}
          M.setCls('sniper');M.setLevelPick(nn);__beginRun();for(let q=0;q<900;q++){await new Promise(r=>setTimeout(r,100));const g=window.__dmh;if(q>12&&g&&g.descent&&g.descent.rule&&g.phase==='Round'&&g.descent.level&&(g.descent.level.key===key||g.descent.level.n===nn))break;}await new Promise(r=>setTimeout(r,2500));window.__rafOff=1;const rd=__dmh.render.bind(__dmh);__dmh.render=()=>{};const A=__dmh.audio;A.init&&A.init();
          return __dmh.descent.level.name+', save '+(JSON.stringify(M.state).length/1024).toFixed(0)+' KB';}""", [KEY, RICH]))
        c = await pg.context.new_cdp_session(pg); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', {'interval': 100}); await c.send('Profiler.start')
        r = await pg.evaluate("""async([steps,n])=>{const G=__dmh,P=G.player,V=__THREE.Vector3;window.__dmhHold=true;P.god=true;G.godMode=true;if(G.descent.ls)G.descent.ls.t=480;let k=0;const T=[];
          function massKill(L){for(const E of L)E.takeHit(1e9,E.pos.clone(),new V(0,1,0),true);}
          function stepOne(){__sim(1,{});}
          for(let i=0;i<steps;i++){P.health=P.maxHealth;P.dead=P.downed=false;if(i%24===23){const L=G.enemies.filter(E=>!E.dead&&!E.isBoss);if(L.length>n+4){L.sort((x,y)=>x.pos.distanceToSquared(P.pos)-y.pos.distanceToSquared(P.pos));const t=performance.now();try{massKill(L.slice(0,n));}catch(e){}T.push(performance.now()-t);k+=n;}}stepOne();if(i%120===0)await new Promise(r=>setTimeout(r,0));}
          const S=T.slice().sort((a,b)=>a-b);return {k,mid:S[S.length>>1],p90:S[Math.floor(S.length*0.9)],max:S[S.length-1],n:T.length};}""", [STEPS, N]); pr = (await c.send('Profiler.stop'))['profile']; await b.close()
    s.shutdown(); nodes = {n['id']: n for n in pr['nodes']}; par = {}
    for n in pr['nodes']:
        for ch in n.get('children', []): par[ch] = n['id']
    def up(i):
        o = []
        while i is not None: o.append(nodes[i]['callFrame']['functionName'] or '(anon)' + ':' + str(nodes[i]['callFrame']['lineNumber'] + 1)); i = par.get(i)
        return o
    memo = {}; own, tot, own2, tot2 = (collections.Counter() for _ in range(4)); A = B = 0
    for sm, dt in zip(pr['samples'], pr['timeDeltas'][1:] + [0]):
        u = memo.get(sm) or memo.setdefault(sm, up(sm)); ms = dt / 1000
        if 'massKill' in u: A += ms; own[u[0]] += ms; [tot.update({x: ms}) for x in set(u[:u.index('massKill')])]
        elif 'stepOne' in u: B += ms; own2[u[0]] += ms; [tot2.update({x: ms}) for x in set(u[:u.index('stepOne')])]
    print(f"{KEY}: {r['k']} deaths; {N} at once: middle {r['mid']:.2f} ms, 90% {r['p90']:.2f}, worst {r['max']:.2f}; one death {A / max(1, r['k']) * 1000:.0f} us; a step {B / STEPS:.2f} ms"); f = lambda C, k, n=34: ', '.join(f'{x} {v / k * 1000:.0f}' for x, v in C.most_common(n))
    print('  a death (us), with all below it:', f(tot, max(1, r['k']))); print('  a death, its own:', f(own, max(1, r['k']))); print('  a step (us), with all below it:', f(tot2, STEPS, 50)); print('  a step, its own:', f(own2, STEPS, 40))
asyncio.run(main())
