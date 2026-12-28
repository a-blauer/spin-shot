# (NOTES 537) bake_cos.py DIST [SLOT,SLOT]: the little pictures of all the clothes for the wardrobe, a gnome wearing each, laid out on a few sheets: public/ui/cos/*.webp and src/cos_sheet.js.
# Run it again whenever a piece is new or looks different (DIST: a build to take them from, opened with ?test). With slots, only the sheets those are on are made anew
import asyncio, base64, io, json, os, re, sys, http.server, threading, functools
from PIL import Image
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = sys.argv[1]; ONLY = set(sys.argv[2].split(',')) if len(sys.argv) > 2 else None; S = 192; COLS = 10
SHEETS = [('hats', 'hat hattip hatpat hatcol'), ('clothes', 'outfit neck waist'), ('back', 'back shoulder legs'), ('gnome', 'gloves boots hair beard stache nose blush tone face')]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start(); os.makedirs(f'{ROOT}/public/ui/cos', exist_ok=True)
    old = {}; js = f'{ROOT}/src/cos_sheet.js'
    if os.path.exists(js):
        for url, c, r, l in re.findall(r"\['([^']+)', (\d+), (\d+), '([^']*)'\]", open(js).read()): old[url] = (int(c), int(r), l)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 300, 'height': 200}); pg.set_default_timeout(900000); 
        async def boot(): await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__cosPics', timeout=300000); await pg.evaluate('()=>{window.__dmhHold=true;__dmh.render=()=>{};}')
        await boot()
        L = await pg.evaluate('__cosPics()'); left = set(L); out = []
        for name, slots in SHEETS:
            K = [k for sl in slots.split() for k in L if k.startswith(sl + ':')]; left -= set(K); url = f'ui/cos/{name}.webp'
            if ONLY and not ONLY & set(slots.split()) and url in old: out.append((url, *old[url])); continue
            rows = -(-len(K) // COLS); im = Image.new('RGBA', (COLS * S, rows * S)); bad = []
            for i, k in enumerate(K):
                if i % 40 == 0: await boot()   # (a fresh page now and then: the figures add up)
                sl, idn = k.split(':'); d = await pg.evaluate("([a,b])=>{try{return __cosShot(a,b,384);}catch(e){return 'x '+e;}}", [sl, idn])
                if not d.startswith('data:'): bad.append((k, d[:120])); continue
                q = Image.open(io.BytesIO(base64.b64decode(d.split(',', 1)[1]))).convert('RGBA'); a = q.split()[3]; q = q.convert('RGBa').resize((S, S), Image.LANCZOS).convert('RGBA'); im.paste(q, ((i % COLS) * S, (i // COLS) * S))
            im.save(f'{ROOT}/public/{url}', 'WEBP', quality=84, method=6); out.append((url, COLS, rows, ' '.join(K))); print(name, len(K), 'pictures', im.size, os.path.getsize(f'{ROOT}/public/{url}') // 1024, 'KB', bad, flush=True)
        if left: print('on no sheet:', sorted(left))
        open(js, 'w').write("// made by tools/bake_cos.py: [picture, columns, rows, what is in it, in order]\nexport const COS_SHEETS = [\n" + ''.join("  ['%s', %d, %d, '%s'],\n" % q for q in out) + "];\n"); await b.close()
    s.shutdown()
asyncio.run(main())
