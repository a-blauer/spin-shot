# coop_real.py LEVEL : two games joined, through the real loading screen; then swaps; script time per frame and shader programs made, on both screens
import asyncio, os, random, sys, json, re, http.server, threading, functools
from playwright.async_api import async_playwright
PORT = random.randint(20000, 40000); SRC = open('/home/claude/spin-shot/tests/review/coop_guns.py').read(); MOCK = re.search(r"MOCK = r'''(.*?)'''", SRC, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
FR = """(n)=>{const g=__dmh,out=[],R=g.renderer;for(let k=0;k<n;k++){const p0=R.info.programs.length,q0=R.info.memory.geometries,w0=g.vm.weaponDef,G=[...g.net.ghosts.values()][0],h0=G&&G.gunFor;const a=performance.now();__sim(1,{});const b=performance.now();window.__rr(0.016);const c=performance.now();out.push([+(b-a).toFixed(1),+(c-b).toFixed(1),R.info.programs.length-p0,R.info.memory.geometries-q0,g.vm.weaponDef!==w0?'OWN':(G&&G.gunFor!==h0?'MATE':'')]);}return out;}"""
def show(nm, L):
    big = [x for x in L if x[0] + x[1] > 40 or x[2] or x[4]]
    print('   ', nm, 'frames', len(L), 'median', sorted(x[0] + x[1] for x in L)[len(L) // 2], 'notable [step ms, draw ms, programs made, geometries, what]:', big[:8])
async def main():
    threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Q, directory=os.environ.get('DIST', '/tmp/w33/live'))).serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'])
        ctx = await b.new_context(viewport={'width': 320, 'height': 180}); await ctx.add_init_script(MOCK + "\nwindow.__curtain = true;"); pages = []
        for i in range(2):
            pg = await ctx.new_page(); pg.set_default_timeout(400000); pg.on('pageerror', lambda e, i=i: print('[pe]', i, str(e)[:200])); await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player)'); pages.append(pg)
        A, B = pages; LV = int(sys.argv[1]); LO = [['Copperhead', 'Quarter Horse'], ['Lawman', 'Sawbuck']]
        if os.environ.get('LO'): LO = json.loads(os.environ['LO'])
        for pg, lo in zip(pages, LO): await pg.evaluate("([n,lo,cls,skin])=>{__metaOff();const M=__Meta;M.setCreated&&M.setCreated();for(let k=1;k<=29;k++)M.clearLevel(k);for(const x of lo){M.addGunKill(x,9e6);if(skin)M.setGunSkin(x,skin);}M.ownsGun=()=>true;if(cls){M.classOpen=()=>true;M.setCls(cls);}M.setLoadoutSlot(0,lo[0]);if(lo[1])M.setLoadoutSlot(1,lo[1]);const L0=M.loadout.bind(M);M.loadout=(...a)=>lo.slice(0,M.loadoutSize());M.setLevelPick(n);}", [LV, lo, os.environ.get('CLS', ''), os.environ.get('SKIN', '')])
        await A.evaluate("async()=>{await __dmh.net.host('Hosty');}"); await A.wait_for_timeout(600); code = await A.evaluate('__dmh.net.code'); await B.evaluate("async(c)=>{await __dmh.net.join(c,'Joiner');}", code); await B.wait_for_timeout(600)
        await A.bring_to_front(); await A.evaluate("()=>{__beginRun();}")
        for _ in range(400):
            await A.wait_for_timeout(500)
            if await A.evaluate("!!window.__loaded"): break
        print('host in', await A.evaluate("window.__loaded && [Math.round(__loaded.all), __loaded.n]"), flush=True)
        await B.bring_to_front(); await B.evaluate("()=>{__beginRun();}")
        for _ in range(400):
            await B.wait_for_timeout(500)
            if await B.evaluate("!!window.__loaded"): break
        print('guest in', await B.evaluate("window.__loaded && [Math.round(__loaded.all), __loaded.n]"), flush=True)
        for pg in pages: await pg.evaluate("()=>{const g=__dmh;window.__dmhHold=true;g.godMode=true;g.net.pruneStale=()=>{};g.net.hostGone=()=>{g.net.lastHost=performance.now()};window.__rr=g.render.bind(g);g.render=()=>{};}")
        for k in range(20): await A.evaluate('__sim(3)'); await B.evaluate('__sim(3)'); await B.wait_for_timeout(10)
        print('guns', await A.evaluate("__dmh.player.weapons.map(S=>S.def)"), await B.evaluate("__dmh.player.weapons.map(S=>S.def)"), 'ghosts', await A.evaluate("[...__dmh.net.ghosts.values()].map(G=>[G.fresh,!!G.group,G.wdef])"), await B.evaluate("[...__dmh.net.ghosts.values()].map(G=>[G.fresh,!!G.group,G.wdef])"))
        for pg in pages: await pg.evaluate("()=>{const g=__dmh,G=[...g.net.ghosts.values()][0],P=g.player;if(G){const d=G.pos.clone().sub(P.pos);P.yaw=Math.atan2(-d.x,-d.z);P.pitch=0;}}")
        a0, b0 = [], []
        for k in range(8): a0 += await A.evaluate(FR, 3); b0 += await B.evaluate(FR, 3); await B.wait_for_timeout(12)
        print('before any swap'); show('host ', a0); show('guest', b0)
        for who, S, O in (('GUEST swaps', B, A), ('HOST swaps', A, B)):
            for rep in range(int(os.environ.get('REPS', '3'))):
                await S.evaluate("()=>{const P=__dmh.player;const i=P.weapons.findIndex((S,k)=>S.def>=0&&k!==P.active);if(i>=0)P.switchTo(i);}"); own, oth = [], []
                for k in range(14): own += await S.evaluate(FR, 3); await S.wait_for_timeout(12); oth += await O.evaluate(FR, 3); await O.wait_for_timeout(12)
                print(who, rep); show('his own screen', own); show('his friend\'s   ', oth)
        await b.close()
asyncio.run(main())
