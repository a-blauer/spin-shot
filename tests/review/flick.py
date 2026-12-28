# flick.py DIST OUTDIR KEY... : two surfaces in one place fight over every picture. Each view is drawn twice, the eye half a finger's width apart; where many dots next to one another change, something flickers. N=10 places, four ways each
import asyncio, sys, io, os, re, math, http.server, threading, functools
import numpy as np
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
src = open('/tmp/w33/rev.py').read(); ENTER = eval(re.search(r'ENTER = (""".*?""" % os\.environ\.get\(\'PERF\', \'0\'\))', src, re.S).group(1)); m = re.search(r'LOOK = (""".*?""")', src, re.S); LOOK = eval(m.group(1)).replace('SIMN', '0').replace('TOPZ', os.environ.get('TOPZ', '420')).replace("P.updateCamera(0.016);", "P.updateCamera(0.016);const C=g.camera||(g.cam&&g.cam.camera)||window.__CAM;if(window.__dx){P.pos.x+=__dx;P.pos.z+=__dx*0.7;P.updateCamera(0.016);}")
D, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True); N = int(os.environ.get('N', 10)); W, H = 480, 300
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
            sel = [int(np.argmin(np.hypot(pts[:, 0] - r['st'][0], pts[:, 1] - r['st'][1])))]; d = np.hypot(*(pts - pts[sel[0]]).T)
            while len(sel) < N: k = int(np.argmax(d)); sel.append(k); d = np.minimum(d, np.hypot(*(pts - pts[k]).T))
            L = []
            for q in sorted([tuple(pts[k]) for k in sel], key=lambda q: q[1]):
                for y, nm in ((math.pi, '+y'), (math.pi * 1.5, '-x'), (0, '-y'), (math.pi * .5, '+x')):
                    I = []
                    for dx in (0, 0.45):
                        await pg.evaluate('x=>{window.__dx=x}', dx); await pg.evaluate(LOOK, [q[0], q[1], y, -0.16, 0]); await pg.wait_for_timeout(30); I.append(np.asarray(Image.open(io.BytesIO(await pg.screenshot(type='png'))).convert('RGB'), np.int16))
                    D_ = np.abs(I[0] - I[1]).max(2) > 26; B = D_[:H // 12 * 12, :W // 12 * 12].reshape(H // 12, 12, W // 12, 12).mean((1, 3)); hot = B > 0.30; n = int(hot.sum()); L.append((n, q, nm, I[0].astype(np.uint8), hot))
            L.sort(key=lambda t: -t[0]); top = [t for t in L[:6] if t[0] > 3]; print(key, 'views', len(L), 'flickering blocks:', [(t[0], int(t[1][0]), int(t[1][1]), t[2]) for t in L[:6]], flush=True)
            if top:
                S = Image.new('RGB', (W * 3, H * math.ceil(len(top) / 3)))
                for i, (n, q, nm, im, hot) in enumerate(top):
                    im = Image.fromarray(im); dr = ImageDraw.Draw(im); [dr.rectangle((x * 12, y * 12, x * 12 + 11, y * 12 + 11), outline=(255, 0, 60)) for y, x in zip(*np.nonzero(hot))]; dr.text((4, 3), f'{int(q[0])},{int(q[1])} {nm} {n}', fill=(255, 255, 0)); S.paste(im, (i % 3 * W, i // 3 * H))
                S.save(f'{OUT}/{key}.jpg', quality=86)
            await pg.close()
        await b.close()
    s.shutdown()
asyncio.run(main())
