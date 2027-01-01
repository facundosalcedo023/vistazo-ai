# Arma «Vistazo AI.exe». Se corre solo cuando cambia Vistazo.cs: así el archivo es el mismo entre versiones
set -e
cd "$(dirname "$0")"
x86_64-w64-mingw32-windres --preprocessor=gcc --preprocessor-arg=-E --preprocessor-arg=-xc-header --codepage=65001 -O res -i r.rc -o r.res
mcs -target:winexe -platform:x64 -sdk:4.5 -optimize+ -win32res:r.res "-out:Vistazo AI.exe" -r:System.Windows.Forms -r:System.Drawing -r:Microsoft.Web.WebView2.Core.dll -r:Microsoft.Web.WebView2.WinForms.dll Vistazo.cs
ls -la *.exe; file *.exe
# Mono trae atajos que el .NET de Windows no tiene (String.Split(char), Trim(char)…): si se cuela uno, el programa se cierra al abrir
if monodis "Vistazo AI.exe" | grep -E "string::(Split|Trim|TrimEnd|TrimStart|Contains|StartsWith|EndsWith|Join|Replace|IndexOf)'?\((char|char, .*|string, valuetype.*)\)"; then echo "FUNCION QUE WINDOWS NO TIENE"; exit 1; fi
