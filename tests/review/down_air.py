# down_air.py [KEY] : one player goes down in the air, on a roof, over the void: where does he come to rest, and can his friend get him up? (user 2026-12-30 22:29)
import asyncio, os, random, sys, json, re, http.server, threading, functools
from playwright.async_api import async_playwright
PORT = random.randint(20000, 40000); SRC = open('/home/claude/spin-shot/tests/review/coop_guns.py').read(); MOCK = re.search(r"MOCK = r'''(.*?)'''", SRC, re.S).group(1); KEY = sys.argv[1] if len(sys.argv) > 1 else 'bough'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
CASES = {'bough': [('in the air over a deck', 200, -7400, 1900), ('over the gap beside the bridge', 1400, -4800, 1500), ('far out over the void', 5200, -5000, 1600), ('standing on the deck', 200, -7600, 851)],
  'kingsroad': [('in the air', 200, 0, 1500), ('high up', -800, 2500, 2600)], 'fling': [('in the air', 0, -7000, 1700), ('over the edge', 2600, -2000, 1500)], 'wards': [('in the air', 425, -5200, 1300), ('over the houses', 1900, -4600, 1500)], 'harbor': [('in the air', -500, -8000, 1300), ('over the sea', -4200, -8000, 900), ('over the canal', 1200, -4050, 900)], 'granny': [('in the air', 300, -3000, 1500)], 'reed': [('in the air', -525, -4000, 1300), ('over the water', 2600, -3000, 1000)]}
