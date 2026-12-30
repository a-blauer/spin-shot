// key: cistern  secs: 0.83
// bar 19, first half. Off the pillar and at the lens with its mouth open
const B=L.BEAT,GR={con:1.15,sat:1.14,vig:0.46,hi:[1.03,1.03,1.0],lo:[0.90,0.97,1.12]};L.noGun();L.bare();if(R.begin)R.begin();const X=-520,Y=-560;L.put(X,Y,null,Math.PI);const hold=()=>{P.pos.copy(L.w3([X,Y,L.G(X,Y)+91]));P.vel.set(0,0,0);};
R.disc=R.lane=R.cone=()=>({});const w0=L.run(()=>R.ph>=1,30,hold);R.mv.length=0;R.cd=1e9;L.run(()=>false,0.3,()=>{hold();R.cd=1e9;});let best=[0,1e9];for(let k=0;k<4;k++){const q=R.route?0:0;void q;}
R.begin1('m_leap',0,[R.px,R.py,R.pa,2,Math.PI]);const M=R.mv[R.mv.length-1],w1=L.run(()=>M.d.t0&&M.t-M.d.t0>=0.41,14,()=>{hold();R.cd=1e9;});L.log('entrance',w0,'leap',w1,R.px,R.py,R.pz,JSON.stringify(M.d.to||0),M.k);
const H=L.squad(X+20,Y+330,{who:['engineer','gunslinger'],gap:150,yaw:0});H.forEach(h=>{h.pitch=0.45;});let n=0;
return {pre:0,before(){hold();R.cd=1e9;},frame(t,dt){const u=t/0.83;H.forEach((h,i)=>{h.kick*=1;if(Math.round(t*60)%8===i*4)h.fire(L.w3([R.px,R.py,420]),{});});const q=R.near&&R.near[0]?L.loc(R.near[0]):[R.px,R.py,500];const cx=X-130,cy=Y-20,cz=L.G(cx,cy)+52;if(Math.round(t*60)%12===0)L.log(t.toFixed(2),q.map(Math.round));L.cam(L.shake([cx,cy,cz],t,4+18*u*u),[q[0],q[1],L.lerp(640,560,u)],{fov:L.lerp(78,96,u),at:[0.16,0.05],focus:L.lerp(900,420,u),blur:0.35,max:9,roll:L.lerp(-5,6,u),shut:0.55,grade:GR});}};
