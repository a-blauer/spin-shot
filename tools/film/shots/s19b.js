// key: pit  secs: 0.83
// bar 19, second half. The Mother Mold gets up out of the heart
const B=L.BEAT,GR={con:1.14,sat:1.14,vig:0.46,hi:[1.08,1.0,0.92],lo:[0.93,0.95,1.16]};L.noGun();L.bare();if(R.begin)R.begin();const X=60,Y=-2150;L.put(X,Y,null,Math.PI);const hold=()=>{P.pos.copy(L.w3([X,Y,L.G(X,Y)+91]));P.vel.set(0,0,0);};
R.disc=R.lane=R.cone=()=>({});const w0=L.run(()=>R.t>=7.05,30,hold);const H=L.squad(X-10,Y+430,{who:['brawler','mage'],gap:150,yaw:0});H.forEach(h=>{h.pitch=0.35;});L.log('t',w0,R.t,R.ph);
return {pre:0,before(){hold();R.cd=1e9;},frame(t,dt){const u=t/0.83;H.forEach((h,i)=>{if(Math.round(t*60)%9===i*4)h.fire(L.w3([X-40,300,900]),{big:1.2});});const cx=X-150+u*60,cy=Y+90+u*40,cz=L.G(cx,cy)+38;L.cam(L.shake([cx,cy,cz],t,5+9*u),[-40,-60,L.lerp(520,760,u)],{fov:L.lerp(74,86,u),at:[0.22,0.12],focus:900,blur:0.3,max:8,roll:L.lerp(5,-4,u),shut:0.5,grade:GR});}};
