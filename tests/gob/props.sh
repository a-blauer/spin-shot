#!/bin/bash
# props.sh OUT.jpg MODULE 'L-json' 'yaw,dist,eyeh,x,y(height looked at),z(depth)[,fov];...' [cols] [w] [h] [light]: pieces of src/MODULE.js in the studio. L: [["X.sage(0)", x, y, z, yaw, scale, glow], ...]
cd /home/claude/dmh-web/tools/look
sed "s#'../../src/props_glim.js'#'../../src/$2.js'#; s#import { PRIM, shapeId } from#import { PRIM, shapeId, geoLook } from#; s#new THREE.Mesh(geo(q), g ? M1 : M0)#new THREE.Mesh(geo(q), g ? M1 : toonMaterial({ vcol: true, double: true, ...geoLook(geo(q), true) }))#" props.js > _p_$$.js
B=/tmp/clay/p_$$; SRC=/home/claude/dmh-web/tools/look/_p_$$.js BUNDLE=$B timeout 590 /home/claude/hv timeout 280 python3 look.py "$1" x "{\"L\":$3}" ${8:-red} "$4" ${5:-3} ${6:-620} ${7:-440} 2>&1 | grep -v "agent-proxy\|accounts\|If a host\|Allowed\|llowed dom\|Use the Read\|MeshBVH" | cut -c1-700
rm -f _p_$$.js; rm -rf $B
