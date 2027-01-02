#!/bin/bash
# at0.sh : at.sh without waiting for a lane (one small browser beside the two queues)
K=$1; O=$2; A=$3; mkdir -p /tmp/qc/out/$O
export DIST=${DIST:-/tmp/qc/dist5} W=${W:-960} H=${H:-540} COLS=${COLS:-3} ROWS=${ROWS:-4} AT="$A"; export PRE="g.scene.traverse(o=>{const m=Array.isArray(o.material)?o.material[0]:o.material;if(m&&m.uniforms&&m.uniforms.uSurf)m.uniforms.uSurf.value.z=0;});g.noCreep=true;if(g.vm&&!window.__vmOn){Object.defineProperty(g.vm,'hidden',{get:()=>true,set(){}});}$PRE"
timeout 580 python3 /tmp/w33/rev.py $K /tmp/qc/out/$O 1 walk 2>&1 | grep "jpg\|pe\]\|Error:\|places" | head -8
