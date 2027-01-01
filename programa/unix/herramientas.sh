#!/bin/bash
# Instala en Mac y Linux los programas que usa Vistazo. Los pide la app: herramientas.sh <carpeta tools> <parte>
# Los accesos terminan en .exe porque la app los busca con el mismo nombre en todos los sistemas.
set -u
T="$1"; QUE="$2"; SO="$(uname -s)"; ARQ="$(uname -m)"
case "$ARQ" in arm64|aarch64) ARQ=arm;; x86_64|amd64) ARQ=x64;; *) echo "Vistazo no tiene programas para este procesador ($ARQ)."; exit 1;; esac
case "$SO" in Darwin) SO=mac;; Linux) SO=linux;; *) echo "Sistema no compatible: $SO"; exit 1;; esac
mkdir -p "$T" && cd "$T" || exit 1
falla(){ echo "$1"; exit 1; }
bajar(){ echo "Bajando $(basename "$2") ..."; curl -L --fail -sS --retry 3 -o "$2.parte" "$1" && mv -f "$2.parte" "$2" || { rm -f "$2.parte"; falla "No se pudo bajar $1"; }; }
# acceso <programa real, relativo a tools> <nombre del acceso, relativo a tools>
acceso(){ mkdir -p "$(dirname "$2")"; local sube; sube="$(dirname "$2" | sed -E 's#[^/]+#..#g')"; printf '#!/bin/sh\nd="$(cd "$(dirname "$0")" && pwd)"\nexec "$d/%s/%s" "$@"\n' "$sube" "$1" > "$2" && chmod +x "$2"; }
motor(){ [ -x mm/micromamba ] && return; mkdir -p mm; local p
  case "$SO-$ARQ" in mac-arm) p=osx-arm64;; mac-x64) p=osx-64;; linux-arm) p=linux-aarch64;; *) p=linux-64;; esac
  bajar "https://github.com/mamba-org/micromamba-releases/releases/latest/download/micromamba-$p" mm/micromamba; chmod +x mm/micromamba; }
# paquetes <carpeta> <paquetes...>
paquetes(){ motor; local d="$1"; shift; rm -rf "./$d"; MAMBA_ROOT_PREFIX="$T/mm/base" mm/micromamba create -y -q --no-rc --override-channels -c conda-forge -p "$T/$d" "$@" 2>&1 || { rm -rf "./$d"; falla "No se pudieron instalar los programas. Revisa la conexión y el espacio libre."; }; rm -rf ./mm/base; }
python(){ local p
  if [ ! -x uv/uv ]; then case "$SO-$ARQ" in mac-arm) p=aarch64-apple-darwin;; mac-x64) p=x86_64-apple-darwin;; linux-arm) p=aarch64-unknown-linux-gnu;; *) p=x86_64-unknown-linux-gnu;; esac
    mkdir -p uv; bajar "https://github.com/astral-sh/uv/releases/latest/download/uv-$p.tar.gz" uv.tgz; tar -xzf uv.tgz -C uv --strip-components 1 || falla 'No pude descomprimir uv'; rm -f uv.tgz; fi
  export UV_PYTHON_INSTALL_DIR="$T/python" UV_CACHE_DIR="$T/uv-cache" UV_NO_PROGRESS=1 UV_LINK_MODE=copy
  echo 'Preparando Python 3.12 ...'; rm -rf "./$1"; uv/uv venv "$T/$1" --python 3.12 --python-preference only-managed 2>&1 || falla 'No pude crear el entorno de Python'; }
case "$QUE" in
base)
  case "$SO-$ARQ" in mac-*) y=yt-dlp_macos;; linux-arm) y=yt-dlp_linux_aarch64;; *) y=yt-dlp_linux;; esac
  bajar "https://github.com/yt-dlp/yt-dlp/releases/latest/download/$y" yt-dlp.exe; chmod +x yt-dlp.exe
  echo 'Instalando ffmpeg ...'; paquetes comun ffmpeg libarchive
  for n in ffmpeg ffprobe; do acceso "comun/bin/$n" "ffmpeg/$n"; acceso "comun/bin/$n" "ffmpeg/$n.exe"; done
  ffmpeg/ffmpeg.exe -version >/dev/null 2>&1 || falla 'ffmpeg no arranca en esta computadora'
  echo 'LISTO: herramientas base instaladas.';;
