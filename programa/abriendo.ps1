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
  # lo normal es que la ventana abra enseguida: en ese caso no aparece nada más
  while(([DateTime]::UtcNow-$script:inicio).TotalSeconds -lt 3){ if(Lista){ exit 0 }; Start-Sleep -Milliseconds 120 }
  Add-Type -AssemblyName System.Windows.Forms
  Add-Type -AssemblyName System.Drawing
  $tira=[Drawing.Image]::FromFile((Join-Path $aqui 'abriendo.png'))
  $n=16; $an=[int]($tira.Width/$n); $al=$tira.Height
  $cuadros=@(0..($n-1) | ForEach-Object { ([Drawing.Bitmap]$tira).Clone((New-Object Drawing.Rectangle(($_*$an),0,$an,$al)),$tira.PixelFormat) })
  $f=New-Object Windows.Forms.Form
  $f.Text='Vistazo AI'
  $f.FormBorderStyle='None'
  $f.StartPosition='CenterScreen'
  $f.ClientSize=New-Object Drawing.Size(460,190)
  $f.BackColor=[Drawing.Color]::FromArgb(11,12,14)
  $f.TopMost=$true
  $f.ShowInTaskbar=$false
  $p=New-Object Windows.Forms.PictureBox
  $p.SetBounds(50,55,360,80)
  $p.SizeMode='Zoom'
  $p.Image=$cuadros[0]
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
    $z=([DateTime]::UtcNow-$script:t0).TotalMilliseconds; $m=$z % 2300; $k=10+2*([int][Math]::Floor($z/2300) % 3)
    $q=0
    if($m -ge 400 -and $m -lt 620){ $q=[int][Math]::Min(9,[Math]::Floor(($m-400)/24.5)+1) } elseif($m -ge 620 -and $m -lt 710){ $q=9 } elseif($m -ge 710 -and $m -lt 1130){ $q=[int][Math]::Max(0,[Math]::Ceiling(9*[Math]::Pow(1-($m-710)/420,2))) } elseif(($m -ge 1200 -and $m -lt 1260) -or ($m -ge 2100 -and $m -lt 2170)){ $q=$k } elseif($m -ge 1260 -and $m -lt 2100){ $q=$k+1 }
    if($q -ne $script:ver){ $script:ver=$q; $p.Image=$cuadros[$q] }
    if((($script:vuelta % 3) -eq 0 -and (Lista)) -or ([DateTime]::UtcNow-$script:inicio).TotalSeconds -gt 60){ $t.Stop(); $f.Close() }
  })
  $f.Add_Shown({ $t.Start() })
  [Windows.Forms.Application]::Run($f)
}catch{}
