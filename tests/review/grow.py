# grow.py DIST KEY N1 N2 : the same level N1 times and home again, then up to N2 times; every list, map and set the program keeps in its own top scope (and in what hangs directly on it): which have grown (NOTES 553)
import asyncio, sys, re, json, os, time, http.server, threading, functools, collections
from playwright.async_api import async_playwright
import numpy as np
D, KEY, N1, N2 = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
src = open('/tmp/w33/lvmem.py').read(); ORD = eval(re.search(r'ORD = (\[.*?\])', src, re.S).group(1))
ml = open('/tmp/w33/menulag.py').read(); SAVE = re.search(r"SAVE = '''(.*?)'''", ml, re.S).group(1); MORE = re.search(r"MORE = '''(.*?)'''", ml, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def sizes(S):
    snap = json.loads(S); m = snap['snapshot']['meta']; nf = m['node_fields']; ef = m['edge_fields']; N = np.array(snap['nodes'], dtype=np.int64).reshape(-1, len(nf)); E = np.array(snap['edges'], dtype=np.int64).reshape(-1, len(ef)); st = snap['strings']; et = m['edge_types'][0]; nt = m['node_types'][0]
    cnt = N[:, nf.index('edge_count')]; start = np.concatenate([[0], np.cumsum(cnt)]); to = E[:, ef.index('to_node')] // len(nf); ty = E[:, ef.index('type')]; nm = E[:, ef.index('name_or_index')]; nn = N[:, nf.index('name')]; ntyp = N[:, nf.index('type')]; ssz = N[:, nf.index('self_size')]
    T = {n: i for i, n in enumerate(et)}; out = {}; kinds = collections.Counter(); ksz = collections.Counter()
    for i in range(len(N)):
        if nt[ntyp[i]] == 'object': kinds[st[nn[i]]] += 1; ksz[st[nn[i]]] += int(ssz[i])
    def size(i):
        s = st[nn[i]]; a, b = start[i], start[i + 1]
        if s == 'Array': return ('list', int(np.sum(ty[a:b] == T['element'])) or max([int(ssz[to[e]]) // 4 for e in range(a, b) if ty[e] == T['internal'] and st[nm[e]] == 'elements'] or [0]))
        if s in ('Map', 'Set', 'WeakMap'):
            for e in range(a, b):
                if ty[e] == T['internal'] and st[nm[e]] == 'table': return (s, int(ssz[to[e]]))
        return None
    ctx = [i for i in range(len(N)) if st[nn[i]].startswith('system / Context')]
    for c in ctx:
        if cnt[c] < 200: continue
        for e in range(start[c], start[c + 1]):
            if ty[e] != T['context']: continue
            v = int(to[e]); name = st[nm[e]]; z = size(v)
            if z: out[name] = z
            elif nt[ntyp[v]] == 'object' or nt[ntyp[v]] == 'closure':
                for q in range(start[v], start[v + 1]):
                    if ty[q] == T['property']:
                        z = size(int(to[q]))
                        if z: out[name + '.' + st[nm[q]]] = z
    return out, kinds, ksz, len(N)
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start(); R = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc'])
        cx = await b.new_context(viewport={'width': 480, 'height': 260}); pg = await cx.new_page(); pg.set_default_timeout(900000); base = f'http://127.0.0.1:{s.server_address[1]}/index.html'
        await pg.goto(base + '?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods', timeout=300000); await pg.evaluate('()=>{' + SAVE.replace('LVN', '24') + '}'); await pg.goto(base + '?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods', timeout=300000); await pg.evaluate('()=>{' + MORE + '}'); await pg.close()
        pg = await cx.new_page(); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(base); await pg.wait_for_function("document.body.classList.contains('ready')", timeout=300000); await pg.wait_for_timeout(1500); await pg.click('#playbtn'); await pg.wait_for_timeout(3000)
        if await pg.evaluate("!!document.querySelector('#lclose')&&document.querySelector('#lclose').offsetParent!==null"): await pg.click('#lclose')
        await pg.wait_for_timeout(3000)
        for r in range(1, N2 + 1):
            n = ORD.index(KEY); await pg.evaluate("()=>{window.__loaded=null;__dmh.onVillage('gate');}"); await pg.wait_for_timeout(500); await pg.evaluate("(n)=>{const c=document.querySelector('[data-lvl=\"'+n+'\"]');if(c)c.click();}", n); await pg.wait_for_timeout(300)
            for i in range(5):
                if await pg.evaluate("!!document.querySelector('#lbstart')&&document.querySelector('#lbstart').offsetParent!==null"): break
                await pg.evaluate("()=>{const L=[...document.querySelectorAll('#lobby button')].filter(b=>b.offsetParent&&/next|solo|play|choose|loadout|on|go/i.test(b.textContent));if(L.length)L[L.length-1].click();}"); await pg.wait_for_timeout(500)
            await pg.evaluate("()=>{const b=document.querySelector('#lbstart');if(b)b.click();}"); await pg.wait_for_function('window.__loaded', timeout=300000); await pg.wait_for_timeout(300)
            await pg.evaluate("()=>{const g=__dmh,P=g.player;g.godMode=true;P.god=true;for(let i=0;i<400;i++)__sim(1,()=>({fire:(i>>3)%2,firePressed:i%9===0?1:0,fwd:1,lookX:6}));}"); await pg.wait_for_timeout(800)
            await pg.evaluate("()=>{const g=__dmh;g.levelDone=true;g.victory=true;}"); await pg.wait_for_timeout(900); await pg.evaluate("()=>{const b=document.querySelector('[data-home]');if(b)b.click();}"); await pg.wait_for_timeout(1000); await pg.wait_for_function("window.__dmh&&__dmh.built&&__dmh.village&&__dmh.village.on", timeout=200000); await pg.wait_for_timeout(1500)
            if r in (N1, N2):
                cdp = await cx.new_cdp_session(pg); await pg.evaluate('()=>{gc();gc();}'); await pg.wait_for_timeout(1200); await pg.evaluate('()=>{gc();}'); ch = []; cdp.on('HeapProfiler.addHeapSnapshotChunk', lambda e: ch.append(e['chunk'])); await cdp.send('HeapProfiler.takeHeapSnapshot', {'reportProgress': False}); await cdp.detach(); R.append(sizes(''.join(ch))); print('snapshot after', r, 'nodes', R[-1][3], flush=True)
        await b.close()
    a, z = R; print('lists that grew:'); L = [(z[0][k][1] - a[0].get(k, (0, 0))[1], k, a[0].get(k, (0, 0))[1], z[0][k][1], z[0][k][0]) for k in z[0]]; L.sort(reverse=True)
    for d, k, x, y, t in L[:40]:
        if d > 0: print('  %-44s %s %d -> %d' % (k, t, x, y))
    print('objects by kind that grew:'); L = [(z[1][k] - a[1].get(k, 0), k, a[1].get(k, 0), z[1][k], (z[2][k] - a[2].get(k, 0)) / 1e3) for k in z[1]]; L.sort(reverse=True)
    for d, k, x, y, b in L[:30]:
        if d > 20: print('  %-40s %d -> %d (%+.0f KB)' % (k[:40], x, y, b))
    s.shutdown()
asyncio.run(main())
