// key: sporefall  secs: 1.655
// bar 8. Two of them come over the lens on scraps of the dragon's wing and out over the valley
const B=L.BEAT,GR={con:1.10,sat:1.12,vig:0.38,hi:[1.06,1.02,0.90],lo:[0.94,0.98,1.06]};L.noGun();L.bare();
const H=L.hero('mage','Copperhead'),K=L.hero('gunslinger','Sidewinders');for(const h of [H,K]){L.glider(h);h.do('glide');}
const CX=350,CY=-8900,cz=L.G(CX,CY)+150,wh=L.way([[0,620,-10550,820],[0.45,470,-9750,640],[0.95,330,-8800,520],[1.655,-250,-7250,760]]),wk=L.way([[0,60,-10950,900],[0.5,120,-10050,700],[1.05,60,-8900,560],[1.655,520,-7600,640]]);
L.put(CX+900,CY-900);L.crowd(26,CX-200,CY+900,2200,1500,[0,1,2],{yaw:Math.PI});let next=0.9;
return {pre:0.3,frame(t,dt){for(const [h,w] of [[H,wh],[K,wk]]){const p=w(t),q=w(t+0.02);h.pos.copy(L.w3([p[0],p[1],p[2]]));h.yaw=Math.atan2(q[0]-p[0],q[1]-p[1]);h.bank=L.clamp((q[0]-p[0])*0.02,-0.4,0.4);h.pitch=-0.5;}
  const p=wh(t),d=[p[0]-CX,p[1]-CY,p[2]+90-cz];L.cam(L.shake([CX,CY,cz],t,3),[p[0],p[1],p[2]+90],{fov:L.lerp(74,88,L.ease(t/0.9)),at:[0.16,t<0.8?0.0:0.18],focus:Math.max(260,Math.hypot(...d)),blur:0.5,max:9,roll:L.way([[0,-6],[0.8,4],[1.1,14],[1.655,2]])(t)[0],shut:0.55,grade:GR});}};
