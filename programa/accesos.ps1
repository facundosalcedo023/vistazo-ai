# Accesos directos de Vistazo AI: nombre e icono. Con -Crear los hace; sin eso, solo pone al dia los que ya estan.
# Nunca toca el acceso directo de otra copia de Vistazo ni el de otro programa.
param([string]$Prog,[switch]$Crear)
$ErrorActionPreference='Stop'
$Prog=[IO.Path]::GetFullPath($Prog).TrimEnd('\')
$vbs=Join-Path $Prog 'abrir.vbs'
$ws=New-Object -ComObject WScript.Shell
$exe=Join-Path $Prog 'Vistazo AI.exe'
# el acceso va directo al programa, asi la barra de tareas muestra Vistazo. Si Windows no lo deja correr, queda el de siempre
$va=$false
if(Test-Path -LiteralPath $exe){ try{ $p=Start-Process -FilePath $exe -ArgumentList '--prueba' -PassThru; $null=$p.Handle; if($p.WaitForExit(15000)){ $va=$p.ExitCode -in 0,3 } }catch{} }
if($va){ $meta=$exe; $arg='' } else { $meta=Join-Path $env:SystemRoot 'System32\wscript.exe'; $arg='"' + $vbs + '"' }
function Mio($f){ $x=$ws.CreateShortcut($f); $x.Arguments.Trim('"') -eq $vbs -or $x.TargetPath -eq $exe }
$dirs=@([Environment]::GetFolderPath('Desktop'),[Environment]::GetFolderPath('Programs')) | Where-Object { $_ }
foreach($dir in $dirs){
  $mios=@(Get-ChildItem -LiteralPath $dir -Filter 'Vistazo*.lnk' -File | Where-Object { Mio $_.FullName } | ForEach-Object { $_.FullName })
  if($mios.Count -eq 0 -and -not $Crear){ continue }
  $a=''
  foreach($n in 'Vistazo AI','Vistazo AI 2','Vistazo AI 3'){ $f=Join-Path $dir ($n + '.lnk'); if(-not (Test-Path -LiteralPath $f) -or (Mio $f)){ $a=$f; break } }
  if(-not $a){ continue }
  $l=$ws.CreateShortcut($a)
  $ico=(Join-Path $Prog 'vistazo-app.ico') + ',0'
  if($l.TargetPath -ne $meta -or $l.Arguments -ne $arg -or $l.IconLocation -ne $ico){
  $l.TargetPath=$meta
  $l.Arguments=$arg
  $l.WorkingDirectory=$Prog
  $l.IconLocation=$ico
  $l.Description='Vistazo AI'
  $l.Save() }
  foreach($m in $mios){ if($m -ne $a){ Remove-Item -LiteralPath $m -Force } }
}
