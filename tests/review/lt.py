# longtasks.py DIST [LIMIT_MS] : as a player goes about it (no test mode, the card's own work left out): title, town, every page of the menu with a rest on each, levels picked on the map, a level, home, the menu again. Every moment the page stood still for longer than LIMIT_MS, when it was, and what it was busy with (NOTES 553)
import asyncio, sys, re, json, os, bisect, collections, http.server, threading, functools
from playwright.async_api import async_playwright
D = sys.argv[1]; LIM = float(sys.argv[2]) if len(sys.argv) > 2 else 40; ml = open('/tmp/w33/menulag.py').read(); SAVE = re.search(r"SAVE = '''(.*?)'''", ml, re.S).group(1); MORE = re.search(r"MORE = '''(.*?)'''", ml, re.S).group(1); PICK = os.environ.get('PICK', '3,8,12').split(','); PAGES = [q for q in os.environ.get('PAGES', 'gate').split(',') if q]; LEV = os.environ.get('LEV', 'wood,market').split(',')
src = open('/tmp/w33/lvmem.py').read(); ORD = eval(re.search(r'ORD = (\[.*?\])', src, re.S).group(1))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
STUB = """(()=>{for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','drawRangeElements'])WebGL2RenderingContext.prototype[n]=function(){};window.__lt=[];window.__what='start';window.__open=[];const seeT=()=>{const t=document.getElementById('title'),c=document.getElementById('curtain');const o=!!t&&t.style.display==='none'&&!(c&&c.style.display==='block'&&!c.classList.contains('off'));if(o!==seeT.o){seeT.o=o;window.__open.push([performance.now(),o]);}};setInterval(seeT,4);window.__calib=function calibLoop(){const t=performance.now();let x=0;while(performance.now()-t<90)x+=Math.sqrt(x+1);window.__calT=t;return x;};let last=0;const raf=window.requestAnimationFrame;const orig=window.requestAnimationFrame.bind(window);
 new PerformanceObserver((L)=>{for(const e of L.getEntries())window.__lt.push([e.startTime,e.duration,window.__what]);}).observe({type:'longtask',buffered:true});})()"""
