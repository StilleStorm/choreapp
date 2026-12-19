#!/bin/bash
# Runs the Website project's UNMODIFIED check script against a temporary copy (the script only reads its own project folder).
# Usage: tools/check.sh <code> [...]
W="$(cd "$(dirname "$0")/.." && pwd)"
T="$W/.chk.$$.$RANDOM"
mkdir -p "$T/scripts" "$T/src/lib/zadania/messages"
cp /home/stillestorm/Dev/website/scripts/check-zadania-messages.mjs "$T/scripts/"
cp /home/stillestorm/Dev/website/src/lib/zadania/messages/pl.json "$T/src/lib/zadania/messages/"
for c in "$@"; do cp "$W/out/$c.json" "$T/src/lib/zadania/messages/" 2>/dev/null; done
"$HOME/.local/opt/node-v26.13.1-linux-x64/bin/node" "$T/scripts/check-zadania-messages.mjs" "$@"; r=$?
rm -rf "$T"; exit $r
