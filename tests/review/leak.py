# leak.py DIST OUTDIR KEY... : places under a roof from which one sees the open sky. The sky is painted magenta; N=14 places, four ways each, level and looking up
import asyncio, sys, io, os, re, math, http.server, threading, functools
import numpy as np
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
src = open('/tmp/w33/rev.py').read(); ENTER = eval(re.search(r'ENTER = (""".*?""" % os\.environ\.get\(\'PERF\', \'0\'\))', src, re.S).group(1)); LOOK = eval(re.search(r'LOOK = (""".*?""")', src, re.S).group(1)).replace('SIMN', '0').replace('TOPZ', os.environ.get('TOPZ', '420'))
D, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True); N = int(os.environ.get('N', 14)); W, H = int(os.environ.get('W', 400)), int(os.environ.get('H', 250))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for key in sys.argv[3:]:
            pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(600000)
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important}')
            r = await pg.evaluate(ENTER, [key, os.environ.get('PRE', '')]); pts = np.array(r['pts'], float)
            k = await pg.evaluate("()=>{let n=0;__dmh.scene.traverse(o=>{const m=o.material;if(m&&m.uniforms&&m.uniforms.skyTop){m.fragmentShader='void main(){gl_FragColor=vec4(1.0,0.0,1.0,1.0);}';m.needsUpdate=true;n++;}});return n;}")
            sel = [int(np.argmin(np.hypot(pts[:, 0] - r['st'][0], pts[:, 1] - r['st'][1])))]; d = np.hypot(*(pts - pts[sel[0]]).T)
            while len(sel) < N: q = int(np.argmax(d)); sel.append(q); d = np.minimum(d, np.hypot(*(pts - pts[q]).T))
            if os.environ.get('AT'):
                T = []
                for q in os.environ['AT'].split(';'):
                    v = list(map(float, q.split(','))); await pg.evaluate(LOOK, v[:4] + [v[4] if len(v) > 4 else 0]); await pg.wait_for_timeout(40); im = Image.open(io.BytesIO(await pg.screenshot(type='png'))).convert('RGB'); ImageDraw.Draw(im).text((4, 3), q, fill=(255, 255, 0)); T.append(im)
                S = Image.new('RGB', (W * 2, H * math.ceil(len(T) / 2))); [S.paste(im, (i % 2 * W, i // 2 * H)) for i, im in enumerate(T)]; S.save(f'{OUT}/{key}_at.jpg', quality=88); print(f'{OUT}/{key}_at.jpg', S.size, flush=True); await pg.close(); continue
            L = []
            for q in sorted([tuple(pts[k_]) for k_ in sel], key=lambda q: q[1]):
                for y, nm in ((math.pi, '+y'), (math.pi * 1.5, '-x'), (0, '-y'), (math.pi * .5, '+x')):
                    for pt in (0.05, 0.75):
                        await pg.evaluate(LOOK, [q[0], q[1], y, pt, 0]); await pg.wait_for_timeout(25); im = Image.open(io.BytesIO(await pg.screenshot(type='png'))).convert('RGB'); a = np.asarray(im, np.int16); m = (a[..., 0] > 150) & (a[..., 2] > 150) & (a[..., 1] < 90); L.append((int(m.sum()), q, nm, pt, im))
            L.sort(key=lambda t: -t[0]); top = [t for t in L[:9] if t[0] > 12]; print(key, 'skies', k, 'views', len(L), 'with sky', sum(t[0] > 12 for t in L), [(t[0], int(t[1][0]), int(t[1][1]), t[2], t[3]) for t in L[:9] if t[0] > 12], flush=True)
            if top:
                S = Image.new('RGB', (W * 3, H * math.ceil(len(top) / 3)))
                for i, (n, q, nm, pt, im) in enumerate(top): ImageDraw.Draw(im).text((4, 3), f'{int(q[0])},{int(q[1])} {nm} {pt} {n}', fill=(255, 255, 0)); S.paste(im, (i % 3 * W, i // 3 * H))
                S.save(f'{OUT}/{key}.jpg', quality=86)
            await pg.close()
        await b.close()
    s.shutdown()
asyncio.run(main())
