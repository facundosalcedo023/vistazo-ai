#!/bin/bash
# Instala o actualiza Vistazo AI en Mac y Linux. No necesita permisos de administrador.
#   curl -fsSL https://raw.githubusercontent.com/facundosalcedo023/vistazo-ai/main/instalar.sh | bash
principal(){
set -u
REPO="facundosalcedo023/vistazo-ai"; R="${VISTAZO_CARPETA:-}"; GUARDA="$HOME/.config/vistazo-ai/raiz"
# dónde: lo ya instalado, lo pedido o lo que se elija aquí. Enter deja la carpeta personal
for x in "$(cat "$GUARDA" 2>/dev/null)" "$HOME/Vistazo AI"; do [ -z "$R" ] && [ -n "$x" ] && [ -f "$x/programa/servidor.mjs" ] && R="$x"; done
paso(){ printf '\n  \033[33m%s\033[0m\n' "$1"; }; nota(){ echo "    $1"; }
falla(){ printf '\n  \033[31mNo se pudo instalar: %s\033[0m\n  No se borró nada tuyo. Puedes volver a probar.\n\n' "$1"; exit 1; }
printf '\n  \033[31mVISTAZO AI\033[0m\n  Se instala solo. No cierres esta ventana.\n'
paso '1 de 5 · Revisando esta computadora'
SO="$(uname -s)"; ARQ="$(uname -m)"
[ "$(id -u)" != 0 ] || [ -n "${VISTAZO_PRUEBA:-}" ] || falla 'no lo instales con sudo ni como administrador. Ábrelo con tu usuario de siempre.'
case "$SO-$ARQ" in Darwin-arm64) P=aarch64-apple-darwin;; Darwin-x86_64) P=x86_64-apple-darwin;; Linux-x86_64) P=x86_64-unknown-linux-gnu;; Linux-aarch64) P=aarch64-unknown-linux-gnu;; *) falla "este sistema no es compatible ($SO $ARQ).";; esac
if [ "$SO" = Linux ] && ! ldd --version 2>&1 | grep -qiE 'glibc|gnu'; then falla 'esta versión de Linux no es compatible (hace falta una con glibc, como Ubuntu, Fedora, Debian o Mint).'; fi
if [ -z "$R" ]; then R="$HOME/Vistazo AI"
  if [ -z "${VISTAZO_PRUEBA:-}" ] && { : < /dev/tty; } 2>/dev/null; then
    printf '\n  ¿Dónde lo instalo? Ocupa unos 3 GB, más tus videos.\n  Presiona Enter para usar %s, o escribe otra carpeta: ' "$R" > /dev/tty
    D=''; IFS= read -r -t 180 D < /dev/tty || D=''
    case "$D" in '~') D="$HOME";; '~/'*) D="$HOME/${D#'~/'}";; esac; D="${D%/}"
    if [ -n "$D" ]; then case "$D" in /*) ;; *) D="$HOME/$D";; esac; [ "$(basename "$D")" = 'Vistazo AI' ] || D="$D/Vistazo AI"; mkdir -p "$D" 2>/dev/null && [ -w "$D" ] || falla "no puedo escribir en $D."; R="$D"; fi; fi; fi
for x in curl tar; do command -v $x >/dev/null 2>&1 || falla "falta el programa $x. Instálalo y prueba de nuevo."; done
CERCA="$R"; while [ ! -d "$CERCA" ]; do CERCA="$(dirname "$CERCA")"; done; libre=$(df -Pk "$CERCA" | awk 'NR==2{print int($4/1048576)}'); nota "Carpeta: $R ($libre GB libres)"; [ "$libre" -ge 6 ] || nota 'Ojo: hay menos de 6 GB libres y puede no alcanzar.'
paso '2 de 5 · Bajando Vistazo'
TMPV="$(mktemp -d)" || falla 'no pude crear una carpeta temporal.'
if [ -n "${VISTAZO_ORIGEN:-}" ]; then O="$VISTAZO_ORIGEN"; else
  curl -fsSL --retry 3 "https://codeload.github.com/$REPO/tar.gz/refs/heads/main" -o "$TMPV/v.tgz" && tar -xzf "$TMPV/v.tgz" -C "$TMPV" || falla 'no pude bajar Vistazo. Revisa tu conexión a internet.'
  O="$(find "$TMPV" -mindepth 1 -maxdepth 1 -type d | head -1)"; fi
[ -f "$O/programa/servidor.mjs" ] && [ -f "$O/app/index.html" ] || falla 'la descarga vino incompleta.'
V="$R/Videos"; A="$R/Análisis"
pkill -f "$R/programa/servidor.mjs" 2>/dev/null
# saca lo que quedó de la versión anterior del programa; Videos y Análisis no se tocan
viejos(){ (cd "$R/$1" && find . -type f ! -name motor.log ! -name .reinicio) | while IFS= read -r f; do [ -e "$O/$1/$f" ] || rm -f "$R/$1/$f"; done; return 0; }
mkdir -p "$R/app" "$R/programa" "$V/videos" "$V/queue" "$V/inbox" "$V/tools" "$V/exportados" "$A/Aprendizajes" "$A/herramientas" || falla 'no pude crear las carpetas.'
cp -R "$O/app/." "$R/app/" && cp -R "$O/programa/." "$R/programa/" && cp -R "$O/licencias" "$R/" && viejos app && viejos programa && cp "$O/plantilla/analisis/herramientas/vistazo.mjs" "$A/herramientas/" || falla 'no pude copiar los archivos.'
# las rutas de las guías van con / en estos sistemas
llenar(){ local r; r="$(printf %s "$R" | sed 's/[&|]/\\&/g')"; tr '\\' '/' < "$1" | sed -e "s|{{RAIZ/}}|$r|g" -e "s|{{RAIZ}}|$r|g" > "$2"; }
# las reglas y el índice de fichas son de cada persona: nunca se pisan
[ -e "$A/CLAUDE.md" ] || llenar "$O/plantilla/analisis/CLAUDE.md" "$A/CLAUDE.md"
[ -e "$A/Aprendizajes/INDICE.md" ] || llenar "$O/plantilla/analisis/INDICE.md" "$A/Aprendizajes/INDICE.md"
mkdir -p "$(dirname "$GUARDA")" && printf %s "$R" > "$GUARDA"
paso '3 de 5 · Bajando el motor (unos 45 MB)'
D="$V/tools/deno"
if ! "$D/deno.exe" --version >/dev/null 2>&1; then mkdir -p "$D"
  curl -fsSL --retry 3 "https://github.com/denoland/deno/releases/latest/download/deno-$P.zip" -o "$TMPV/deno.zip" || falla 'no pude bajar el motor. Revisa tu conexión a internet.'
  if command -v unzip >/dev/null 2>&1; then unzip -qo "$TMPV/deno.zip" -d "$TMPV"; elif command -v bsdtar >/dev/null 2>&1; then bsdtar -xf "$TMPV/deno.zip" -C "$TMPV"; elif command -v python3 >/dev/null 2>&1; then python3 -m zipfile -e "$TMPV/deno.zip" "$TMPV"; else falla 'falta el programa unzip. Instálalo y prueba de nuevo.'; fi
  mv -f "$TMPV/deno" "$D/deno.exe" && chmod +x "$D/deno.exe" && "$D/deno.exe" --version >/dev/null 2>&1 || falla 'el motor no arranca en esta computadora.'
fi
paso '4 de 5 · Sumando el comando /watch'
S="$HOME/.claude/skills"; N=watch
if [ -f "$S/watch/SKILL.md" ] && ! grep -q vistazo-instalable "$S/watch/SKILL.md"; then N=vistazo; nota 'Ya tenías otro /watch: el de Vistazo queda como /vistazo.'; fi
mkdir -p "$S/$N"; llenar "$O/skill/watch/SKILL.md" "$TMPV/SKILL.md"; sed "s/^name: watch$/name: $N/" "$TMPV/SKILL.md" > "$S/$N/SKILL.md"
paso '5 de 5 · Creando el acceso directo'
if [ "$SO" = Darwin ]; then
  B="$HOME/Applications/Vistazo AI.app"; mkdir -p "$B/Contents/MacOS" "$B/Contents/Resources"; cp "$R/programa/vistazo.icns" "$B/Contents/Resources/"
  printf '#!/bin/bash\nnohup /bin/bash "%s/programa/unix/arrancar.sh" >/dev/null 2>&1 &\nexit 0\n' "$R" > "$B/Contents/MacOS/Vistazo"; chmod +x "$B/Contents/MacOS/Vistazo"
  cat > "$B/Contents/Info.plist" <<'PL'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict><key>CFBundleName</key><string>Vistazo AI</string><key>CFBundleDisplayName</key><string>Vistazo AI</string><key>CFBundleIdentifier</key><string>ai.vistazo.app</string><key>CFBundleExecutable</key><string>Vistazo</string><key>CFBundleIconFile</key><string>vistazo</string><key>CFBundlePackageType</key><string>APPL</string><key>CFBundleShortVersionString</key><string>1.0</string><key>LSMinimumSystemVersion</key><string>12.0</string><key>LSUIElement</key><true/></dict></plist>
PL
  touch "$B"; ln -sfn "$B" "$HOME/Desktop/Vistazo AI" 2>/dev/null; DONDE='tu Escritorio y en Aplicaciones (la de tu usuario)'
else
  X="${XDG_DATA_HOME:-$HOME/.local/share}/applications"; mkdir -p "$X"
  printf '[Desktop Entry]\nType=Application\nName=Vistazo AI\nComment=Claude mira videos por ti\nExec=/bin/bash "%s/programa/unix/arrancar.sh"\nIcon=%s/programa/vistazo.png\nTerminal=false\nCategories=AudioVideo;\n' "$R" "$R" > "$X/vistazo-ai.desktop"; chmod +x "$X/vistazo-ai.desktop"
  E="$(command -v xdg-user-dir >/dev/null 2>&1 && xdg-user-dir DESKTOP || echo "$HOME/Desktop")"; if [ -d "$E" ] && [ "$E" != "$HOME" ]; then cp "$X/vistazo-ai.desktop" "$E/"; command -v gio >/dev/null 2>&1 && gio set "$E/vistazo-ai.desktop" metadata::trusted true 2>/dev/null; fi
  DONDE='el menú de aplicaciones'; fi
rm -rf "$TMPV"
printf '\n  \033[32mLISTO. Vistazo AI quedó en %s.\033[0m\n  Ahora se abre y baja solo el resto de los programas (unos 2 GB).\n\n' "$DONDE"
if [ -z "${VISTAZO_PRUEBA:-}" ]; then if [ "$SO" = Darwin ]; then open "$B"; else nohup /bin/bash "$R/programa/unix/arrancar.sh" >/dev/null 2>&1 & fi; fi
}
principal "$@"
