import asyncio, sys, http.server, threading, functools, json
from playwright.async_api import async_playwright
D = sys.argv[1]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width': 640, 'height': 360}); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); u = f'http://127.0.0.1:{s.server_address[1]}/index.html?test'
        await pg.goto(u); await pg.wait_for_function('window.__Meta && window.__dmh', timeout=180000)
        r = await pg.evaluate("""()=>{const M=__Meta;__metaOff();const o=JSON.parse(M.exportSave()),S=o.save,X=__mods.GUN_XP[30]+5;
          S.stats=S.stats||{};S.stats.lvCleared=9;S.legend={Copperhead:1,Lawman:1};S.gunXp={Copperhead:X,'Legendary Copperhead':X,Lawman:900,'Legendary Lawman':100,Sawbuck:X};S.gunShards={Copperhead:3,'Legendary Copperhead':2,Sawbuck:1};S.shards=1;delete S.legV;S.perk=undefined;
          S.modsGun={Copperhead:['rate'],'Legendary Copperhead':['crit'],Lawman:['mag']};S.mods={rate:3,crit:4,mag:2};S.keyGun={};S.evolved={Copperhead:1};S.loadout=['Copperhead','Legendary Copperhead'];S.starter='Copperhead';S.legV=0;S.presets={gunner:[{guns:['Copperhead','Lawman'],mods:{Copperhead:['rate']},keys:{},jw:[],spell:[]}]};
          localStorage.setItem(o.key,JSON.stringify(S));window.__S=1;return o.key;}""")
        await pg.goto(u + '&x=1'); await pg.wait_for_function('window.__Meta && window.__dmh', timeout=180000)
        print(await pg.evaluate("""()=>{const M=__Meta;__metaOff();const S=JSON.parse(M.exportSave()).save;return JSON.stringify({shards:M.shards(),leg:M.legendaries(),perk:[M.gunPerk('Copperhead'),M.perkCost('Copperhead')],lvl:[M.gunLevel('Legendary Copperhead'),M.gunLevel('Legendary Lawman'),M.gunLevel('Copperhead')],mast:M.masteryLevel(),load:M.loadout(),own:M.ownedGuns(),mods:S.modsGun,evo:S.evolved,pres:S.presets.gunner[0].guns,notes:S.notes,setp:M.setPerk('Copperhead',1),sh:M.shards(),gs:S.gunShards})}"""))
        await b.close()
    s.shutdown()
asyncio.run(main())
