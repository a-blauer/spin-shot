# earlytrace.py DIST KEY NORUN : (NOTES 616) a trace from the loading of a level to five seconds into it: the longest ways from picture to picture, and what the main thread does in each
import asyncio, sys, os, re, json, http.server, threading, functools, collections
from playwright.async_api import async_playwright
D, KEY, NO = sys.argv[1], sys.argv[2], sys.argv[3]; src = open('/tmp/perf/real.py').read(); STUB = re.search(r'STUB = """(.*?)"""', src, re.S).group(1); SETUP = re.search(r'await pg\.evaluate\("""(async\(\[key,lst\]\).*?)""", \[KEY, LST\]\)', src, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']); pg = await b.new_page(viewport={'width': 1000, 'height': 520}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200]))
        await pg.add_init_script(STUB + f';window.__noRun={NO};'); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000); await pg.mouse.click(300, 200)
        await pg.evaluate("()=>{const f=()=>{const c=document.getElementById('curtain'),on=c&&c.style.display==='block'&&!c.classList.contains('off');if(window.__arm&&!on&&__dmh.phase==='Round'){window.__rec=true;window.__arm=false;performance.mark('IN');}requestAnimationFrame(f);};f();}"); await pg.evaluate(SETUP, [KEY, '480'])
        await b.start_tracing(page=pg, categories=['devtools.timeline', 'toplevel', 'v8', 'disabled-by-default-v8.gc', 'cppgc', 'blink', 'blink.user_timing']); await pg.evaluate('()=>{window.__arm=true;}'); await pg.wait_for_function('()=>window.__rec', timeout=300000); await pg.wait_for_timeout(4000); T = json.loads(await b.stop_tracing())['traceEvents']; await b.close()
    fa = [e for e in T if e.get('name') == 'FireAnimationFrame' and e.get('ph') == 'X']; tid = collections.Counter(e['tid'] for e in fa).most_common(1)[0][0]; pid = collections.Counter(e['pid'] for e in fa).most_common(1)[0][0]; t0 = [e['ts'] for e in T if e['name'] == 'IN'][0]
    M = sorted([e for e in T if e.get('ph') == 'X' and e['tid'] == tid and e['pid'] == pid], key=lambda e: (e['ts'], -e.get('dur', 0))); fr = sorted(e['ts'] for e in fa if e['tid'] == tid and e['pid'] == pid)
    print('big sweeps:', ', '.join('%.1f s %.0f ms' % ((e['ts'] - t0) / 1e6, e['dur'] / 1000) for e in M if e['name'] == 'MajorGC'))
    G = sorted(((b_ - a_) / 1000, a_, b_) for a_, b_ in zip(fr, fr[1:]) if a_ > t0 - 200000)[::-1][:4]
    for d, a, z in G:
        print('== %.0f ms at %.2f s' % (d, (a - t0) / 1e6)); st = []
        for e in M:
            if e['ts'] < a - 500 or e['ts'] > z or e.get('dur', 0) < 4000 or e['name'] in ('RunTask',): continue
            while st and e['ts'] >= st[-1]: st.pop()
            if len(st) > 9: continue
            print('   +%5.0f ' % ((e['ts'] - a) / 1000) + '  ' * len(st) + '%-46s %6.1f ms %s' % (e['name'][:46], e['dur'] / 1000, json.dumps(e.get('args', {}))[:130] if len(st) < 1 or 'GC' in e['name'] else '')); st.append(e['ts'] + e['dur'])
    s.shutdown()
asyncio.run(main())
