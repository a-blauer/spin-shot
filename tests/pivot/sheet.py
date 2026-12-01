import sys
from PIL import Image, ImageDraw
# usage: sheet.py out.png crop(x0,y0,x1,y1) slot:id ...
out, crop, items = sys.argv[1], tuple(map(int, sys.argv[2].split(','))), sys.argv[3:]
cols=min(9,len(items)); rows=2*((len(items)+cols-1)//cols); W=Image.new('RGB',(200*cols,250*rows),(30,30,30)); d=ImageDraw.Draw(W)
r=0
for side in 'fs':
  for i,k in enumerate(items):
    im=Image.open('/home/claude/dmh-test/out/cs_%s_%s.png'%(side,k.replace(':','_'))).convert('RGB').crop(crop).resize((200,233))
    x,y=(i%cols)*200,(r+i//cols)*250; W.paste(im,(x,y)); d.text((x+4,y+236),side+' '+k,fill=(255,255,255))
  r+=(len(items)+cols-1)//cols
W.save(out)
