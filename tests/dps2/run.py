# Parallel job runner: K pages, each runs __dpsRun jobs from a queue. Results cached in results.jsonl by key.
import asyncio, json, os, sys, http.server, threading, functools, time
from playwright.async_api import async_playwright
DIST = os.environ.get('DPS_DIST', '/tmp/fldist'); HERE = os.path.dirname(os.path.abspath(__file__)); RES = os.environ.get('DPS_RES') or os.path.join(HERE, 'results.jsonl')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def key(j): return f"{j[0]}|{','.join(sorted(j[1]))}|{j[2]}|{j[3]}|{json.dumps(j[4]) if len(j) > 4 and j[4] else ''}|{j[5] if len(j) > 5 else 0}"
def load():
    D = {}
    if os.path.exists(RES):
        for l in open(RES):
            try: r = json.loads(l); D[r['k']] = r['v']
            except Exception: pass
    return D
async def run_jobs(jobs, pages=int(os.environ.get('DPS_PAGES', '2')), frames=600):
    have = load(); todo = [j for j in jobs if key(j) not in have]
    if not todo: return have
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8779), functools.partial(Q, directory=DIST)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    H = open(os.path.join(HERE, os.environ.get('HARN','harness.js'))).read(); q = asyncio.Queue()
    for j in todo: q.put_nowait(j)
    out = open(RES, 'a'); t0 = time.time(); done = [0]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'])
        async def worker(n):
            pg = await b.new_page(viewport={'width': 320, 'height': 180})
            pg.on('pageerror', lambda e: print('[pageerror]', str(e)[:200], flush=True))
            await pg.goto('http://127.0.0.1:8779/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=180000)
            await pg.evaluate(H); print('init', await pg.evaluate('__dpsInit()'), flush=True)
            while not q.empty():
                j = await q.get()
                try: v = await pg.evaluate(f"__dpsRun({j[0]}, {json.dumps(list(j[1]))}, {json.dumps(j[2])}, {j[3]}, {json.dumps(j[4]) if len(j) > 4 and j[4] else 'null'})")
                except Exception as e: v = ['ERR', str(e)[:200]]
                out.write(json.dumps({'k': key(j), 'v': v}) + '\n'); out.flush(); have[key(j)] = v; done[0] += 1
                if done[0] % 50 == 0: print(f'{done[0]}/{len(todo)} jobs, {time.time() - t0:.0f}s', flush=True)
        await asyncio.gather(*[worker(i) for i in range(pages)])
        await b.close()
    srv.shutdown(); return have
if __name__ == '__main__':
    jobs = [(i, [], s, 600) for i in (0, 8, 17, 20, 26) for s in ('single', 'pack')]
    t = time.time(); r = asyncio.run(run_jobs(jobs)); print({k: v for k, v in r.items()}, f'{time.time() - t:.1f}s')
