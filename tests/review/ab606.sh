# ab.sh KEY WARM OUT [FRAMES] : the old and the new way of the same crowd, and where they differ (four times as strong)
cd /tmp/perf; for d in ${A:-dist} ${B:-new}; do timeout 595 /home/claude/hv timeout 290 python3 shot.py $d $1 $2 /tmp/perf/a_$d.png ${4:-6} "$JS2" 2>&1 | grep -v "agent-proxy\|accounts\|If a host\|llowed\|Use the Read" | cut -c1-700; done
python3 - <<P
import cv2, numpy as np
a=cv2.imread('/tmp/perf/a_${A:-dist}.png'); b=cv2.imread('/tmp/perf/a_${B:-new}.png'); d=np.abs(a.astype(int)-b.astype(int)).max(2); print('max',d.max(),'share >12: %.5f'%(d>12).mean(),'mean %.3f'%d.mean())
cv2.imwrite('$3', np.vstack([a,b,np.clip(cv2.merge([d*4]*3),0,255).astype(np.uint8)]), [1,85])
P
