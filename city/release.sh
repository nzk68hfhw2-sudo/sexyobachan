#!/bin/sh
# build + stage the files that get published as the web (artifact) build
set -e
cd "$(dirname "$0")"
npm run build
A=${ART_DIR:-/tmp/claude-0/s/143887968188/scratchpad/art}
mkdir -p "$A/assets"
cp dist/index.html dist/game.js "$A/"
cp dist/assets/* "$A/assets/"
echo "staged in $A"
