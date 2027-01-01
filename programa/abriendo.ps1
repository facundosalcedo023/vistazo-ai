# Cartel «Abriendo Vistazo…»: aparece apenas se toca el ícono y se va cuando la ventana está lista. Solo Windows.
# Si algo falla no se muestra, y Vistazo abre igual.
$ErrorActionPreference='Stop'
try{
  $aqui=Split-Path -Parent $MyInvocation.MyCommand.Path
  $puerto=[int][regex]::Match([IO.File]::ReadAllText((Join-Path $aqui 'servidor.mjs')),'VISTAZO_PUERTO\|\|(\d+)').Groups[1].Value
  $lista=Join-Path ([IO.Path]::GetTempPath()) ('vistazo-lista-'+$puerto+'.txt')
  $primero=$false
  $mutex=New-Object Threading.Mutex($true,('VistazoAI-abriendo-'+$puerto),[ref]$primero)
  if(-not $primero){ exit 0 }
  # si ya está abierto y con su ventana, no hace falta
  $c=New-Object Net.Sockets.TcpClient
  try{ $r=$c.BeginConnect('127.0.0.1',$puerto,$null,$null); if($r.AsyncWaitHandle.WaitOne(250) -and $c.Connected){ $w=[Net.WebRequest]::Create('http://127.0.0.1:'+$puerto+'/api/ping'); $w.Proxy=$null; $w.Timeout=2500; $x=(New-Object IO.StreamReader($w.GetResponse().GetResponseStream())).ReadToEnd(); if($x -notmatch '"ventanas":0'){ if($x -match '"recien":true'){ & (Join-Path $aqui 'ya-abierto.ps1') -Directo }; exit 0 } } }catch{}finally{ $c.Close() }
  Add-Type -AssemblyName System.Windows.Forms
  Add-Type -AssemblyName System.Drawing
  $script:inicio=[Diagnostics.Process]::GetCurrentProcess().StartTime.ToUniversalTime()
  $script:fin=$null
  $script:vuelta=0
  $f=New-Object Windows.Forms.Form
  $f.Text='Vistazo AI'
  $f.FormBorderStyle='None'
  $f.StartPosition='CenterScreen'
  $f.ClientSize=New-Object Drawing.Size(400,132)
  $f.BackColor=[Drawing.Color]::FromArgb(18,19,22)
  $f.TopMost=$true
  $f.ShowInTaskbar=$false
  $p=New-Object Windows.Forms.PictureBox
  $p.SetBounds(28,30,56,56)
  $p.SizeMode='Zoom'
  try{ $p.Image=[Drawing.Image]::FromFile((Join-Path $aqui 'vistazo.png')) }catch{}
  $a=New-Object Windows.Forms.Label
  $a.SetBounds(102,30,280,34)
  $a.Font=New-Object Drawing.Font('Segoe UI Semibold',15)
  $a.ForeColor=[Drawing.Color]::FromArgb(243,243,244)
  $a.Text='Abriendo Vistazo'+[char]0x2026
  $b=New-Object Windows.Forms.Label
  $b.SetBounds(104,64,280,24)
  $b.Font=New-Object Drawing.Font('Segoe UI',10)
  $b.ForeColor=[Drawing.Color]::FromArgb(165,166,172)
  $b.Text='Puede tardar unos segundos.'
  $riel=New-Object Windows.Forms.Panel
  $riel.SetBounds(28,110,344,3)
  $riel.BackColor=[Drawing.Color]::FromArgb(44,45,50)
  $luz=New-Object Windows.Forms.Panel
  $luz.SetBounds(-90,0,90,3)
  $luz.BackColor=[Drawing.Color]::FromArgb(224,52,44)
  $riel.Controls.Add($luz)
  $f.Controls.AddRange(@($p,$a,$b,$riel))
  $t=New-Object Windows.Forms.Timer
  $t.Interval=30
  $t.Add_Tick({
    $script:vuelta++
    # Windows puede ocultar la primera ventana de un programa sin consola: se vuelve a mostrar
    if($script:vuelta -eq 1){ $f.Hide(); $f.Show() }
    $x=$luz.Left+7; if($x -gt 344){ $x=-90 }; $luz.Left=$x
    $ya=([DateTime]::UtcNow-$script:inicio).TotalSeconds
    if(-not $script:fin -and ($script:vuelta % 5) -eq 0){ if((Test-Path -LiteralPath $lista) -and ((Get-Item -LiteralPath $lista).LastWriteTimeUtc -gt $script:inicio)){ $script:fin=$ya+0.5 } }
    if(($script:fin -and $ya -ge $script:fin) -or $ya -gt 60){ $t.Stop(); $f.Close() }
  })
  $f.Add_Shown({ $t.Start() })
  [Windows.Forms.Application]::Run($f)
  # la ventana ya está: se asegura de que se vea, y adelante
  if($script:fin){ & (Join-Path $aqui 'ya-abierto.ps1') -Directo }
}catch{}
