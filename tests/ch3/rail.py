import json,sys
H="~window.W=(x,y,z)=>new __THREE.Vector3(A.c[0]+x,z,A.c[1]+y);NOE();if(g.vm&&g.vm.root)Object.defineProperty(g.vm.root,'visible',{get:()=>false,set(){}});F(4);window.Z=(ks,off=0)=>{const L=R.country;L.v=0;const n=ks.length;L.T.forEach((t,i)=>{const k=ks[i%n];t.y=-54000+18000*i+off;t.a.visible=true;L.put(t,k);});L.fk='';};window.FR=(f)=>{const L=R.country;L.far(f)};NOE();"
zones={'wood':(['wood0','wood1','wood2'],'wood'),'tun':(["wood0","wood1","in","tun0","tun1","out","via0","via1"],'via'),'via':(["via0","via1"],'via'),'land':(["via0","via1","land","cut","cut2","f0","f1","f2"],'via'),'cut':(["cut","cut2","cut","cut2","cut","cut2","f0","f1"],'fields'),'f':(["f0","f1","f2","f3","f0","f1","f2","over"],'fields'),'fo':(["f2","f3","over","f0","f1","f2","over"],'fields'),
'wal':(["over","wal1","wal","wal2","wal","w0","w1","w2"],'works'),'w':(["w0","w1","w2"],'works'),'hall':(["w0","w1","hin","h0","h1","h2","hend","w0"],'works'),'out':(["tun0","tun1","out","via0","via1","via0"],'via'),'por':(["wood0","wood1","wood2","in","tun0","tun1"],'wood')}
views={'z':["L(-1980,-9000,1850,-9000,-6500,-2600);S(3);","L(1980,-9600,1850,9000,-6000,1700);S(3);","L(1980,-9600,1850,9000,-13000,1700);S(3);"],'d':["L(-1950,-9000,1820,-9000,-7000,1300);S(3);","L(1950,-9900,1820,9000,-7600,1300);S(3);","L(700,3600,1820,-1500,-14000,2600);S(3);","L(-700,-2300,1820,2500,20000,3500);S(3);"],'s':["L(-1950,-9000,1820,-9000,-6000,1400);S(3);","L(1980,-9600,1840,9000,-6600,1400);S(3);","L(300,5700,1820,-600,30000,3200);S(3);","L(1980,-9600,1840,4200,-30000,1200);S(3);"],'e':["L(-1950,-9000,1820,-5000,2000,1500);S(3);","L(1950,-9900,1820,5000,1000,1500);S(3);"]}
def mk(names,out,vs='d'):
    st=[H]
    for n in names:
        k,f=zones[n]; st.append("~Z(%s);FR('%s');S(20);"%(json.dumps(k),f)); st+=views[vs]
    json.dump(st,open(out,'w'))
if __name__=='__main__': mk(sys.argv[2].split(','),sys.argv[1],sys.argv[3] if len(sys.argv)>3 else 'd')
