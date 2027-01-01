# Instala o actualiza Vistazo AI en Windows con una sola linea, sin bajar el ZIP a mano:
#   powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://raw.githubusercontent.com/facundosalcedo023/vistazo-ai/main/instalar.ps1 | iex"
# Baja el repositorio a una carpeta temporal y abre el mismo instalador que "Instalar Vistazo". No necesita permisos de administrador.
& {
  $ErrorActionPreference='Stop'; $ProgressPreference='SilentlyContinue'
  [Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12
  $t=Join-Path ([IO.Path]::GetTempPath()) ('vistazo-' + [guid]::NewGuid().ToString('N').Substring(0,10))
  try {
    if($env:OS -ne 'Windows_NT' -and -not $env:VISTAZO_PRUEBA){ throw 'Este instalador es para Windows. En Mac y Linux se usa instalar.sh.' }
    New-Item -ItemType Directory -Force -Path $t | Out-Null; $z=Join-Path $t 'v.zip'
    Write-Host ''; Write-Host '  Bajando Vistazo AI desde GitHub...'
    Invoke-WebRequest -UseBasicParsing -Uri 'https://codeload.github.com/facundosalcedo023/vistazo-ai/zip/refs/heads/main' -OutFile $z
    Expand-Archive -LiteralPath $z -DestinationPath $t -Force
    $i=Get-ChildItem -LiteralPath $t -Directory | ForEach-Object { Join-Path (Join-Path $_.FullName 'programa') 'instalar.ps1' } | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
    if(-not $i){ throw 'La descarga vino incompleta.' }
    $x=if($env:VISTAZO_PRUEBA){ $env:VISTAZO_PRUEBA } else { 'powershell.exe' }
    & $x -NoProfile -ExecutionPolicy Bypass -File $i
    if($LASTEXITCODE -ne 0){ throw 'El instalador no termino. El motivo esta arriba.' }
  } catch { Write-Host ''; Write-Host ('  No se pudo instalar: ' + $_.Exception.Message) -ForegroundColor Red; Write-Host '  No se borro nada tuyo. Puedes volver a probar.' }
  finally { Remove-Item -Recurse -Force -LiteralPath $t -ErrorAction SilentlyContinue }
}
