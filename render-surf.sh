#!/bin/bash
# Render the interactive timeline's four silent clips from the original shots.
set -euo pipefail
cd "$(dirname "$0")/docs/surf"

clip() {
  local name=$1
  shift
  local direction id t amount x y
  local inputs=() filters="" streams="" i=0
  for shot in "$@"; do
    id=${shot%:*}
    direction=${shot#*:}
    inputs+=(-loop 1 -framerate 24 -t 2 -i "$id.webp")
    # Sample fractional coordinates for smooth motion even on small stills.
    t='on/47'
    if [[ $direction == out ]]; then t='(1-on/47)'; fi
    amount="(0.048*$t)"
    x="W*$amount"
    y="H*$amount"
    filters+="[$i:v]scale=1440:810:force_original_aspect_ratio=increase:flags=lanczos,crop=1440:810:(iw-ow)*0.64:(ih-oh)/2,setsar=1,format=yuv444p,"
    filters+="perspective=eval=frame:interpolation=cubic:x0=$x*0.64:y0=$y*0.5:x1=W-$x*0.36:y1=$y*0.5:x2=$x*0.64:y2=H-$y*0.5:x3=W-$x*0.36:y3=H-$y*0.5[v$i];"
    streams+="[v$i]"
    i=$((i + 1))
  done
  ffmpeg -hide_banner -loglevel error -y "${inputs[@]}" \
    -filter_complex "${filters}${streams}concat=n=$i:v=1:a=0,format=yuv420p[out]" -map '[out]' \
    -an -c:v libx264 -preset slow -crf 18 -g 48 -sc_threshold 0 -r 24 -movflags +faststart "$name.mp4"
}

clip coast 0:in 1:out 2:in
clip paddle 3:in 4:out
clip ride 5:in ride:in 6:out
clip dusk 7:in 8:out
