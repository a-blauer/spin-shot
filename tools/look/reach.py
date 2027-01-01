# reach.py '[["Belle","ArmBack",[x,y,z],[fx,fy,fz] or null,{"0":-7}], ...]' : which joints put a hand somewhere (folk.js __reach)
import asyncio, sys, json, os, http.server, threading, subprocess
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '../..'); PUB = os.path.join(ROOT, 'public'); B = '/tmp/gob/folk'
subprocess.run(['npx', '--no-update-notifier', 'esbuild', HERE + '/folk.js', '--bundle', '--format=iife', '--target=es2020', '--outfile=' + B + '/look.out.js', '--log-level=error'], cwd=ROOT, check=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def translate_path(self, p): p = p.split('?')[0].lstrip('/'); return B + '/look.out.js' if p == 'look.out.js' else os.path.join(PUB, p)
    def do_GET(self):
        if self.path.split('?')[0] == '/': self.send_response(200); self.send_header('Content-Type', 'text/html'); self.end_headers(); self.wfile.write(b'<body><script src="look.out.js"></script>'); return
        super().do_GET()
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(); pg.set_default_timeout(200000); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/'); await pg.wait_for_function('window.__ready')
        for q in json.loads(sys.argv[1]): print(q[0], q[1], q[2], '->', await pg.evaluate('(q)=>__reach(q[0],q[1],q[2],q[3],q[4]||{})', q), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
