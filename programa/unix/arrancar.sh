#!/bin/bash
# Abre Vistazo AI. Si se actualizó, vuelve a abrir el motor nuevo.
A="$(cd "$(dirname "$0")/.." && pwd)"; export DENO_NO_UPDATE_CHECK=1
D="$A/../Videos/tools/deno/deno.exe"
while :; do "$D" run -A --no-config --no-lock "$A/servidor.mjs"; [ $? -eq 75 ] || break; done
