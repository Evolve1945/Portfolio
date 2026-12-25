#!/bin/bash
# Runs check.html for the three pages at once in headless Chrome. Usage: bash check.sh
cd "$(dirname "$0")"; B="file:///$(cygpath -m "$PWD")"; T="$(mktemp -d)"
for l in en fr id; do timeout 55 "/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --allow-file-access-from-files --user-data-dir="$(cygpath -w "$T/$l")" --virtual-time-budget=15000 --dump-dom "$B/check.html?l=$l" 2>/dev/null | sed -n '/RESULT/,/<\/pre>/p' > "$T/$l.txt" & done; wait
cat "$T"/*.txt; rm -rf "$T"
