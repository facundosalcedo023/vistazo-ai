#!/bin/bash
# Desarme toma por toma: rea.sh <carpeta tools> <video> <salida>
export PATH="$1/ffmpeg:$PATH" PYTHONUTF8=1 REA_VIDEO_MODELS="$1/rea-models" HF_HOME="$1/rea-models/hf"
exec "$1/rea/bin/rea-video" decompose "$2" -o "$3" --lang en --ocr-lang en --no-asr --no-moments --no-vlm 2>&1
