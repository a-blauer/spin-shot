#!/bin/bash
# botab.sh "LEVELS" "SEEDS" T A B : both builds played by the bot on the same levels and seeds; the table says kills, times low, damage a minute
mkdir -p /tmp/perf/bot; for n in $1; do for s in $2; do for d in $4 $5; do SEED=$s FOLK=$6 bash /tmp/h36/bot.sh $n $3 /tmp/perf/bot/$n.$s.$d /tmp/perf/$d; done; done; done; echo ALLDONE > /tmp/perf/bot/done.$4.$5
