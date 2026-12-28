# oldsave.py DIST : somebody comes back with a save from before the Bear Trap went (the gun, its legendary, mods on it, one of his two guns): what he has afterwards
import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
D = sys.argv[1]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
SHOW = "()=>{const S=JSON.parse(localStorage.getItem(window.__KEY)||'{}'),M=__Meta;return {spores:S.spores,guns:Object.keys(S.owned.guns||{}).slice(0,12),legend:S.legend,xp:S.gunXp,mods:S.modsGun,loadout:M.loadout(),saved:S.loadout,notes:(S.notes||[]).slice(-2),v:S.rosterV,owns:[M.ownsGun('Bear Trap'),M.ownsGun('Legendary Bear Trap')]};}"
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 640, 'height': 360}); pg.set_default_timeout(400000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); U = f'http://127.0.0.1:{s.server_address[1]}/index.html?test'
        await pg.goto(U); await pg.wait_for_function('window.__dmh && window.__Meta', timeout=240000)
        for name, loadout, leg in (('in hand, with the legendary', ['Bear Trap', 'Copperhead'], True), ('owned only', ['Copperhead', 'Saloon Six'], False), ('the legendary in hand', ['Legendary Bear Trap', 'Bear Trap'], True), ('never had it', ['Copperhead', 'Saloon Six'], None)):
            await pg.evaluate("""([L,leg])=>{__Meta.save&&__Meta.save();window.__KEY=Object.keys(localStorage).find(k=>{try{const o=JSON.parse(localStorage.getItem(k));return o&&o.owned;}catch(e){return false;}})||window.__KEY;const S=JSON.parse(localStorage.getItem(window.__KEY)||'{}');S.owned=S.owned||{};S.owned.guns=Object.assign({},S.owned.guns);S.gunXp=Object.assign({},S.gunXp);S.modsGun=Object.assign({},S.modsGun);S.spores=100;S.rosterV=2;S.notes=[];
              if(leg!==null){S.owned.guns['Bear Trap']=1;S.gunXp['Bear Trap']=5000;S.modsGun['Bear Trap']=['rate','crit'];}if(leg){S.legend=Object.assign({},S.legend,{'Bear Trap':1});S.gunXp['Legendary Bear Trap']=9000;}S.loadout=L;S.starter=L[0];window.__put=JSON.stringify(S);}""", [loadout, leg])
            k = await pg.evaluate('window.__KEY'); v = await pg.evaluate('window.__put')
            await pg.add_init_script("if(!sessionStorage.getItem('done_%s')){sessionStorage.setItem('done_%s','1');localStorage.setItem(%s,%s);}window.__KEY=%s;" % (name.replace(' ', '_').replace(',', ''), name.replace(' ', '_').replace(',', ''), json.dumps(k), json.dumps(v), json.dumps(k)))
            await pg.goto(U); await pg.wait_for_function('window.__dmh && window.__Meta', timeout=240000); await pg.wait_for_timeout(500); await pg.evaluate('__Meta.save&&__Meta.save()'); print('---', name); print(json.dumps(await pg.evaluate(SHOW))[:900], flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
