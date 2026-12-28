#!/bin/bash
# Instala Claude Code si falta y abre el inicio de sesión. Corre en una ventana de Terminal.
[ -n "${1:-}" ] && echo $$ > "$1"
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v claude >/dev/null 2>&1; then echo 'Instalando Claude Code (instalador oficial de Anthropic)...'; curl -fsSL https://claude.ai/install.sh | bash; hash -r; fi
if ! command -v claude >/dev/null 2>&1; then echo; echo 'No se pudo instalar. Copiá lo que dice arriba y pasáselo a Claude.'; read -r -p 'Apretá Enter para cerrar.' _; exit 1; fi
echo; echo 'Ahora iniciá sesión: se abre el navegador, entrá con tu cuenta de Claude y autorizá.'
claude auth login
echo; echo 'Si dice que la sesión quedó iniciada, ya podés cerrar esta ventana y volver a Vistazo.'
read -r -p 'Apretá Enter para cerrar.' _
