# Instala o actualiza Vistazo AI. No necesita permisos de administrador.
param([string]$Destino='', [switch]$SinAbrir)
$ErrorActionPreference='Stop'; $ProgressPreference='SilentlyContinue'
try { [Console]::OutputEncoding=[Text.Encoding]::UTF8 } catch {}
[Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12
$origen=Split-Path -Parent $PSScriptRoot
$marcaDir=Join-Path $env:LOCALAPPDATA 'Vistazo AI'; $marca=Join-Path $marcaDir 'instalacion.json'
$utf8=New-Object Text.UTF8Encoding($false)
function Paso($t){ Write-Host ''; Write-Host ('  ' + $t) -ForegroundColor Yellow }
function Nota($t){ Write-Host ('    ' + $t) }
try {
  Write-Host ''; Write-Host '  VISTAZO AI' -ForegroundColor Red; Write-Host '  Se instala solo. No cierres esta ventana.'

  Paso '1 de 5 · Revisando esta PC'
  if([Environment]::OSVersion.Version.Major -lt 10){ throw 'Vistazo necesita Windows 10 u 11.' }
  if(-not [Environment]::Is64BitOperatingSystem){ throw 'Vistazo necesita Windows de 64 bits.' }
  foreach($x in 'curl.exe','tar.exe'){ if(-not (Get-Command $x -ErrorAction SilentlyContinue)){ throw ('Falta ' + $x + '. Actualiza Windows 10 desde Windows Update y prueba de nuevo.') } }

  # donde: lo ya instalado, o lo pedido, o el disco interno con mas lugar
  $raiz=$Destino; $nueva=$true
  if(-not $raiz -and (Test-Path $marca)){ try { $r=(Get-Content -Raw -Encoding UTF8 $marca | ConvertFrom-Json).raiz; if($r -and (Test-Path (Join-Path $r 'programa\servidor.mjs'))){ $raiz=$r } } catch {} }
  if(-not $raiz -and $env:VISTAZO_CARPETA){ $raiz=$env:VISTAZO_CARPETA }
  # instalacion nueva: una ventana deja elegir el disco y la carpeta, y sigue ella. Si no se puede abrir, sigue aca con el disco de mas lugar
  $gui=Join-Path $origen 'instalador\Instalar-Vistazo-AI.exe'
  if(-not $raiz -and -not $SinAbrir -and [Environment]::UserInteractive -and (Test-Path -LiteralPath $gui)){
    $av=Join-Path ([IO.Path]::GetTempPath()) ('vistazo-aviso-' + [guid]::NewGuid().ToString('N').Substring(0,8) + '.txt'); $q=$null; $t=''
    function Aviso{ try { [IO.File]::ReadAllText($av) } catch { '' } }
    try {
      try { Unblock-File -LiteralPath $gui } catch {}
      $i=New-Object Diagnostics.ProcessStartInfo; $i.FileName=$gui; $i.Arguments='--local "' + $PSCommandPath + '" --aviso "' + $av + '"'; $i.UseShellExecute=$false
      $q=[Diagnostics.Process]::Start($i)
      for($n=0; $n -lt 100 -and -not $q.HasExited -and -not (Aviso); $n++){ Start-Sleep -Milliseconds 200 }
      if((Aviso) -and -not $q.HasExited){ Write-Host ''; Write-Host '  Se abrió una ventana de Vistazo. Elige ahí dónde instalarlo y toca Instalar.' -ForegroundColor Yellow }
      elseif(-not $q.HasExited){ $q.Kill() }
      while(-not $q.HasExited -and (Aviso) -notlike 'LISTO*'){ Start-Sleep -Milliseconds 400 }
      $t=Aviso; if($t -like 'LISTO*'){ $null=$q.WaitForExit(15000) }
    } catch {}
    Remove-Item -LiteralPath $av -Force -ErrorAction SilentlyContinue
    if($t -like 'LISTO*'){ Nota ('Carpeta: ' + $t.Substring(5).Trim()); Write-Host ''; Write-Host '  LISTO. Vistazo AI quedó en tu Escritorio y en el menú Inicio.' -ForegroundColor Green; exit 0 }
    if($t -like 'ERROR*'){ throw $t.Substring(5).Trim() }
    if($t){ throw 'cerraste la ventana antes de instalar.' }
  }
  if(-not $raiz){
    $d=[IO.DriveInfo]::GetDrives() | Where-Object { $_.DriveType -eq 'Fixed' -and $_.IsReady -and $_.DriveFormat -in 'NTFS','ReFS' } | Sort-Object AvailableFreeSpace -Descending
    foreach($x in $d){ $p=Join-Path $x.RootDirectory.FullName 'Vistazo AI'; try { New-Item -ItemType Directory -Force -Path $p | Out-Null; $t=Join-Path $p '.prueba'; [IO.File]::WriteAllText($t,'x'); Remove-Item -Force $t; $raiz=$p; break } catch {} }
    if(-not $raiz){ $raiz=Join-Path $env:LOCALAPPDATA 'Vistazo AI\Datos' }
  }
  $raiz=[IO.Path]::GetFullPath($raiz)
  if($origen.TrimEnd('\') -eq $raiz.TrimEnd('\')){ throw 'Descomprime el ZIP en otra carpeta (por ejemplo, Descargas) y vuelve a probar.' }
  if(Test-Path (Join-Path $raiz 'programa\servidor.mjs')){ $nueva=$false }
  New-Item -ItemType Directory -Force -Path $raiz | Out-Null
  $q=[IO.Path]::GetPathRoot($raiz); if($q -match '^[A-Za-z]:'){ $libre=(New-Object IO.DriveInfo($q)).AvailableFreeSpace/1GB; Nota ('Carpeta: ' + $raiz + ' (' + [math]::Round($libre) + ' GB libres)'); if($nueva -and $libre -lt 5){ Write-Host '    Ojo: hay menos de 5 GB libres. Los programas ocupan unos 3 GB, más los videos.' -ForegroundColor Yellow } }

  Paso '2 de 5 · Creando las carpetas'
  $prog=Join-Path $raiz 'programa'; $vid=Join-Path $raiz 'Videos'; $ana=Join-Path $raiz 'Análisis'
  # si esta abierto, se cierra: Windows no deja cambiar un programa en uso
  Get-Process -Name 'Vistazo AI' -ErrorAction SilentlyContinue | Where-Object { $_.Path -eq (Join-Path $prog 'Vistazo AI.exe') } | ForEach-Object { Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue; Start-Sleep -Milliseconds 600 }
  Get-CimInstance Win32_Process -Filter "Name='deno.exe'" -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -like ('*' + (Join-Path $prog 'servidor.mjs') + '*') } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
  foreach($x in $prog,(Join-Path $raiz 'app'),(Join-Path $vid 'videos'),(Join-Path $vid 'queue'),(Join-Path $vid 'inbox'),(Join-Path $vid 'tools'),(Join-Path $vid 'exportados'),(Join-Path $ana 'Aprendizajes')){ New-Item -ItemType Directory -Force -Path $x | Out-Null }
  Copy-Item -Recurse -Force (Join-Path $origen 'app\*') (Join-Path $raiz 'app')
  Copy-Item -Recurse -Force (Join-Path $origen 'programa\*') $prog
  Copy-Item -Recurse -Force (Join-Path $origen 'licencias') $raiz
  # saca lo que quedo de la version anterior del programa. Videos y Analisis no se tocan
  foreach($x in 'app','programa'){ $v=Join-Path $raiz $x; Get-ChildItem -Recurse -File -Force $v | Where-Object { $_.Name -notin 'motor.log','.reinicio' -and -not (Test-Path -LiteralPath (Join-Path (Join-Path $origen $x) $_.FullName.Substring($v.Length+1))) } | Remove-Item -Force -ErrorAction SilentlyContinue }
  # las reglas y el indice de fichas son de cada persona: nunca se pisan
  foreach($f in @(@('CLAUDE.md','CLAUDE.md'),@('INDICE.md','Aprendizajes\INDICE.md'))){ $to=Join-Path $ana $f[1]; if(-not (Test-Path $to)){ $t=[IO.File]::ReadAllText((Join-Path $origen ('plantilla\analisis\' + $f[0]))); [IO.File]::WriteAllText($to,$t.Replace('{{RAIZ/}}',$raiz.Replace('\','/')).Replace('{{RAIZ}}',$raiz),$utf8) } }
  New-Item -ItemType Directory -Force -Path (Join-Path $ana 'herramientas') | Out-Null; Copy-Item -Force (Join-Path $origen 'plantilla\analisis\herramientas\vistazo.mjs') (Join-Path $ana 'herramientas')
  Get-ChildItem -Recurse -File $prog,(Join-Path $raiz 'app') | Unblock-File -ErrorAction SilentlyContinue

  Paso '3 de 5 · Bajando el motor (unos 45 MB)'
  $deno=Join-Path $vid 'tools\deno\deno.exe'
  if(-not (Test-Path $deno)){
    $z=Join-Path $vid 'tools\deno.zip'; & curl.exe -L --fail --retry 3 -sS -o $z 'https://github.com/denoland/deno/releases/latest/download/deno-x86_64-pc-windows-msvc.zip'
    if($LASTEXITCODE -ne 0){ throw 'No pude bajar el motor. Revisa tu conexión a internet y prueba de nuevo.' }
    New-Item -ItemType Directory -Force -Path (Split-Path $deno) | Out-Null; Expand-Archive -Path $z -DestinationPath (Split-Path $deno) -Force; Remove-Item -Force $z
  }
  & $deno --version | Out-Null; if($LASTEXITCODE -ne 0){ throw 'El motor no arranca. Puede que un antivirus lo haya bloqueado.' }

  Paso '4 de 5 · Sumando el comando /watch'
  $sk=Join-Path $env:USERPROFILE '.claude\skills'; $n='watch'; $sf=Join-Path $sk 'watch\SKILL.md'
  if((Test-Path $sf) -and -not ([IO.File]::ReadAllText($sf) -match 'vistazo-instalable')){ $n='vistazo'; Nota 'Ya tenías otro /watch: el de Vistazo queda como /vistazo.' }
  New-Item -ItemType Directory -Force -Path (Join-Path $sk $n) | Out-Null
  $t=[IO.File]::ReadAllText((Join-Path $origen 'skill\watch\SKILL.md')).Replace('{{RAIZ}}',$raiz); if($n -ne 'watch'){ $t=$t.Replace('name: watch','name: vistazo') }
  [IO.File]::WriteAllText((Join-Path $sk ($n + '\SKILL.md')),$t,$utf8)

  Paso '5 de 5 · Creando los accesos directos'
  & (Join-Path $prog 'accesos.ps1') -Prog $prog -Crear
  New-Item -ItemType Directory -Force -Path $marcaDir | Out-Null; [IO.File]::WriteAllText($marca,(@{raiz=$raiz}|ConvertTo-Json),$utf8)

  Write-Host ''; Write-Host '  LISTO. Vistazo AI quedó en tu Escritorio y en el menú Inicio.' -ForegroundColor Green
  if($nueva){ Write-Host '  Ahora se abre y baja sola el resto de los programas (unos 2 GB).' }
  if(-not $SinAbrir){ Write-Host '  Vistazo se abre solo en unos segundos: no hace falta tocar el ícono.'; Start-Process (Join-Path $env:SystemRoot 'System32\wscript.exe') -ArgumentList ('"' + (Join-Path $prog 'abrir.vbs') + '"'); Start-Sleep 6 }
  exit 0
} catch {
  Write-Host ''; Write-Host ('  No se pudo instalar: ' + $_.Exception.Message) -ForegroundColor Red; Write-Host '  No se borró nada tuyo. Puedes volver a abrir el instalador.'; Write-Host ''; exit 1
}
