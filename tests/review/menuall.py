# menuall.py DIST OUTDIR W H [names,comma] : (NOTES 603) every page of the menus with the save of somebody far along: a Gunslinger with three guns, five mods in each, 26 levels cleared. Prints what is cut: boxes that end below the window or outside their own parent, and lists whose last row is hidden by a hard edge. CLS=sniper|gunner|...
import asyncio, sys, os, re, http.server, threading, functools, json
from playwright.async_api import async_playwright
D, OUT, W, H = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); ONLY = sys.argv[5].split(',') if len(sys.argv) > 5 else None; CLS = os.environ.get('CLS', 'gunslinger'); LVN = os.environ.get('LVN', '26'); SHOT = os.environ.get('SHOT', '1') == '1'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
SAVE = '''const M=__meta.Meta;M.setCreated();const S0=JSON.parse(M.exportSave());let s=typeof S0.save==='string'?JSON.parse(S0.save):S0.save;s.levels=Object.assign(s.levels||{},{cleared:LVN,pick:16});s.spores=9045;s.stats=Object.assign(s.stats,{xp:941000,kills:58231,headshots:15210,lvCleared:LVN,cls_gunner:15200,cls_gunslinger:9000,cls_mage:12300,cls_sniper:9000,cls_brawler:9000,cls_engineer:9000,cls_bomber:9000,runs:161});S0.save=typeof S0.save==='string'?JSON.stringify(s):s;return String(M.importSave(JSON.stringify(S0)));'''
MORE = '''const M=__meta.Meta;const ms=__mods.MODS.map(m=>m.id);ms.forEach((id,i)=>{if(i%4!==1)M.giveMod(id);if(i%5===0)M.giveMod(id)});for(const g of ['Thumper','Thresher','Saloon Six','Homesteader','Rustler','Long Rider','Widowmaker','Boomtown','Hot Streak','Sidewinders','Stampede','Triple Crown','Dynamite Dan','Doorknocker','Windfall','Tesla Coil','Surveyor','Mammoth','Carpenter','Blunderbuss'])try{M.giveGun(g);}catch(e){}for(const g of ['Copperhead','Thumper','Thresher','Quarter Horse','Saloon Six','Homesteader','Iron Mule','Sawbuck','Rustler','Long Rider','Widowmaker','Intervention','Boomtown','Hot Streak'])try{M.addGunKill(g,4e6);}catch(e){}
const C=__COS();let i=0;for(const k in C)for(const I of C[k])if(++i%3===0)M.giveCos(k,I.id);M.setCls?M.setCls('CLS'):0;const own=M.ownedGuns();const want=['Thumper','Thresher','Copperhead'].filter(g=>own.includes(g)).concat(own).filter((g,i,a)=>a.indexOf(g)===i);const n=M.loadoutSize();for(let k=0;k<n;k++)M.setLoadoutSlot(k,want[k]);const L=M.loadout();for(const g of L){let c=0;for(const id of M.modsOwned()){if(c>=5)break;try{if(!M.modsOn(g).includes(id)&&!L.some(q=>M.modsOn(q).includes(id))){M.toggleMod(g,id);if(M.modsOn(g).includes(id))c++;}}catch(e){}}}try{M.addShards&&M.addShards(30);for(const g of L){M.evolveGun(g);M.makeLegend(g,1);}}catch(e){}for(let k=0;k<n;k++){const q='Legendary '+want[k];if(M.ownsGun(q))M.setLoadoutSlot(k,q);}__metaOff();M.save();return [M.cls(),L.join('/'),L.map(g=>M.modsOn(g).length).join('/'),M.masteryLevel(),M.levelsCleared()].join(' ')'''
CUT = '''()=>{const out=[],vis=(e)=>{const s=getComputedStyle(e);return s.display!=='none'&&s.visibility!=='hidden'&&+s.opacity>0.05;};const nm=(e)=>(e.id?'#'+e.id:'')+(e.className&&e.className.baseVal===undefined?'.'+String(e.className).trim().split(/\\s+/).join('.'):'')||e.tagName;const roots=[...document.querySelectorAll('#lobby,#vpanel,#shellbar,#pause,#wardrobe,#setpanel,#kit')].filter(e=>vis(e)&&e.getBoundingClientRect().width>50);
 for(const R of roots)for(const e of R.querySelectorAll('*')){if(!vis(e))continue;const r=e.getBoundingClientRect();if(r.width<4||r.height<4)continue;const s=getComputedStyle(e);if((s.overflowY==='auto'||s.overflowY==='scroll')&&e.scrollHeight>e.clientHeight+3)out.push(['scrolls',nm(e).slice(0,60),Math.round(r.top),Math.round(r.bottom),'more '+Math.round(e.scrollHeight-e.clientHeight),'mask '+(s.maskImage!=='none'||s.webkitMaskImage!=='none')]);
  let p=e.parentElement,cl=null;while(p&&p!==document.body){const q=getComputedStyle(p);if(q.overflowY!=='visible'||q.overflowX!=='visible'){cl=p;break;}p=p.parentElement;}
  const own=e.childElementCount===0&&(e.textContent.trim()||e.tagName==='IMG'||e.tagName==='svg');if(!own)continue;const cs=cl?getComputedStyle(cl):null,scr=cs&&(/auto|scroll/.test(cs.overflowY));if(!scr&&(r.bottom>innerHeight+2||r.right>innerWidth+2||r.left<-2))out.push(['off screen',nm(e).slice(0,50),(e.textContent||'').trim().slice(0,24),Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]);
  else if(cl&&!scr){const c=cl.getBoundingClientRect();if(r.bottom>c.bottom+3||r.right>c.right+3)out.push(['cut by '+nm(cl).slice(0,40),nm(e).slice(0,40),(e.textContent||'').trim().slice(0,24),Math.round(r.right-c.right),Math.round(r.bottom-c.bottom)]);}
  if(e.childElementCount===0&&e.scrollWidth>e.clientWidth+2&&s.textOverflow==='ellipsis')out.push(['shortened',nm(e).slice(0,40),(e.textContent||'').trim().slice(0,30),e.scrollWidth-e.clientWidth]);}return out.slice(0,40);}'''
