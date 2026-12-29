import json,sys
C="window.COST=(x,y,z,X,Y,Z)=>{const C=g.camera,u=P.updateCamera;P.updateCamera=()=>{};C.position.copy(W(x,y,z));C.lookAt(W(X,Y,Z));C.updateMatrixWorld();const I=__renderer.info;I.autoReset=false;I.reset();g.render(0.016);const c=I.render.calls,t=I.render.triangles;I.autoReset=true;P.updateCamera=u;const t0=performance.now();HX(40);const a=(performance.now()-t0)/40;return {calls:c,tri:Math.round(t/1000)+'k',step:+a.toFixed(2),geo:I.memory.geometries,tex:I.memory.textures,prog:I.programs.length};};"
hang="R.act=3;R.hx=700;R.hy=500;R.hung(true);if(R.mo.snap)R.mo.snap();"
S=[[C+"FIGHT();AT(250,-2300);HX(200);return COST(250,-2300,150,0,0,500)",None,"act1 idle"],
["MV('m_stitch',[4]);TO(1.7);return COST(250,-2300,150,0,0,500)",None,"act1 stitch"],
["HX(100);MV('m_cross',[2]);TO(1.0);return COST(250,-2300,150,0,0,500)",None,"act1 cross"],
["HX(100);MV('m_cradle',[3]);TO(1.7);return COST(250,-2300,150,0,0,500)",None,"act1 fire"],
["HX(100);MV('m_pins',[7]);TO(2.6);return COST(250,-2300,150,0,0,500)",None,"act1 pins"],
["HX(100);ACT(2);HX(120);AT(0,-2300);HX(3);return COST(0,-2300,150,0,-600,500)",None,"act2 idle"],
["MV('m_shears',[0]);TO(0.9);return COST(0,-2300,150,0,-600,500)",None,"act2 whips"],
["HX(100);MV('m_ball',[]);TO(1.3);return COST(0,-2300,150,0,-600,500)",None,"act2 coal"],
["HX(300);MV('m_blaze',[0,-2000]);TO(1.0);return COST(0,-2300,150,0,-600,500)",None,"act2 floor"],
["HX(300);ACT(2);HX(5);"+hang+"HX(120);return COST(0,-2300,150,700,500,700)",None,"act3 idle"],
["R.cast('m_fists',[4,0,-2000]);HX(60);return COST(0,-2300,150,700,500,700)",None,"act3 fists"]]
json.dump(S,open('/tmp/w33/costpit.json','w'))
