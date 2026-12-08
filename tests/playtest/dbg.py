import asyncio, sys, json, functools, http.server, threading
from playwright.async_api import async_playwright
PORT=8792
BOT=open('bot.js').read()
async def main():
    h=functools.partial(http.server.SimpleHTTPRequestHandler, directory='/tmp/fldist'); h.log_message=lambda *a:None
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),h); threading.Thread(target=srv.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':960,'height':540})
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test')
        await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__mods && window.__Meta',timeout=240000)
        await pg.add_script_tag(content=BOT)
        for js in sys.argv[1:]:
            print('js>', await pg.evaluate(js))
        await pg.screenshot(path='/home/claude/dmh-test/out/bot/dbg.png')
        await b.close()
    srv.shutdown()
asyncio.run(main())
