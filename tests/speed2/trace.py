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
        await pg.evaluate("""async([key,lst])=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();const n=__levels().find(q=>q.key===key).n;for(let k=1;k<n;k++)M.clearLevel(k);for(const G of ['Copperhead','Quarter Horse'])M.addGunKill(G,400000);for(const id of ['rate','reload','mag','crit','pierce','fire','shock']){try{M.giveMod(id);M.addSpores(4000);for(let i=0;i<3;i++)M.upgradeMod(id);for(const G of ['Copperhead','Quarter Horse'])M.toggleMod(G,id);}catch(e){}}M.setLevelPick(n);__beginRun();}""", [KEY, LST])
        await pg.wait_for_function("(()=>{const g=window.__dmh,c=document.getElementById('curtain');return !!(g&&g.descent&&g.descent.rule&&g.phase==='Round'&&!(c&&c.style.display==='block'&&!c.classList.contains('off')));})()", timeout=300000); await pg.wait_for_timeout(2500)
        print('in', await pg.evaluate("""([n,ev,lst])=>{const G=__dmh,P=G.player,V=__THREE.Vector3,D=G.descent;P.god=true;G.godMode=true;if(D.ls)D.ls.t=lst;let c=0;window.__k=0;window.__ksum=[];window.__al=[];
          setInterval(()=>{P.health=P.maxHealth;P.dead=P.downed=false;const L=G.enemies.filter(E=>!E.dead&&!E.isBoss);window.__al.push(L.length);if(L.length<n+4)return;L.sort((x,y)=>x.pos.distanceToSquared(P.pos)-y.pos.distanceToSquared(P.pos));window.__kt=performance.now();(function massKill(){for(const E of L.slice(0,n)){E.takeHit(1e9,E.pos.clone(),new V(0,1,0),false);window.__k++;}})();window.__ksum.push([window.__kt,performance.now()-window.__kt]);},ev);return D.level&&D.level.name;}""", [N, EV, float(LST)]), flush=True)
        await pg.wait_for_timeout(4000)
        await b.start_tracing(page=pg, categories=['devtools.timeline', 'v8', 'blink.user_timing', 'disabled-by-default-v8.gc']); await pg.evaluate("()=>{window.__rec=true;window.__glOn=true;}"); await pg.wait_for_timeout(int(SECS * 1000)); R = await pg.evaluate("()=>{window.__rec=false;window.__glOn=false;return {fr:window.__fr,k:window.__k,al:window.__al.slice(-30),ks:window.__ksum,gl:window.__gl.length};}"); raw = await b.stop_tracing()
        T = json.loads(raw)['traceEvents']; 
        fa = [e for e in T if e.get('name') == 'FireAnimationFrame' and e.get('ph') == 'X']; tid = collections.Counter(e['tid'] for e in fa).most_common(1)[0][0]; pid = collections.Counter(e['pid'] for e in fa).most_common(1)[0][0]; fa = [e for e in fa if e['tid'] == tid and e['pid'] == pid]; fa.sort(key=lambda e: e['ts'])
        td = [e.get('tdur', e['dur']) / 1000 for e in fa]; wd = [e['dur'] / 1000 for e in fa]; q = lambda L, p: sorted(L)[min(len(L) - 1, int(len(L) * p))]
        print('pictures', len(fa), '| on the processor: middle %.1f 95%% %.1f 99%% %.1f worst %.1f | by the clock: middle %.1f 95%% %.1f 99%% %.1f worst %.1f | killed %d alive %s' % (q(td, .5), q(td, .95), q(td, .99), max(td), q(wd, .5), q(wd, .95), q(wd, .99), max(wd), R['k'], R['al'][-5:]))
        M = [e for e in T if e.get('ph') == 'X' and e['tid'] == tid and e['pid'] == pid]
        C = collections.defaultdict(list)
        for e in M: C[e['name']].append(e['dur'] / 1000)
        for n, L in sorted(C.items(), key=lambda x: -sum(x[1]))[:26]: print('   %-34s x%-5d together %7.1f ms, worst %.1f' % (n, len(L), sum(L), max(L)))
        gc = [e for e in M if e['name'] in ('MinorGC', 'MajorGC', 'V8.GCScavenger', 'V8.GCFinalizeMC', 'V8.GCIncrementalMarking')]; print('   sweeps of the memory over 4 ms:', [(e['name'], round(e['dur'] / 1000, 1)) for e in gc if e['dur'] > 4000][:24])
        # how long the page was busy from picture to picture, all its work together
        sp = []
        for a, c_ in zip(fa, fa[1:]): sp.append((c_['ts'] - a['ts']) / 1000)
        print('   from picture to picture: middle %.1f, over 25 ms: %d, over 33 ms: %d, over 50 ms: %d, worst %s' % (q(sp, .5), sum(x > 25 for x in sp), sum(x > 33 for x in sp), sum(x > 50 for x in sp), ' '.join('%.0f' % x for x in sorted(sp)[-8:])))
        if os.environ.get('SAVE'): open(os.environ['SAVE'], 'wb').write(raw)
        await b.close()
    s.shutdown()
asyncio.run(main())
