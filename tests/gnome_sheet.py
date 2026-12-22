# sheet js: sh.py slot view(head/face/torso/legs/back/full) yaw cols base-json [ids]
import sys,json
slot,view,yaw,cols,base=sys.argv[1:6]; ids=sys.argv[6].split(',') if len(sys.argv)>6 else None
V={'head':[0,176,300,176],'face':[0,132,200,130],'torso':[0,106,290,104],'legs':[0,40,240,36],'full':[0,104,470,98],'top':[0,150,400,150]}[view]
print("const C=__COS()['%s'],ids=%s;__studio.on(0);const r=__lookSheet(C.filter(i=>!ids||ids.includes(i.id)).map(i=>({label:i.name,look:Object.assign({},%s,{'%s':i.id}),yaw:%s,view:%s})),%s,300,320);__studio.off();return r;"%(slot,json.dumps(ids),base,slot,yaw,json.dumps(V),cols))
