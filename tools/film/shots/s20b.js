// key: crown  secs: 0.83
// bar 20, second half. Sister Wither's hand comes down out of the moon
const B=L.BEAT,GR={con:1.16,sat:1.12,vig:0.46,hi:[1.04,1.02,0.98],lo:[0.90,0.95,1.18]};L.noGun();L.bare();if(R.begin)R.begin();const X=-127,Y=-3250;L.put(X,Y,null,Math.PI);const hold=()=>{P.pos.copy(L.w3([X,Y,L.G(X,Y)+91]));P.vel.set(0,0,0);for(const s of R.slot)s.cd=1e9;};
R.disc=R.lane=R.cone=()=>({});R.hint=()=>{};const w0=L.run(()=>R.ph>=1,30,hold);R.mv.length=0;const U=R.U[0];U.x=120;U.y=-1720;U.a=0;L.run(()=>false,1.2,()=>{hold();U.x=120;U.y=-1720;U.a=0;});
const TX=X+40,TY=Y+610;R.begin1('m_slam',0,[1,1,TX,TY,Math.atan2(TX-U.x,TY-U.y),0.5]);const M=R.mv[R.mv.length-1];L.run(()=>M.t>=0.40,3,hold);L.log('t',w0,U.x,U.y,U.a,M.t);
const H=L.squad(X-10,Y+400,{who:['sniper','gunslinger'],gap:150,yaw:0});
return {pre:0,before(){hold();},frame(t,dt){const u=t/0.83;H.forEach((h,i)=>{h.pitch=0.4;if(Math.round(t*60)%9===i*4)h.fire(L.w3([U.x,U.y,800]),{});});const cx=X-70,cy=Y-60,cz=L.G(cx,cy)+50;L.cam(L.shake([cx,cy,cz],t,5+22*u*u),[X+40,Y+1700,L.lerp(700,520,L.ease((u-0.3)/0.6))],{fov:L.lerp(84,94,u),at:[0.18,0.02],focus:900,blur:0.25,max:8,roll:L.lerp(6,-5,u),shut:0.55,grade:GR});}};
