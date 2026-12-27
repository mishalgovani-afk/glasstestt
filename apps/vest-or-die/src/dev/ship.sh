#!/bin/bash
# OUT=<scratch dir> FOOT="<commit attribution lines>" src/dev/ship.sh "message": tests, commit, push, pack the preview into $OUT/pack
cd "$(dirname "$0")/../.." || exit 1; O=${OUT:?set OUT}; mkdir -p "$O/esb"
node --test tests/*.test.mjs > "$O/t.log" 2>&1; grep -E "^not ok|^# (pass|fail) |error:" "$O/t.log"; grep -q "^# fail 0" "$O/t.log" || exit 1
git add -A . && git commit -qm "$1

$FOOT" && git push -q -u origin claude/vest-the-post 2>&1 | tail -2
[ -d "$O/esb/node_modules/esbuild" ] || npm i --silent --prefix "$O/esb" esbuild >/dev/null
NODE_PATH="$O/esb/node_modules" node src/preview/pack.mjs "$O/pack"; ls -la "$O/pack"; git log --oneline | head -1
