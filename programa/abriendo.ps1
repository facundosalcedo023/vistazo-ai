# Logo de Vistazo parpadeando mientras abre. Aparece SOLO si la ventana tarda, y se va apenas la ventana empieza a cargar: nunca se ven los dos. Solo Windows.
# Si algo falla no se muestra, y Vistazo abre igual.
$ErrorActionPreference='Stop'
try{
  $aqui=Split-Path -Parent $MyInvocation.MyCommand.Path
  $puerto=[int][regex]::Match([IO.File]::ReadAllText((Join-Path $aqui 'servidor.mjs')),'VISTAZO_PUERTO\|\|(\d+)').Groups[1].Value
  $lista=Join-Path ([IO.Path]::GetTempPath()) ('vistazo-lista-'+$puerto+'.txt')
  $script:inicio=[Diagnostics.Process]::GetCurrentProcess().StartTime.ToUniversalTime()
  function Lista{ (Test-Path -LiteralPath $lista) -and ((Get-Item -LiteralPath $lista).LastWriteTimeUtc -gt $script:inicio) }
  $primero=$false
  $mutex=New-Object Threading.Mutex($true,('VistazoAI-abriendo-'+$puerto),[ref]$primero)
  if(-not $primero){ exit 0 }
  # si ya está abierto y con su ventana, no hace falta
  $c=New-Object Net.Sockets.TcpClient
  try{ $r=$c.BeginConnect('127.0.0.1',$puerto,$null,$null); if($r.AsyncWaitHandle.WaitOne(250) -and $c.Connected){ $w=[Net.WebRequest]::Create('http://127.0.0.1:'+$puerto+'/api/ping'); $w.Proxy=$null; $w.Timeout=2500; $x=(New-Object IO.StreamReader($w.GetResponse().GetResponseStream())).ReadToEnd(); if($x -notmatch '"ventanas":0'){ exit 0 } } }catch{}finally{ $c.Close() }
  function Fuera{ (Test-Path -LiteralPath (Join-Path $aqui '.quitando')) -or -not (Test-Path -LiteralPath (Join-Path $aqui 'servidor.mjs')) }
  # lo normal es que la ventana abra enseguida: en ese caso no aparece nada más
  while(([DateTime]::UtcNow-$script:inicio).TotalSeconds -lt 3){ if((Lista) -or (Fuera)){ exit 0 }; Start-Sleep -Milliseconds 120 }
  Add-Type -AssemblyName System.Windows.Forms
  Add-Type -AssemblyName System.Drawing
  $tira=New-Object Drawing.Bitmap (New-Object IO.MemoryStream (,[IO.File]::ReadAllBytes((Join-Path $aqui 'abriendo.png'))))
  # cada cuadro mide 600x150 y van de a 8 por fila, 20 por segundo
  function Cuadro($q){ $tira.Clone((New-Object Drawing.Rectangle((($q % 8)*600),([int][Math]::Floor($q/8)*150),600,150)),[Drawing.Imaging.PixelFormat]::Format24bppRgb) }
  $f=New-Object Windows.Forms.Form
  $f.Text='Vistazo AI'
  $f.FormBorderStyle='None'
  $f.StartPosition='CenterScreen'
  $f.ClientSize=New-Object Drawing.Size(600,190)
  $f.BackColor=[Drawing.Color]::FromArgb(11,12,14)
  $f.TopMost=$true
  $f.ShowInTaskbar=$false
  $p=New-Object Windows.Forms.PictureBox
  $p.SetBounds(0,20,600,150)
  $p.SizeMode='Zoom'
  $p.Image=Cuadro 0
  $f.Controls.Add($p)
  $script:ver=0
  $script:t0=[DateTime]::UtcNow
  $script:vuelta=0
  $t=New-Object Windows.Forms.Timer
  $t.Interval=30
  $t.Add_Tick({
    $script:vuelta++
    # Windows puede ocultar la primera ventana de un programa sin consola: se vuelve a mostrar
    if($script:vuelta -eq 1){ $f.Hide(); $f.Show() }
    $q=[int][Math]::Floor((([DateTime]::UtcNow-$script:t0).TotalMilliseconds % 8000)/50) % 160
    if($q -ne $script:ver){ $script:ver=$q; $v=$p.Image; $p.Image=Cuadro $q; if($v){ $v.Dispose() } }
    if((($script:vuelta % 3) -eq 0 -and ((Lista) -or (Fuera))) -or ([DateTime]::UtcNow-$script:inicio).TotalSeconds -gt 60){ $t.Stop(); $f.Close() }
  })
  $f.Add_Shown({ $t.Start() })
  [Windows.Forms.Application]::Run($f)
}catch{}
