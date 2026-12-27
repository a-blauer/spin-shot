# the fight with the Gilded King by itself, played by a very simple player: kbot.py DIST MODE N; env BT: seconds of plain shooting it takes
#   MODE stand: he does not move; run: round him, at a gnome's run, without looking at the floor; dodge: the same, but out of every mark he stands in, and over what is to be jumped
import asyncio, sys, json, os, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
DIST, MODE, N = sys.argv[1], sys.argv[2], int(sys.argv[3])
JS = r"""async([mode,BT,seed])=>{let sd=seed*7919+13;Math.random=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff;};
 window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3;g.godMode=true;D.setLevel(__levels().find(q=>q.key==='abbey').n);D.enter(1);g.tip=()=>{};const R=D.rule,A=D.A();R.spawnAt=()=>null;R.startPiece=()=>{};if(D.beats)D.beats.tick=()=>{};__sim(2,{});for(const E of g.enemies)E.remove=true;R.step(0,false);R.step(1,false);R.buds.forEach(b=>{b.gone_=1;b.T.st=1;b.G.visible=false});g.pickSpawn=()=>null;g.toSpawn=0;
 let px=0,py=4300;const put=(h=0)=>{const q=R.w(px,py,90);P.pos.set(q.x,q.y+h,q.z);};put();__sim(4,{});for(let i=0;i<400;i++){await new Promise(f=>setTimeout(f,5));if(i>60)break;}D.spawnBoss();const E=g.boss;let t=0,dead=-1,dmg={},hits={},seq=[],last='',hid=0,jump=-1,way=1,ph={},walk=[],jt=0;const rd=P.receiveDamage.bind(P);let on=false;P.receiveDamage=(a,...r)=>{if(on){const n=(E.act&&E.bossAttack>=0?E.attackName():'-');dmg[n]=(dmg[n]||0)+a;hits[n]=(hits[n]||0)+1;}return 0;};P.applyKnockback=()=>{};
 const C=R.court,cl=(x,a,b)=>Math.max(a,Math.min(b,x));
 const ins=(H,x,z)=>{const dx=x-H.pos.x,dz=z-H.pos.z,q=Math.hypot(dx,dz);if(!H.sh)return H.radius+30-q;const m=H.sh,c=Math.cos(m.yaw),s=Math.sin(m.yaw),u=dx*c+dz*s,v=dz*c-dx*s;if(m.kind===1)return Math.min(m.r-Math.abs(u),m.w-Math.abs(v))+27;let d=m.r-q;if(m.r0)d=Math.min(d,q-m.r0);if(m.kind===2)d=Math.min(d,(m.half-Math.abs(Math.atan2(v,u)))*q);return d+27;};
 const B0=E.maxHealth;while(t<400){const dt=1/60;t+=dt;if(!E.remove&&!E.dead){on=!(E.enterT>0);const n=E.bossAttack>=0?E.attackName():'walk';if(n!==last){last=n;seq.push(n.replace('Glt',''));}ph[E.phase]=(ph[E.phase]||0)+dt;}
  let h=0;const q=R.w(px,py,0);let vx=0,vy=0;const ex=E.pos.x-A.c[0],ey=E.pos.z-A.c[1];
  if(mode!=='stand'&&on){const dx=px-ex,dy=py-ey,d=Math.hypot(dx,dy)||1;let wx=-dy/d*way,wy=dx/d*way;const k=(900-d)/500;wx+=dx/d*k;wy+=dy/d*k;let m=Math.hypot(wx,wy)||1;wx/=m;wy/=m;
   if(mode==='dodge'){const L=g.hazards.list.filter(H=>H.kind==='Marker'&&!H.done&&H.age<H.delay&&H.damage>0&&H.delay-H.age<1.2);const X=(x,y)=>{const w=R.w(x,y,0);return L.some(H=>H.look!==21&&ins(H,w.x,w.z)>0);};
     if(L.some(H=>H.look===21&&ins(H,q.x,q.z)>0&&H.delay-H.age<0.36)&&jt<=0)jt=0.86;
     if(X(px,py)||X(px+wx*250,py+wy*250)){let b=1e9,bx=0,by=0;for(let i=0;i<24;i++){const a=i/24*6.283,cx=Math.cos(a),cy=Math.sin(a);for(let r=X(px,py)?60:0;r<1500;r+=60){const nx=cl(px+cx*r,C[0]+60,C[2]-60),ny=cl(py+cy*r,C[1]+60,C[3]-60);if(!X(nx,ny)){const c=r+(1-(cx*wx+cy*wy))*30;if(c<b){b=c;bx=r?cx:0;by=r?cy:0;}break;}}}wx=bx;wy=by;}}
   vx=wx*840;vy=wy*840;px=cl(px+vx*dt,C[0]+60,C[2]-60);py=cl(py+vy*dt,C[1]+60,C[3]-60);if(px<=C[0]+61||px>=C[2]-61||py<=C[1]+61||py>=C[3]-61)way=-way;}
  if(jt>0){jt-=dt;const u=1-jt/0.86;h=208*4*u*(1-u);}
  put(Math.max(0,h));P.vel.set(vx,0,vy);P.health=P.maxHealth;const dd=Math.hypot(P.pos.x-E.pos.x,P.pos.z-E.pos.z);P.yaw=Math.atan2(-(E.pos.x-P.pos.x),-(E.pos.z-P.pos.z));__sim(1,{});
  if(E.dead||E.remove){dead=t;break;}
  const under=E.puppet&&E.puppet.feet&&E.puppet.feet.y+560<R.w(E.pos.x-A.c[0],E.pos.z-A.c[1],0).y;if(under)hid+=dt;if(on&&!(E.phaseT>0)&&!under)E.takeHit(B0/BT*dt,E.pos.clone(),new V(0,0,1),false);
  if(E.bossAttack<0&&on&&!(E.phaseT>0)){const v=Math.hypot(E.vel.x,E.vel.z);if(v>50)walk.push(v);}
 }
 const tot=Object.values(dmg).reduce((a,b)=>a+b,0),nh=Object.values(hits).reduce((a,b)=>a+b,0);return {mode,seed,dead:+dead.toFixed(1),hid:+hid.toFixed(1),dmg:Math.round(tot),perMin:Math.round(tot/dead*60),hits:nh,by:Object.fromEntries(Object.entries(dmg).map(([k,v])=>[k,[hits[k],Math.round(v)]])),ph:Object.fromEntries(Object.entries(ph).map(([k,v])=>[k,+v.toFixed(0)])),walk:walk.length?Math.round(walk.reduce((a,b)=>a+b,0)/walk.length):0,max:walk.length?Math.round(Math.max(...walk)):0,seq:seq.join(' ')};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for i in range(N):
            pg = await b.new_page(viewport={'width': 320, 'height': 200}); pg.set_default_timeout(560000); pg.on('pageerror', lambda e: print('[pageerror]', str(e)[:500], flush=True))
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=240000)
            print(json.dumps(await pg.evaluate(JS, [MODE, float(os.environ.get('BT') or 80), i + 1])), flush=True); await pg.close()
        await b.close()
    s.shutdown()
asyncio.run(main())
