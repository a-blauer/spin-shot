# the page against a stand-in for its database: does it save, come back, take what was saved elsewhere, and say so when it can't
import asyncio, http.server, threading, functools, json
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
DB = """(() => { const D = JSON.parse(sessionStorage.getItem('D') || '{}'); let cb = null; const snap = () => ({ metadata: { fromCache: false }, docs: Object.keys(D).map((id) => ({ id, exists: true, data: () => Object.freeze(JSON.parse(JSON.stringify(D[id]))) })) });
 window.__D = D; window.__other = (id, v) => { D[id] = v; cb && cb(snap()); };
 const db = { doc: (p) => ({ set: async (v) => { if (window.__bad) throw new Error('no'); await new Promise((r) => setTimeout(r, 60)); D[p.split('/')[1]] = JSON.parse(JSON.stringify(v)); sessionStorage.setItem('D', JSON.stringify(D)); setTimeout(() => cb && cb(snap()), 30); } }), collection: () => ({ onSnapshot: (f) => { cb = f; setTimeout(() => f(snap()), 80); return () => {}; } }) };
 window.claude = { use: async (n) => (n === 'db' ? db : null) }; })();"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory='/home/claude/jewelpage')); threading.Thread(target=s.serve_forever, daemon=True).start(); u = f'http://127.0.0.1:{s.server_address[1]}/index.html'
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome'); c = await b.new_context(viewport={'width': 1500, 'height': 1000}); await c.add_init_script(DB); pg = await c.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:200]))
        st = lambda: pg.evaluate("document.querySelector('#state').textContent")
        await pg.goto(u); await pg.wait_for_selector('article'); await pg.wait_for_timeout(400); print('start:', await st())
        await pg.click('[data-id=r_crystal] button[data-t="Too strong"]'); await pg.type('[data-id=r_crystal] textarea', 'Make it 1 mod at every level.'); await pg.fill('[data-id=r_hawk] input[data-n=RangeDamage][data-i="1"]', '80%'); await pg.type('[data-id=g_drops] textarea', 'Bosses should always drop one.')
        print('typing:', await st()); await pg.wait_for_timeout(1300); print('after:', await st()); print(json.dumps(await pg.evaluate("window.__D"))[:700])
        await pg.evaluate("__other('r_heart', { note: 'from my phone', tags: ['Good', 'x<b>'], nums: { MaxHealth: ['20', ''] } })"); print('from elsewhere:', await pg.evaluate("[document.querySelector('[data-id=r_heart] textarea').value, document.querySelector('[data-id=r_heart] input').value, document.querySelectorAll('[data-id=r_heart] [aria-pressed=true]').length, document.querySelectorAll('article.mine').length, document.querySelectorAll('#box a.mine').length]"))
        await pg.click('.chip[data-c=mine]'); print('mine shows', await pg.evaluate("[...document.querySelectorAll('article')].filter(a=>!a.hidden).map(a=>a.dataset.id)")); await pg.screenshot(path='/tmp/w36/jw/mine.png')
        await pg.click('.chip[data-c=spells]'); print('spells', await pg.evaluate("[...document.querySelectorAll('article')].filter(a=>!a.hidden).length")); await pg.fill('#find', 'crit'); print('spells + crit', await pg.evaluate("[...document.querySelectorAll('article')].filter(a=>!a.hidden).map(a=>a.dataset.id)")); await pg.click('#box a[data-go=n_king]'); await pg.wait_for_timeout(300); print('box goes to', await pg.evaluate("[location.hash, Math.round(document.querySelector('[data-id=n_king]').getBoundingClientRect().top), document.querySelector('#find').value]"))
        await pg.reload(); await pg.wait_for_selector('article'); await pg.wait_for_timeout(500); print('reloaded:', await st(), await pg.evaluate("[document.querySelector('[data-id=r_crystal] textarea').value, document.querySelector('[data-id=r_hawk] input[data-n=RangeDamage][data-i=\"1\"]').value]"))
        await pg.evaluate("window.__bad = 1"); await pg.type('[data-id=r_iron] textarea', 'x'); await pg.wait_for_timeout(1000); print('cannot save:', await st()); await c.grant_permissions(['clipboard-read', 'clipboard-write']); await pg.click('#copy'); await pg.wait_for_timeout(200); print(await pg.evaluate("navigator.clipboard.readText()")); print('errors', er); await b.close()
    s.shutdown()
asyncio.run(main())
