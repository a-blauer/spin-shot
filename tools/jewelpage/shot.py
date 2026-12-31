import asyncio, http.server, threading, functools, sys
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory='/home/claude/jewelpage')); threading.Thread(target=s.serve_forever, daemon=True).start(); u = f'http://127.0.0.1:{s.server_address[1]}/index.html'
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for nm, w, h, sch in (('wide', 1500, 1000, 'light'), ('dark', 1500, 1000, 'dark'), ('phone', 390, 844, 'light')):
            c = await b.new_context(viewport={'width': w, 'height': h}, color_scheme=sch); pg = await c.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:200])); await pg.goto(u); await pg.wait_for_selector('article'); await pg.wait_for_timeout(900)
            await pg.screenshot(path=f'/tmp/w36/jw/{nm}_0.png'); await pg.evaluate("document.querySelector('#r-crystal').scrollIntoView()"); await pg.wait_for_timeout(500)
            if nm != 'phone':
                await pg.fill('[data-id=r_crystal] textarea', 'Too good with the poison mod. Make it 1 mod at every level.'); await pg.fill('[data-id=r_crystal] input[data-n=MaxHealth][data-i="1"]', '12'); await pg.click('[data-id=r_crystal] button[data-t="Too strong"]')
            await pg.wait_for_timeout(300); await pg.screenshot(path=f'/tmp/w36/jw/{nm}_1.png'); print(nm, er, await pg.evaluate("[document.documentElement.scrollWidth, innerWidth, document.querySelector('#state').textContent, document.querySelectorAll('article').length]")); await c.close()
        await b.close()
    s.shutdown()
asyncio.run(main())
