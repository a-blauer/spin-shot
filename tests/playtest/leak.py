import asyncio, json, functools, http.server, threading
from playwright.async_api import async_playwright
PORT=8793
async def main():
    h=functools.partial(http.server.SimpleHTTPRequestHandler, directory='/tmp/fldist'); h.log_message=lambda *a:None
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),h); threading.Thread(target=srv.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-precise-memory-info','--js-flags=--expose-gc'])
        pg=await b.new_page(viewport={'width':640,'height':360})
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test')
        await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta',timeout=240000)
        await pg.evaluate('(()=>{__metaOff(); __Meta.setCreated(); window.__dmhHold=true;})()')
        for i in range(10):
            await pg.evaluate('(()=>{ __Meta.setLevelPick(1); __beginRun(); __sim(600,{}); })()')
            await pg.evaluate('(() => { const g = __dmh; window.__oldG = g; __village.goVillage(); })()')
            await pg.wait_for_function('window.__dmh !== window.__oldG && window.__dmh.built', timeout=240000)
            await pg.wait_for_timeout(500)
            m = await pg.evaluate('(() => { if (window.gc) gc(); const r = __renderer.info.memory; return { heap: Math.round(performance.memory.usedJSHeapSize/1e6), geo: r.geometries, tex: r.textures, prog: __renderer.info.programs ? __renderer.info.programs.length : -1 }; })()')
            print(i, m, flush=True)
        await b.close()
    srv.shutdown()
asyncio.run(main())
