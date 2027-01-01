import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=sys.argv[1])); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        ctx = await b.new_context(viewport={'width': 400, 'height': 240}); pg = await ctx.new_page(); pg.set_default_timeout(300000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200])); u=f'http://127.0.0.1:{s.server_address[1]}/index.html?test'
        await pg.goto(u); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__meta)')
        # a save of somebody who has cleared 33 levels, claimed 31 and 32, and wears nothing of it
        r = await pg.evaluate("""()=>{const M=__meta.Meta;M.setCreated&&M.setCreated();const S=JSON.parse(M.exportSave());const s=typeof S.save==='string'?JSON.parse(S.save):S.save;s.stats.lvCleared=33;s.levels={...(s.levels||{}),cleared:33,pick:33};s.claimed=s.claimed||{};s.claimed['a:lvgun31']=1;s.claimed['a:lvgun32']=1;s.owned=s.owned||{guns:{},cos:{}};s.owned.cos=s.owned.cos||{};s.owned.cos['hat:lighthouse']=1;s.owned.cos['hat:caphat']=1;const K=Object.keys(localStorage).filter(k=>{try{const o=JSON.parse(localStorage[k]);return o&&o.stats&&o.claimed;}catch(e){return false;}});return [K,JSON.stringify(s)];}""")
        keys, save = r; print('keys', keys)
        await pg.evaluate("([K,s])=>{window.onbeforeunload=null;const k=K[0];Object.defineProperty(window,'__keep',{value:1});localStorage.setItem('zz_k',k);localStorage.setItem('zz_s',s);}", [keys, save]); await pg.close()
        pg = await ctx.new_page(); await pg.add_init_script("(()=>{const k=localStorage.getItem('zz_k'),s=localStorage.getItem('zz_s');if(k&&s){localStorage.setItem(k,s);localStorage.removeItem('zz_s');}})()"); await pg.goto(u); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__meta)')
        print(await pg.evaluate("()=>{const M=__meta.Meta;return JSON.stringify({lv:M.stat('lvCleared'),own:['shoulder:gull','waist:anchor','boots:flippers','neck:clam','hat:lighthouse','hat:diver','back:birdclock'].map(k=>[k,M.cosOwned(...k.split(':'))]),r31:M.milestone('a:lvgun31').reward.cos,r37:M.milestone('a:lvgun37').reward.cos});}")); await b.close()
    s.shutdown()
asyncio.run(main())