T = "document.getElementById('title').style.display='none';"
async def main():
    os.makedirs(OUT, exist_ok=True); s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio']); pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(240000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); u = f'http://127.0.0.1:{s.server_address[1]}/index.html?test'
        async def boot(): await pg.goto(u); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__meta && window.__mods)', timeout=240000)
        await boot(); await pg.evaluate('()=>{' + SAVE.replace('LVN', LVN) + '}'); await boot(); print('save', await pg.evaluate('()=>{' + MORE.replace('CLS', CLS) + '}'), flush=True)
        await pg.evaluate("()=>{window.KeyClose=()=>dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}));window.__dmhHold=true;" + T + "}")
        async def claim(): await pg.evaluate("()=>{for(let i=0;i<6;i++){const c=document.getElementById('claim');if(c&&c.style.display==='flex'){const k=c.querySelector('#cok');k&&k.click();}}for(let i=0;i<4;i++)for(const b of document.querySelectorAll('button'))if(/^(Continue|Next)$/.test(b.textContent.trim())&&b.offsetParent)b.click();}")
        async def page(name, js, wait=1400):
            if js:
                try: await pg.evaluate('async()=>{' + js + '}')
                except Exception as e: print(name, 'ERR', str(e)[:200]); return
                await pg.wait_for_timeout(350); await claim()
            if ONLY and name not in ONLY: return
            await pg.wait_for_timeout(wait); r = await pg.evaluate(CUT); print('==', name); [print('   ', json.dumps(q, ensure_ascii=False)) for q in r]
            if SHOT: await pg.screenshot(path=f'{OUT}/{name}.jpg', type='jpeg', quality=88, timeout=120000)
        await page('play', "__onVillage('gate')"); await page('play2', "document.querySelector('[data-sheet=\"1\"]')&&document.querySelector('[data-sheet=\"1\"]').click()"); await page('kit', "document.querySelector('#lbnext').click()"); await page('mods', "__onVillage('mods')")
        for t, sel in (('trainer', '#vpanel .hltab, #vpanel [data-trt]'), ('jewel', ''), ('lectern', ''), ('wardrobe', ''), ('records', '#vpanel .hltab'), ('settings', '')):
            await page(t, f"__onVillage('{t}')")
            if sel:
                n = await pg.evaluate('(q)=>document.querySelectorAll(q).length', sel)
                for k in range(1, n): await page(f'{t}{k}', f"document.querySelectorAll('{sel}')[{k}].click()", 900)
        for k in ('build', 'shoulder', 'hat'): await page('ward_' + k, f"__onVillage('wardrobe');const e=document.querySelector('.wsl[data-page={k}]');e&&e.click()")
        await page('pause', "KeyClose();KeyClose();__setPaused(true)"); await b.close()
    s.shutdown()
asyncio.run(main())
