# Accesos directos de Vistazo AI: nombre e icono. Con -Crear los hace; sin eso, solo pone al dia los que ya estan.
# Nunca toca el acceso directo de otra copia de Vistazo ni el de otro programa.
param([string]$Prog,[switch]$Crear)
$ErrorActionPreference='Stop'
$Prog=[IO.Path]::GetFullPath($Prog).TrimEnd('\')
$vbs=Join-Path $Prog 'abrir.vbs'
$ws=New-Object -ComObject WScript.Shell
function Mio($f){ $ws.CreateShortcut($f).Arguments.Trim('"') -eq $vbs }
$dirs=@([Environment]::GetFolderPath('Desktop'),[Environment]::GetFolderPath('Programs')) | Where-Object { $_ }
foreach($dir in $dirs){
  $mios=@(Get-ChildItem -LiteralPath $dir -Filter 'Vistazo*.lnk' -File | Where-Object { Mio $_.FullName } | ForEach-Object { $_.FullName })
  if($mios.Count -eq 0 -and -not $Crear){ continue }
  $a=''
  foreach($n in 'Vistazo AI','Vistazo AI 2','Vistazo AI 3'){ $f=Join-Path $dir ($n + '.lnk'); if(-not (Test-Path -LiteralPath $f) -or (Mio $f)){ $a=$f; break } }
  if(-not $a){ continue }
  $l=$ws.CreateShortcut($a)
  $l.TargetPath=Join-Path $env:SystemRoot 'System32\wscript.exe'
  $l.Arguments='"' + $vbs + '"'
  $l.WorkingDirectory=$Prog
  $l.IconLocation=(Join-Path $Prog 'vistazo-app.ico') + ',0'
  $l.Description='Vistazo AI'
  $l.Save()
  foreach($m in $mios){ if($m -ne $a){ Remove-Item -LiteralPath $m -Force } }
}
# le avisa a Windows que el icono cambio
try{
  Add-Type -Namespace Vz -Name Sh -MemberDefinition '[System.Runtime.InteropServices.DllImport("shell32.dll")] public static extern void SHChangeNotify(int e,uint f,System.IntPtr a,System.IntPtr b);'
  [Vz.Sh]::SHChangeNotify(0x08000000,0,[IntPtr]::Zero,[IntPtr]::Zero)
}catch{}
