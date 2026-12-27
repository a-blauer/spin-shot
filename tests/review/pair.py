import sys
from PIL import Image
o=sys.argv[1]; L=[Image.open(f'/tmp/w33/sv/{k}_walk0.jpg') for k in sys.argv[2:]]
W=max(i.width for i in L); S=Image.new('RGB',(W,sum(i.height for i in L))); y=0
for i in L: S.paste(i,(0,y)); y+=i.height
S.save(o,quality=88)
