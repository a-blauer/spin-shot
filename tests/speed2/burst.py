# crowd.py DIST KEY WARM SECS [JS] : a level as it is when the screen is full. WARM seconds are played quickly first (nothing drawn), then SECS seconds picture by picture as in the game: how long the step and the drawing take on the processor, calls, triangles; and where the time goes (Chrome's profiler). The card's own work is not in it (software drawing here)
# env W H (640x268), STUB=1: nothing is really drawn (the calls are made, the card does nothing), LST=seconds on the Last Stand's clock, DMG=times as strong, FOLK=, PROF=0
import asyncio, sys, os, json, http.server, threading, functools, collections
from playwright.async_api import async_playwright
D, KEY, WARM, SECS = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]); JS = sys.argv[5] if len(sys.argv) > 5 else ''; BOT = open('/home/claude/dmh-test/bot/bot.js').read(); W, H = int(os.environ.get('W', 640)), int(os.environ.get('H', 268)); LST = float(os.environ.get('LST', '480')); DMG = os.environ.get('DMG', '12')
STUB = """(()=>{for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','drawRangeElements'])WebGL2RenderingContext.prototype[n]=function(){};})()"""
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def tops(pr, n=42):
    N = {q['id']: q for q in pr['nodes']}; own = collections.Counter(); inc = collections.Counter(); par = {c: q['id'] for q in pr['nodes'] for c in q.get('children', [])}; tot = 0
    for i, dt in zip(pr['samples'], pr['timeDeltas']):
        f = N[i]['callFrame']; k = (f['functionName'] or '(anon)') + ':' + str(f['lineNumber'] + 1)
        if f['functionName'] == '(idle)': continue
        tot += dt; own[k] += dt; seen = set(); q = i
        while q:
            f = N[q]['callFrame']; k = (f['functionName'] or '(anon)') + ':' + str(f['lineNumber'] + 1)
            if k not in seen: inc[k] += dt; seen.add(k)
            q = par.get(q)
    return own, inc, tot
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc']); pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        if os.environ.get('STUB', '1') == '1': await pg.add_init_script(STUB)
        await pg.add_init_script("(()=>{let a=4711;window.__seed=(n)=>{a=(n*2654435761)|0;};Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};})()")
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
        await pg.evaluate("async(k)=>{for(const q of k)if(q)await __loadFolk(q)}", os.environ.get('FOLK', '').split(','))
        await pg.evaluate(BOT)
        r = await pg.evaluate("""async([key,warm,lst,dmg,js])=>{const M=__Meta;window.__dmhHold=true;__metaOff();M.setCreated&&M.setCreated();const n=__levels().find(q=>q.key===key).n;for(let k=1;k<n;k++)M.clearLevel(k);for(const G of ['Copperhead','Quarter Horse'])M.addGunKill(G,400000);for(const id of ['rate','reload','mag','crit','pierce','fire','shock']){try{M.giveMod(id);M.addSpores(4000);for(let i=0;i<3;i++)M.upgradeMod(id);for(const G of ['Copperhead','Quarter Horse'])M.toggleMod(G,id);}catch(e){}}
          const g=__dmh,Ds=g.descent,P=g.player;M.setLevelPick(n);__beginRun();await new Promise(r=>setTimeout(r,1500));const G=__dmh,D=G.descent,Q=G.player;__bot.reset();G.godMode=true;Q.god=true;G.tip=()=>{};window.__rr=G.render;G.render=()=>{};if(D.ls)D.ls.t=lst;G.step&&0;const dd=Q.dealDamage.bind(Q);Q.dealDamage=(E,a,...r)=>dd(E,a*dmg,...r);if(js)await (new (Object.getPrototypeOf(async()=>{}).constructor)('g','D','P',js))(G,D,Q);
          for(let i=0;i<warm*60;i++){if(i===180&&D.ls)D.ls.t=lst;Q.health=Q.maxHealth;Q.dead=Q.downed=false;__seed(i+7);__sim(1,__bot.input);}
          return {lvl:D.level&&D.level.name,ls:D.ls&&D.ls.t,alive:G.enemies.filter(E=>!E.dead).length,phase:G.phase};}""", [KEY, WARM, LST, float(DMG), JS]); print(json.dumps(r), flush=True)
        await pg.evaluate("""()=>{const G=__dmh,P=G.player,R=G.renderer;R.info.autoReset=false;window.calibLoop=function calibLoop(){const t=performance.now();let x=0;while(performance.now()-t<60)x+=Math.sqrt(x+1);window.__calT=t;return x;};window.__go=(secs)=>{const W=(window.__W=[]);const S=[],D=[],C=[],T=[],A=[],F=[],K0=G.kills||0;let k0=0;for(let i=0;i<secs*60;i++){P.health=P.maxHealth;P.dead=P.downed=false;const a=performance.now();if(%KN%>0&&i%%EV%===%EV%-1){const V=__THREE.Vector3,L=G.enemies.filter(E=>!E.dead&&!E.isBoss).sort((x,y)=>x.pos.distanceToSquared(P.pos)-y.pos.distanceToSquared(P.pos)).slice(0,%KN%);for(const E of L)E.takeHit(1e9,E.pos.clone(),new V(0,1,0),false);(window.__KF=window.__KF||[]).push([i,L.length,G.enemies.filter(E=>!E.dead).length]);}__sim(1,__bot.input);const b=performance.now();R.info.reset();__rr.call(G);const c=performance.now();S.push(b-a);D.push(c-b);W.push([a,b,c]);C.push(R.info.render.calls);T.push(R.info.render.triangles);if(i%30===0){A.push(G.enemies.filter(E=>!E.dead).length);F.push(G.enemies.length);}}const q=(L,p)=>{const s=L.slice().sort((x,y)=>x-y);return +s[Math.min(s.length-1,Math.floor(s.length*p))].toFixed(1);},av=(L)=>+(L.reduce((x,y)=>x+y,0)/L.length).toFixed(2);return {alive:av(A),bodies:av(F),step:[av(S),q(S,.95),q(S,1)],draw:[av(D),q(D,.95),q(D,1)],calls:av(C),tris:Math.round(av(T)),trisMax:Math.max(...T)};};}""".replace("%KN%",os.environ.get("KN","25")).replace("%EV%",os.environ.get("EV","90")))
        print('first', json.dumps(await pg.evaluate("__go(2)")), flush=True)
        if os.environ.get('PROF', '1') == '1':
            c = await pg.context.new_cdp_session(pg); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', {'interval': 250}); await c.send('Profiler.start'); await pg.evaluate('()=>{calibLoop()}'); print('measured', json.dumps(await pg.evaluate("(s)=>__go(s)", SECS)), flush=True); pr = (await c.send('Profiler.stop'))['profile']
            own, inc, tot = tops(pr); n = SECS * 60; WF, cT = await pg.evaluate('()=>[window.__W,window.__calT]')
            import bisect; Nn = {q['id']: q for q in pr['nodes']}; par = {c_: q['id'] for q in pr['nodes'] for c_ in q.get('children', [])}; t_ = pr['startTime']; TS = []
            for dt_ in pr['timeDeltas']: t_ += dt_; TS.append(t_)
            cal = [x for x, sid in zip(TS, pr['samples']) if 'calibLoop' in Nn[sid]['callFrame']['functionName']]; off = cal[0] - cT * 1000
            for part in (0, 1):
                slow = sorted(range(len(WF)), key=lambda i: -(WF[i][part + 1] - WF[i][part]))[:int(os.environ.get('SLOW', '6'))]; print(['STEP', 'DRAW'][part], 'slowest:')
                for i in slow:
                    a_, b_ = WF[i][part] * 1000 + off, WF[i][part + 1] * 1000 + off; C_ = collections.Counter(); O_ = collections.Counter()
                    for j in range(bisect.bisect_left(TS, a_), bisect.bisect_left(TS, b_)):
                        dt_ = pr['timeDeltas'][j + 1] if j + 1 < len(TS) else 250; q = pr['samples'][j]; f = Nn[q]['callFrame']; O_[(f['functionName'] or '(anon)') + ':' + str(f['lineNumber'] + 1)] += dt_; seen = set()
                        while q:
                            f = Nn[q]['callFrame']; k = (f['functionName'] or '(anon)') + ':' + str(f['lineNumber'] + 1)
                            if k not in seen: C_[k] += dt_; seen.add(k)
                            q = par.get(q)
                    print('  #%d %.1f ms: ' % (i, WF[i][part + 1] - WF[i][part]) + ', '.join('%s %.1f' % (k, v / 1000) for k, v in C_.most_common(26) if not any(z in k for z in ('(root)', 'evaluate', '__go', '(anon):1', '__sim', 'step:', 'render:318')))[:420] + ' || own ' + ', '.join('%s %.1f' % (k, v / 1000) for k, v in O_.most_common(5)))
            ST=[w[1]-w[0] for w in WF]; DR=[w[2]-w[1] for w in WF]; TT=[w[2]-w[0] for w in WF]; import statistics; md=statistics.median(TT); print('median whole %.1f ms, frames over 2x: %d of %d, over 3x: %d, worst %s' % (md, sum(t>2*md for t in TT), len(TT), sum(t>3*md for t in TT), ' '.join('#%d:%.0f' % (i, TT[i]) for i in sorted(range(len(TT)), key=lambda i: -TT[i])[:14]))); print('kills at', (await pg.evaluate('()=>window.__KF||[]'))[:12])
            print('per picture %.2f ms' % (tot / 1000 / n)); print('OWN ', ', '.join('%s %.2f' % (k, v / 1000 / n) for k, v in own.most_common(46))); print('WITH', ', '.join('%s %.2f' % (k, v / 1000 / n) for k, v in inc.most_common(120)))
            if os.environ.get('SAVE'): json.dump(pr, open(os.environ['SAVE'], 'w'))
        else: print('measured', json.dumps(await pg.evaluate("(s)=>__go(s)", SECS)), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
