#!/bin/bash
# Abre sesion.command en una Terminal, una sola vez. Primer dato: claude (si no se dice nada), consola, codex, codex-clave o agy.
Q="${1:-claude}"; case "$Q" in claude|consola|codex|codex-clave|agy) ;; *) exit 1;; esac
A="$(cd "$(dirname "$0")" && pwd)"; M="${TMPDIR:-/tmp}/vistazo-sesion-$Q-$(id -u).pid"
if [ -f "$M" ] && p="$(cat "$M")" && kill -0 "$p" 2>/dev/null && ps -p "$p" -o command= | grep -q 'sesion.command'; then echo YA-ABIERTA; exit 0; fi
if [ "$(uname -s)" = Darwin ]; then
  C="$HOME/Library/Caches/Vistazo AI"; mkdir -p "$C"; printf '#!/bin/bash\nexec /bin/bash "%s/sesion.command" "%s" "%s"\n' "$A" "$M" "$Q" > "$C/Iniciar sesion.command"; chmod +x "$C/Iniciar sesion.command"; open -a Terminal "$C/Iniciar sesion.command"; exit $?
fi
abre(){ command -v "$1" >/dev/null 2>&1 || return 1; "$@" /bin/bash "$A/sesion.command" "$M" "$Q" >/dev/null 2>&1 & sleep 1; return 0; }
abre gnome-terminal -- || abre ptyxis -- || abre kgx -- || abre konsole -e || abre xfce4-terminal -x || abre mate-terminal -x || abre kitty || abre alacritty -e || abre foot || abre x-terminal-emulator -e || abre xterm -e || { echo "No encontré una terminal. Abrí una y escribí: bash \"$A/sesion.command\"" >&2; exit 1; }
