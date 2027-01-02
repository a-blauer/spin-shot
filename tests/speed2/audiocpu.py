# audiocpu.py DIST KEY SECS : (NOTES 616) how much processor time the sound takes, by thread (read from the system), while the bot plays
import asyncio, sys, os, re, http.server, threading, functools, glob, subprocess, collections
from playwright.async_api import async_playwright
D, KEY, SECS = sys.argv[1], sys.argv[2], float(sys.argv[3]); src = open('/tmp/perf/real.py').read(); STUB = re.search(r'STUB = """(.*?)"""', src, re.S).group(1); SETUP = re.search(r'await pg\.evaluate\("""(async\(\[key,lst\]\).*?)""", \[KEY, LST\]\)', src, re.S).group(1); WAIT = re.search(r'await pg\.wait_for_function\("(\(\(\)=>\{const g=window\.__dmh,c=.*?)", timeout', src, re.S).group(1); IN = re.search(r"print\('in', await pg\.evaluate\(\"\"\"(.*?)\"\"\"", src, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def threads():
    out = collections.Counter(); hz = os.sysconf('SC_CLK_TCK')
    for p in glob.glob('/proc/[0-9]*/cmdline'):
        try:
            c = open(p).read()
            if 'chrome' not in c: continue
            kind = (re.search(r'--type=([a-z-]+)', c) or [0, 'browser'])[1]; sub = re.search(r'--utility-sub-type=([A-Za-z.]+)', c); kind += ':' + sub[1].split('.')[-1] if sub else ''
            for t in glob.glob(os.path.dirname(p) + '/task/*/stat'):
                s = open(t).read(); nm = s[s.index('(') + 1:s.rindex(')')]; f = s[s.rindex(')') + 2:].split(); out[(kind, nm)] += (int(f[11]) + int(f[12])) / hz
        except Exception: pass
    return out
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']); pg = await b.new_page(viewport={'width': 1000, 'height': 520}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200]))
        await pg.add_init_script(STUB); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
        await pg.evaluate(SETUP, [KEY, '480']); await pg.wait_for_function(WAIT, timeout=300000); await pg.mouse.click(300, 200); await pg.evaluate(open('/tmp/perf/bot_way.js').read()); await pg.evaluate(IN, [12, 400, 480.0, float(os.environ.get('DMX', '12'))]); await pg.wait_for_timeout(6000)
        c0 = await pg.evaluate('()=>[performance.now(),__dmh.audio.ctx.currentTime,__dmh.hordeK|0]'); a = threads(); await pg.wait_for_timeout(int(SECS * 1000)); z = threads(); c1 = await pg.evaluate('()=>[performance.now(),__dmh.audio.ctx.currentTime,__dmh.hordeK|0,!!__dmh.audio.vo,__dmh.audio.ctx.baseLatency,__dmh.audio.ctx.outputLatency]')
        print('one player', c1[3], 'killed', c1[2] - c0[2], 'latency %.3f %.3f' % (c1[4], c1[5] or 0), 'the sound clock lost %.0f ms in %.0f s' % ((c1[0] - c0[0]) - (c1[1] - c0[1]) * 1000, (c1[0] - c0[0]) / 1000)); q = {k: z[k] - a[k] for k in z}
        for k, v in sorted(q.items(), key=lambda x: -x[1])[:14]: print('   %-34s %5.1f %% of a core' % (' '.join(k), 100 * v / SECS))
        print('   sound:', ', '.join('%s %.1f%%' % (k[1], 100 * v / SECS) for k, v in q.items() if re.search('[Aa]udio', ' '.join(k)) and v > 0.02)); await b.close()
    s.shutdown()
asyncio.run(main())
