# Ícono de Vistazo junto al reloj de Windows. Lo abre y lo cierra servidor.mjs: se hablan con una palabra por línea.
# Recibe: aparece, ocultar, mostrar, mirar, preguntar, fin. Responde: listo, abrir, cerrada, salir, salir ya.
# Solo toca las ventanas del navegador que usan la carpeta Programa-ventana de Vistazo, nunca el navegador de la persona.
param([string]$Raiz, [int]$Motor)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
Add-Type -TypeDefinition @'
using System; using System.Collections.Generic; using System.Runtime.InteropServices; using System.Text;
public static class VzVentana {
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
  [StructLayout(LayoutKind.Sequential)] public struct PLACE { public int length, flags, showCmd, minX, minY, maxX, maxY; public RECT normal; }
  delegate bool Cada(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumWindows(Cada f, IntPtr l);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] static extern IntPtr GetWindow(IntPtr h, uint c);
  [DllImport("user32.dll")] public static extern bool IsWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr h);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int c);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr a, int x, int y, int w, int t, uint f);
  [DllImport("user32.dll")] public static extern bool GetWindowPlacement(IntPtr h, ref PLACE p);
  [DllImport("user32.dll")] public static extern bool SetWindowPlacement(IntPtr h, ref PLACE p);
  [DllImport("user32.dll")] public static extern bool PostMessage(IntPtr h, uint m, IntPtr w, IntPtr l);
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
  // ventanas de la app: las que se ven y las escondidas que llevan su nombre
  public static IntPtr[] Buscar(int[] pids, bool visibles) {
    List<IntPtr> r = new List<IntPtr>();
    EnumWindows(delegate(IntPtr h, IntPtr l) {
      uint p; GetWindowThreadProcessId(h, out p); if (Array.IndexOf(pids, (int)p) < 0 || GetWindow(h, 4) != IntPtr.Zero) return true;
      StringBuilder c = new StringBuilder(64), t = new StringBuilder(300); GetClassName(h, c, 64); GetWindowText(h, t, 300);
      if (!c.ToString().StartsWith("Chrome_WidgetWin_") || t.Length == 0) return true;
      // solo las de Vistazo (mientras carga se llama 127.0.0.1): una extensión del navegador también puede abrir ventanas con este perfil
      bool suya = t.ToString().IndexOf("Vistazo AI") >= 0;
      if (visibles ? (IsWindowVisible(h) && (suya || t.ToString().StartsWith("127.0.0.1"))) : (!IsWindowVisible(h) && suya)) r.Add(h);
      return true; }, IntPtr.Zero);
    return r.ToArray();
  }
}
'@
[void][VzVentana]::SetProcessDPIAware()
$perfil=Join-Path $Raiz 'Programa-ventana'; $cero=[IntPtr]::Zero
$script:pids=@(); $script:mia=$cero; $script:lugar=$null; $script:quiere=''; $script:hasta=Get-Date; $script:buscado=[DateTime]::MinValue; $script:avisado=$false; $script:ocupado=$false; $script:quieta=$null
function Di($t){ [Console]::Out.WriteLine($t); [Console]::Out.Flush() }
function Procesos {
  $script:buscado=Get-Date
  $script:pids=@(Get-CimInstance Win32_Process -Filter "Name='msedge.exe' OR Name='chrome.exe' OR Name='brave.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.IndexOf($perfil,[StringComparison]::OrdinalIgnoreCase) -ge 0 -and $_.CommandLine -notmatch '--type=' } | ForEach-Object { [int]$_.ProcessId })
}
function Afuera($h){ $r=New-Object VzVentana+RECT; [void][VzVentana]::GetWindowRect($h,[ref]$r); $c=New-Object Drawing.Rectangle $r.L,$r.T,([Math]::Max(1,$r.R-$r.L)),([Math]::Max(1,$r.B-$r.T))
  foreach($s in [Windows.Forms.Screen]::AllScreens){ $i=[Drawing.Rectangle]::Intersect($s.WorkingArea,$c); if($i.Width -ge 120 -and $i.Height -ge 80){ return $false } }; $true }
function Ventana {
  $v=[VzVentana]::Buscar([int[]]$script:pids,$true); if($v.Length){ $script:mia=$v[0]; return $v[0] }
  if($script:mia -ne $cero -and [VzVentana]::IsWindow($script:mia)){ return $script:mia }
  $script:mia=$cero; $v=[VzVentana]::Buscar([int[]]$script:pids,$false); if($v.Length){ $script:mia=$v[0] }; $script:mia
}
# recuerda dónde estaba la ventana, para que vuelva al mismo lugar
function Recordar($h){ if([VzVentana]::IsWindowVisible($h) -and -not [VzVentana]::IsIconic($h) -and -not (Afuera $h)){ $p=New-Object VzVentana+PLACE; $p.length=44; if([VzVentana]::GetWindowPlacement($h,[ref]$p)){ $script:lugar=$p } } }
function Mostrar($h){
  if([VzVentana]::IsIconic($h)){ [void][VzVentana]::ShowWindow($h,9) }
  if((Afuera $h) -and $script:lugar){ $p=$script:lugar; [void][VzVentana]::SetWindowPlacement($h,[ref]$p) }
  if(Afuera $h){ $r=New-Object VzVentana+RECT; [void][VzVentana]::GetWindowRect($h,[ref]$r); $a=[Windows.Forms.Screen]::PrimaryScreen.WorkingArea; $w=[Math]::Min($r.R-$r.L,$a.Width); $t=[Math]::Min($r.B-$r.T,$a.Height)
    [void][VzVentana]::SetWindowPos($h,$cero,$a.X+[int](($a.Width-$w)/2),$a.Y+[int](($a.Height-$t)/2),$w,$t,0x14) }
  # Windows ignora el primer ShowWindow de un programa que arrancó escondido (este): si no se ve, se pide otra vez
  for($i=0;$i -lt 2 -and -not [VzVentana]::IsWindowVisible($h);$i++){ [void][VzVentana]::ShowWindow($h,5) }
  [void][VzVentana]::SetForegroundWindow($h)
  # Windows a veces no deja pasar al frente: minimizar y restaurar lo consigue
  if([VzVentana]::GetForegroundWindow() -ne $h){ [void][VzVentana]::ShowWindow($h,6); [void][VzVentana]::ShowWindow($h,9); [void][VzVentana]::SetForegroundWindow($h) }
}
function Pedir($q,$seg){ $script:quiere=$q; $script:hasta=(Get-Date).AddSeconds($seg); $script:buscado=[DateTime]::MinValue; $script:quieta=$null }
function Cerrar {
  Procesos; if(-not $script:pids.Count){ return }
  foreach($v in $true,$false){ foreach($h in [VzVentana]::Buscar([int[]]$script:pids,$v)){ [void][VzVentana]::PostMessage($h,0x10,$cero,$cero) } }
  for($i=0;$i -lt 15 -and @(Get-Process -Id $script:pids -ErrorAction SilentlyContinue).Count;$i++){ Start-Sleep -Milliseconds 100 }
  foreach($p in $script:pids){ Stop-Process -Id $p -Force -ErrorAction SilentlyContinue }
}
function Terminar { $reloj.Stop(); $icono.Visible=$false; $icono.Dispose(); [Windows.Forms.Application]::Exit() }

$icono=New-Object Windows.Forms.NotifyIcon
$icono.Icon=New-Object Drawing.Icon (Join-Path $PSScriptRoot 'icono-vistazo.ico'),([Windows.Forms.SystemInformation]::SmallIconSize)
$icono.Text='Vistazo AI'
$menu=New-Object Windows.Forms.ContextMenu
$m1=$menu.MenuItems.Add('Abrir Vistazo'); $m1.DefaultItem=$true; $m1.add_Click({ Pedir 'mostrar' 5 })
[void]$menu.MenuItems.Add('-')
$m2=$menu.MenuItems.Add('Salir de Vistazo'); $m2.add_Click({ Di 'salir' })
$icono.ContextMenu=$menu
$icono.add_MouseClick({ if($_.Button -eq [Windows.Forms.MouseButtons]::Left){ Pedir 'mostrar' 5 } })
$icono.add_BalloonTipClicked({ Pedir 'mostrar' 5 })

# se busca una sola vez: preguntarlo cada 200 ms con Get-Process gasta procesador todo el día
$elMotor=[Diagnostics.Process]::GetProcessById($Motor)
$entrada=New-Object IO.StreamReader ([Console]::OpenStandardInput())
$script:linea=$entrada.ReadLineAsync()
$reloj=New-Object Windows.Forms.Timer; $reloj.Interval=200
$reloj.add_Tick({
  if($script:ocupado){ return }; $script:ocupado=$true
  try {
    while($script:linea.IsCompleted){
      # sin motor no hay nada que mostrar: el ícono se va con él
      if($script:linea.IsFaulted -or $null -eq $script:linea.Result){ Terminar; return }
      $q=$script:linea.Result.Trim(); $script:linea=$entrada.ReadLineAsync()
      switch($q){
        'aparece' { Pedir 'aparece' 30 }
        'mostrar' { Pedir 'mostrar' 5 }
        'ocultar' { if($script:quiere -ne 'mostrar'){ Pedir 'ocultar' 30 }else{ $script:hasta=(Get-Date).AddSeconds(30) } }
        'mirar' { Procesos; if((Ventana) -eq $cero){ Di 'cerrada' } }
        'preguntar' { if([Windows.Forms.MessageBox]::Show("Vistazo está trabajando. Si salís ahora, se corta lo que está en curso.`n`n¿Salir igual?",'Vistazo AI','YesNo','Warning','Button2','ServiceNotification') -eq 'Yes'){ Di 'salir ya' } }
        'fin' { Cerrar; Terminar; return }
      }
    }
    if($elMotor.HasExited){ Terminar; return }
    if($script:quiere){
      if(((Get-Date)-$script:buscado).TotalMilliseconds -ge 600){ Procesos }
      $h=Ventana
      if($script:quiere -eq 'ocultar'){
        if($h -ne $cero){
          # suele nacer ya escondida: si sigue así 2 segundos, está hecho
          if([VzVentana]::IsWindowVisible($h)){ [void][VzVentana]::ShowWindow($h,0); $script:quiere='' }
          elseif(-not $script:quieta){ $script:quieta=Get-Date }
          elseif(((Get-Date)-$script:quieta).TotalSeconds -ge 2){ $script:quiere='' }
          if(-not $script:quiere -and -not $script:avisado){ $script:avisado=$true; $icono.ShowBalloonTip(6000,'Vistazo sigue abierto','Está acá, junto al reloj. Para cerrarlo del todo: clic derecho en el ícono y «Salir de Vistazo».','None') }
        }
      } elseif($h -ne $cero){
        # recién abierta: si ya se ve, no se toca
        if($script:quiere -eq 'mostrar' -or -not [VzVentana]::IsWindowVisible($h) -or (Afuera $h)){ Mostrar $h }; $script:quiere=''
      }
      if($script:quiere -and (Get-Date) -gt $script:hasta){ $q=$script:quiere; $script:quiere=''; if($q -eq 'mostrar'){ Di 'abrir' } }
    } elseif($script:mia -ne $cero){ Recordar $script:mia }
  } catch { [Console]::Error.WriteLine($_.Exception.Message) } finally { $script:ocupado=$false }
})
$icono.Visible=$true; $reloj.Start(); Di 'listo'
[Windows.Forms.Application]::Run()
