# gfight.py DIST OUT.jpg "GUN[,GUN…]" N STEP : a gun used on creatures, a strip of pictures of it (and what a piece of JS says at each). env KEY=level AT="x,y,yaw" (map coordinates) FOES="right,ahead;…" FOE=name of a creature (or FOE= and KIND=s|m|h: the level's own) HP=times their health; W H CW COLS SKIP; AIM=1; ONCE=1 one pull of the trigger; IN='{"fire":1}' other input; CAM="right,up,ahead,right,up,ahead" an eye of its own (from, to; from where you stand); JS=expression (g,D,P,A,V,T = creatures) printed at each picture; PRE=JS run before; HOLDSTILL=1 they do not walk; TRACK=1 the aim stays on the first one alive (else on where it was at the start)
import asyncio, sys, io, os, re, json, http.server, threading, functools
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
E = os.environ; src = open('/tmp/w33/rev.py').read(); ENTER = eval(re.search(r'ENTER = (""".*?""" % os\.environ\.get\(\'PERF\', \'0\'\))', src, re.S).group(1))
D, OUT, G = sys.argv[1], sys.argv[2], sys.argv[3].split(','); N, ST = int(sys.argv[4]), int(sys.argv[5]); W, H = int(E.get('W', 960)), int(E.get('H', 540)); CW = int(E.get('CW', 480)); COLS = int(E.get('COLS', 5)); SKIP = int(E.get('SKIP', 0))
KEY = E.get('KEY', 'kingsroad'); AT = [float(t) for t in E.get('AT', '650,-3500,3.14').split(',')]; FOES = [[float(t) for t in q.split(',')] for q in E.get('FOES', '0,700;120,820;-140,900;60,1000;-60,1120').split(';')]; CAM = [float(t) for t in E['CAM'].split(',')] if E.get('CAM') else None
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
SET = """([i,at,foes,kind,hp,pre,still])=>{const g=__dmh,D=g.descent,P=g.player,A=D.A(),V=__THREE.Vector3;const v=g.vm.root||g.vm.group||g.vm.scene;if(v)v.visible=true;for(const E of g.enemies)E.dead=E.remove=true;g.projectiles.L&&(g.projectiles.L.slice().forEach(p=>g.projectiles.kill(p)));__sim(2,()=>({}));
 for(let q=1;q<P.weapons.length;q++)P.weapons[q].def=-1;P.weapons[0].def=i;P.weapons[0].tier=0;P.active=0;P.recompute&&P.recompute();P.refillAll();g.vm.setWeapon(i,0,false);const [x,y,yaw]=at,h=A.terrain?A.terrain.h(x,y):0;let py=h;const hit=g.phys.raycastDown(new V(A.c[0]+x,h+420,A.c[1]+y),1500,true);if(hit)py=hit.point.y;P.pos.set(A.c[0]+x,py+92,A.c[1]+y);P.vel.set(0,0,0);P.yaw=yaw;P.pitch=0;
 const f=new V(-Math.sin(yaw),0,-Math.cos(yaw)),r=new V(Math.cos(yaw),0,-Math.sin(yaw)),R=D.roster||{},nm=window.__foe,ix=nm?g.data.enemies.findIndex(q=>q.name===nm):-1,L=ix>=0?[ix]:(R[kind]&&R[kind].length?R[kind]:R.s)||[0];window.__T=undefined;window.__foes=[];foes.forEach(([a,b],k)=>{const p=P.pos.clone().addScaledVector(r,a).addScaledVector(f,b);p.y+=60;const E=g.spawnEnemy(L[k%L.length],p,false,-1,1,1,0,false);if(E){E.maxHealth*=hp;E.health*=hp;if(still)E.__still=1;window.__foes.push(E);}});
 if(window.__cam&&!g.vm.__h){g.vm.__h=1;Object.defineProperty(g.vm,'hidden',{get:()=>true,set(){}});}for(const E of window.__foes)E.__at=[E.pos.x,E.pos.z];for(let k=0;k<150;k++){for(const E of window.__foes){E.pos.x=E.__at[0];E.pos.z=E.__at[1];}__sim(1,()=>({}));}P.yaw=yaw;P.pitch=0;if(pre)(new Function('g','D','P','A','V','T',pre))(g,D,P,A,V,window.__foes);window.__aimAt=()=>{const E=window.__foes.find(e=>!e.dead);if(!E)return;const e=P.eye(),d=E.pos.clone().sub(e);P.yaw=Math.atan2(-d.x,-d.z);P.pitch=Math.atan2(d.y,Math.hypot(d.x,d.z));};window.__aimAt();P.updateCamera(0.0001);window.__k=0;window.__nx=0;window.__f=f;window.__r=r;window.__p0=P.pos.clone();return window.__foes.map(E=>[E.def&&E.def.name||E.name,Math.round(E.health)]);}"""
