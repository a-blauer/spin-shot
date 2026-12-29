# layers.py DIST [W H] : the menu's pages on a very wide screen: how many layers of their own the browser keeps for each and how many megabytes of picture that is; and what one click costs it in style, layout, painting and laying together (a trace) (NOTES 553)
import asyncio, sys, re, json, os, collections, http.server, threading, functools
from playwright.async_api import async_playwright
D = sys.argv[1]; W, H = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (3175, 1323); ml = open('/tmp/w33/menulag.py').read(); SAVE = re.search(r"SAVE = '''(.*?)'''", ml, re.S).group(1); MORE = re.search(r"MORE = '''(.*?)'''", ml, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); u = f'http://127.0.0.1:{s.server_address[1]}/index.html?test'
        async def boot(): await pg.goto(u); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods', timeout=300000)
        await boot(); await pg.evaluate('()=>{' + SAVE.replace('LVN', '24') + '}'); await boot(); await pg.evaluate('()=>{' + MORE + '}'); await pg.evaluate("async()=>{document.getElementById('title').style.display='none';await __goVillage();__dmh.render=()=>{};}"); await pg.wait_for_timeout(2500)
        cdp = await pg.context.new_cdp_session(pg); L = {}
        cdp.on('LayerTree.layerTreeDidChange', lambda e: L.__setitem__('l', e.get('layers') or L.get('l') or [])); await cdp.send('DOM.enable'); await cdp.send('LayerTree.enable')
        for k in ('gate', 'mods', 'gunshop', 'lectern', 'wardrobe', 'records', 'settings'):
            await pg.evaluate("(k)=>{const c=document.querySelector('#cok');if(c&&c.offsetParent)c.click();window.__onVillage(k)}", k); await pg.wait_for_timeout(1800)
            ls = [q for q in L.get('l', []) if q.get('drawsContent')]; mb = sum(q['width'] * q['height'] * 4 for q in ls) / 1048576; big = sorted(ls, key=lambda q: -q['width'] * q['height'])[:6]; nm = []
            for q in big:
                n = ''
                if q.get('backendNodeId'):
                    try: o = await cdp.send('DOM.resolveNode', {'backendNodeId': q['backendNodeId']}); r = await cdp.send('Runtime.callFunctionOn', {'objectId': o['object']['objectId'], 'functionDeclaration': "function(){return (this.tagName||'')+'#'+(this.id||'')+'.'+(typeof this.className==='string'?this.className:'')}", 'returnByValue': True}); n = r['result'].get('value', '')
                    except Exception as e: n = '?'
                nm.append('%s %dx%d' % (n[:34], q['width'], q['height']))
            await b.start_tracing(page=pg, categories=['devtools.timeline', 'cc', 'viz', 'disabled-by-default-devtools.timeline']); el = await pg.evaluate("async()=>{const L=[...document.querySelectorAll('button,[data-id],[data-page],.wit,[data-lvl]')].filter(e=>e.offsetParent&&!e.closest('#shellbar')&&!e.closest('#shell')&&!/start|delete|reset|back|leave|clear|import|export|join|create|host|full|close/i.test((e.textContent||'')+(e.id||'')));for(let i=0;i<4;i++){const e=L[Math.floor((i+0.5)/4*L.length)];if(e){e.click();await new Promise(r=>setTimeout(r,450));}}return L.length}"); T = json.loads(await b.stop_tracing())['traceEvents']; C = collections.Counter(); X = collections.Counter()
            for e in T:
                if e.get('ph') == 'X' and e.get('dur') and e['name'] in ('UpdateLayoutTree', 'Layout', 'PrePaint', 'Paint', 'RasterTask', 'Layerize', 'Commit', 'FunctionCall', 'EventDispatch', 'Decode Image', 'ImageDecodeTask', 'DrawFrame', 'Viz::SkiaRenderer::DrawPasses', 'GPUTask', 'MinorGC', 'MajorGC', 'Decode LazyPixelRef'): C[e['name']] += e['dur'] / 1000; X[e['name']] = max(X[e['name']], e['dur'] / 1000)
            print('%s: %d layers, %.0f MB | %s' % (k, len(ls), mb, '; '.join(nm))); print('     four clicks:', ', '.join('%s %.0f (max %.0f)' % (n, v, X[n]) for n, v in C.most_common(12)), flush=True); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        await b.close()
    s.shutdown()
asyncio.run(main())
