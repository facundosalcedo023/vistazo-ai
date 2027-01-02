// Vistazo AI · copia de los videos, recuperación y desinstalación.
// Regla: primero se guarda y se comprueba; solo después se quita el programa. Solo se borran carpetas propias de Vistazo.
import fs from 'node:fs';import fsp from 'node:fs/promises';import path from 'node:path';import os from 'node:os';import process from 'node:process';import {spawn} from 'node:child_process';
export function crear({RAIZ,BASE,FICHAS,VER,WIN,MAC,di}){
  const NOMBRE=VER.edicion==='publica'?'Vistazo':'Vistazo AI',SELLO='vistazo-copia.json',LL=process.env.LOCALAPPDATA||path.join(os.homedir(),'AppData','Local'),LISTA=WIN?path.join(LL,'Vistazo AI','copias.json'):path.join(os.homedir(),'.vistazo-copias.json');
  const hay=p=>fsp.access(p).then(()=>true,()=>false),leer=async f=>{try{return JSON.parse((await fsp.readFile(f,'utf8')).replace(/^\uFEFF/,''))}catch{return null}},dormir=ms=>new Promise(r=>setTimeout(r,ms));
  const dirs=async d=>(await fsp.readdir(d,{withFileTypes:true}).catch(()=>[])).filter(e=>!e.isSymbolicLink());
  /* carpetas de videos: las que tienen meta.json */
  async function videos(d,n=0,o=[]){if(n>14)return o;for(const e of await dirs(d)){if(!e.isDirectory())continue;const x=path.join(d,e.name);if(await hay(path.join(x,'meta.json')))o.push(x);else await videos(x,n+1,o)}return o}
  async function peso(p){let s=null;try{s=await fsp.lstat(p)}catch{return 0}if(s.isSymbolicLink())return 0;if(!s.isDirectory())return s.size;let t=0;for(const e of await dirs(p))t+=e.isDirectory()?await peso(path.join(p,e.name)):(await fsp.stat(path.join(p,e.name)).catch(()=>({size:0}))).size;return t}
  const libre=async d=>{try{const s=await fsp.statfs(d);return s.bavail*s.bsize}catch{return null}};
  const PARTES=()=>[[path.join(BASE,'videos'),'videos'],[path.join(BASE,'library.json'),'library.json'],[path.join(BASE,'perfil.json'),'perfil.json'],[path.join(BASE,'perfil-foto.jpg'),'perfil-foto.jpg'],[path.join(BASE,'asistente'),'asistente'],[path.join(BASE,'inbox'),'inbox'],[path.join(BASE,'exportados'),'exportados'],[FICHAS,'Análisis']];
  const dentro=(a,b)=>{const r=path.relative(b,a);return !r||(!r.startsWith('..')&&!path.isAbsolute(r))};
  async function destino(pedido){let p=String(pedido||'').trim().replace(/^"+|"+$/g,'');if(!p)p=path.join(path.dirname(RAIZ),NOMBRE+' - Mis videos');if(!path.isAbsolute(p))throw new Error('Escribe la ruta completa de la carpeta.');p=path.resolve(p);if(dentro(p,RAIZ)||dentro(RAIZ,p))throw new Error('Elige una carpeta que esté afuera de la de Vistazo.');
    let r=p;for(let i=2;(await fsp.readdir(r).catch(()=>[])).length;i++){if(i>200)throw new Error('Elige otra carpeta.');r=p+' '+i}return r}
  async function info(a={}){const v=await videos(path.join(BASE,'videos')),b=(await Promise.all(PARTES().map(x=>peso(x[0])))).reduce((x,y)=>x+y,0);return {videos:v.length,bytes:b,destino:await destino(a.ruta),raiz:RAIZ,nombre:NOMBRE}}
  async function sellar(d,n){await fsp.writeFile(path.join(d,SELLO),JSON.stringify({app:'vistazo-ai',tipo:'copia',formato:1,creado:Date.now(),version:VER.version||'',videos:n},null,1));
    await fsp.writeFile(path.join(d,'LEEME.txt'),`Aquí están tus videos, tus carpetas y tus fichas de ${NOMBRE}.\r\n\r\nPara volver a verlos en Vistazo: instálalo, entra a Ajustes y toca «Recuperar una copia».\r\nTambién puedes abrir los videos directamente: están en la carpeta «videos».\r\n`);
    try{const l=(await leer(LISTA))||[];await fsp.mkdir(path.dirname(LISTA),{recursive:true});await fsp.writeFile(LISTA,JSON.stringify([d,...(Array.isArray(l)?l:[]).filter(x=>x!==d)].slice(0,12)))}catch{}}
  /* guardar: mover=true cambia de lugar (al desinstalar); si no, duplica */
  async function guardar({ruta,mover}={}){di('contar',3);const V=path.join(BASE,'videos'),antes=await videos(V),d=await destino(ruta),sup=path.dirname(d);if(!await hay(sup))throw new Error('No existe la carpeta '+sup+'.');await fsp.mkdir(d,{recursive:true});const P=[];for(const x of PARTES())if(await hay(x[0]))P.push(x);
    const hechos=[];let copia=!mover;
    try{if(mover){di('guardar',20);for(const [de,a] of P){const to=path.join(d,a);for(let i=0;;i++){try{await fsp.rename(de,to);hechos.push([de,to]);break}catch(e){if(e.code==='EXDEV'){copia=true;break}if(i>=6)throw Object.assign(new Error('No pude mover «'+a+'»: puede estar abierto en otro programa. Cierra las carpetas y los videos de Vistazo y prueba de nuevo.'),{code:e.code});await dormir(500)}}if(copia)break}
        if(copia){for(const [de,to] of hechos.splice(0).reverse())await fsp.rename(to,de)}}
      if(copia){const tot=(await Promise.all(P.map(x=>peso(x[0])))).reduce((x,y)=>x+y,0),l=await libre(sup);if(l!=null&&l<tot*1.03+2e8)throw new Error(`No entra: hacen falta ${(tot/1e9).toFixed(1)} GB y hay ${(l/1e9).toFixed(1)} GB libres. Elige otro disco.`);
        let n=0;for(const v of antes){await fsp.cp(v,path.join(d,'videos',path.relative(V,v)),{recursive:true,filter:async s=>!(await fsp.lstat(s)).isSymbolicLink()});n++;di('guardar',Math.round(5+80*n/Math.max(1,antes.length)))}
        for(const [de,a] of P)if(a!=='videos')await fsp.cp(de,path.join(d,a),{recursive:true,filter:async s=>!(await fsp.lstat(s)).isSymbolicLink()})}
      di('comprobar',90);const hoy=await videos(path.join(d,'videos'));if(hoy.length<antes.length)throw new Error(`Al comprobar la copia faltaban videos (${hoy.length} de ${antes.length}).`);
      if(copia)for(const v of antes){const to=path.join(d,'videos',path.relative(V,v));if(await peso(v)!==await peso(to))throw new Error('Un video no se copió completo: '+path.basename(v))}
      if(P.some(x=>x[1]==='library.json')&&!await leer(path.join(d,'library.json')))throw new Error('No se guardaron bien las carpetas.');
      await sellar(d,hoy.length);di('listo',100);return {ruta:d,videos:hoy.length}}
    catch(e){for(const [de,to] of hechos.reverse())await fsp.rename(to,de).catch(()=>{});if(copia)await fsp.rm(d,{recursive:true,force:true}).catch(()=>{});else await fsp.rmdir(d).catch(()=>{});throw e}}
  async function copias(){const L=new Set(((await leer(LISTA))||[]).filter(x=>typeof x==='string')),sup=path.dirname(RAIZ);for(const e of await dirs(sup))if(e.isDirectory()&&/ - Mis videos( \d+)?$/.test(e.name))L.add(path.join(sup,e.name));const o=[];for(const r of L){const s=await leer(path.join(r,SELLO));if(s?.app==='vistazo-ai'&&s.tipo==='copia')o.push({ruta:r,videos:+s.videos||0,creado:+s.creado||0})}return o.sort((a,b)=>b.creado-a.creado)}
  /* recuperar: suma lo que falta, sin pisar ni duplicar nada. La copia queda donde está */
  async function recuperar({ruta}={}){const r=path.resolve(String(ruta||'').trim().replace(/^"+|"+$/g,'')),s=await leer(path.join(r,SELLO));if(s?.app!=='vistazo-ai'||s.tipo!=='copia')throw new Error('Esa carpeta no es una copia de Vistazo. Tiene que tener adentro el archivo '+SELLO+'.');if(+s.formato>1)throw new Error('Esa copia es de una versión más nueva de Vistazo. Actualízalo y prueba de nuevo.');
    di('contar',3);const V=path.join(BASE,'videos'),O=path.join(r,'videos'),ya=new Set();for(const v of await videos(V)){const m=await leer(path.join(v,'meta.json'));if(m?.id)ya.add(String(m.id))}
    const L=[];let rep=0;for(const v of await videos(O)){const m=await leer(path.join(v,'meta.json'));if(!m?.id||!/^[\w-]{1,60}$/.test(String(m.id)))continue;if(ya.has(String(m.id))){rep++;continue}L.push([v,String(m.id)])}
    let tot=0;for(const [v] of L)tot+=await peso(v);await fsp.mkdir(V,{recursive:true});const l=await libre(V);if(l!=null&&l<tot*1.03+2e8)throw new Error(`No entra: hacen falta ${(tot/1e9).toFixed(1)} GB y hay ${(l/1e9).toFixed(1)} GB libres.`);
    const lc=await leer(path.join(r,'library.json')),lm=(await leer(path.join(BASE,'library.json')))||{folders:[],order:{}};if(lc?.folders){lm.folders=Array.isArray(lm.folders)?lm.folders:[];const ids=new Set(lm.folders.map(f=>f.id));for(const f of lc.folders)if(f?.id&&f.name&&!ids.has(f.id))lm.folders.push(f);lm.order={...(lc.order||{}),...(lm.order||{})};if(lc.fav?.v){const a=lm.fav||{},c=Array.isArray(a.c)?a.c:[],si=new Set(c.map(f=>f.id));lm.fav={c:[...c,...(lc.fav.c||[]).filter(f=>f?.id&&f.name&&!si.has(f.id))],v:{...lc.fav.v,...(a.v||{})}}}await fsp.writeFile(path.join(BASE,'library.json'),JSON.stringify(lm,null,1))}
    let n=0;for(const [v,id] of L){const t=path.join(BASE,'_recuperando-'+id);await fsp.rm(t,{recursive:true,force:true});await fsp.cp(v,t,{recursive:true,filter:async x=>!(await fsp.lstat(x)).isSymbolicLink()});let to=path.join(V,path.relative(O,v));if(await hay(to))to=path.join(V,id);await fsp.mkdir(path.dirname(to),{recursive:true});await fsp.rename(t,to);n++;di('guardar',Math.round(5+88*n/L.length))}
    for(const a of ['perfil.json','perfil-foto.jpg'])if(await hay(path.join(r,a))&&!await hay(path.join(BASE,a)))await fsp.copyFile(path.join(r,a),path.join(BASE,a));
    for(const e of await dirs(path.join(r,'asistente')))if(e.isFile()&&/\.json$/i.test(e.name)&&!await hay(path.join(BASE,'asistente',e.name))){await fsp.mkdir(path.join(BASE,'asistente'),{recursive:true});await fsp.copyFile(path.join(r,'asistente',e.name),path.join(BASE,'asistente',e.name))}
    const A=path.join(r,'Análisis');if(await hay(A)){const fi=async d=>{let k=0;for(const e of await dirs(d))k+=e.isDirectory()?await fi(path.join(d,e.name)):/\.md$/i.test(e.name)&&e.name!=='INDICE.md'?1:0;return k},AP=path.join(FICHAS,'Aprendizajes'),vacio=!await fi(AP),I=path.join(AP,'INDICE.md'),Io=path.join(A,'Aprendizajes','INDICE.md');
      if(await hay(Io)){await fsp.mkdir(AP,{recursive:true});if(vacio||!await hay(I))await fsp.copyFile(Io,I);else{const a=await fsp.readFile(I,'utf8'),t=new Set(a.split(/\r?\n/).map(x=>x.trim())),m=(await fsp.readFile(Io,'utf8')).split(/\r?\n/).filter(x=>/^\s*[-|*]/.test(x)&&!t.has(x.trim()));if(m.length)await fsp.writeFile(I,a.replace(/\s*$/,'\n')+m.join('\n')+'\n')}}
      const sumar=async(de,a)=>{for(const e of await dirs(de)){const x=path.join(de,e.name),y=path.join(a,e.name);if(e.isDirectory())await sumar(x,y);else if(!await hay(y)){await fsp.mkdir(a,{recursive:true});await fsp.copyFile(x,y)}}};if(await hay(path.join(A,'Aprendizajes')))await sumar(path.join(A,'Aprendizajes'),AP)}
    di('listo',100);return {nuevos:n,repetidos:rep}}
  /* quitar el programa: lo hace un script aparte, cuando Vistazo ya se cerró */
  async function desinstalar({conservar,ruta,confirmo}={}){if(!conservar&&confirmo!=='BORRAR')throw new Error('Falta confirmar que quieres borrar los videos.');
    if(RAIZ===path.parse(RAIZ).root||!await hay(path.join(RAIZ,'programa','servidor.mjs')))throw new Error('No reconozco la carpeta de Vistazo.');
    const t=await fsp.mkdtemp(path.join(os.tmpdir(),'vistazo-quitar-')),F=n=>path.join(t,n),pinta=(n,x)=>fsp.writeFile(F(n),x),espera=async ms=>{for(const f=Date.now()+ms;Date.now()<f;){if(await hay(F('listo')))return true;await dormir(200)}return false};let g=null,p;
    if(WIN||process.env.VISTAZO_PWSH){const f=F('quitar.ps1'),dato=copia=>pinta('datos.json',JSON.stringify({raiz:RAIZ,espera:process.pid,modo:conservar?'guardar':'borrar',nombre:NOMBRE,copia:copia||'-'}));await fsp.writeFile(f,'\uFEFF'+PS1);await dato();
      /* PowerShell pedido suelto y sin ventana puede no arrancar y Windows no avisa. Se abre por el mismo camino que abre Vistazo, y no se toca nada hasta que confirma que está andando */
      await pinta('quitar.vbs',['Dim s, d','Set s = CreateObject("WScript.Shell")','d = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)','s.Run "powershell.exe -NoProfile -NonInteractive -Sta -ExecutionPolicy Bypass -File """ & d & "\\quitar.ps1""", 0, False',''].join('\r\n'));
      const va=(c,a,x={})=>{const q=spawn(c,a,{cwd:os.tmpdir(),windowsHide:true,stdio:'ignore',...x});q.on('error',()=>{});q.unref()};di('quitar',2);
      const formas=process.env.VISTAZO_PWSH?[()=>va(process.env.VISTAZO_PWSH,['-NoProfile','-File',f])]:[()=>va('wscript.exe',[F('quitar.vbs')]),()=>va(process.env.ComSpec||'cmd.exe',['/d','/s','/c',`"start "" /min powershell.exe -NoProfile -NonInteractive -Sta -ExecutionPolicy Bypass -WindowStyle Hidden -File "${f}""`],{windowsVerbatimArguments:true})];
      let ok=false;for(const x of formas){x();if(ok=await espera(20000))break}
      if(!ok){await pinta('no','1').catch(()=>{});throw new Error('Windows no dejó arrancar el desinstalador, así que no se borró nada. Reinicia la computadora y prueba de nuevo.')}
      try{g=conservar?await guardar({ruta,mover:true}):null;di('quitar',96);await dato(g?.ruta);await pinta('ya','1')}catch(e){await pinta('no','1').catch(()=>{});throw e}return g||{}}
    else{g=conservar?await guardar({ruta,mover:true}):null;di('quitar',96);const f=path.join(t,'quitar.sh');await fsp.writeFile(f,SH);p=spawn('/bin/bash',[f,RAIZ,String(process.pid),conservar?'guardar':'borrar',MAC?'mac':'linux'],{cwd:os.tmpdir(),detached:true,stdio:'ignore'})}
    p.on('error',()=>{});p.unref();return g||{}}
  return {info,guardar,copias,recuperar,desinstalar,NOMBRE}}
