#!/bin/bash
# usage: tools/t.sh '<json steps>' [w h] [touch]   — builds, then runs a scenario; screenshots go to $S
export S="${S:-/tmp/kikou-shots}"; mkdir -p "$S"
cd "$(dirname "$0")/.." && node tools/build.js >/dev/null && (curl -s -o /dev/null localhost:8090/index.html || (node tools/serve.js 8090 >/dev/null 2>&1 &)) && sleep 0.3 && node tools/scenario.js "$@"
