#!/bin/bash
# 全部の自動試験を続けて流す(35分ほど)
cd "$(dirname "$0")/.."
for t in opening ch1 mid seki end; do echo "== $t"; bash tools/test-$t.sh - | tail -2 | cut -c1-700; done
echo "== shop"; S=$(cat tools/test-shop.js); node tools/shot.mjs - "$S" 1280 720 "&story&new"
echo "== fight"; S=$(cat tools/test-fight.js); node tools/shot.mjs - "$S"
echo "== hard"; S=$(cat tools/test-hard.js); node tools/shot.mjs - "$S"
echo "== kera"; S=$(cat tools/test-kera.js); node tools/shot.mjs - "$S"
echo "== touch"; node tools/test-touch.mjs | grep -v "^ok"
echo "== guide"; S=$(cat tools/test-guide.js); node tools/shot.mjs - "$S" 1280 720 "&story&new"
echo "== save"; node tools/test-save.mjs | grep -v '^ok'
echo "== sail"; bash tools/test-sail.sh 0 0.7 | grep -E "NG|済"
echo "== tou"; node tools/test-tou.mjs | tail -1
echo "== ro"; node tools/test-ro.mjs --real | tail -1
echo "== audio"; node tools/test-audio.mjs | tail -2 | cut -c1-400
