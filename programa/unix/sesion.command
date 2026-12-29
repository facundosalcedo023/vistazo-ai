#!/bin/bash
# Instala el programa oficial si falta y abre el inicio de sesión. Corre en una ventana de Terminal.
# Segundo dato: claude (si no se dice nada), codex o agy.
[ -n "${1:-}" ] && echo $$ > "$1"
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
case "${2:-claude}" in
  codex) P=codex; N=Codex; E=OpenAI; K=ChatGPT; U=https://chatgpt.com/codex/install.sh;;
  agy) P=agy; N=Antigravity; E=Google; K=Google; U=https://antigravity.google/cli/install.sh;;
  *) P=claude; N='Claude Code'; E=Anthropic; K=Claude; U=https://claude.ai/install.sh;;
esac
if ! command -v $P >/dev/null 2>&1; then echo "Instalando $N (instalador oficial de $E)..."; curl -fsSL "$U" | bash; hash -r; fi
if ! command -v $P >/dev/null 2>&1; then echo; echo 'No se pudo instalar. Copiá lo que dice arriba y pasáselo a quien te ayude.'; read -r -p 'Apretá Enter para cerrar.' _; exit 1; fi
echo; echo "Ahora iniciá sesión: se abre el navegador, entrá con tu cuenta de $K y autorizá. Si te da un código, pegalo acá."
if [ $P = claude ]; then claude auth login; else $P login; fi
echo; echo 'Si dice que la sesión quedó iniciada, ya podés cerrar esta ventana y volver a Vistazo.'
read -r -p 'Apretá Enter para cerrar.' _
