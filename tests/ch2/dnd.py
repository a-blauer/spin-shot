# drag and drop on the mod bench, with a real mouse: dnd.py DIST OUTDIR
import asyncio, sys, json, http.server, threading, functools, os
from playwright.async_api import async_playwright
DIST, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
SET = """()=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();for(const g of ['Copperhead','Quarter Horse','Intervention'])M.addGunKill(g,200000);M.addGunKill('Copperhead',0);
 for(const id of ['rate','reload','mag','crit','pierce','bounce','head','dmg','split'])M.giveMod(id);const K=(window.__keys=(window.__KEYS||[]));for(const id of K)M.giveMod(id);window.__dmhHold=true;__dmh.render=()=>{};let n=0;__modBench.show(()=>{n++;window.__chg=n;});return [M.ownedGuns(),M.loadout(),M.gunSlots('Copperhead'),M.gunLevel('Copperhead')];}"""
ST = """()=>{const M=__Meta,o={};for(const g of M.ownedGuns())o[g]=[M.modsOn(g),M.keyOn(g)];return {o,open:__modBench.isOpen(),chg:window.__chg||0,drag:!!document.querySelector('.mb-drag'),marks:document.querySelectorAll('.mb-can,.mb-hot,.mb-swap,.mb-from').length,on:(document.querySelector('.rlist .it.on b')||{}).textContent};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 1366, 'height': 768}); pg.set_default_timeout(240000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__modBench', timeout=240000)
        keys = sys.argv[3].split(',') if len(sys.argv) > 3 else []
        await pg.evaluate('(k)=>{window.__KEYS=k}', keys); print(json.dumps(await pg.evaluate(SET))); await pg.wait_for_timeout(700)
        async def mid(sel, i=0):
            r = await pg.evaluate("""([q,i])=>{const L=[...document.querySelectorAll(q)],n=L[i];if(!n)return null;n.scrollIntoView&&n.closest('.rlist,.jrs')&&n.scrollIntoView({block:'nearest'});const r=n.getBoundingClientRect();return [r.left+r.width/2,r.top+Math.min(r.height/2,46)]}""", [sel, i]); return r
        async def drag(a, z, name=None, esc=False):
            A = await mid(*a); await pg.mouse.move(*A); await pg.mouse.down(); await pg.mouse.move(A[0] + 12, A[1] + 6, steps=3)
            Z = await mid(*z) if z else [20, 20]; await pg.mouse.move(*Z, steps=8); await pg.wait_for_timeout(60)
            if name: await pg.screenshot(path=f'{OUT}/{name}.png')
            if esc: await pg.keyboard.press('Escape'); await pg.wait_for_timeout(60)
            await pg.mouse.up(); await pg.wait_for_timeout(160); return await pg.evaluate(ST)
        say = lambda k, r: print(k, json.dumps(r), flush=True)
        await pg.screenshot(path=f'{OUT}/0.png')
        say('jar rate -> socket 1', await drag(('.jr[data-sel="rate"]',), ('.bsk[data-sk="0"]',), '1'))
        say('jar reload -> gun picture', await drag(('.jr[data-sel="reload"]',), ('.bn-art',), '2'))
        say('jar mag -> far empty socket', await drag(('.jr[data-sel="mag"]',), ('.bsk.empty[data-sk]:not(.key)', 1)))
        say('jar crit -> full socket 1 (replace)', await drag(('.jr[data-sel="crit"]',), ('.bsk[data-sk="0"]',), '3'))
        say('socket 1 -> socket 3 (swap)', await drag(('.bsk[data-sk="0"]',), ('.bsk[data-sk="2"]',), '4'))
        say('jar pierce -> other gun on the rack', await drag(('.jr[data-sel="pierce"]',), ('.rlist .it[data-gun]:not(.on)',), '5'))
        say('jar pierce (on the other gun) -> this gun', await drag(('.jr[data-sel="pierce"]',), ('.bsk.empty[data-sk]:not(.key)',)))
        say('socket 1 -> shelf (off)', await drag(('.bsk[data-sk="0"]',), ('.jrs',), '6'))
        say('let go outside', await drag(('.jr[data-sel="bounce"]',), None))
        say('escape', await drag(('.jr[data-sel="bounce"]',), ('.bsk.empty[data-sk]:not(.key)',), None, True))
        if keys:
            say('keystone -> socket', await drag((f'.jr[data-sel="{keys[0]}"]',), ('.bsk.key[data-sk]',), '7')); say('keystone 2 -> replaces', await drag((f'.jr[data-sel="{keys[1]}"]',), ('.bsk.key[data-sk]',))); say('keystone -> mod socket (no)', await drag((f'.jr[data-sel="{keys[0]}"]',), ('.bsk[data-sk="0"]',))); say('keystone -> other gun', await drag((f'.jr[data-sel="{keys[0]}"]',), ('.rlist .it[data-gun]:not(.on)',), '8')); say('keystone off', await drag(('.bsk.key.full',), ('.jrs',)))
        A = await mid('.jr[data-sel="bounce"]'); await pg.mouse.click(*A); await pg.wait_for_timeout(100); say('a plain click still picks', [await pg.evaluate("(document.querySelector('.bn-sheet h2')||{}).textContent"), await pg.evaluate(ST)])
        await pg.mouse.dblclick(*A); await pg.wait_for_timeout(150); say('double click equips', await pg.evaluate(ST))
        await b.close()
    s.shutdown()
asyncio.run(main())
