try{
const E=(x,y,z,ax,ay,az)=>[A.c[0]+x,z,A.c[1]+y,A.c[0]+ax,az,A.c[1]+ay];
g.toSpawn=0;g.spawned=999;g.godMode=true;for(const q of g.enemies)q.dead=q.remove=true;g.pickSpawn=()=>null;
await sim(0.5);
const flip=(s)=>{g.world.flip(s);A.terrain.turn(s);};
const V4=[['garden',E(-200,-10450,165,0,-4700,600)],['front',E(900,-7000,200,-300,-4700,650)],['hall',E(-700,-4200,330,500,2300,560)],['lake',E(-500,2700,420,200,9300,250)]];
for(const [n,c] of V4)for(const s of [0,1]){flip(s);await sim(0.1);await shot(n+(s?' B':' A'),c);}
return g.R?1:JSON.stringify([g.enemies.length]);
}catch(e){return String(e&&e.stack||e).slice(0,900);}