OFF_ = {}
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        cx = await b.new_context(viewport={'width': 1000, 'height': 520}); pg = await cx.new_page(); pg.set_default_timeout(900000); base = f'http://127.0.0.1:{s.server_address[1]}/index.html'
        await pg.goto(base + '?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods', timeout=300000); await pg.evaluate('()=>{' + SAVE.replace('LVN', '24') + '}'); await pg.goto(base + '?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods', timeout=300000); await pg.evaluate('()=>{' + MORE + '}'); await pg.close()
        pg = await cx.new_page(); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); await pg.add_init_script(STUB); cdp = await cx.new_cdp_session(pg); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', {'interval': 1000})
        await pg.goto(base); await pg.wait_for_function("document.body.classList.contains('ready')", timeout=300000); await pg.wait_for_timeout(1500)
        tot_n = collections.Counter(); tot_ms = collections.Counter(); why = collections.defaultdict(collections.Counter)
        async def part(name, fn):
            await pg.evaluate("(w)=>{window.__what=w;window.__lt.length=0;}", name); await cdp.send('Profiler.start'); await pg.evaluate('()=>{__calib()}'); await fn(); await pg.wait_for_timeout(120); P = (await cdp.send('Profiler.stop'))['profile']; L, cT, OP = await pg.evaluate('()=>[window.__lt.splice(0),window.__calT,window.__open]')
            nodes = {m['id']: m for m in P['nodes']}; par = {c: m['id'] for m in P['nodes'] for c in m.get('children', [])}; t = P['startTime']; S = []
            for i, sid in enumerate(P['samples']): t += P['timeDeltas'][i]; S.append((t, sid))
            cal = [t for t, sid in S if 'calib' in nodes[sid]['callFrame']['functionName']]; off = cal[0] - cT * 1000 if cal else OFF_.get('o', 0); OFF_['o'] = off; ts = [x[0] for x in S]; L = [q for q in L if not (cT - 5 <= q[0] <= cT + 95) and q[1] >= LIM]
            tot_n[name] += len(L); tot_ms[name] += sum(q[1] for q in L); out = []
            for a, d, w in L:
                op = False
                for t_, o_ in OP:
                    if t_ <= a + d - 1: op = o_
                C = collections.Counter(); OW = collections.Counter()
                for i in range(bisect.bisect_left(ts, a * 1000 + off), bisect.bisect_left(ts, (a + d) * 1000 + off)):
                    dt = P['timeDeltas'][i + 1] if i + 1 < len(P['timeDeltas']) else 1000; sid = S[i][1]; seen = set(); j = sid; f_ = nodes[sid]['callFrame']; OW[(f_['functionName'] or '(anon)') + ':' + str(f_['lineNumber'] + 1)] += dt
                    while j is not None:
                        nm = nodes[j]['callFrame']['functionName'] or '(anon)'
                        if nm not in seen: seen.add(nm); C[nm] += dt
                        j = par.get(j)
                top = [(n, v / 1000) for n, v in C.most_common(60) if n not in ('(root)', '(anon)', '(idle)') and v > d * 1000 * 0.18]; out.append('%d ms%s: %s' % (d, ' IN THE OPEN' if op else '', ', '.join('%s %.0f' % q for q in top[:12]) + ' || own: ' + ', '.join('%s %.0f' % (n, v / 1000) for n, v in OW.most_common(6))))
            print('%s: %d times still for %d ms or more, %d ms in all, the longest %d; in the open %d' % (name, len(L), LIM, sum(q[1] for q in L), max([q[1] for q in L] or [0]), sum('IN THE OPEN' in o for o in out)), flush=True)
            for o in sorted(out, key=lambda o: -int(o.split(' ')[0]))[:12]: print('     ' + o[:640])
        async def wiggle(sec):
            n = int(sec * 10)
            for i in range(n): await pg.mouse.move(300 + (i * 37) % 400, 200 + (i * 23) % 200); await pg.wait_for_timeout(90)
        async def play():
            await pg.click('#playbtn'); await pg.wait_for_function("document.querySelector('#title').style.display==='none'", timeout=200000); await pg.keyboard.down('KeyW'); await wiggle(6); await pg.keyboard.up('KeyW')
        await part('into town', play)
        if await pg.evaluate("!!document.querySelector('#lclose')&&document.querySelector('#lclose').offsetParent!==null"): await pg.click('#lclose')
        for r in range(len(LEV) + 1):
            async def stand(): await pg.wait_for_timeout(9000)
            await part('%d standing in town 9 s' % r, stand)
            async def walk():
                await pg.keyboard.down('KeyW'); await wiggle(3); await pg.keyboard.up('KeyW')
            await part('%d walking in town 3 s' % r, walk)
            for k in PAGES:
                async def page(k=k):
                    await pg.evaluate("(k)=>{const c=document.querySelector('#cok');if(c&&c.offsetParent)c.click();__dmh.onVillage(k)}", k); await wiggle(1.0); await pg.wait_for_timeout(1500); await wiggle(0.4)
                    if k == 'gate':
                        for n in PICK: await pg.evaluate("(n)=>{const c=document.querySelector('[data-lvl=\"'+n+'\"]');if(c)c.click();}", str(int(n) + r * 1)); await pg.wait_for_timeout(1300); await wiggle(0.4)
                    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
                await part('%d page %s' % (r, k), page)
            if r == len(LEV): break
            k = LEV[r]; n = ORD.index(k)
            async def go():
                await pg.evaluate("()=>{window.__loaded=null;const c=document.querySelector('#cok');if(c&&c.offsetParent)c.click();__dmh.onVillage('gate');}"); await pg.wait_for_timeout(400); await pg.evaluate("(n)=>{const c=document.querySelector('[data-lvl=\"'+n+'\"]');if(c)c.click();}", n); await pg.wait_for_timeout(300)
                for i in range(5):
                    if await pg.evaluate("!!document.querySelector('#lbstart')&&document.querySelector('#lbstart').offsetParent!==null"): break
                    await pg.evaluate("()=>{const L=[...document.querySelectorAll('#lobby button')].filter(b=>b.offsetParent&&/next|solo|play|choose|loadout|on|go/i.test(b.textContent));if(L.length)L[L.length-1].click();}"); await pg.wait_for_timeout(400)
                await pg.evaluate("()=>{const b=document.querySelector('#lbstart');if(b)b.click();}"); await pg.wait_for_function('window.__loaded', timeout=300000)
            await part('%d into %s (behind the loading screen)' % (r, k), go)
            async def fight():
                await pg.evaluate("()=>{const g=__dmh;g.godMode=true;g.player.god=true;}"); await pg.keyboard.down('KeyW'); await pg.mouse.down(); await wiggle(12); await pg.mouse.up(); await pg.keyboard.up('KeyW')
            await part('%d in %s, 12 s' % (r, k), fight)
            async def home():
                await pg.evaluate("()=>{const g=__dmh;g.levelDone=true;g.victory=true;}"); await pg.wait_for_timeout(1500); await pg.evaluate("()=>{const b=document.querySelector('[data-home]');if(b)b.click();}"); await pg.wait_for_timeout(1000); await pg.wait_for_function("window.__dmh&&__dmh.built&&__dmh.village&&__dmh.village.on&&document.querySelector('#title').style.display==='none'", timeout=200000); await pg.keyboard.down('KeyW'); await wiggle(6); await pg.keyboard.up('KeyW')
            await part('%d home' % r, home)
        await b.close()
    s.shutdown()
asyncio.run(main())
