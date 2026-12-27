BT="~window.BT=(t)=>{let i=0;while(R.bt<t&&i++<2000)HX(1);return [R.ph,R.bt.toFixed(2),R.sk.a.toFixed(2),g.enemies.filter(E=>!E.dead&&!E.grounded&&E.ai!=='Flyer').length+' in the air of '+g.enemies.length];}"
PUT="window.PUT=(x,y)=>{window.__pp=R.w(x,y,R.gh(x,y)+90);P.pos.copy(window.__pp);};"
go('f1',["~"+PUT+"PUT(300,900);g.toSpawn=60;HX(900);R.last=-1;if(R.ph!==1)R.go(1,20);HX(10);return [R.ph,g.enemies.length]",BT,"~R.go(2,R.arg);return BT(0.9)",cam(1500,-1500,420,-300,1500,100),"~return BT(1.2)",cam(1500,-1500,420,-300,1500,100),"~return BT(1.32)",cam(1500,-1500,420,-300,1500,100)])
