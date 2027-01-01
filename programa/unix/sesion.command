#!/bin/bash
# Instala el programa oficial si falta y abre el inicio de sesión. Corre en una ventana de Terminal.
# Segundo dato: claude (si no se dice nada), consola, codex, codex-clave o agy.
[ -n "${1:-}" ] && echo $$ > "$1"
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
case "${2:-claude}" in
  codex|codex-clave) P=codex; N=Codex; E=OpenAI; K=ChatGPT; U=https://chatgpt.com/codex/install.sh;;
  agy) P=agy; N=Antigravity; E=Google; K=Google; U=https://antigravity.google/cli/install.sh;;
  *) P=claude; N='Claude Code'; E=Anthropic; K=Claude; U=https://claude.ai/install.sh;;
esac
if ! command -v $P >/dev/null 2>&1; then echo "Instalando $N (instalador oficial de $E)..."; curl -fsSL "$U" | bash; hash -r; fi
if ! command -v $P >/dev/null 2>&1; then echo; echo 'No se pudo instalar. Copia lo que dice arriba y pásaselo a quien te ayude.'; read -r -p 'Presiona Enter para cerrar.' _; exit 1; fi
echo
if [ "${2:-}" = codex-clave ]; then
  echo 'Pega tu clave de API de OpenAI y presiona Enter. No se ve mientras la pegas.'; echo 'Se consigue en platform.openai.com/api-keys. OpenAI te cobra a ti lo que uses.'
  read -r -s -p 'Clave: ' C; echo; printf '%s\n' "$C" | codex login --with-api-key; unset C
elif [ "${2:-}" = consola ]; then echo 'Ahora entra con tu cuenta de Claude Console: se abre el navegador. Anthropic te cobra a ti lo que uses.'; claude auth login --console
else
  echo "Ahora inicia sesión: se abre el navegador, entra con tu cuenta de $K y autoriza. Si te da un código, pégalo aquí."
  if [ $P = claude ]; then claude auth login --claudeai; else $P login; fi
fi
echo; echo 'Si dice que la sesión quedó iniciada, ya puedes cerrar esta ventana y volver a Vistazo.'
read -r -p 'Presiona Enter para cerrar.' _
