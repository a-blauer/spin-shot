import json
PRE="~g.vm.hidden=true;g.hud.toast=()=>{};for(let i=0;i<80&&!R.rig;i++)await new Promise(r=>setTimeout(r,200));window.B=R.B;g.godMode=true;"\
"window.pin=()=>{P.health=P.maxHealth;P.vel.set(0,0,0);};window.ADV=(sec)=>{const n=Math.round(sec*60);for(let i=0;i<n;i++){pin();__sim(1,{},1/60);g.hud.bossIntro=null;g.hud.roundBanner=null;}};"\
"window.CAM=(yaw,d,h,ty=1700,at=null)=>{const a=B.a+yaw,x=(at?at[0]:B.x)+Math.sin(a)*d,y=(at?at[1]:B.y)+Math.cos(a)*d;L(x,y,h,at?at[0]:B.x,at?at[1]:B.y,ty);__sim(1,{},1/600);};"\
"window.READY=(x=0,y=600,a=Math.PI)=>{R.adds=()=>{};for(const E of g.enemies)if(!E.isBoss&&!E.raidHeart)E.dead=E.remove=true;R.stop();for(const m of R.marks)m.age=99;R.mv=[];R.cd=99;R.next=()=>{};R.B.x=x;R.B.y=y;R.B.a=a;R.feet.forEach((F,i)=>{[F.x,F.y]=R.home(i);F.a=a;F.z=F.p=0;});R.pick=()=>null;R.shut=[0,0,0,0];R.kneeT=0;for(const S of R.sacs)if(!S.alive)S.grow();ADV(0.8);};"\
"window.MV=(k,p)=>{R.mv=[];R.cast(k,p);};window.PL=(x,y)=>{const q=R.at(x,0,y);P.pos.set(q.x,95,q.z);P.vel.set(0,0,0);return R.loc(q).map(Math.round);};"
START=PRE+"g.hud.banner=()=>{};"
UP="~F(3.2);D.bossT=-1;if(!g.boss)R.begin();R.t=5;R.e0=R.e1=R.e2=true;R.wallG.visible=false;for(const S of R.sacs)S.grow();R.go(1);R.cd=99;ADV(0.3);READY();"
def go(steps): return [START]+steps
