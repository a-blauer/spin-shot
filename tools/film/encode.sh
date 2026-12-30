#!/bin/bash
# (M1, M2: an upper limit in kbit/s for the two AV1 films; it makes the busiest scenes blocky, so none is set. What shipped: Q1=42 Q2=41 Q3=25)
# encode.sh [IN] [OUT]: the linked pictures (cut.py link) to the three videos of the title and its still. The song's cuts get whole pictures (keyframes), so the loop comes round without a hitch
IN=${1:-/tmp/film/all}; OUT=${2:-/tmp/film/out}; mkdir -p $OUT; cd "$(dirname "$0")"
KEYS=$(python3 cut.py list | awk '$1 ~ /^s/ {for(i=1;i<=NF;i++) if($i=="pictures"){split($(i+1),a,"-"); print a[1]}}' | awk '{printf "%s%.4f", (NR>1?",":""), $1/60}')
S="-y -v error -framerate 60 -i $IN/%05d.jpg -an -movflags +faststart -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709"
V="scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709"
for J in ${JOBS:-big mid plain still}; do case $J in
  big) nice -n ${NICE:-10} ffmpeg $S -vf "$V" -c:v libsvtav1 -preset ${P1:-5} -crf ${Q1:-34} -g 240 -force_key_frames "$KEYS" -svtav1-params tune=0:enable-overlays=1:film-grain=0${M1:+:mbr=$M1} $OUT/film_big.mp4;;
  mid) nice -n ${NICE:-10} ffmpeg $S -vf "$V,scale=1920:804:flags=lanczos" -c:v libsvtav1 -preset ${P2:-5} -crf ${Q2:-36} -g 240 -force_key_frames "$KEYS" -svtav1-params tune=0:film-grain=0${M2:+:mbr=$M2} $OUT/film.mp4;;
  plain) nice -n ${NICE:-10} ffmpeg $S -vf "$V,scale=1280:536:flags=lanczos" -c:v libx264 -preset slow -profile:v high -crf ${Q3:-24} -maxrate ${M3:-5M} -bufsize 8M -g 240 -force_key_frames "$KEYS" $OUT/film_plain.mp4;;
esac; done; ls -la $OUT | awk '{print $5,$9}'; for f in $OUT/*.mp4; do ffprobe -v error -select_streams v -show_entries stream=codec_name,profile,level,width,height,nb_frames,duration,bit_rate -of csv=p=0 $f; done
