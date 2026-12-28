# tba.py OUT.jpg STEPS.json N : the town before (/tmp/w33/live) and after (/tmp/w33/dist), side by side
import sys, subprocess, os
from PIL import Image, ImageDraw, ImageFont
out,steps,n=sys.argv[1],sys.argv[2],int(sys.argv[3])
for t,d in (('b','/tmp/w33/live'),('a','/tmp/w33/dist')):
    subprocess.run(['python3','/tmp/w27/town.py',f'/tmp/w33/tba_{t}',steps],env=dict(os.environ,DIST=d,W='960',H='540'),capture_output=True,timeout=280)
cw,ch=760,428; s=Image.new('RGB',(cw*2+8,(ch+8)*n),(24,20,14)); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',20)
for i in range(n):
    for j,t in enumerate('ba'):
        m=Image.open(f'/tmp/w33/tba_{t}{i}.jpg').convert('RGB').resize((cw,ch),Image.LANCZOS); d=ImageDraw.Draw(m); d.rectangle((0,0,96,30),fill=(24,20,14)); d.text((10,3),'before' if j==0 else 'after',fill=(255,242,192),font=f); s.paste(m,(j*(cw+8),i*(ch+8)))
s.save(out,quality=88)
