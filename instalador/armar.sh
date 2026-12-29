set -e
cd "$(dirname "$0")"
sed -i '/#include/d' r.rc
x86_64-w64-mingw32-windres --preprocessor=gcc --preprocessor-arg=-E --preprocessor-arg=-xc-header --codepage=65001 -O res -i r.rc -o r.res
R=""; for x in *.jpg; do R="$R -resource:$x,$x"; done
mcs -target:winexe -platform:anycpu -sdk:4.5 -optimize+ -win32res:r.res -out:Instalar-Vistazo-AI.exe $R -r:System.Windows.Forms -r:System.Drawing -r:System.IO.Compression -r:System.IO.Compression.FileSystem Instalador.cs
ls -la *.exe; file *.exe
