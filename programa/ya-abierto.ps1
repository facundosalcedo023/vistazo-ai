# Avisa que Vistazo ya está abierto y lleva a esa ventana, en vez de abrir otra. Solo Windows.
# Termina con 0 si la persona eligió algo, o con 3 si hay que abrir una ventana nueva.
param([string]$Haciendo='',[switch]$Colgada,[switch]$Directo,[string]$Icono='',[string]$Imagen='')
$ErrorActionPreference='Stop'
$codigo=@'
using System;using System.Drawing;using System.Text;using System.Windows.Forms;using System.Runtime.InteropServices;
public class YaAbierto:Form{
  [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
  [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr h,int n);
  [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h,out uint p);
  [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern int GetClassName(IntPtr h,StringBuilder s,int n);
  [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern int GetWindowText(IntPtr h,StringBuilder s,int n);
  delegate bool Cada(IntPtr h,IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumWindows(Cada c,IntPtr l);
  static readonly string[] NAV={"msedge","chrome","brave","firefox","opera","vivaldi","chromium","vistazo ai"};
  /* la ventana de Vistazo es la de un navegador; así no se confunde con otra app que se llame igual */
  static IntPtr Buscar(){IntPtr r=IntPtr.Zero,o=IntPtr.Zero;EnumWindows(delegate(IntPtr h,IntPtr l){
      bool se=IsWindowVisible(h);if(!se){StringBuilder c=new StringBuilder(80);GetClassName(h,c,80);if(!c.ToString().StartsWith("Chrome_WidgetWin_"))return true;}StringBuilder s=new StringBuilder(300);GetWindowText(h,s,300);string t=s.ToString();
      if(t!="Vistazo AI"&&!t.StartsWith("Vistazo AI - ")&&!t.StartsWith("Vistazo AI y "))return true;
      uint p;GetWindowThreadProcessId(h,out p);try{if(Array.IndexOf(NAV,System.Diagnostics.Process.GetProcessById((int)p).ProcessName.ToLower())<0)return true;}catch{return true;}
      if(!se){if(o==IntPtr.Zero)o=h;return true;}r=h;return false;},IntPtr.Zero);return r!=IntPtr.Zero?r:o;}
  static bool Traer(){IntPtr h=Buscar();if(h==IntPtr.Zero)return false;if(IsIconic(h))ShowWindow(h,9);else ShowWindow(h,5);SetForegroundWindow(h);return true;}
  /* sin preguntar: muestra la ventana y la pone adelante */
  public static int Directo(){for(int i=0;i<12;i++){if(Traer()){System.Threading.Thread.Sleep(150);if(IsWindowVisible(Buscar()))return 0;}System.Threading.Thread.Sleep(250);}return 3;}
  Timer reloj=new Timer();
  YaAbierto(string que,bool colgada,string icono,string imagen){
    SuspendLayout();AutoScaleDimensions=new SizeF(96F,96F);AutoScaleMode=AutoScaleMode.Dpi;Text="Vistazo AI";Font=new Font("Segoe UI",10F);BackColor=Color.White;ClientSize=new Size(470,196);
    FormBorderStyle=FormBorderStyle.FixedDialog;MaximizeBox=false;MinimizeBox=false;StartPosition=FormStartPosition.CenterScreen;TopMost=true;ShowInTaskbar=true;
    PictureBox im=new PictureBox();im.SetBounds(24,26,48,48);im.SizeMode=PictureBoxSizeMode.Zoom;
    try{Icon=new Icon(icono);}catch{}try{im.Image=Image.FromFile(imagen);}catch{im.Image=SystemIcons.Information.ToBitmap();}
    Label a=new Label();a.SetBounds(90,22,356,30);a.Font=new Font("Segoe UI Semibold",13F);a.Text=colgada?"Vistazo AI no responde":"Vistazo AI ya está abierto";
    Label b=new Label();b.SetBounds(91,56,355,62);b.ForeColor=Color.FromArgb(70,70,74);b.Text=colgada?"Hay una ventana abierta que dejó de responder. ¿Quieres abrirlo de nuevo?":(que==""?"":"Está "+que+". ")+"¿Quieres ir a esa ventana?";
    Panel f=new Panel();f.SetBounds(0,136,470,60);f.BackColor=Color.FromArgb(243,243,243);
    Button si=new Button(),no=new Button();si.Text=colgada?"Abrir de nuevo":"Ir a Vistazo";si.SetBounds(206,14,128,32);si.DialogResult=DialogResult.OK;no.Text="Cancelar";no.SetBounds(342,14,104,32);no.DialogResult=DialogResult.Cancel;
    si.UseVisualStyleBackColor=no.UseVisualStyleBackColor=true;f.Controls.Add(si);f.Controls.Add(no);Controls.Add(im);Controls.Add(a);Controls.Add(b);Controls.Add(f);AcceptButton=si;CancelButton=no;ActiveControl=si;ResumeLayout(false);
    /* se lanza sin consola visible: Windows puede ocultar también la primera ventana, así que se muestra a mano */
    reloj.Interval=60;reloj.Tick+=delegate{reloj.Stop();try{ShowWindow(Handle,5);SetForegroundWindow(Handle);}catch{}Activate();};Load+=delegate{reloj.Start();};}
  public static int Mostrar(string que,bool colgada,string icono,string imagen){
    bool primero;using(System.Threading.Mutex m=new System.Threading.Mutex(true,"VistazoAI-ya-abierto",out primero)){if(!primero)return 0;
      try{SetProcessDPIAware();}catch{}Application.EnableVisualStyles();
      if(!colgada){bool hay=true;try{hay=Buscar()!=IntPtr.Zero;}catch{}if(!hay)return 3;}
      DialogResult r;using(YaAbierto v=new YaAbierto(que,colgada,icono,imagen))r=v.ShowDialog();
      if(r!=DialogResult.OK)return 0;return colgada||!Traer()?3:0;}}
}
'@
try{ Add-Type -TypeDefinition $codigo -ReferencedAssemblies System.Windows.Forms,System.Drawing; if($Directo){ exit [YaAbierto]::Directo() }; exit [YaAbierto]::Mostrar($Haciendo,[bool]$Colgada,$Icono,$Imagen) }catch{ [Console]::Error.WriteLine($_.Exception.Message); exit 3 }
