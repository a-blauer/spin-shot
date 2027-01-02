# duo_real.py DIST KEY SECS : (NOTES 616) two players in the game's own loop on two pages, both played by the bot: what the talk between the machines costs on each (by file and by function), the long pictures, and what it throws away.
# Runs ALONE (2.5 to 4 GB). The card's own work is left out.
import asyncio, sys, os, re, json, http.server, threading, functools, collections, bisect, statistics
from playwright.async_api import async_playwright
D, KEY, SECS = sys.argv[1], sys.argv[2], float(sys.argv[3]); src = open('/tmp/perf/real.py').read(); STUB = re.search(r'STUB = """(.*?)"""', src, re.S).group(1)
SETUP = re.search(r'await pg\.evaluate\("""(async\(\[key,lst\]\).*?)""", \[KEY, LST\]\)', src, re.S).group(1).replace('M.setLevelPick(n);__beginRun();', 'M.setLevelPick(n);'); WAIT = re.search(r'await pg\.wait_for_function\("(\(\(\)=>\{const g=window\.__dmh,c=.*?)", timeout', src, re.S).group(1); BOT = re.search(r'await pg\.evaluate\("""(\(\[n,ev,lst,dmx\]\).*?)""", \[N', src, re.S).group(1)
MOCK = re.search(r"MOCK = r'''(.*?)'''", open('/home/claude/spin-shot/tests/review/coop_guns.py').read(), re.S).group(1)
FL = []
for i, l in enumerate(open(D + '/game.js', encoding='utf8', errors='replace'), 1):
    m = re.match(r'\s*// (src/[^ ]+|node_modules/[^ ]+)$', l.rstrip('\n'))
    if m: FL.append((i, m.group(1).replace('src/', '').replace('node_modules/', '')))
LN = [a for a, _ in FL]
def fileof(line): j = bisect.bisect_right(LN, line) - 1; return FL[j][1] if j >= 0 else '?'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows']); ctx = await b.new_context(viewport={'width': 640, 'height': 360}); await ctx.add_init_script(MOCK); await ctx.add_init_script(STUB.replace("const raf=window.requestAnimationFrame.bind(window);", "let nx=0;const raf=(f)=>{const t=performance.now();nx=Math.max(t,nx+16.6);setTimeout(()=>f(performance.now()),nx-t);};") + """;(()=>{const B=window.BroadcastChannel.prototype,pm=B.postMessage;window.__sent=[0,0];B.postMessage=function(m){const r=pm.call(this,m);return r;};})()"""); L = []
        for i in range(2):
            pg = await ctx.new_page(); pg.set_default_timeout(900000); pg.on('pageerror', lambda e, i=i: print('[pe]', i, str(e)[:300])); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000); await pg.evaluate(SETUP, [KEY, '480']); L.append(pg)
        A, B = L; await A.bring_to_front(); await A.evaluate("async()=>{await __dmh.net.host('Hosty');}"); await A.wait_for_timeout(800); code = await A.evaluate('__dmh.net.code'); await B.evaluate("async(c)=>{await __dmh.net.join(c,'Joiner');}", code); await B.wait_for_timeout(1500)
        print('joined', code, await B.evaluate('__dmh.net.role')); await A.evaluate('__beginRun()'); await A.wait_for_timeout(1500); await B.evaluate('__beginRun()')
        for pg in L: await pg.wait_for_function(WAIT, timeout=400000)
        for pg in L: await pg.evaluate(open('/tmp/perf/bot_way.js').read()); print('in', await pg.evaluate(BOT, [12, 400, 480.0, float(os.environ.get('DMX', '12'))]), flush=True)
        await A.wait_for_timeout(6000); CD = []
        for pg in L: c = await pg.context.new_cdp_session(pg); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', {'interval': 500}); CD.append(c)
        for c, pg in zip(CD, L): await c.send('Profiler.start'); await pg.evaluate('()=>{window.__rec=true;window.__fr.length=0;}')
        await A.wait_for_timeout(int(SECS * 1000))
        for who, c, pg in zip(('HOST', 'GUEST'), CD, L):
            R = await pg.evaluate("()=>{window.__rec=false;return {fr:window.__fr,al:window.__al.slice(-20),k:__dmh.hordeK|0,net:[__dmh.net.role,__dmh.net.ghosts&&__dmh.net.ghosts.size]};}"); pr = (await c.send('Profiler.stop'))['profile']; F = R['fr']; du = sorted(b_ - a_ for a_, b_ in F); n = len(du) or 1
            print(f"== {who} {R['net']} pictures {n} middle {statistics.median(du):.1f} 95% {du[int(n * .95)]:.1f} 99% {du[int(n * .99)]:.1f} worst {du[-1]:.1f}, alive {R['al'][-5:]}, killed {R['k']}")
            N = {q['id']: q for q in pr['nodes']}; par = {c_: q['id'] for q in pr['nodes'] for c_ in q.get('children', [])}; O, T, FI = collections.Counter(), collections.Counter(), collections.Counter()
            for j, q in enumerate(pr['samples']):
                dt = pr['timeDeltas'][j + 1] if j + 1 < len(pr['timeDeltas']) else 500; cf = N[q]['callFrame']; O[(cf['functionName'] or '(anon)', fileof(cf['lineNumber'] + 1) if cf['url'] else '')] += dt; FI[fileof(cf['lineNumber'] + 1) if cf['url'] else cf['functionName']] += dt; seen = set()
                while q:
                    cf = N[q]['callFrame']; k = (cf['functionName'] or '(anon)', fileof(cf['lineNumber'] + 1) if cf['url'] else '')
                    if k not in seen: T[k] += dt; seen.add(k)
                    q = par.get(q)
            ms = lambda v: v / 1000 / n
            print('   by file, ms a picture:', ', '.join(f'{k} {ms(v):.2f}' for k, v in FI.most_common(26)))
            print('   net.js with all below it:', ', '.join(f'{k[0]} {ms(v):.2f}' for k, v in T.most_common(4000) if k[1] in ('net.js', 'mate.js', 'netfx.js', 'ghosts.js', 'wire.js') and ms(v) > 0.02)[:1500])
        await b.close()
    s.shutdown()
asyncio.run(main())
