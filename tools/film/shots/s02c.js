// key: kingsroad  secs: 0.828
// bar 2, close up on the hands: Stampede
const B=L.BEAT,T0=0.88;L.kit('gunner',['Stampede'],{});L.put(-1150,-7850,null,0);const GR={con:1.14,sat:1.12,vig:0.45,hi:[1.08,1.0,0.88],lo:[0.94,0.96,1.10]};
return {pre:T0+0.4,input(t){const s=P.slot,q=t+T0;L.face(180,8);if(q<-0.02)s.ammo=99;else if(q<0.016)s.ammo=0;return q>=0&&q<0.017?{reload:1}:{};},frame(t){const u=t/0.828;L.eyes({fov:50,shut:0.5,grade:GR,hand:{fov:56-u*7,from:[-2.6+u*0.8,-0.2,-1],to:[1.3,-4.8,-17],roll:-5+u*4,focus:17,blur:1.5,max:26}});}};
