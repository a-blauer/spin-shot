#!/bin/bash
# village before/after stills: lx/vill.sh name cx cy cz tx ty tz  "<label:opts>"...
n=$1; cx=$2; cy=$3; cz=$4; tx=$5; ty=$6; tz=$7; shift 7
CAM="g.villageRT.enter();__sim(30);for(const p of g.villageRT.people)p.root.visible=true;const V=g.villageRT,C=g.camera;window.__dmhHold=true;const [a,b]=V.w($cx,$cy),[e,f]=V.w($tx,$ty);C.position.set(a,$cz,b);C.up.set(0,1,0);C.lookAt(e,$tz,f);C.fov=62;C.updateProjectionMatrix();C.updateMatrixWorld()"
timeout 200 python3 lx/lx.py $n "&map=6" "$CAM" "$@" 2>&1 | tail -1
