#!/bin/bash
# Desarme toma por toma: rea.sh <carpeta tools> <video> <salida>
export PATH="$1/ffmpeg:$PATH" PYTHONUTF8=1 REA_VIDEO_MODELS="$1/rea-models" HF_HOME="$1/rea-models/hf" ORT_DISABLE_TELEMETRY=1
# el lector de textos se baja de GitHub: hay antivirus que bloquean su sitio original. Se usa solo si su huella es la correcta
m="$1/rea-models/en_PP-OCRv4_rec_mobile.onnx"; h=e8770c967605983d1570cdf5352041dfb68fa0c21664f49f47b155abd3e0e318
huella(){ [ -f "$1" ] || return 0; if command -v sha256sum >/dev/null; then sha256sum "$1"; else shasum -a 256 "$1"; fi | cut -d' ' -f1; }
if [ "$(huella "$m")" != "$h" ]; then
  mkdir -p "$1/rea-models"; curl -L --fail --retry 2 --connect-timeout 20 -sS -o "$m.bajando" https://raw.githubusercontent.com/facundosalcedo023/vistazo-ai/modelos/en_PP-OCRv4_rec_mobile.onnx 2>&1
  if [ "$(huella "$m.bajando")" = "$h" ]; then mv -f "$m.bajando" "$m"; else rm -f "$m.bajando"; export REA_OCR_REC_MODEL="$m"; echo 'warning: no pude bajar el lector de textos; sigo sin esa parte'; fi
fi
exec "$1/rea/bin/rea-video" decompose "$2" -o "$3" --lang en --ocr-lang en --no-asr --no-moments --no-vlm ${4:+--no-stems} 2>&1
