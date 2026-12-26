import json
L=[]; A=L.append
B=[-4900,-2700,0,2700,4900]; H=[1000,1200,1500,1200,1000]; PX=[-3900,-1500,1500,3900]; ZS=2000
for i in range(1,4):
    for j in range(1,5): A([f"C.vault({H[i]},{H[j]},{i+j}{',430' if i==2 and j==2 else ''})",B[i],B[j],ZS])
A(["C.holeRim()",0,0,ZS])
for x in PX:
    for j in range(5):
        if abs(x)<4000: A([f"C.arch({H[j]})",x,B[j],ZS,90]); A([f"C.arch({H[j]})",B[j],x,ZS,0])
k=0
for x in PX:
    for y in PX: A([f"C.shaft({k%3})",x,y]); A(["C.lily()",x,y]); k+=1
A(["C.sluiceBay()",0,5900]); A(["C.gateLeaf()",-1150,5900,0]); A(["C.wallBay(1200,0,1)",-2700,5900]); A(["C.wallBay(1200,3,2)",2700,5900]); A(["C.pier(0)",-1500,5900]); A(["C.pier(1)",1500,5900]); A(["C.pier(1)",3900,5900]); A(["C.pier(1)",-3900,5900])
A(["C.wallBay(1000,1,1)",-4900,5900]); A(["C.wallBay(1000,2,1)",4900,5900])
A(["C.stairBay()",0,-5900,0,180]); A(["C.wheelBay()",5900,0,0,-90]); A(["C.wheel()",5900,0,900,-90]); A(["C.pierBay()",-5900,0,0,90])
for i,(x,y) in enumerate(((-2700,-2700),(2700,-2700),(-2700,2700),(2700,2700))): A(["C.bell()",x,y,1560]); A(["C.clapper()",x,y,1560]); A(["C.hatStone()",x+200,y,2100])
A(["C.bell(640,1150)",0,0,2700]); A(["C.clapper(640,1150)",0,0,2700])
S=[]; k=0
for x in PX:
    for y in PX: S.append(["cis",0xffffff,0.8,x,y,0,[0,90,180,270][(k*7)%4],["up","down","side"][(k*5+k//4)%3]]); k+=1
S.append(["cis",0xffffff,1,0,5860,2500,0,"crest"])
json.dump({"L":L,"S":S},open('/tmp/w24/c1.json','w'))
