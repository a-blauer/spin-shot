# jewelry in play: kills give XP, a level-up card, what drops is never a piece you have, and the recap. jwplay.py DIST OUTDIR ; W H
import asyncio, sys, re, os, json, http.server, threading, functools
from playwright.async_api import async_playwright
src = open('/tmp/w33/rev.py').read(); ENTER = eval(re.search(r'ENTER = (""".*?""" % os\.environ\.get\(\'PERF\', \'0\'\))', src, re.S).group(1))
D, OUT = sys.argv[1:3]; W,H=int(os.environ.get('W',1600)),int(os.environ.get('H',900))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    os.makedirs(OUT, exist_ok=True)
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        run = lambda js: pg.evaluate("async()=>{const g=__dmh,D=g.descent,P=g.player,M=__meta.Meta,V=__THREE.Vector3;" + js + "}")
        await pg.evaluate("()=>{const M=__meta.Meta;M.setCreated();M.addJewel({b:'r_heart'});M.addJewel({b:'r_copper'});M.addJewel({b:'n_king'});}")
        await pg.evaluate("()=>{const o=window.setTimeout;window.setTimeout=(f,t,...a)=>((t===3500||t===4000)&&/el\w*\.(remove|classList)/.test(String(f)))?0:o(f,t,...a)}")
        await pg.evaluate(ENTER, ['bough', ''])
        print('worn', await run("return JSON.stringify(M.worn().map(it=>[it.b,it.x,M.jewelInfo(it.u).level]))"), 'max health', await run("return P.maxHealth"))
        # kills by hand: 130 ordinary, 5 elites
        print(await run("""const H0=P.maxHealth;let n=0;const E=(o)=>Object.assign({ai:'Walker',pos:P.pos.clone(),money:10,has:()=>false,def:{},type:0},o);
          for(let i=0;i<130;i++){try{P.onEnemyKilled(E({}),false)}catch(e){return 'ERR '+e.stack.slice(0,400)}n++}
          return JSON.stringify([n,M.worn().map(it=>[it.b,Math.round(it.x),M.jewelInfo(it.u).level]),H0,P.maxHealth,[...(P.jwUp||[])]])"""))
        await pg.wait_for_timeout(600); await pg.screenshot(path=f'{OUT}/up_{W}.jpg', type='jpeg', quality=90)
        print(await run("""const E=(o)=>Object.assign({ai:'Walker',pos:P.pos.clone(),money:10,has:()=>false,def:{},type:0},o);
          for(let i=0;i<900;i++)P.onEnemyKilled(E({elite:i%12===0}),false); return JSON.stringify([M.worn().map(it=>[it.b,Math.round(it.x),M.jewelInfo(it.u).level]),P.maxHealth,[...(P.jwUp||[])]])"""))
        await pg.wait_for_timeout(500); await pg.screenshot(path=f'{OUT}/up2_{W}.jpg', type='jpeg', quality=90)
        # a boss's drops, five hundred times over: never one you have, never one twice, and an XP ball when all are had
        print(await run("""const seen=[],balls=[];const sp=g.pickups.spawn.bind(g.pickups);g.pickups.spawn=(k,at,L)=>{if(k==='Loot'&&L.kind==='jewel')seen.push(L.it.b);else if(k==='Loot'&&L.kind==='xp')balls.push(L.id);};
          const E={ai:'Walker',pos:P.pos.clone(),money:10,has:()=>false,isBoss:true,def:{}};for(let i=0;i<1500;i++){P.jwN=0;P.sporeDrop(E);}g.pickups.spawn=sp;
          const have=M.jewelsHave();return JSON.stringify([seen.length,new Set(seen).size,seen.filter(b=>have.includes(b)),balls.length,P.jwPend.size])"""))
        # pick up one new piece, and one you have already
        print(await run("""const {grantLoot}=window.__loot||{};return typeof grantLoot"""))
        print(await run("""g.pickups.spawn('Loot',P.pos.clone(),{kind:'jewel',it:{b:'r_match'},name:'Matchhead Ring'});g.pickups.spawn('Loot',P.pos.clone(),{kind:'jewel',it:{b:'r_heart'},name:'Rosehip Band'});for(let i=0;i<90;i++)__sim(1);return JSON.stringify([M.jewels().map(it=>it.b),P.xpbRun,P.jwRun])"""))
        await pg.wait_for_timeout(500); await pg.screenshot(path=f'{OUT}/got_{W}.jpg', type='jpeg', quality=90)
        await run("P.sporesRun=1200;P.kills=430;g.levelDone=true;g.victory=true;return 1"); await pg.wait_for_timeout(2500); await pg.screenshot(path=f'{OUT}/recap_{W}.jpg', type='jpeg', quality=90)
        await b.close()
    s.shutdown()
asyncio.run(main())