const PS1=String.raw`# Quita Vistazo de esta PC. Solo borra carpetas que creo Vistazo, por su nombre exacto.
$ErrorActionPreference='SilentlyContinue'
function Datos { Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $PSScriptRoot 'datos.json') | ConvertFrom-Json }
function Hay($n){ Test-Path -LiteralPath (Join-Path $PSScriptRoot $n) }
if(Hay 'listo'){ exit 0 }
Set-Content -LiteralPath (Join-Path $PSScriptRoot 'listo') -Value $PID
$D=Datos; $Espera=[int]$D.espera
# no toca nada hasta que Vistazo confirma que los videos ya estan a salvo
while(-not (Hay 'ya')){
  if((Hay 'no') -or -not (Get-Process -Id $Espera)){ Start-Sleep -Milliseconds 300; if(-not (Hay 'ya')){ Remove-Item -LiteralPath $PSScriptRoot -Recurse -Force; exit 1 } }
  Start-Sleep -Milliseconds 250
}
$D=Datos; $Raiz=[string]$D.raiz; $Modo=[string]$D.modo; $Nombre=[string]$D.nombre; $Copia=[string]$D.copia
$sep=[IO.Path]::DirectorySeparatorChar; $win=($sep -eq '\')
$Raiz=[IO.Path]::GetFullPath($Raiz).TrimEnd($sep)
if($Raiz.Length -lt 4 -or $Raiz -eq [IO.Path]::GetPathRoot($Raiz).TrimEnd($sep) -or $Raiz -eq [Environment]::GetFolderPath('UserProfile') -or -not (Test-Path -LiteralPath (Join-Path (Join-Path $Raiz 'programa') 'servidor.mjs'))){ exit 1 }
# lo primero: que no se pueda volver a abrir, y que desaparezcan los accesos directos
$prog=Join-Path $Raiz 'programa'
Set-Content -LiteralPath (Join-Path $prog '.quitando') -Value '1'
if($win){
  $ws=New-Object -ComObject WScript.Shell; $sacados=@()
  foreach($e in [Environment]::GetFolderPath('Desktop'),[Environment]::GetFolderPath('Programs')){ foreach($l in @(Get-ChildItem -LiteralPath $e -Filter 'Vistazo*.lnk' -File)){ $y=$ws.CreateShortcut($l.FullName); if(($y.TargetPath + ' ' + $y.Arguments).IndexOf(($prog + '\'),[StringComparison]::OrdinalIgnoreCase) -ge 0){ Remove-Item -LiteralPath $l.FullName -Force; $sacados+=$l.FullName } } }
  try{ Add-Type -Namespace VZ -Name Esc -MemberDefinition '[DllImport("shell32.dll",CharSet=CharSet.Unicode)] public static extern void SHChangeNotify(int e,uint f,string a,IntPtr b);'; foreach($x in $sacados){ [VZ.Esc]::SHChangeNotify(4,0x1005,$x,[IntPtr]::Zero) } }catch{}
}
# el logo de espera y cualquier otro arranque a medias
function Cortar { if($win){ Get-CimInstance Win32_Process | Where-Object { $_.ProcessId -ne $PID -and $_.Name -match '^(powershell|wscript|cscript|cmd|deno)\.exe$' -and $_.CommandLine -and $_.CommandLine.IndexOf(($prog + '\'),[StringComparison]::OrdinalIgnoreCase) -ge 0 -and $_.ProcessId -ne $Espera } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force } } }
for($i=0;$i -lt 50 -and (Get-Process -Id $Espera);$i++){ Start-Sleep -Milliseconds 400 }
Cortar
# cierra la ventana y los programas que se esten usando desde esa carpeta
if($win){
  $d=$Raiz + $sep
  Get-CimInstance Win32_Process | Where-Object { $_.ProcessId -ne $PID -and (($_.ExecutablePath -and $_.ExecutablePath.StartsWith($d,[StringComparison]::OrdinalIgnoreCase)) -or ($_.CommandLine -and $_.CommandLine.IndexOf((Join-Path $Raiz 'Programa-ventana'),[StringComparison]::OrdinalIgnoreCase) -ge 0)) } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }
  Start-Sleep -Milliseconds 900
}
function Quitar($p){
  if(-not (Test-Path -LiteralPath $p)){ return }
  $x=Get-Item -LiteralPath $p -Force
  if($x.Attributes -band [IO.FileAttributes]::ReparsePoint){ if($x.PSIsContainer){ [IO.Directory]::Delete($p,$false) } else { [IO.File]::Delete($p) }; return }
  for($i=0;$i -lt 10 -and (Test-Path -LiteralPath $p);$i++){
    if($win -and $x.PSIsContainer){ & cmd.exe /d /c ('rd /s /q "\\?\' + $p + '"') 2>$null | Out-Null } else { Remove-Item -LiteralPath $p -Recurse -Force }
    if(Test-Path -LiteralPath $p){ Start-Sleep -Milliseconds 800 }
  }
}
foreach($n in 'app','licencias','Programa-ventana'){ Quitar (Join-Path $Raiz $n) }
Get-ChildItem -LiteralPath $Raiz -Force -Directory | Where-Object { $_.Name -like '.actualizacion-*' } | ForEach-Object { Quitar $_.FullName }
$vid=Join-Path $Raiz 'Videos'; $ana=Join-Path $Raiz 'Análisis'
# si se pidio guardar y todavia hay algun video adentro, esa carpeta no se toca
$quedan=@(); if($Modo -ne 'borrar'){ $quedan=@(Get-ChildItem -LiteralPath (Join-Path $vid 'videos') -Recurse -Filter 'meta.json' -File | Select-Object -First 1) }
if($quedan.Count -eq 0){ Quitar $vid }
if($Modo -eq 'borrar'){ Quitar $ana }
if($win){
  $k='HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\' + $Nombre; if((Get-ItemProperty -LiteralPath $k).InstallLocation -eq $Raiz){ Remove-Item -LiteralPath $k -Recurse -Force }
}
$m=Join-Path (Join-Path $env:LOCALAPPDATA $Nombre) 'instalacion.json'; if(Test-Path -LiteralPath $m){ $r=(Get-Content -Raw -Encoding UTF8 -LiteralPath $m | ConvertFrom-Json).raiz; if($r -and [IO.Path]::GetFullPath($r).TrimEnd($sep) -eq $Raiz){ Remove-Item -LiteralPath $m -Force } }
$perfil=[Environment]::GetFolderPath('UserProfile'); foreach($n in 'watch','vistazo'){ $c=Join-Path (Join-Path (Join-Path $perfil '.claude') 'skills') $n; $f=Join-Path $c 'SKILL.md'; if(Test-Path -LiteralPath $f){ $t=[IO.File]::ReadAllText($f); if($t.Contains('vistazo-instalable') -and $t.Contains($Raiz)){ Remove-Item -LiteralPath $c -Recurse -Force } } }
Cortar
Quitar $prog
if(Test-Path -LiteralPath $prog){ Cortar; Start-Sleep -Seconds 1; Quitar $prog }
if((Test-Path -LiteralPath $Raiz) -and @(Get-ChildItem -LiteralPath $Raiz -Force).Count -eq 0){ [IO.Directory]::Delete($Raiz,$false) }
if($win){
  Add-Type -AssemblyName System.Windows.Forms
  $t=$Nombre + ' se desinstaló.'; if($Modo -ne 'borrar'){ $t+=[Environment]::NewLine + [Environment]::NewLine + 'Tus videos y carpetas están en:' + [Environment]::NewLine + $Copia }
  if(Test-Path -LiteralPath $Raiz){ $t+=[Environment]::NewLine + [Environment]::NewLine + 'Quedaron archivos en ' + $Raiz + '. Fíjate qué son antes de borrarlos.' }
  $w=New-Object Windows.Forms.Form -Property @{TopMost=$true;ShowInTaskbar=$false;Opacity=0}; $w.Show(); [Windows.Forms.MessageBox]::Show($w,$t,$Nombre,'OK','Information') | Out-Null; $w.Close()
}
Remove-Item -LiteralPath $PSScriptRoot -Recurse -Force
`;
const SH=String.raw`#!/bin/bash
# Quita Vistazo. Solo borra carpetas que creó Vistazo, por su nombre exacto.
R="$1"; [ -n "$R" ] && [ "$R" != / ] && [ "$R" != "$HOME" ] && [ -f "$R/programa/servidor.mjs" ] || exit 1
for i in $(seq 50); do kill -0 "$2" 2>/dev/null || break; sleep 0.4; done
pkill -f "$R/Programa-ventana" 2>/dev/null; sleep 0.6
q(){ if [ -L "$1" ]; then rm -f "$1"; else rm -rf "$1"; fi; }
for n in app licencias Programa-ventana; do q "$R/$n"; done; for d in "$R"/.actualizacion-*; do [ -e "$d" ] && q "$d"; done
if [ "$3" = borrar ] || [ -z "$(find "$R/Videos/videos" -name meta.json -print -quit 2>/dev/null)" ]; then q "$R/Videos"; fi
[ "$3" = borrar ] && q "$R/Análisis"
if [ "$4" = mac ]; then a="$HOME/Applications/Vistazo AI.app"; grep -qF "$R/" "$a/Contents/MacOS/Vistazo" 2>/dev/null && { rm -rf "$a"; [ -L "$HOME/Desktop/Vistazo AI" ] && rm -f "$HOME/Desktop/Vistazo AI"; }
else e="$(command -v xdg-user-dir >/dev/null 2>&1 && xdg-user-dir DESKTOP || echo "$HOME/Desktop")"; for f in "$HOME/.local/share/applications/vistazo-ai.desktop" "$e/vistazo-ai.desktop"; do grep -qF "$R/" "$f" 2>/dev/null && rm -f "$f"; done; fi
for n in watch vistazo; do f="$HOME/.claude/skills/$n/SKILL.md"; [ -f "$f" ] && grep -q vistazo-instalable "$f" && grep -qF "$R" "$f" && rm -rf "$HOME/.claude/skills/$n"; done
q "$R/programa"; rmdir "$R" 2>/dev/null; rm -rf "$(cd "$(dirname "$0")" && pwd)"
`;
export const REGISTRO=String.raw`$k='HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\'+$env:VZ_N; New-Item -Path $k -Force | Out-Null
$v=[ordered]@{DisplayName='Vistazo AI';DisplayVersion=$env:VZ_V;Publisher='Vistazo AI';InstallLocation=$env:VZ_R;DisplayIcon=(Join-Path $env:VZ_R 'programa\vistazo.ico');UninstallString=('wscript.exe "'+(Join-Path $env:VZ_R 'programa\desinstalar.vbs')+'"')}
foreach($x in $v.Keys){ Set-ItemProperty -Path $k -Name $x -Value $v[$x] }
foreach($x in 'NoModify','NoRepair'){ Set-ItemProperty -Path $k -Name $x -Value 1 -Type DWord }`;