async def main():
    threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Q, directory=os.environ.get('DIST', '/tmp/w33/dist'))).serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'])
        ctx = await b.new_context(viewport={'width': 320, 'height': 180}); await ctx.add_init_script(MOCK); pages = []
        for i in range(2):
            pg = await ctx.new_page(); pg.set_default_timeout(400000); pg.on('pageerror', lambda e, i=i: print('[pe]', i, str(e)[:300])); await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player)'); pages.append(pg)
        A, B = pages
        for pg in pages: await pg.evaluate("(k)=>{window.__dmhHold=true;__metaOff();const M=__Meta;for(let i=1;i<=40;i++)M.clearLevel(i);M.setLevelPick(__levels().find(q=>q.key===k).n);__dmh.renderer.render=()=>{};}", KEY)
        for pg in pages: await pg.evaluate("async()=>{for(const q of ['gob1','gob2','sea1'])try{await __loadFolk(q);}catch(e){}}")
        await A.evaluate("async()=>{await __dmh.net.host('Hosty');}"); await A.wait_for_timeout(600); code = await A.evaluate('__dmh.net.code'); await B.evaluate("async(c)=>{await __dmh.net.join(c,'Joiner');}", code); await B.wait_for_timeout(600)
        await A.evaluate("__beginRun()"); await A.evaluate("__sim(20)"); await B.wait_for_timeout(500); await B.evaluate("__beginRun()"); await B.wait_for_timeout(500)
        for pg in pages: await pg.evaluate("()=>{const g=__dmh;g.pickSpawn=()=>null;g.spawnEnemy=()=>null;g.phaseTimer=0;g.render=()=>{};g.net.pruneStale=()=>{};g.net.hostGone=()=>{g.net.lastHost=performance.now()};}")
        async def both(n, a=''):
            for _ in range(n): await A.evaluate("(q)=>{const P=__dmh.player;for(let i=0;i<6;i++){if(q==='safe'){P.health=P.maxHealth;}__sim(1,{});}}", a); await B.evaluate("()=>{const P=__dmh.player;for(let i=0;i<6;i++){P.health=P.maxHealth;__sim(1,{});}}"); await B.wait_for_timeout(8)
        for who, S, O in (('host', A, B), ('guest', B, A)):
            for nm, x, y, z in CASES[KEY]:
                await S.evaluate("()=>{const P=__dmh.player;P.dead=false;P.downed=false;P.health=P.maxHealth;P.invuln=0;__dmh.godMode=false;P.pos.copy(__dmh.playerSpawn);P.vel.set(0,0,0);}")
                for _ in range(12): await A.evaluate("__sim(6)"); await B.evaluate("__sim(6)"); await B.wait_for_timeout(6)
                r0 = await S.evaluate("([x,y,z])=>{const g=__dmh,P=g.player,A=g.descent.A();P.pos.set(A.c[0]+x,z,A.c[1]+y);P.vel.set(120,-60,40);P.grounded=false;P.invuln=0;P.safeT=0;P.revives=0;g.godMode=false;for(let i=0;i<4&&!P.dead;i++){P.invuln=0;P.receiveDamage(1e7,null,false);}return [P.dead,P.downed,Math.round(P.pos.y)];}", [x, y, z])
                tr = []
                for k in range(26):
                    await A.evaluate("()=>{const P=__dmh.player;for(let i=0;i<6;i++){if(!P.dead)P.health=P.maxHealth;P.bleed=30;__sim(1,{});}}"); await B.evaluate("()=>{const P=__dmh.player;for(let i=0;i<6;i++){if(!P.dead)P.health=P.maxHealth;P.bleed=30;__sim(1,{});}}"); await B.wait_for_timeout(5)
                    if k % 5 == 0: tr.append(await S.evaluate("Math.round(__dmh.player.pos.y)"))
                v = await S.evaluate("()=>{const g=__dmh,P=g.player,A=g.descent.A();const h=g.phys.raycastDown(P.pos.clone(),4000,true);return {at:[Math.round(P.pos.x-A.c[0]),Math.round(P.pos.z-A.c[1]),Math.round(P.pos.y)],overFloor:h?Math.round(P.pos.y-90-h.point.y):null,grounded:P.grounded};}")
                # the friend walks up: to the nearest open ground beside him
                w = await O.evaluate("()=>{const g=__dmh,P=g.player,G=[...g.net.ghosts.values()][0];let best=null;for(let r=0;r<400&&!best;r+=60)for(let k=0;k<12;k++){const a=k*0.5236,x=G.to.x+Math.cos(a)*r,z=G.to.z+Math.sin(a)*r,[ix,iy]=g.cellOf(x,z);if(g.navFree(ix,iy)){best=[x,z];break;}}if(!best)return 'nowhere to stand near him';const h=g.phys.raycastDown(P.pos.clone().set(best[0],G.to.y+400,best[1]),2500,true);P.pos.set(best[0],(h?h.point.y:G.to.y-90)+92,best[1]);P.vel.set(0,0,0);return [Math.round(P.pos.distanceTo(G.to)),Math.round(P.pos.y-G.to.y)];}")
                up = None
                for k in range(60):
                    await A.evaluate("()=>{const P=__dmh.player;for(let i=0;i<6;i++){if(!P.dead)P.health=P.maxHealth;__sim(1,{});}}"); await B.evaluate("()=>{const P=__dmh.player;for(let i=0;i<6;i++){if(!P.dead)P.health=P.maxHealth;__sim(1,{});}}"); await B.wait_for_timeout(5)
                    if k < 24 and k % 3 == 0 and os.environ.get('TRACE'): print('     ', k, await O.evaluate("()=>{const g=__dmh,P=g.player,R=g.descent.rule,A=g.descent.A();return [Math.round(P.pos.x-A.c[0]),Math.round(P.pos.z-A.c[1]),Math.round(P.pos.y),P.grounded,!!R.lift,!!R.ride,Math.round(R.lastZ),P.offT,P.outT];}"))
                    if not await S.evaluate("__dmh.player.dead"): up = round((k + 1) * 0.1, 1); break
                if up is None: print('   friend:', await O.evaluate("()=>{const g=__dmh,P=g.player,N=g.net,G=[...N.ghosts.values()][0];return {dead:P.dead,rvPeer:N.rvPeer,peer:G.peer,down:G.down,fresh:G.fresh,d:Math.round(G.pos.distanceTo(P.pos)),pos:[P.pos.x|0,P.pos.y|0,P.pos.z|0],to:[G.to.x|0,G.to.y|0,G.to.z|0]};}"), 'he:', await S.evaluate("()=>{const g=__dmh,P=g.player,N=g.net,G=[...N.ghosts.values()][0];return {down:P.downed,rp:P.reviveP,bleed:P.bleed|0,me:N.me,rv:G.rv,gdead:G.dead,d:Math.round(G.pos.distanceTo(P.pos)),away:N.away,ph:g.phase};}"))
                print(f'{who:5s} {nm:32s} down', r0, 'heights', tr, 'rests', v, '| friend', w, '| up again after', up, 's', flush=True)
        await b.close()
asyncio.run(main())
