# duo_walk.py DIST LEVELS(26,27,..) [secs] : (NOTES 615) two players go through a whole level together, on two machines: whatever comes is put down at once, whoever's turn it is shoots what is to be shot, both go where the mark says.
# Says every change of the part, the goal and the boss on both machines, and where the two do not agree for more than four seconds. Runs ALONE (2.5 to 4 GB).
import asyncio, json, os, re, sys, http.server, threading, functools, time
from playwright.async_api import async_playwright
SRC = open(os.path.dirname(os.path.abspath(__file__)) + '/../review/coop_guns.py').read(); MOCK = re.search(r"MOCK = r'''(.*?)'''", SRC, re.S).group(1); DIST, LV = sys.argv[1], [int(x) for x in sys.argv[2].split(',')]; SECS = float(sys.argv[3]) if len(sys.argv) > 3 else 260
FOLK = {26: 'gob1,gob2', 27: 'gob1,gob2,gob3,gobwolf', 28: 'gob1,gob2,gob3', 29: 'gob1,gob2,gob3,gobgran', 30: 'gobking,gob1', 31: 'sea1,sea2', 32: 'sea1,sea2,seacap', 33: 'sea1,sea2', 34: 'sea1,sea2,seasir', 35: 'gobking,seaclat', 36: 'bon1,cul1', 37: 'bon1,cul1,bon2', 38: 'gho1,bon1,cul1', 39: 'bon1,cul1,wax1,wax2', 40: 'gobking,cul1,bonmar'}
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
ST = "()=>{const g=__dmh,D=g.descent,R=D.rule||{},B=g.boss&&!g.boss.dead?g.boss:null;let p='';try{const q=R.panel&&R.panel();p=q?q.text:'';}catch(e){p='ERR '+e;}const P=g.player,c=D.A().c;return {k:R.k,won:!!R.won,goal:p,boss:B?B.name||B.def.name||'boss':'',hp:B?+(B.health/B.maxHealth).toFixed(2):0,n:g.enemies.filter(e=>!e.dead&&!e.isBoss).length,clear:!!(D.cleared||g.victory),at:[Math.round(P.pos.x-c[0]),Math.round(P.pos.z-c[1])],nan:!Number.isFinite(P.pos.x+P.pos.y+P.pos.z)};}"
KILL = "()=>{const g=__dmh,V=__THREE.Vector3;let n=0;for(const E of g.enemies)if(!E.dead&&!E.isBoss&&!(E.emerge>0.4)){E.takeHit(1e12,E.pos,new V(0,1,0),false);n++;}return n;}"
MARK = "()=>{const g=__dmh,R=g.descent.rule;if(!R)return null;let m=null;try{m=R.mark&&R.mark();}catch(e){return {err:String(e)};}const at=m&&(m.at||m.pos);let bt=null;try{bt=R.bot&&R.bot();if(bt&&bt.at)bt=bt.at;if(bt&&!Number.isFinite(bt.x+bt.y+bt.z))bt=null;}catch(e){}return at||bt?{t:m&&m.text||'',x:(at||bt).x,y:(at||bt).y,z:(at||bt).z,b:bt?[bt.x,bt.y,bt.z]:null}:null;}"
GO = "([m,off,act])=>{const g=__dmh,P=g.player,R=g.descent.rule;P.health=P.maxHealth;P.dead=P.downed=false;if(m){if(/shoot|hit|sink/i.test(m.t)){const c=g.descent.A().c,dx=P.pos.x-m.x,dz=P.pos.z-m.z,l=Math.hypot(dx,dz)||1;if(l>1300||l<300){const k=800/l;P.pos.set(m.x+dx*k+off,m.y+110,m.z+dz*k);}P.vel.set(0,0,0);for(let i=0;i<30;i++){const ex=m.x-P.pos.x,ez=m.z-P.pos.z,ey=m.y-P.pos.y-60;P.yaw=Math.atan2(-ex,-ez);P.pitch=Math.atan2(ey,Math.hypot(ex,ez));P.health=P.maxHealth;__sim(1,act?{fire:true,firePressed:i%8===0?1:0}:{});}const T=R.budLit&&R.budLit.T;if(act&&T&&R.took)R.took(T,3,new __THREE.Vector3(0,0,1),T.pos.clone(),1e6);}else{const w=window.__wk=(window.__wk||0)+1,q=m.b&&w%3===2?m.b:[m.x,m.y,m.z];P.pos.set(q[0]+off,q[1]+95,q[2]);P.vel.set(0,0,0);for(let i=0;i<6;i++){P.health=P.maxHealth;__sim(2,{interact:1});__sim(3,{});}}}else __sim(30,{});}"
BOSS = "()=>{const g=__dmh,E=g.boss;if(!E||E.dead)return 0;E.takeHit(E.maxHealth*0.045,E.pos,new __THREE.Vector3(0,0,1),false);return 1;}"
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        for n in LV:
            logs = []; b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); ctx = await b.new_context(viewport={'width': 320, 'height': 180}); await ctx.add_init_script(MOCK); L = []
            try:
                for i in range(2):
                    pg = await ctx.new_page(); pg.set_default_timeout(400000); pg.on('pageerror', lambda e, i=i: logs.append(f'[{"host" if not i else "friend"}] {e} {(e.stack or "")[:260]}')); pg.on('console', lambda q, i=i: logs.append(f'[console {i}] {q.text[:220]}') if q.type == 'error' and '403' not in q.text and 'ERR_' not in q.text else None); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__Meta)', timeout=240000); L.append(pg)
                A, B = L
                for pg in L: await pg.evaluate("async([n,f])=>{window.__dmhHold=true;__metaOff();const M=__Meta;for(let k=1;k<=40;k++)M.clearLevel(k);M.setLevelPick(n);for(const q of f)await __loadFolk(q);const g=__dmh;g.render=()=>{};}", [n, FOLK.get(n, '').split(',')])
                await A.evaluate("async()=>{await __dmh.net.host('Hosty');}"); await A.wait_for_timeout(500); code = await A.evaluate('__dmh.net.code'); await B.evaluate("async(c)=>{await __dmh.net.join(c,'Joiner');}", code); await B.wait_for_timeout(500)
                await A.evaluate('__beginRun()'); await A.evaluate('__sim(20)'); await B.wait_for_timeout(400); await B.evaluate('__beginRun()'); await B.wait_for_timeout(400)
                for pg in L: await pg.evaluate("()=>{const g=__dmh;g.godMode=true;g.phaseTimer=0;g.player.god=true;g.hud.helpT=99;}")
                t0 = time.time(); last = ['', '']; odd = {}; turn = 0; bt = 0; end = False; print(f'== {n}', flush=True)
                while time.time() - t0 < SECS and not end:
                    await A.evaluate(KILL); m = await A.evaluate(MARK); turn += 1
                    for j, pg in enumerate(L): await pg.evaluate(GO, [m if not (m and m.get('err')) else None, 120 * j, (turn // 3) % 2 == j]); await B.wait_for_timeout(4)
                    a, c = [await pg.evaluate(ST) for pg in L]
                    if a['boss']:
                        bt += 1
                        if bt > 14: await A.evaluate(BOSS)
                    for j, q in enumerate((a, c)):
                        t = f"k {q['k']} {'won ' if q['won'] else ''}{'CLEAR ' if q['clear'] else ''}| {q['goal']} | {q['boss']}"
                        if t != last[j]: last[j] = t; print(f"{time.time() - t0:5.0f} {'host  ' if not j else 'friend'} {t} n {q['n']} at {q['at']}{' NAN' if q['nan'] else ''}", flush=True)
                    for key in ('k', 'goal', 'won', 'boss', 'clear'):
                        if a[key] != c[key]:
                            odd.setdefault(key, [time.time(), 0])
                            if time.time() - odd[key][0] > 4 and not odd[key][1]: odd[key][1] = 1; print(f"   NOT THE SAME for 4 s: {key}: host {a[key]!r} friend {c[key]!r}", flush=True)
                        else: odd.pop(key, None)
                    if os.environ.get('SAY') and turn % int(os.environ['SAY']) == 0: print(f"      {time.time() - t0:.0f} s, turn {turn}: {m and m.get('t')} {m and [round(m.get(q) or 0) for q in 'xyz']}, host at {a['at']}, friend at {c['at']}", flush=True)
                    if a['clear'] and c['clear']: end = True
                print(f'   {"both are through" if end else "NOT THROUGH"} after {time.time() - t0:.0f} s, errors {len(logs)}', flush=True); [print('   ', l[:420], flush=True) for l in logs[:5]]
            except Exception as e: print(n, 'FAIL', str(e)[-300:], flush=True); [print('   ', l[:420], flush=True) for l in logs[:5]]
            await b.close()
    s.shutdown()
asyncio.run(main())
