# keep.py DIST KEY,KEY [CLASS] : town, a level, home … then: which old games are still held, and by what chain of names (from a snapshot of the program's memory) (NOTES 553)
import asyncio, sys, re, json, os, time, http.server, threading, functools, collections
from playwright.async_api import async_playwright
import numpy as np
D = sys.argv[1]; KEYS = sys.argv[2].split(','); W, H = 640, 340
src = open('/tmp/w33/lvmem.py').read(); ORD = eval(re.search(r'ORD = (\[.*?\])', src, re.S).group(1))
ml = open('/tmp/w33/menulag.py').read(); SAVE = re.search(r"SAVE = '''(.*?)'''", ml, re.S).group(1); MORE = re.search(r"MORE = '''(.*?)'''", ml, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def paths(S, marks, k=3):
    snap = json.loads(S); m = snap['snapshot']['meta']; nf = m['node_fields']; ef = m['edge_fields']; N = np.array(snap['nodes'], dtype=np.int64).reshape(-1, len(nf)); E = np.array(snap['edges'], dtype=np.int64).reshape(-1, len(ef)); st = snap['strings']; et = m['edge_types'][0]; nt = m['node_types'][0]
    name = lambda i: st[N[i, nf.index('name')]][:60]; cnt = N[:, nf.index('edge_count')]; start = np.concatenate([[0], np.cumsum(cnt)]); to = E[:, ef.index('to_node')] // len(nf); ty = E[:, ef.index('type')]; nm = E[:, ef.index('name_or_index')]; WE = et.index('weak'); size = N[:, nf.index('self_size')]
    out = {}
    for mark in marks:
        tgt = [i for i in np.nonzero(np.isin(nm, [q for q, s in enumerate(st) if s == mark]) & ((ty == et.index('property'))))[0]]
        if not tgt: out[mark] = 'not held'; continue
        src_node = int(np.searchsorted(start, tgt[0], side='right') - 1); ban = set(); P = []
        for r in range(k):
            par = {0: None}; dq = collections.deque([0]); found = False
            while dq:
                u = dq.popleft()
                if u == src_node: found = True; break
                for e in range(start[u], start[u + 1]):
                    if ty[e] == WE or e in ban: continue
                    v = int(to[e])
                    if v not in par: par[v] = (u, e); dq.append(v)
            if not found: break
            L = []; u = src_node; last = None
            while par[u] is not None:
                pu, e = par[u]; lab = st[nm[e]] if et[ty[e]] not in ('element', 'hidden') else '[%d]' % nm[e]; L.append('%s %s' % (name(u), ('.' + lab) if lab else '')); last = e if last is None else last; u = pu
            P.append(' <- '.join(L[:14])); ban.add(last)
        out[mark] = P or ['(only weak)']
    return out
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc'])
        cx = await b.new_context(viewport={'width': W, 'height': H}); pg = await cx.new_page(); pg.set_default_timeout(900000); base = f'http://127.0.0.1:{s.server_address[1]}/index.html'
        await pg.goto(base + '?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods', timeout=300000); await pg.evaluate('()=>{' + SAVE.replace('LVN', '24') + '}'); await pg.goto(base + '?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods', timeout=300000); await pg.evaluate('()=>{' + MORE + '}'); await pg.close()
        pg = await cx.new_page(); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(base); await pg.wait_for_function("document.body.classList.contains('ready')", timeout=300000); await pg.wait_for_timeout(1500); await pg.click('#playbtn'); await pg.wait_for_timeout(3000)
        if await pg.evaluate("!!document.querySelector('#lclose')&&document.querySelector('#lclose').offsetParent!==null"): await pg.click('#lclose')
        await pg.wait_for_timeout(3000); MARK = "()=>{window.__gn=(window.__gn||0);const g=__dmh;if(!g.__mk){g.__mk=++window.__gn;g['oldgame'+g.__mk]={};}return g.__mk}"; print('town, game', await pg.evaluate(MARK), flush=True)
        for k in KEYS:
            n = ORD.index(k); await pg.evaluate("()=>{window.__loaded=null;__dmh.onVillage('gate');}"); await pg.wait_for_timeout(500); await pg.evaluate("(n)=>{const c=document.querySelector('[data-lvl=\"'+n+'\"]');if(c)c.click();}", n); await pg.wait_for_timeout(300)
            for i in range(5):
                if await pg.evaluate("!!document.querySelector('#lbstart')&&document.querySelector('#lbstart').offsetParent!==null"): break
                await pg.evaluate("()=>{const L=[...document.querySelectorAll('#lobby button')].filter(b=>b.offsetParent&&/next|solo|play|choose|loadout|on|go/i.test(b.textContent));if(L.length)L[L.length-1].click();}"); await pg.wait_for_timeout(500)
            await pg.evaluate("()=>{const b=document.querySelector('#lbstart');if(b)b.click();}"); await pg.wait_for_function('window.__loaded', timeout=300000); await pg.wait_for_timeout(500); print('in', k, 'game', await pg.evaluate(MARK), flush=True)
            await pg.evaluate("()=>{const g=__dmh,P=g.player;g.godMode=true;P.god=true;for(let i=0;i<240;i++)__sim(1,()=>({fire:(i>>3)%2,firePressed:i%9===0?1:0,fwd:1,lookX:6}));}"); await pg.wait_for_timeout(1500)
            await pg.evaluate("()=>{const g=__dmh;g.levelDone=true;g.victory=true;}"); await pg.wait_for_timeout(1200); await pg.evaluate("()=>{const b=document.querySelector('[data-home]');if(b)b.click();}"); await pg.wait_for_timeout(1200); await pg.wait_for_function("window.__dmh&&__dmh.built&&__dmh.village&&__dmh.village.on", timeout=200000); await pg.wait_for_timeout(2500); print('home, game', await pg.evaluate(MARK), flush=True)
        cdp = await cx.new_cdp_session(pg); await pg.evaluate('()=>{gc();gc();}'); await pg.wait_for_timeout(1500); await pg.evaluate('()=>{gc();}'); chunks = []
        cdp.on('HeapProfiler.addHeapSnapshotChunk', lambda e: chunks.append(e['chunk'])); n = await pg.evaluate('window.__gn'); await cdp.send('HeapProfiler.takeHeapSnapshot', {'reportProgress': False}); await b.close()
    S = ''.join(chunks); print('snapshot', len(S) // 1048576, 'MB', flush=True)
    for k, v in paths(S, ['oldgame%d' % i for i in range(1, n + 1)]).items(): print(k, '\n   ' + '\n   '.join(v) if isinstance(v, list) else v)
    s.shutdown()
asyncio.run(main())
