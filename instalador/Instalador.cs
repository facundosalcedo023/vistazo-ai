// Instalador de Vistazo AI para Windows 10 y 11. Baja la última versión del repositorio y corre programa\instalar.ps1.
using System;using System.Diagnostics;using System.Drawing;using System.Drawing.Drawing2D;using System.Drawing.Text;using System.IO;using System.IO.Compression;using System.Net;using System.Reflection;using System.Runtime.InteropServices;using System.Text;using System.Text.RegularExpressions;using System.Threading;using System.Windows.Forms;
[assembly:AssemblyTitle("Instalador de Vistazo AI")][assembly:AssemblyProduct("Vistazo AI")][assembly:AssemblyVersion("1.0.0.0")]
static class Programa{
  /* instalar.ps1 lo abre con --local <su ruta> --aviso <archivo>: se instala lo que ya está bajado, y el resultado queda en ese archivo */
  public static string Local,Aviso;public static void Avisar(string t){if(Aviso!=null)try{File.WriteAllText(Aviso,t,new UTF8Encoding(false));}catch{}}
  [STAThread] static void Main(string[] a){for(int i=0;i+1<a.Length;i++){if(a[i]=="--local"&&File.Exists(a[i+1]))Local=a[i+1];if(a[i]=="--aviso")Aviso=a[i+1];}
    bool uno;using(new Mutex(true,"VistazoAI-Instalador",out uno)){if(!uno){MessageBox.Show("El instalador de Vistazo AI ya está abierto.","Vistazo AI");return;}
    Application.EnableVisualStyles();Application.SetCompatibleTextRenderingDefault(false);Application.Run(new Ventana());}}
}
class Ventana:Form{
  const string ZIP="https://codeload.github.com/facundosalcedo023/vistazo-ai/zip/refs/heads/main";
  const int W=860,H=560;readonly float k;
  static readonly bool WIN=Path.DirectorySeparatorChar=='\\';static readonly string PRUEBA=WIN?null:Environment.GetEnvironmentVariable("VISTAZO_PRUEBA");
  static readonly string[] PASOS={"Bajando Vistazo AI","Creando las carpetas","Bajando el motor","Sumando el comando /watch a Claude Code","Creando los accesos directos"};
  string pant="inicio",raiz,error="";bool ya,trabajando;int paso=0;double meta=0,ve=0;Image fondo;Rectangle bPri,bCam;Point raton=new Point(-1,-1);int foco=0;
  readonly System.Windows.Forms.Timer reloj=new System.Windows.Forms.Timer{Interval=16};readonly string letra;int cuadro=0;
  [DllImport("user32.dll")]static extern int SendMessage(IntPtr h,int m,int w,int l);[DllImport("user32.dll")]static extern bool ReleaseCapture();[DllImport("dwmapi.dll")]static extern int DwmSetWindowAttribute(IntPtr h,int a,ref int v,int s);
  protected override CreateParams CreateParams{get{var c=base.CreateParams;if(WIN){c.ClassStyle|=0x20000;c.Style|=0x20000;}return c;}}
  public Ventana(){
    float d;using(var g=Graphics.FromHwnd(IntPtr.Zero))d=g.DpiX;var ar=Screen.PrimaryScreen.WorkingArea;k=Math.Min(d/96f,Math.Min(ar.Width*.95f/W,ar.Height*.95f/H));
    Text="Instalar Vistazo AI";FormBorderStyle=FormBorderStyle.None;AutoScaleMode=AutoScaleMode.None;StartPosition=FormStartPosition.CenterScreen;ClientSize=new Size(X(W),X(H));BackColor=Color.FromArgb(12,13,15);DoubleBuffered=true;KeyPreview=true;
    try{if(WIN)Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);}catch{}
    letra=WIN?"Segoe UI":"Inter";raiz=Instalado();ya=raiz!=null;if(!ya)raiz=Mejor();Ir(ya?"hay":"inicio");if(Programa.Local!=null)PASOS[0]="Preparando los archivos";Shown+=(o,e)=>{Programa.Avisar("ABIERTO");Activate();};
    reloj.Tick+=(o,e)=>{cuadro++;if(pant=="instalando"||pant=="actualizando"){ve+=(meta-ve)*.06;if(meta<99&&ve<meta+6)ve+=.004;Invalidate(R(28,150,804,382));}};reloj.Start();
  }
  protected override void OnHandleCreated(EventArgs e){base.OnHandleCreated(e);bool r=false;if(WIN)try{int v=2;r=DwmSetWindowAttribute(Handle,33,ref v,4)==0;}catch{}if(!r)using(var p=Redondo(new RectangleF(0,0,ClientSize.Width,ClientSize.Height),X(16)))Region=new Region(p);}
  int X(float v){return (int)Math.Round(v*k);}
  Rectangle R(float x,float y,float w,float h){return new Rectangle(X(x),X(y),X(w),X(h));}
  static GraphicsPath Redondo(RectangleF r,float q){var p=new GraphicsPath();q=Math.Min(q,Math.Min(r.Width,r.Height)/2);float d=q*2;if(d<=0){p.AddRectangle(r);return p;}p.AddArc(r.X,r.Y,d,d,180,90);p.AddArc(r.Right-d,r.Y,d,d,270,90);p.AddArc(r.Right-d,r.Bottom-d,d,d,0,90);p.AddArc(r.X,r.Bottom-d,d,d,90,90);p.CloseFigure();return p;}
  /* ---- dónde ---- */
  static string Marca(){return Path.Combine(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Vistazo AI"),"instalacion.json");}
  static bool EsVistazo(string p){return File.Exists(Path.Combine(Path.Combine(p,"programa"),"servidor.mjs"));}
  static string Instalado(){try{var m=Regex.Match(File.ReadAllText(Marca(),Encoding.UTF8),"\"raiz\"\\s*:\\s*\"((?:[^\"\\\\]|\\\\.)*)\"");if(m.Success){var r=Regex.Unescape(m.Groups[1].Value);if(EsVistazo(r))return r;}}catch{}return null;}
  static string Mejor(){string b=null;long l=-1;foreach(var x in DriveInfo.GetDrives())try{if(x.DriveType==DriveType.Fixed&&x.IsReady&&(!WIN||x.DriveFormat=="NTFS"||x.DriveFormat=="ReFS")&&x.AvailableFreeSpace>l&&Puedo(x.RootDirectory.FullName)){l=x.AvailableFreeSpace;b=x.RootDirectory.FullName;}}catch{}
    return b!=null?Path.Combine(b,"Vistazo AI"):Path.Combine(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Vistazo AI"),"Datos");}
  /* prueba creando una carpeta vacía y borrándola */
  static bool Puedo(string d){try{if(Directory.Exists(Path.Combine(d,"Vistazo AI")))return true;var t=Path.Combine(d,".vistazo-"+Guid.NewGuid().ToString("N").Substring(0,8));Directory.CreateDirectory(t);Directory.Delete(t);return true;}catch{return false;}}
  /* carpetas donde los programas no andarían bien */
  static string Sirve(string p){if(!WIN)return null;try{if(p.StartsWith(@"\\")||new DriveInfo(Path.GetPathRoot(p)).DriveType==DriveType.Network)return "Esa carpeta está en la red. Elige un disco de esta PC.";}catch{return "No pude leer ese disco. Elige otra carpeta.";}
    if(Regex.IsMatch(p,@"[\[\]%!^&;`${}]"))return "El nombre de esa carpeta tiene un símbolo que puede traer problemas. Elige una que tenga solo letras, números y espacios.";
    if(p.Length>100)return "Esa carpeta está muy adentro y Windows no soporta rutas tan largas. Elige una más cerca del disco, por ejemplo D:\\.";
    foreach(var v in new[]{"OneDrive","OneDriveConsumer","OneDriveCommercial"}){var o=Environment.GetEnvironmentVariable(v);if(!string.IsNullOrEmpty(o)&&(p+"\\").StartsWith(o.TrimEnd(new[]{'\\'})+"\\",StringComparison.OrdinalIgnoreCase))return "Esa carpeta se sincroniza con OneDrive y subiría los programas y los videos a la nube. Elige otra.";}
    return null;}
  string Libre(){try{return (new DriveInfo(Path.GetPathRoot(raiz)).AvailableFreeSpace/1073741824.0).ToString("0")+" GB libres";}catch{return "";}}
  void Cambiar(){using(var f=new FolderBrowserDialog{Description="Elige dónde instalar Vistazo AI. Se crea una carpeta «Vistazo AI» adentro."}){try{f.SelectedPath=Path.GetPathRoot(raiz);}catch{}if(f.ShowDialog(this)!=DialogResult.OK)return;var p=f.SelectedPath;var no=Sirve(p);if(no!=null){MessageBox.Show(this,no,"Vistazo AI");return;}
      if(!EsVistazo(p)&&!string.Equals(Path.GetFileName(p.TrimEnd('\\','/')),"Vistazo AI",StringComparison.OrdinalIgnoreCase)){if(!Puedo(p)){MessageBox.Show(this,"No tengo permiso para escribir ahí. Elige otra carpeta.","Vistazo AI");return;}p=Path.Combine(p,"Vistazo AI");}
      raiz=p;ya=EsVistazo(raiz);Ir(ya?"hay":"inicio");}}
  /* ---- pantallas ---- */
  void Ir(string p){pant=p;var v=fondo;using(var s=Assembly.GetExecutingAssembly().GetManifestResourceStream(p+".jpg"))using(var im=Image.FromStream(s)){var b=new Bitmap(ClientSize.Width,ClientSize.Height);using(var g=Graphics.FromImage(b)){g.InterpolationMode=InterpolationMode.HighQualityBicubic;g.PixelOffsetMode=PixelOffsetMode.HighQuality;g.DrawImage(im,new Rectangle(0,0,b.Width,b.Height));}fondo=b;}if(v!=null)v.Dispose();
    int an=p=="listo"||p=="alDia"?250:p=="error"?230:210;bPri=p=="instalando"||p=="actualizando"?Rectangle.Empty:R(860-65-an,560-28-33-58,an,58);bCam=p=="inicio"?R(675,335,112,44):Rectangle.Empty;foco=0;
    AccessibleName=p=="listo"||p=="alDia"?"Vistazo AI quedó listo. Enter para abrirlo.":p=="error"?"No se pudo terminar: "+error:p=="inicio"?"Instalar Vistazo AI en "+raiz+". Enter para instalar.":p=="hay"?"Actualizar Vistazo AI. Enter para actualizar.":Text;Invalidate();}
  void Texto(Graphics g,string t,float x,float y,float w,float h,float tam,FontStyle e,Color c,StringAlignment a=StringAlignment.Near,bool corta=false){using(var f=new Font(letra,tam*k,e,GraphicsUnit.Pixel))using(var b=new SolidBrush(c))using(var s=new StringFormat{Alignment=a,LineAlignment=corta?StringAlignment.Center:StringAlignment.Near,Trimming=corta?StringTrimming.EllipsisPath:StringTrimming.EllipsisWord}){if(corta)s.FormatFlags=StringFormatFlags.NoWrap;g.DrawString(t,f,b,new RectangleF(x*k,y*k,w*k,h*k),s);}}
  protected override void OnPaint(PaintEventArgs e){var g=e.Graphics;g.DrawImageUnscaled(fondo,0,0);g.SmoothingMode=SmoothingMode.AntiAlias;g.TextRenderingHint=TextRenderingHint.AntiAliasGridFit;
    var claro=Color.FromArgb(241,239,235);var gris=Color.FromArgb(150,151,157);
    foreach(var i in new[]{0,1}){var r=Ctl(i);bool so=r.Contains(raton);if(so)using(var p=Redondo(r,X(9)))using(var b=new SolidBrush(i==1?Color.FromArgb(218,50,42):Color.FromArgb(60,255,255,255)))g.FillPath(b,p);using(var l=new Pen(Color.FromArgb(so?255:200,claro),Math.Max(1.4f,1.5f*k))){float cx=r.X+r.Width/2f,cy=r.Y+r.Height/2f,z=5*k;if(i==0)g.DrawLine(l,cx-z,cy,cx+z,cy);else{g.DrawLine(l,cx-z,cy-z,cx+z,cy+z);g.DrawLine(l,cx+z,cy-z,cx-z,cy+z);}}}
    if(pant=="inicio"||pant=="hay"){Texto(g,raiz,82,327,pant=="inicio"?420:560,60,17,FontStyle.Regular,claro,StringAlignment.Near,true);Texto(g,Libre(),pant=="inicio"?520:620,327,pant=="inicio"?140:155,60,14.5f,FontStyle.Regular,gris,StringAlignment.Far,true);}
    if(pant=="error")Texto(g,error,65,324,730,80,17,FontStyle.Regular,Color.FromArgb(214,213,216));
    if(pant=="instalando"||pant=="actualizando")Avance(g,claro,gris);
    foreach(var x in new[]{bPri,bCam})if(!x.IsEmpty){using(var p=Redondo(x,x==bPri?x.Height/2f:X(12))){if(x.Contains(raton))using(var b=new SolidBrush(x==bPri?Color.FromArgb(26,0,0,0):Color.FromArgb(28,255,255,255)))g.FillPath(b,p);}
      if(foco==(x==bPri?1:2)){var y=x;y.Inflate(X(4),X(4));using(var p=Redondo(y,x==bPri?y.Height/2f:X(15)))using(var l=new Pen(Color.FromArgb(235,70,60),2*k))g.DrawPath(l,p);}}}
  void Avance(Graphics g,Color claro,Color gris){int n=(int)Math.Min(100,Math.Round(ve));Texto(g,n+" %",595,178,200,50,32,FontStyle.Bold,claro,StringAlignment.Far);
    var r=new RectangleF(64*k,244*k,732*k,10*k);using(var p=Redondo(r,5*k))using(var b=new SolidBrush(Color.FromArgb(40,42,47)))g.FillPath(b,p);var q=r;q.Width=Math.Max(r.Height,(float)(r.Width*Math.Min(100,ve)/100));using(var p=Redondo(q,5*k))using(var b=new LinearGradientBrush(new RectangleF(r.X-1,r.Y,r.Width+2,r.Height),Color.FromArgb(168,22,30),Color.FromArgb(255,84,70),0f))g.FillPath(b,p);
    for(int i=0;i<PASOS.Length;i++){float y=284+i*44;bool he=i<paso,va=i==paso;var c=new RectangleF(65*k,y*k,26*k,26*k);
      if(he){using(var b=new SolidBrush(Color.FromArgb(31,107,69)))g.FillEllipse(b,c);using(var l=new Pen(Color.White,2.2f*k){StartCap=LineCap.Round,EndCap=LineCap.Round,LineJoin=LineJoin.Round})g.DrawLines(l,new[]{new PointF(c.X+7.5f*k,c.Y+13.4f*k),new PointF(c.X+11.4f*k,c.Y+17.2f*k),new PointF(c.X+18.6f*k,c.Y+9.2f*k)});}
      else{using(var l=new Pen(Color.FromArgb(58,60,66),2.4f*k))g.DrawEllipse(l,c.X+k*1.5f,c.Y+k*1.5f,c.Width-3*k,c.Height-3*k);if(va)using(var l=new Pen(Color.FromArgb(238,62,52),2.6f*k){StartCap=LineCap.Round,EndCap=LineCap.Round})g.DrawArc(l,c.X+k*1.5f,c.Y+k*1.5f,c.Width-3*k,c.Height-3*k,cuadro*6%360,100);}
      Texto(g,PASOS[i],106,y+1,600,30,17,va?FontStyle.Bold:FontStyle.Regular,he?Color.FromArgb(190,190,194):va?claro:Color.FromArgb(118,119,126));}}
  Rectangle Ctl(int i){return R(i==0?776:816,10,34,30);}
  /* ---- ratón y teclado ---- */
  protected override void OnMouseMove(MouseEventArgs e){raton=e.Location;Cursor=bPri.Contains(raton)||bCam.Contains(raton)?Cursors.Hand:Cursors.Default;Invalidate(R(760,0,100,50));if(!bPri.IsEmpty)Invalidate(bPri);if(!bCam.IsEmpty)Invalidate(bCam);}
  protected override void OnMouseLeave(EventArgs e){raton=new Point(-1,-1);Invalidate();}
  protected override void OnMouseDown(MouseEventArgs e){if(e.Button!=MouseButtons.Left||!WIN)return;if(e.Y<X(150)&&!Ctl(0).Contains(e.Location)&&!Ctl(1).Contains(e.Location)){ReleaseCapture();SendMessage(Handle,0xA1,2,0);}}
  protected override void OnMouseClick(MouseEventArgs e){if(e.Button!=MouseButtons.Left)return;if(Ctl(0).Contains(e.Location))WindowState=FormWindowState.Minimized;else if(Ctl(1).Contains(e.Location))Close();else if(bCam.Contains(e.Location))Cambiar();else if(bPri.Contains(e.Location))Principal();}
  protected override bool ProcessCmdKey(ref Message m,Keys t){if(t==Keys.Tab||t==(Keys.Tab|Keys.Shift)){foco=bCam.IsEmpty?1:foco==1?2:1;Invalidate();return true;}if(t==Keys.Enter||t==Keys.Space){if(foco==2&&!bCam.IsEmpty)Cambiar();else if(!bPri.IsEmpty)Principal();return true;}if(t==Keys.Escape){Close();return true;}return base.ProcessCmdKey(ref m,t);}
  protected override void OnFormClosing(FormClosingEventArgs e){if(trabajando&&e.CloseReason==CloseReason.UserClosing){e.Cancel=true;MessageBox.Show(this,"Falta poco. Espera a que termine para no dejar la instalación a medias.","Vistazo AI");}base.OnFormClosing(e);}
  void Principal(){if(pant=="listo"||pant=="alDia"){Abrir();return;}if(trabajando)return;
    if(!ya)try{if(WIN&&new DriveInfo(Path.GetPathRoot(raiz)).AvailableFreeSpace<5L*1073741824&&MessageBox.Show(this,"Hay menos de 5 GB libres en ese disco y puede no alcanzar. ¿Instalar igual?","Vistazo AI",MessageBoxButtons.YesNo)!=DialogResult.Yes)return;}catch{}
    Programa.Avisar("ABIERTO");trabajando=true;paso=0;meta=2;ve=0;error="";Ir(ya?"actualizando":"instalando");new Thread(Trabajo){IsBackground=true}.Start();}
  void Abrir(){try{var a=Path.Combine(Path.Combine(raiz,"programa"),"abrir.vbs");if(WIN)Process.Start(new ProcessStartInfo(Path.Combine(Environment.SystemDirectory,"wscript.exe"),"\""+a+"\""){UseShellExecute=false,WorkingDirectory=Path.GetDirectoryName(a)});}catch(Exception x){MessageBox.Show(this,"No pude abrirlo: "+x.Message+"\nÁbrelo desde el ícono del Escritorio.","Vistazo AI");}Close();}
  /* ---- trabajo ---- */
  void UI(MethodInvoker f){try{if(IsHandleCreated)BeginInvoke(f);}catch{}}
  void Trabajo(){string t=Path.Combine(Path.GetTempPath(),"vistazo-"+Guid.NewGuid().ToString("N").Substring(0,10)),mal=null;
    try{ServicePointManager.SecurityProtocol|=(SecurityProtocolType)3072;Directory.CreateDirectory(t);string z=Path.Combine(t,"v.zip"),ps=Programa.Local;if(ps==null){Bajar(z);
      ZipFile.ExtractToDirectory(z,t);foreach(var d in Directory.GetDirectories(t)){var c=Path.Combine(Path.Combine(d,"programa"),"instalar.ps1");if(File.Exists(c))ps=c;}if(ps==null)throw new Exception("La descarga vino incompleta. Prueba de nuevo.");}
      UI(()=>{meta=34;});mal=Correr(ps);
    }catch(WebException){mal="No pude bajar Vistazo. Revisa tu conexión a internet y prueba de nuevo.";}catch(Exception x){mal=x.Message;}
    finally{try{Directory.Delete(t,true);}catch{}}
    if(mal==null){UI(()=>{paso=PASOS.Length;meta=100;ve=Math.Max(ve,92);});Thread.Sleep(900);Programa.Avisar("LISTO\n"+raiz);UI(()=>{trabajando=false;Ir(ya?"alDia":"listo");});if(Programa.Local!=null){Thread.Sleep(1800);UI(Abrir);}}else{Programa.Avisar("ERROR\n"+mal);UI(()=>{trabajando=false;error=mal;Ir("error");});}}
  void Bajar(string z){var u=PRUEBA!=null?PRUEBA+"/v.zip":ZIP;var q=(HttpWebRequest)WebRequest.Create(u);q.UserAgent="Vistazo-Instalador";q.Timeout=30000;q.ReadWriteTimeout=60000;
    using(var r=q.GetResponse())using(var s=r.GetResponseStream())using(var f=File.Create(z)){var b=new byte[65536];long n=0,tot=r.ContentLength>0?r.ContentLength:3000000;int c;while((c=s.Read(b,0,b.Length))>0){f.Write(b,0,c);n+=c;double p=2+28.0*Math.Min(1.0,(double)n/tot);UI(()=>{meta=p;});}if(r.ContentLength>0&&n<r.ContentLength)throw new Exception("La descarga se cortó. Prueba de nuevo.");}}
  string Correr(string ps){string fallo=null;var i=new ProcessStartInfo{FileName=PRUEBA!=null?Environment.GetEnvironmentVariable("VISTAZO_PRUEBA_PS"):Path.Combine(Environment.SystemDirectory,@"WindowsPowerShell\v1.0\powershell.exe"),Arguments="-NoProfile -NonInteractive -ExecutionPolicy Bypass -File \""+ps+"\" -Destino \""+raiz.TrimEnd(new[]{'\\'})+"\" -SinAbrir",UseShellExecute=false,CreateNoWindow=true,RedirectStandardOutput=true,RedirectStandardError=true,StandardOutputEncoding=Encoding.UTF8};
    bool listo=false;var er=new StringBuilder();using(var p=new Process{StartInfo=i}){p.OutputDataReceived+=(o,e)=>{if(e.Data==null)return;var l=e.Data.Trim();var m=Regex.Match(l,"^([1-5]) de 5");if(m.Success){int n=int.Parse(m.Groups[1].Value);UI(()=>{paso=Math.Max(0,n-1);meta=new[]{36,42,82,90,96}[n-1];});}if(l.StartsWith("LISTO"))listo=true;if(l.StartsWith("No se pudo instalar:"))fallo=l.Substring(20).Trim();};
      p.ErrorDataReceived+=(o,e)=>{if(e.Data!=null&&er.Length<600)er.AppendLine(e.Data);};p.Start();p.BeginOutputReadLine();p.BeginErrorReadLine();p.WaitForExit();
      if(p.ExitCode==0&&listo)return null;return fallo??("El instalador se cortó. "+er.ToString().Trim());}}
}
