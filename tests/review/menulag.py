# menulag.py DIST [ROUNDS] : how long each window of the town's menu takes to come up: the program's own work (js), then until the next picture (style, layout, painting); and what it was busy with. The town behind is not drawn (there is no graphics card here), so this is what comes on top of it
import asyncio, sys, json, collections, http.server, threading, functools
from playwright.async_api import async_playwright
D = sys.argv[1]; N = int(sys.argv[2]) if len(sys.argv) > 2 else 2
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
SAVE = '''const M=__meta.Meta,D=__DATA;M.setCreated();const S0=JSON.parse(M.exportSave());let s=typeof S0.save==='string'?JSON.parse(S0.save):S0.save;
s.levels=Object.assign(s.levels||{},{cleared:LVN,pick:Math.min(23,LVN+1)});s.spores=18450;s.ap=40;s.stats=Object.assign(s.stats,{xp:41000,kills:18231,headshots:5210,lvCleared:LVN,cls_gunner:5200,cls_gunslinger:900,cls_mage:2300,runs:61});
S0.save=typeof S0.save==='string'?JSON.stringify(s):s;const e=M.importSave(JSON.stringify(S0));return String(e);'''
MORE = '''const M=__meta.Meta,D=__DATA;const ms=__mods.MODS.map(m=>m.id);ms.forEach((id,i)=>{if(i%3!==1)M.giveMod(id);if(i%7===0)M.giveMod(id)});const G=M.ownedGuns();
const C=__COS();let i=0;for(const k in C)for(const I of C[k])if(++i%3===0)M.giveCos(k,I.id);M.setLook('hat','cowboy');for(const id of M.modsOwned().slice(0,9))M.toggleMod(M.loadout()[0],id);__metaOff();M.save();return [G.length,M.modsOwned().length,M.levelsCleared()].join()'''
OPEN = """async(k)=>{const g=__dmh;const t0=performance.now();window.__onVillage(k);const js=performance.now()-t0;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const pic=performance.now()-t0;let last=performance.now(),worst=0,busy=0;const end=last+2500;while(performance.now()<end){await new Promise(r=>requestAnimationFrame(r));const n=performance.now();worst=Math.max(worst,n-last);if(n-last>50)busy+=n-last;last=n;}return [Math.round(js),Math.round(pic),Math.round(worst),Math.round(busy)];}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 660}); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        u = f'http://127.0.0.1:{s.server_address[1]}/index.html?test'
        async def boot(): await pg.goto(u); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods', timeout=300000)
        await boot(); await pg.evaluate('()=>{' + SAVE.replace('LVN', '24') + '}'); await boot(); print('guns, mods, levels', await pg.evaluate('()=>{' + MORE + '}')); await pg.evaluate("async()=>{document.getElementById('title').style.display='none';await __goVillage();__dmh.render=()=>{};}"); await pg.wait_for_timeout(1500)
        cdp = await pg.context.new_cdp_session(pg); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', {'interval': 500})
        for r in range(N):
            for k in ('gate', 'mods', 'trainer', 'gunshop', 'lectern', 'wardrobe', 'records', 'settings'):
                await pg.evaluate("()=>{const c=document.querySelector('#cok');if(c&&c.offsetParent)c.click();}"); await cdp.send('Profiler.start'); v = await pg.evaluate(OPEN, k); P = (await cdp.send('Profiler.stop'))['profile']
                nodes = {m['id']: m for m in P['nodes']}; par = {c: m['id'] for m in P['nodes'] for c in m.get('children', [])}; tot = collections.Counter(); own = collections.Counter()
                for i, sid in enumerate(P['samples']):
                    dt = P['timeDeltas'][i]; own['%s:%d' % (nodes[sid]['callFrame']['functionName'] or '(anon)', nodes[sid]['callFrame']['lineNumber'] + 1)] += dt; seen = set(); j = sid
                    while j is not None:
                        c = nodes[j]['callFrame']; nm = '%s:%d' % (c['functionName'] or '(anon)', c['lineNumber'] + 1)
                        if nm not in seen: seen.add(nm); tot[nm] += dt
                        j = par.get(j)
                skip = ('(idle)', '(program)', '(root)', '(anon)', 'evaluate', 'UtilityScript', 'OPEN')
                print('%d %-9s js %5d ms, picture after %5d, then the slowest %5d, busy %5d |' % (r, k, *v), ', '.join('%s %.0f' % (a, t / 1000) for a, t in tot.most_common(60) if t > 8000 and not a.startswith(skip))[:520], flush=True)
                await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500)
        await b.close()
    s.shutdown()
asyncio.run(main())