whisper)
  echo 'Instalando Whisper ...'; motor
  # la variante que funciona en cualquier computadora, sin depender de una placa de video
  v="$(MAMBA_ROOT_PREFIX="$T/mm/base" mm/micromamba search -c conda-forge --override-channels --json whisper.cpp 2>/dev/null | deno/deno.exe eval 'const j=JSON.parse(await new Response(Deno.stdin.readable).text()),c=a=>a.version.split(".").map(Number),l=j.result.pkgs.filter(p=>!p.depends.some(d=>/cuda|cublas|mkl|rocm|vulkan/.test(d))).sort((a,b)=>{const x=c(a),y=c(b);for(let i=0;i<4;i++)if((x[i]||0)!==(y[i]||0))return(y[i]||0)-(x[i]||0);return b.build_number-a.build_number});if(l[0])console.log(`whisper.cpp=${l[0].version}=${l[0].build}`)' 2>/dev/null)"
  paquetes voz "${v:-whisper.cpp}"
  acceso voz/bin/whisper-cli whisper/whisper-cli.exe; whisper/whisper-cli.exe --help >/dev/null 2>&1 || falla 'Whisper no arranca en esta computadora'
  echo 'Bajando el modelo small (unos 480 MB, puede tardar varios minutos) ...'
  bajar 'https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.bin' ggml-small.bin
  echo 'LISTO: Whisper instalado.';;
oido)
  python oido; echo 'Instalando el reconocedor de sonidos ...'
  uv/uv pip install --python oido/bin/python --only-binary ':all:' 'sherpa-onnx==2.0.4' 'numpy==2.5.5' 2>&1 || falla 'No pude instalar el reconocedor'
  acceso oido/bin/python oido/Scripts/python.exe
  m=sherpa-onnx-ced-small-audio-tagging-2024-04-19; bajar "https://github.com/k2-fsa/sherpa-onnx/releases/download/audio-tagging-models/$m.tar.bz2" oido-modelo.tar.bz2
  rm -rf ./oido-modelo; mkdir -p oido-modelo
  oido/bin/python -c "import tarfile,sys,os,shutil; t=tarfile.open(sys.argv[1]); [shutil.copyfileobj(t.extractfile(i),open(os.path.join(sys.argv[2],os.path.basename(i.name)),'wb')) for i in t if i.isfile() and os.path.basename(i.name) in ('model.int8.onnx','class_labels_indices.csv')]" oido-modelo.tar.bz2 oido-modelo 2>&1
  [ -f oido-modelo/model.int8.onnx ] || falla 'No pude descomprimir el modelo'; rm -f oido-modelo.tar.bz2; rm -rf ./uv-cache
  echo 'LISTO: oido instalado.';;
pdf)
  echo 'Instalando el lector de PDF ...'; paquetes pdf poppler
  for n in pdftotext pdfinfo pdftoppm pdfimages; do acceso "pdf/bin/$n" "poppler/bin/$n.exe"; done
  poppler/bin/pdfinfo.exe -v >/dev/null 2>&1 || falla 'El lector de PDF no arranca en esta computadora'
  echo 'LISTO: lector de PDF instalado.';;
rea)
  python rea; echo 'Instalando rea-video y sus dependencias (unos minutos) ...'
  # sin sus 750 imágenes de ejemplo: borrarlas después parecía un ransomware para algunos antivirus
  rm -rf ./rea-src; mkdir rea-src; bajar 'https://github.com/JuneYaooo/rea-video/archive/79840bd201216ffa040a9ac93d4eaf1a0cda0266.tar.gz' rea.tgz; tar -xzf rea.tgz -C rea-src --strip-components 1 --exclude='*/docs/*' --exclude='*/.github/*' || falla 'No pude descomprimir rea-video'; rm -f rea.tgz
  (cd rea-src && ../uv/uv pip install --python "$T/rea/bin/python" '.[ocr]') 2>&1 || falla 'No pude instalar rea-video'; rm -rf ./rea-src
  uv/uv pip uninstall --python rea/bin/python opencv-python 2>&1
  uv/uv pip install --python rea/bin/python --reinstall --no-deps 'opencv-python-headless>=4.8,<5' 2>&1 || falla 'No pude instalar opencv'
  mkdir -p rea-models; rm -rf ./uv-cache; acceso rea/bin/rea-video rea/Scripts/rea-video.exe
  echo 'LISTO: analisis profundo instalado. La primera vez baja sus modelos (unos 250 MB).';;
*) falla "No conozco la parte $QUE";;
esac