RUN = """([i,m,aim,once,inp,cam,js,still])=>{const g=__dmh,D=g.descent,P=g.player,A=D.A(),V=__THREE.Vector3,W=g.data.weapons[i],per=60/Math.max(0.5,W.rate);if(cam){P.updateCamera(0.0001);g.camera.updateMatrixWorld();}for(let j=0;j<m;j++){const hold=!once||window.__k<1,fp=hold&&(W.auto?(window.__k===0?1:0):(window.__k>=window.__nx?1:0));if(fp&&!W.auto)window.__nx+=per;if(P.slot.reserve>0)P.slot.ammo=Math.max(P.slot.ammo,1);if(still)for(const E of window.__foes)if(!E.dead&&g.time>=(E.__held||0)){const q=E.__spot||(E.__spot=[E.pos.x,E.pos.z]);if(Math.hypot(E.pos.x-q[0],E.pos.z-q[1])<60){E.pos.x=q[0];E.pos.z=q[1];}else E.__spot=[E.pos.x,E.pos.z];}if(window.__track)window.__aimAt();__sim(1,()=>inp?inp:({aim,fire:hold,firePressed:fp?1:0}));window.__k++;}
 const rr=g.render.bind(g);if(cam){const C=g.camera,q=(a,b,c)=>window.__p0.clone().addScaledVector(window.__r,a).addScaledVector(window.__f,c).add(new V(0,b,0)),u=P.updateCamera;C.position.copy(q(cam[0],cam[1],cam[2]));C.lookAt(q(cam[3],cam[4],cam[5]));C.updateMatrixWorld();P.updateCamera=()=>{};rr(0.0001);P.updateCamera=u;}else rr(0.0001);
 return js?JSON.stringify((new Function('g','D','P','A','V','T','return ('+js+')'))(g,D,P,A,V,window.__foes)):null;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        if not E.get('HUD'): await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important} #hud,.hud,#mb{visibility:hidden!important}')
        await pg.evaluate(ENTER, [KEY, '']); names = await pg.evaluate("__DATA.weapons.map((w)=>w.name)"); rows = []; still = 1 if E.get('HOLDSTILL') else 0
        await pg.evaluate('([n,c,t])=>{window.__foe=n;window.__cam=c;window.__track=t;}', [E.get('FOE', 'Sporeling'), bool(CAM), bool(E.get('TRACK'))])
        for gun in G:
            i = names.index(gun); print(gun, await pg.evaluate(SET, [i, AT, FOES, E.get('KIND', 's'), float(E.get('HP', 1)), E.get('PRE', ''), still]), flush=True); ims = []
            for k in range(N):
                r = await pg.evaluate(RUN, [i, SKIP if k == 0 else ST, bool(E.get('AIM')), bool(E.get('ONCE')), json.loads(E['IN']) if E.get('IN') else None, CAM, E.get('JS', ''), still]); await pg.wait_for_timeout(15); ims.append(Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=90))).convert('RGB'))
                if r: print(' ', SKIP + k * ST, r[:400], flush=True)
            CH = CW * H // W; R = Image.new('RGB', (COLS * (CW + 2), (CH + 2) * -(-N // COLS)))
            for q, im in enumerate(ims): im = im.resize((CW, CH), Image.LANCZOS); ImageDraw.Draw(im).text((4, 3), f'{gun} {SKIP + q * ST}', fill=(255, 230, 120)); R.paste(im, ((q % COLS) * (CW + 2), (q // COLS) * (CH + 2)))
            rows.append(R)
        O = Image.new('RGB', (rows[0].width, sum(r.height + 4 for r in rows))); y = 0
        for r in rows: O.paste(r, (0, y)); y += r.height + 4
        O.save(OUT, quality=86); await b.close()
    s.shutdown()
asyncio.run(main())
