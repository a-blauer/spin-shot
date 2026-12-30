# realms.py DIST OUTDIR [W H] : (NOTES 569) the map page once level 25 is cleared: too low a mastery level, high enough, back to the valley, the visitor's card
import asyncio, sys, re, os, http.server, threading, functools, json
LV = int(os.environ.get('LV', '26'))   # which level's card
from playwright.async_api import async_playwright
D, OUT = sys.argv[1], sys.argv[2]; W = int(sys.argv[3]) if len(sys.argv) > 3 else 1600; H = int(sys.argv[4]) if len(sys.argv) > 4 else 900
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
src = open('/home/claude/dmh-test/menus.py').read(); SAVE = re.search(r"SAVE='''(.*?)'''", src, re.S).group(1).replace('LVN', '25')
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(240000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000); await pg.evaluate('()=>{' + SAVE + '}'); await pg.reload(); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
        ST = "()=>{const M=__meta.Meta,q=(s)=>document.querySelector(s);return {cleared:M.levelsCleared(),ml:M.masteryLevel(),pick:M.levelPick(),start:q('#lbstart')&&q('#lbstart').textContent,off:q('#lbstart')&&q('#lbstart').disabled,pins:document.querySelectorAll('.gpin').length,tabs:[...document.querySelectorAll('.gtab')].map(e=>e.textContent+(e.classList.contains('on')?'*':'')),pin26:q('[data-lvl=\"" + str(LV) + "\"]')&&q('[data-lvl=\"" + str(LV) + "\"]').className+' | '+q('[data-lvl=\"" + str(LV) + "\"]').title,give:[...document.querySelectorAll('.lgrow b')].map(e=>e.textContent).slice(0,12),mods:document.querySelectorAll('.lgmods span').length};}"
        await pg.evaluate("()=>{const M=__meta.Meta;M.setUnlockAll(false);for(let k=1;k<" + str(LV) + ";k++)M.clearLevel(k);__levels();document.getElementById('title').style.display='none';M.setLevelPick(" + str(LV) + ");__openLobby();}"); await pg.wait_for_timeout(1500); print('low', json.dumps(await pg.evaluate(ST))); await pg.screenshot(path=OUT + '/realm_low.png')
        await pg.evaluate("()=>{const M=__meta.Meta;for(const g of ['Copperhead','Saloon Six','Quarter Horse','Homesteader','Rustler','Iron Mule','Thresher','Sawbuck'])M.addGunKill(g,4e6);__openLobby();}"); await pg.wait_for_timeout(1200); print('high', json.dumps(await pg.evaluate(ST))); await pg.screenshot(path=OUT + '/realm_high.png')
        await pg.evaluate("()=>{const e=document.querySelector('.lgcard.first');e&&e.scrollIntoView();}"); await pg.wait_for_timeout(400); await pg.screenshot(path=OUT + '/card.png'); await pg.click('[data-sheet="0"]'); await pg.wait_for_timeout(1200); print('valley', json.dumps(await pg.evaluate(ST))[:400]); await pg.screenshot(path=OUT + '/realm_valley.png')
        await pg.evaluate("()=>{const M=__meta.Meta;M.clearLevel(30);document.querySelectorAll('.gclose,.vclose').forEach(e=>e.click());window.__onVillage('records');}"); await pg.wait_for_timeout(1500); await pg.evaluate("()=>{for(let i=0;i<4;i++)for(const b of document.querySelectorAll('button'))if(/^(Continue|Next|Close)$/.test(b.textContent.trim())&&b.offsetParent)b.click();}"); await pg.wait_for_timeout(1500);  await pg.screenshot(path=OUT + '/hall.png'); await pg.evaluate("()=>{const e=document.querySelector('.hl-wall');if(e)e.scrollTop=1e5;}"); await pg.wait_for_timeout(500); await pg.screenshot(path=OUT + '/hall2.png')
        await b.close()
    s.shutdown()
asyncio.run(main())
