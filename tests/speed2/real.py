# hitch.py DIST KEY SECS : (NOTES 613) a level in the game's own loop, as a player has it (loading screen and all), while N of the horde die every EV ms and as many come in again. Which pictures take long, what they are busy with,
# and what goes to the card in the middle of the fight: programs made, buffers made anew, textures. The card's own work is left out (nothing is drawn).
# env N=12 EV=400 LST=480 MODS=1 SLOW=14 MS=sampling interval (us)
import asyncio, sys, os, json, http.server, threading, functools, collections, bisect, statistics
from playwright.async_api import async_playwright
D, KEY, SECS = sys.argv[1], sys.argv[2], float(sys.argv[3]); N = int(os.environ.get('N', '12')); EV = int(os.environ.get('EV', '400')); LST = os.environ.get('LST', '480')
STUB = """window.__curtain=true;(()=>{const P=WebGL2RenderingContext.prototype;for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','drawRangeElements'])P[n]=function(){};
 const G=(window.__gl=[]);window.__glOn=false;const st=()=>new Error().stack.split('\\n').slice(3,11).map(s=>(s.trim().match(/at ([^ ]+)/)||[])[1]).join('<');
 const sz=(a)=>typeof a==='number'?a:a&&a.byteLength||0;
 const w=(n,f)=>{const o=P[n];P[n]=function(...a){if(!window.__glOn)return o.apply(this,a);const t=performance.now(),r=o.apply(this,a),d=performance.now()-t,s=f(a);if(s!==null)G.push([t,n,s,+d.toFixed(2),st()]);return r;};};
 w('bufferData',(a)=>{const s=sz(a[1]);return s>60000?s:null;});w('bufferSubData',(a)=>{const s=a.length>4?(a[4]||0)*4:sz(a[2]);return s>400000?s:null;});w('texImage2D',(a)=>a.length>6?a[3]*a[4]:0);w('texSubImage2D',(a)=>a.length>7?a[4]*a[5]>30000?a[4]*a[5]:null:0);w('texStorage2D',(a)=>a[3]*a[4]);w('texImage3D',(a)=>0);w('texStorage3D',(a)=>0);w('generateMipmap',()=>0);w('linkProgram',()=>0);w('getProgramParameter',(a)=>null);
 window.__fr=[];const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=(f)=>raf((t)=>{const a=performance.now();f(t);const b=performance.now();if(window.__rec)window.__fr.push([a,b]);});
 window.__calib=function calibLoop(){const t=performance.now();let x=0;while(performance.now()-t<60)x+=Math.sqrt(x+1);window.__calT=t;return x;};})()"""
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 1000, 'height': 520}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        await pg.add_init_script(STUB); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
        await pg.evaluate("""async([key,lst])=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();const n=__levels().find(q=>q.key===key).n;for(let k=1;k<n;k++)M.clearLevel(k);for(const G of ['Copperhead','Quarter Horse'])M.addGunKill(G,900);for(const b of (window.__jw?Object.keys(__jw.JEWEL).slice(3,9):[]))try{M.addJewel({b,x:0});}catch(e){}for(const id of ['rate','reload','mag','crit','pierce','fire','shock']){try{M.giveMod(id);M.addSpores(4000);for(let i=0;i<3;i++)M.upgradeMod(id);for(const G of ['Copperhead','Quarter Horse'])M.toggleMod(G,id);}catch(e){}}M.setLevelPick(n);__beginRun();}""", [KEY, LST])
        await pg.wait_for_function("(()=>{const g=window.__dmh,c=document.getElementById('curtain');return !!(g&&g.descent&&g.descent.rule&&g.phase==='Round'&&!(c&&c.style.display==='block'&&!c.classList.contains('off')));})()", timeout=300000); await pg.wait_for_timeout(2500)
        await pg.evaluate(open('/tmp/perf/bot_way.js').read())
        print('in', await pg.evaluate("""([n,ev,lst,dmx])=>{const G=__dmh,P=G.player,D=G.descent;G.godMode=false;window.__k=0;window.__ksum=[[0,0]];window.__al=[];__bot.reset();let i=0;const st=G.step.bind(G);G.step=(dt,In)=>{if(!window.__dx&&G.enemies.length){const pr=Object.getPrototypeOf(G.enemies.find(e=>!e.isBoss)||G.enemies[0]);if(pr.takeHit){const th=pr.takeHit;pr.takeHit=function(d,...r){return th.call(this,d*dmx,...r);};window.__dx=1;}}let q={};try{q=__bot.input(i++);}catch(e){window.__be=String(e);}return st(dt,Object.assign({},In,q));};
          const pd=G.playerDied;G.playerDied=()=>{P.dead=P.downed=false;P.health=P.maxHealth;G.vm.hidden=false;};setInterval(()=>{if(P.health<P.maxHealth*0.5)P.health=P.maxHealth;if(P.dead||P.downed){P.dead=P.downed=false;G.vm.hidden=false;}window.__al.push(G.enemies.filter(E=>!E.dead).length);window.__k=G.hordeK|0;},400);return (D.level&&D.level.name)+' '+(window.__be||'');}""", [N, EV, float(LST), float(os.environ.get('DMX', '12'))]), flush=True)
        await pg.wait_for_timeout(4000)
        c = await pg.context.new_cdp_session(pg); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', {'interval': int(os.environ.get('MS', '400'))}); await c.send('Profiler.start'); await pg.evaluate("()=>{__calib();window.__rec=true;window.__glOn=true;window.__p0=(__dmh.renderer.info.programs||[]).length;}")
        await pg.wait_for_timeout(int(SECS * 1000)); R = await pg.evaluate("()=>{window.__rec=false;window.__glOn=false;window.__k=__dmh.hordeK|0;return {lv:[__Meta.gunLevel('Copperhead'),__Meta.gunLevel('Quarter Horse')],be:window.__be||'',fr:window.__fr,cal:window.__calT,gl:window.__gl,k:window.__k,al:window.__al.slice(-30),ks:window.__ksum,p0:window.__p0,p1:(__dmh.renderer.info.programs||[]).length};}"); pr = (await c.send('Profiler.stop'))['profile']
        print('guns at level', R['lv'], R['be'][:200]); F = R['fr']; du = [b_ - a_ for a_, b_ in F]; md = statistics.median(du); gaps = [F[i + 1][0] - F[i][0] for i in range(len(F) - 1)]; print('pictures', len(F), 'middle %.1f ms' % md, '95%% %.1f' % sorted(du)[int(len(du) * 0.95)], '99%% %.1f' % sorted(du)[int(len(du) * 0.99)], 'worst %.1f' % max(du), '| over 16 ms:', sum(d > 16 for d in du), '| gaps over 40 ms:', sum(g > 40 for g in gaps), '| killed', R['k'], 'alive', R['al'][-6:], '| programs', R['p0'], '->', R['p1'], '| mass kill ms: middle %.1f worst %.1f' % (statistics.median([q[1] for q in R['ks']]), max(q[1] for q in R['ks'])))
        Nn = {q['id']: q for q in pr['nodes']}; par = {c_: q['id'] for q in pr['nodes'] for c_ in q.get('children', [])}; t_ = pr['startTime']; TS = []
        for dt_ in pr['timeDeltas']: t_ += dt_; TS.append(t_)
        cal = [x for x, sid in zip(TS, pr['samples']) if 'calibLoop' in Nn[sid]['callFrame']['functionName']]; off = cal[0] - R['cal'] * 1000; nm = lambda f: (f['functionName'] or '(anon)') + ':' + str(f['lineNumber'] + 1)
        def busy(a, b, k=22):
            C_, O_ = collections.Counter(), collections.Counter()
            for j in range(bisect.bisect_left(TS, a * 1000 + off), bisect.bisect_left(TS, b * 1000 + off)):
                dt_ = pr['timeDeltas'][j + 1] if j + 1 < len(TS) else 400; q = pr['samples'][j]; O_[nm(Nn[q]['callFrame'])] += dt_; seen = set()
                while q:
                    f = nm(Nn[q]['callFrame'])
                    if f not in seen: C_[f] += dt_; seen.add(f)
                    q = par.get(q)
            return ', '.join('%s %.1f' % (x, v / 1000) for x, v in C_.most_common(k + 6) if not any(z in x for z in ('(root)', '(anon):1')))[:int(os.environ.get('LEN', '620'))] + ' || own ' + ', '.join('%s %.1f' % (x, v / 1000) for x, v in O_.most_common(6))
        # what the slow pictures have more of than the ordinary ones
        real = [i for i in range(len(F)) if du[i] > 1.5]; real.sort(key=lambda i: du[i]); n_ = len(real); mid, slo = real[int(n_ * .4):int(n_ * .6)], real[int(n_ * .95):]
        def sums(I):
            C_, O_ = collections.Counter(), collections.Counter()
            for i in I:
                a_, b_ = F[i]
                for j in range(bisect.bisect_left(TS, a_ * 1000 + off), bisect.bisect_left(TS, b_ * 1000 + off)):
                    dt_ = pr['timeDeltas'][j + 1] if j + 1 < len(TS) else 400; q = pr['samples'][j]; O_[nm(Nn[q]['callFrame'])] += dt_; seen = set()
                    while q:
                        f = nm(Nn[q]['callFrame'])
                        if f not in seen: C_[f] += dt_; seen.add(f)
                        q = par.get(q)
            return C_, O_, len(I) * 1000
        (c1, o1, k1), (c2, o2, k2) = sums(mid), sums(slo); print('real pictures', n_, 'ordinary %.1f ms, the slowest twentieth %.1f ms' % (statistics.mean(du[i] for i in mid), statistics.mean(du[i] for i in slo)))
        D_ = sorted(set(c1) | set(c2), key=lambda f: -(c2[f] / k2 - c1[f] / k1)); print(' more with all below it: ' + ', '.join('%s %.1f>%.1f' % (f, c1[f] / k1, c2[f] / k2) for f in D_[:int(os.environ.get('DIFF', '70'))]))
        D_ = sorted(set(o1) | set(o2), key=lambda f: -(o2[f] / k2 - o1[f] / k1)); print(' more of its own: ' + ', '.join('%s %.2f>%.2f' % (f, o1[f] / k1, o2[f] / k2) for f in D_[:50]))
        print(' ordinary, its own: ' + ', '.join('%s %.2f' % (f, v / k1) for f, v in o1.most_common(60)))
        for i in sorted(range(len(F)), key=lambda i: -du[i])[:int(os.environ.get('SLOW', '12'))]: print('  #%d at %.1f s, %.1f ms: %s' % (i, (F[i][0] - F[0][0]) / 1000, du[i], busy(*F[i])))
        print('between pictures:')
        for i in sorted(range(len(gaps)), key=lambda i: -(F[i + 1][0] - F[i][1]))[:int(os.environ.get('GAPS', '6'))]:
            a_, b_ = F[i][1], F[i + 1][0]
            if b_ - a_ > 18: print('  after #%d, %.1f ms: %s' % (i, b_ - a_, busy(a_, b_)))
        print('to the card:'); K = collections.defaultdict(lambda: [0, 0, 0.0, ''])
        for t, n, sz, d, st in R['gl']: q = K[(n, st[:150])]; q[0] += 1; q[1] = max(q[1], sz or 0); q[2] += d; q[3] = st
        for (n, st), q in sorted(K.items(), key=lambda x: -x[1][2])[:22]: print('  %s x%d, largest %d, %.1f ms together: %s' % (n, q[0], q[1], q[2], q[3][:260]))
        await b.close()
    s.shutdown()
asyncio.run(main())
