const M=__meta.Meta,g=__dmh,P=g.player,out={};
const own=M.ownedGuns(); const LO=M.loadout().slice(); out.lo=LO; out.size=M.loadoutSize();
for(let i=0;i<14;i++)M.giveMod('mag');
out.lv=M.modLevel('mag');
const A=LO[0],B=LO[1];
for(const id of [...(M.modsOn?M.modsOn(A):[])])M.toggleMod(A,id);
M.toggleMod(A,'mag');
out.modsA=M.modsOn?M.modsOn(A):null;out.modsB=M.modsOn?M.modsOn(B):null;
await __beginRun(); 
for(let i=0;i<30;i++)__sim(1,{});
const S=P.weapons.filter(q=>q.def>=0).map(q=>({n:__DATA.weapons[q.def].name,base:__DATA.weapons[q.def].mag,ammo:q.ammo,mag:P.magSize(q),res:q.reserve,rs:P.reserveSize(q)}));
out.guns=S;
// what each has once it is in hand
out.inHand=[];for(let i=0;i<P.weapons.length;i++)if(P.weapons[i].def>=0){P.switchTo(i);__sim(60,{});out.inHand.push([__DATA.weapons[P.weapons[i].def].name,P.weapons[i].ammo,P.magSize(P.weapons[i]),P.reserveSize(P.weapons[i])]);}
return out;
