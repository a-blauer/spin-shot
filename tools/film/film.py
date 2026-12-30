"""(NOTES 581) The title's film, shot by shot, in the game itself: every picture is drawn by the game's own renderer, one after the other, however long each takes.
film.py SHOT.js OUTDIR [W H]    writes OUTDIR/00000.jpg ... and OUTDIR/sound.json (what was heard, and when)
  a shot's first line:  // key: bowl  folk: gob1,gob2  body: B_Skarn  secs: 3.2
  environment: FPS 60, STEP 1 (every how many-th picture is drawn: the time in between passes all the same), FROM, TO (seconds), SS 1 (how much larger it is drawn), SHEET out.jpg (all of them on one sheet), COLS, PERF 0"""
import asyncio, sys, os, io, re, json, http.server, threading, time
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); SHOT, OUT = sys.argv[1], sys.argv[2]; W, H = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (960, 402)
E = os.environ.get; DIST = E('DIST', '/tmp/w33/dist'); FPS, STEP, SS = int(E('FPS', '60')), int(E('STEP', '1')), float(E('SS', '1')); src = open(SHOT).read(); head = src.split('\n', 1)[0]; opt = dict(re.findall(r'(\w+):\s*(\S+)', head)); os.makedirs(OUT, exist_ok=True)
got = {}
class Q(http.server.SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def __init__(self, *a, **k): super().__init__(*a, directory=DIST, **k)
    def log_message(self, *a): pass
    def do_POST(self):
        n = int(self.headers['Content-Length']); d = self.rfile.read(n); name = os.path.basename(self.path); open(os.path.join(OUT, name), 'wb').write(d); got[name] = len(d); self.send_response(200); self.send_header('Content-Length', '0'); self.end_headers()
async def main():
    for f in os.listdir(OUT):
        if re.match(r'^\d{5}\.jpg$', f) and not E('KEEP'): os.remove(os.path.join(OUT, f))
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'])
        pg = await b.new_page(viewport={'width': round(W * SS), 'height': round(H * SS)}); pg.set_default_timeout(3600000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:600], flush=True)); pg.on('console', lambda q: print('[c]', q.text[:600], flush=True) if (q.type == 'error' or q.text.startswith('LOG')) and '403' not in q.text and 'ERR_' not in q.text and '404' not in q.text else None)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
        await pg.evaluate('()=>{window.__dmhHold=true;window.__raf=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;}'); await pg.evaluate(open(os.environ.get('RIG', HERE + '/rig.js')).read())
        await pg.evaluate("async([f,b])=>{for(const q of f)await __loadFolk(q);for(const q of b)await __loadBoss(q);}", [[q for q in opt.get('folk', '').split(',') if q], [q for q in opt.get('body', '').split(',') if q]])
        t0 = time.time(); r = await pg.evaluate('([k,c,o])=>__film.start(k,c,o)', [opt.get('key', ''), src, {'fps': FPS, 'step': STEP, 'w': W, 'h': H, 'perf': int(E('PERF', '0')), 'secs': float(opt.get('secs', '3')), 'from': float(E('FROM', '0')), 'to': float(E('TO', '1e9')), 'q': float(E('Q', '0.93'))}]); print('ready', round(time.time() - t0, 1), 's', r, flush=True)
        n = 0; t0 = time.time()
        while True:
            r = await pg.evaluate('()=>__film.next()')
            if r is None: break
            n += 1
            if n in (1, 5) or n % 60 == 0: print(n, 'pictures', round((time.time() - t0) / n, 2), 's each', flush=True)
        snd = await pg.evaluate('()=>__film.sound()'); json.dump(snd, open(OUT + '/sound.json', 'w')); print('done', n, 'pictures', round(time.time() - t0, 1), 's', len(snd), 'sounds', flush=True); await b.close()
    s.shutdown()
    if E('SHEET'):
        from PIL import Image
        L = sorted(f for f in os.listdir(OUT) if re.match(r'^\d{5}\.jpg$', f)); c = int(E('COLS', '4')); im = [Image.open(f'{OUT}/{f}').convert('RGB') for f in L]
        if im: w, h = im[0].size; k = min(1, 1920 / (w * c)); w2, h2 = int(w * k), int(h * k); S = Image.new('RGB', (w2 * c, h2 * ((len(im) + c - 1) // c))); [S.paste(q.resize((w2, h2), Image.LANCZOS), ((i % c) * w2, (i // c) * h2)) for i, q in enumerate(im)]; S.save(E('SHEET'), quality=88); print(E('SHEET'), S.size)
asyncio.run(main())
