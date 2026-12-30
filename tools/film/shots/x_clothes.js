// key: kingsroad  secs: 1.0
// not in the film: the gnomes in the clothes of the higher mastery levels (NOTES 583), for a picture
const X=-420,Y=-7700,GR={con:1.08,sat:1.06,vig:0.25};L.noGun();L.bare();
const W=[{hat:'fishbowl',shoulder:'golem',outfit:'magma',gloves:'magmag',beard:'short'},{hat:'mountain',outfit:'nightrobe'},{hat:'runehelm',back:'phoenix',outfit:'runeplate'},{hat:'littlesmith',back:'thunder',outfit:'dragonmail'},{hat:'pocketstorm',back:'kraken'}];
const H=W.map((w,i)=>{const h=L.hero(w,['Sawbuck','Copperhead','Sidewinders','Iron Mule','Intervention'][i]);const k=i-2;h.at(X+k*142,Y+Math.abs(k)*30,null,0);h.t=i*0.7;return h;});
L.put(X,Y+900);L.clear();L.sun(34,28);
return {pre:2.2,frame(t,dt){L.cam([X,Y+640,L.G(X,Y+640)+130],[X,Y,L.G(X,Y)+118],{fov:66,focus:640,blur:0.25,max:5,grade:GR});}};
