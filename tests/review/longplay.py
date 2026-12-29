# longplay.py DIST CYCLES KEY,KEY… : an evening of play as a player does it (no test mode): town, every page of the menu with clicks on it, a level through its loading screen, a fight, the recap, back to town, again and again.
# Each round: how long each page takes to come up, the program's time for one picture in the menu, in town and in the fight, and what is still held (page elements, listeners, memory, graphics card, sounds playing, timers, frames asked for) (NOTES 553)
import asyncio, sys, re, json, os, time, http.server, threading, functools
from playwright.async_api import async_playwright
D = sys.argv[1]; N = int(sys.argv[2]); KEYS = sys.argv[3].split(','); CLICKS = int(os.environ.get('CLICKS', '14')); SECS = float(os.environ.get('SECS', '14'))
ml = open('/tmp/w33/menulag.py').read(); SAVE = re.search(r"SAVE = '''(.*?)'''", ml, re.S).group(1); MORE = re.search(r"MORE = '''(.*?)'''", ml, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
HOOK = """(()=>{const raf=window.requestAnimationFrame;window.__fm=[];window.requestAnimationFrame=(f)=>raf((t)=>{const a=performance.now();f(t);window.__fm.push([a,performance.now()-a]);if(__fm.length>4000)__fm.splice(0,2000);});
 const A=window.AudioScheduledSourceNode&&AudioScheduledSourceNode.prototype;window.__src=new Map();let id=0;if(A){const st=A.start,sp=A.stop;A.start=function(...a){const k=++id;this.__k=k;__src.set(k,{w:new WeakRef(this),loop:!!this.loop,s:(new Error().stack||'').split('\\n').slice(2,6).map(l=>(l.match(/at (?:new )?([\\w.$]+)/)||[])[1]||'?').join('<')});this.addEventListener('ended',()=>__src.delete(k));return st.apply(this,a);};A.stop=function(...a){const e=__src.get(this.__k);if(e)e.stopped=true;return sp.apply(this,a);};}})();"""
FR = """async(ms)=>{const a=__fm.length?__fm[__fm.length-1][0]:0;await new Promise(r=>setTimeout(r,ms));const L=__fm.filter(x=>x[0]>a).map(x=>x[1]).sort((p,q)=>p-q);if(!L.length)return [0,0,0];return [L.length,Math.round(L[L.length>>1]*10)/10,Math.round(L[L.length-1])];}"""
OPEN = """async(k)=>{const t0=performance.now();__dmh.onVillage(k);const js=performance.now()-t0;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return [Math.round(js*10)/10,Math.round(performance.now()-t0)];}"""
CLICK = """([n,seed])=>{let s=seed;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;let c=0;const bad=/start|delete|reset|back|leave|quit|exit|recycle|buy|clear|import|export|join|create|host|full/i;for(let i=0;i<n;i++){const L=[...document.querySelectorAll('button,[data-page],[data-k],[data-id],[data-cls],[data-tab],[data-slot],.wit,.lvc,.tab')].filter(e=>e.offsetParent&&!bad.test(e.textContent||'')&&!bad.test(e.id||'')&&!e.closest('#shellbar')&&!e.closest('#shell')&&!e.closest('#claim')&&!e.dataset.close&&!e.dataset.x);if(!L.length)break;const e=L[Math.floor(rnd()*L.length)];try{e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));e.click();c++;}catch(x){}}return c;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc', '--autoplay-policy=no-user-gesture-required'])
        cx = await b.new_context(viewport={'width': 760, 'height': 400}); pg = await cx.new_page(); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); base = f'http://127.0.0.1:{s.server_address[1]}/index.html'
        ready = "document.body.classList.contains('ready')"
        await pg.goto(base + '?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods', timeout=300000); await pg.evaluate('()=>{' + SAVE.replace('LVN', '24') + '}'); await pg.goto(base + '?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods', timeout=300000); print('guns, mods, levels', await pg.evaluate('()=>{' + MORE + '}')); await pg.close()
        pg = await cx.new_page(); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); await pg.add_init_script(path='/tmp/w33/glmem.js'); await pg.add_init_script(path='/tmp/w33/lsn.js'); await pg.add_init_script(HOOK)
        await pg.goto(base); await pg.wait_for_function(ready, timeout=300000); await pg.wait_for_timeout(1500); await pg.click('#playbtn'); await pg.wait_for_timeout(3000)
        if await pg.evaluate("!!document.querySelector('#lclose')&&document.querySelector('#lclose').offsetParent!==null"): await pg.click('#lclose'); await pg.wait_for_timeout(1500)
        cdp = await cx.new_cdp_session(pg); await cdp.send('Performance.enable')
        async def met(): return {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}
        for r in range(N):
            await pg.evaluate('(r)=>{window.__rd=r}', r); row = []; t0 = time.time(); await pg.wait_for_timeout(1500); town = await pg.evaluate(FR, 2500)
            for i, k in enumerate(('gate', 'mods', 'trainer', 'gunshop', 'lectern', 'wardrobe', 'records', 'settings')):
                await pg.evaluate("()=>{const c=document.querySelector('#cok');if(c&&c.offsetParent)c.click();}"); v = await pg.evaluate(OPEN, k); nc = await pg.evaluate(CLICK, [CLICKS, 1 + r * 17 + i]); f = await pg.evaluate(FR, 1500 if k != 'trainer' else 4000)
                row.append('%s %s/%s, %d clicks, frame %s/%s' % (k[:5], v[0], v[1], nc, f[1], f[2])); await pg.evaluate("()=>{const c=document.querySelector('#cok');if(c&&c.offsetParent)c.click();}"); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(350)
            await pg.evaluate('()=>{gc();gc();}'); await pg.wait_for_timeout(300); await pg.evaluate('()=>{gc();}'); m = await met()
            mem = await pg.evaluate("""()=>{const g=__dmh;let n=0;g.scene.traverse(()=>n++);const S=[...__src.values()].filter(e=>e.w.deref()),L=S.filter(e=>e.loop&&!e.stopped);const C={};for(const e of L)C[e.s]=(C[e.s]||0)+1;return [Object.assign(__mem(),{scene:n,sounds:S.length,loops:L.length}),Object.entries(C).sort((a,b)=>b[1]-a[1]).slice(0,4)]}""")
            print('== %d (%.0f s) town frame %s/%s |' % (r, time.time() - t0, town[1], town[2]), ' | '.join(row)); print('   nodes %d, listeners %d, heap %d MB |' % (m['Nodes'], m['JSEventListeners'], m['JSHeapUsedSize'] / 1048576), json.dumps(mem).replace('"', ''), flush=True)
            if r == N - 1: break
            # a level, the way a player goes
            k = KEYS[r % len(KEYS)]
            await pg.evaluate("(k)=>{window.__loaded=null;__dmh.onVillage('gate');}", k); await pg.wait_for_timeout(600)
            await pg.evaluate("(k)=>{const n=['','kingsroad','gate','wards','keep','court','wood','reed','bough','oak','crown','depot','market','brew','iron','web','mine','caves','hold','cata','cistern','sporefall','abbey','garden','pit','root'].indexOf(k);const c=document.querySelector('[data-lvl=\"'+n+'\"]');window.__fd=!!c;if(c)c.click();}", k); await pg.wait_for_timeout(500)
            for i in range(5):
                if await pg.evaluate("!!document.querySelector('#lbstart')&&document.querySelector('#lbstart').offsetParent!==null"): break
                await pg.evaluate("()=>{const L=[...document.querySelectorAll('#lobby button')].filter(b=>b.offsetParent&&/next|solo|play|choose|loadout|on|go/i.test(b.textContent));if(L.length)L[L.length-1].click();}"); await pg.wait_for_timeout(700)
            t1 = time.time(); await pg.evaluate("()=>{const b=document.querySelector('#lbstart');if(b)b.click();}"); await pg.wait_for_function('window.__loaded', timeout=300000); await pg.wait_for_timeout(800); t2 = time.time()
            nm = await pg.evaluate("[__dmh.descent&&__dmh.descent.level&&__dmh.descent.level.name,window.__fd]"); f1 = await pg.evaluate(FR, 3000)
            # (the fight itself in quick steps: nothing drawn)
            z = await pg.evaluate("""(n)=>{const g=__dmh,P=g.player;g.godMode=true;P.god=true;const T=[];for(let i=0;i<n;i++){const a=performance.now();__sim(1,()=>({fire:(i>>3)%2,firePressed:i%9===0?1:0,fwd:1,right:Math.sin(i/70)>0?1:-1,ab1:0,lookX:6}));T.push(performance.now()-a);for(const e of g.enemies)if(i%40===0&&!e.dead&&Math.random()<0.25)try{e.takeDamage?e.takeDamage(1e7,{}):0}catch(x){}}T.sort((a,b)=>a-b);return [Math.round(T[n>>1]*10)/10,Math.round(T[n-1]),P.kills];}""", int(SECS * 60)); f2 = await pg.evaluate(FR, 3000)
            await pg.evaluate("()=>{const g=__dmh;g.levelDone=true;g.victory=true;}"); await pg.wait_for_timeout(1800); await pg.evaluate("()=>{const b=document.querySelector('[data-home]');if(b)b.click();}"); await pg.wait_for_timeout(1500); await pg.wait_for_function("window.__dmh&&__dmh.built&&__dmh.village&&__dmh.village.on", timeout=200000)
            print('   %s: loading %.0f s, frame at the start %s/%s, step %s/%s (%s kills), frame after %s/%s' % (nm, t2 - t1, f1[1], f1[2], z[0], z[1], z[2], f2[1], f2[2]), flush=True)
        print('listeners that piled up:'); print('\n'.join(await pg.evaluate('()=>{gc();gc();return __lsnAlive(1)}')))
        await b.close()
    s.shutdown()
asyncio.run(main())
