import os
import sys
from PIL import Image
out=sys.argv[1]; fs=[f for f in sys.argv[3:] if os.path.exists(f)]; cols=int(sys.argv[2]); ims=[Image.open(f).convert('RGB') for f in fs]; w=min(760,ims[0].width); ims=[i.resize((w,int(i.height*w/i.width))) for i in ims]
h=ims[0].height; S=Image.new('RGB',(w*cols,h*((len(ims)+cols-1)//cols)))
for k,i in enumerate(ims): S.paste(i,((k%cols)*w,(k//cols)*h))
S.save(out,quality=88)
