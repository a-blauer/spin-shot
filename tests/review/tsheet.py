# tsheet.py OUT.jpg COLS CW prefix N : the numbered stills prefix0.jpg … on one sheet
import sys
from PIL import Image
out,cols,cw,pre,n=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],int(sys.argv[5])
ims=[]
for i in range(n):
    try: ims.append(Image.open(f'{pre}{i}.jpg').convert('RGB'))
    except Exception: pass
w,h=ims[0].size; ch=round(h*cw/w); rows=(len(ims)+cols-1)//cols
s=Image.new('RGB',(cw*cols,ch*rows))
for i,m in enumerate(ims): s.paste(m.resize((cw,ch),Image.LANCZOS),((i%cols)*cw,(i//cols)*ch))
s.save(out,quality=88)
