# late_use.py DIST [KEY=kingsroad] : which programs the graphics card still has to make when a gun is first fired, a spell first cast, a thing first picked up, a creature's modifier first seen; after the loading screen of one level. Told of once each, with where it is made
import asyncio, sys, os, re, json, http.server, threading, functools
from playwright.async_api import async_playwright
D = sys.argv[1]; KEY = sys.argv[2] if len(sys.argv) > 2 else 'kingsroad'; src = open('/tmp/w33/late.py').read()
lab = None; exec(src[src.index('def lab(c):'):src.index('ACT = [')]); PR = "()=>__renderer.info.programs.map(p=>p.cacheKey)"
PATCH = re.search(r'await pg\.evaluate\("(\(\)=>\{.*?const P=__THREE\.Material.*?\})"\); had', src, re.S).group(1).encode().decode('unicode_escape'); WHO = re.search(r'who = await pg\.evaluate\("""(.*?)""", c\)', src, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 200, 'height': 112}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.evaluate(PATCH); cdp = await pg.context.new_cdp_session(pg); await cdp.send('Debugger.enable'); got = asyncio.Event(); fr = []
        def paused(e): fr.append(e['callFrames']); got.set()
        cdp.on('Debugger.paused', paused)
        await pg.evaluate("""(key)=>{window.__curtain=true;window.__loaded=null;const g=__dmh,D=g.descent;g.godMode=true;__metaOff();D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);}""", KEY); await pg.wait_for_function('window.__loaded', timeout=300000); had = set(await pg.evaluate(PR)); print('after the loading screen', len(had), flush=True); LATE = []
        await pg.evaluate("""()=>{const g=__dmh,P=g.player,V=__THREE.Vector3;window.__dmhHold=true;for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','drawRangeElements'])WebGL2RenderingContext.prototype[n]=function(){};const D=g.descent;window.__foes=(n=3)=>{const L=g.enemies.filter(e=>!e.dead&&e.__t);if(L.length>=n)return;const f=P.forward();for(let i=L.length;i<n;i++){const E=g.spawnEnemy((D.roster.m||[0])[0],P.pos.clone().add(new V(f.x*(520+i*90)+(i-1)*130*f.z,40,f.z*(520+i*90)-(i-1)*130*f.x)),false,-1,1,1,0,false);if(E){E.__t=1;E.hp=E.maxHp=1e7;E.emerge=0;}}};
          window.__go=(n,ev,In)=>{for(let i=0;i<n;i++){P.health=P.maxHealth;P.pitch=0;__sim(1,()=>In(i));if(i%ev===0)g.render();}};}""")
        async def did(what):
            nonlocal had
            n = set(await pg.evaluate(PR)); new = n - had; had |= n
            for c in new: who = await pg.evaluate(WHO, c); LATE.append([what, c, who]); print('   ', what, lab(c), ' || '.join(who)[:520], flush=True)
        async def do(what, js):
            try: await asyncio.wait_for(pg.evaluate("async()=>{const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3;" + js + "}"), 60)
            except asyncio.TimeoutError:
                print('STUCK at', what, flush=True)
                for i in range(2):
                    got.clear(); await cdp.send('Debugger.pause')
                    try: await asyncio.wait_for(got.wait(), 20)
                    except asyncio.TimeoutError: print('  no answer'); break
                    F = fr[-1]; print('  ' + ' < '.join('%s:%d' % (f['functionName'] or '(anon)', f['location']['lineNumber'] + 1) for f in F[:14]), flush=True)
                    for f in F[:2]:
                        sc = next((x for x in f['scopeChain'] if x['type'] == 'local'), None)
                        if sc and sc['object'].get('objectId'):
                            r = await cdp.send('Runtime.getProperties', {'objectId': sc['object']['objectId'], 'ownProperties': True}); print('     ', f['functionName'], {q['name']: q.get('value', {}).get('value', q.get('value', {}).get('description')) for q in r['result'][:24]}, flush=True)
                    await cdp.send('Debugger.resume'); await asyncio.sleep(1)
                raise SystemExit
            except Exception as e: print('   ', what, 'FAIL', str(e)[:200], flush=True)
            if os.environ.get('TELL'): print('  .', what, flush=True)
            await did(what)
        for i in await pg.evaluate("__DATA.weapons.map((w,i)=>i)"):
            nm = await pg.evaluate("(i)=>__DATA.weapons[i].name", i); await do('gun ' + nm, "__foes();P.giveWeapon(%d);__go(40,8,()=>({}));__go(60,5,(i)=>({fire:true,firePressed:i%%9===0?1:0,aim:i>30}));__go(40,8,(i)=>({reload:i===0?1:0}));__go(30,6,(i)=>({fire:true,firePressed:i%%9===0?1:0}));" % i)
        CS = {'gunner': ['unload', 'sentry', 'imbue', 'dualwield'], 'mage': ['m_fireball', 'bubble', 'storm', 'wildmagic'], 'gunslinger': ['fan', 'ricochet', 'quickhands', 'highnoon'], 'brawler': ['haymaker', 'whirlwind', 'battlecry', 'bloodrage'], 'engineer': ['tesla', 'mines', 'repair', 'orbital'], 'sniper': ['grapple', 'rift', 'owl', 'chopper'], 'bomber': ['napalm', 'cluster', 'mortar', 'carpet']}
        for c in CS:   # the class's own kit is made at the first picture after it is chosen (game.js warmSpells): not late
            await pg.evaluate("(c)=>{const g=__dmh;g.player.setClass(c);g.render();g.render();}", c); had |= set(await pg.evaluate(PR)); await do('class ' + c, "__foes();__go(70,5,(i)=>({quick:i<50?1:0}));__go(60,6,(i)=>({grenade:i===2?1:0}));")
            for k in CS[c]: await do('spell ' + k, "__foes();if(P.spells){for(let i=0;i<4;i++)if(P.spells.slots[i])P.spells.drop(i);P.spells.add('%s',0);__go(4,4,()=>({}));P.spells.cast(0);__go(200,6,(i)=>({fire:i>40&&i<80}));}" % k)
        for k in []: await do('spell ' + k, "__foes();if(P.spells){for(let i=0;i<4;i++)if(P.spells.slots[i])P.spells.drop(i);P.spells.add('%s',0);__go(4,4,()=>({}));P.spells.cast(0);__go(120,6,(i)=>({fire:i>40&&i<80}));}" % k)
        for k in ['Ammo', 'Grenade', 'MaxAmmo', 'InstaKill', 'DoublePoints', 'Nuke', 'FireSale', 'Tonic', 'Mega']: await do('pickup ' + k, "const f=P.forward();for(let q=0;q<5;q++)g.pickups.spawn('%s',P.pos.clone().add(new V(f.x*400+(q-2)*80,0,f.z*400)),q);__go(20,4,()=>({}));" % k)
        for m in ['Blazing', 'Volatile', 'Frozen', 'Shielded', 'Vampiric', 'Splitting', 'Hasted', 'Darting', 'Gilded', 'Armored']: await do('modifier ' + m, "__foes();for(const E of g.enemies)if(E.puppet){E.puppet.mods=['%s'];if('%s'==='Shielded')E.shield=50;}__go(30,5,()=>({}));" % (m, m))
        for st in range(8): await do('status %d' % st, "__foes();for(const E of g.enemies)if(!E.dead){try{E.applyBurn&&E.applyBurn(10,3);E.applyFreeze&&E.applyFreeze(2);E.applyPoison&&E.applyPoison(10,3);E.applyShock&&E.applyShock(3);E.applyStun&&E.applyStun(1);}catch(e){}}__go(20,4,()=>({}));")
        json.dump(LATE, open('/tmp/w33/late_use.json', 'w')); print('all', len(had), 'late', len(LATE)); await b.close()
    s.shutdown()
asyncio.run(main())
