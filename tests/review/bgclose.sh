#!/bin/bash
for k in "$@"; do ALL=1 DIST=/tmp/w33/dist_a /tmp/w33/close.sh $k /tmp/w33/c2; done
