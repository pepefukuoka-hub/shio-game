#!/bin/bash
# 島渡りの試験。潮の位置を変えて試す
cd "$(dirname "$0")/.."
S=$(cat tools/test-sail.js)
for t in ${*:-0 0.6 -0.6}; do node tools/shot.mjs /tmp/shio/sail.png "const T0=$t;$S" 1280 720 "&story&new"; done
