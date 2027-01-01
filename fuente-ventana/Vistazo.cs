// Vistazo AI.exe: la ventana propia de Vistazo en Windows. Enciende el motor (servidor.mjs) y lo muestra con WebView2, el componente web que ya trae Windows.
// No abre ningún navegador. Si en esa PC no se puede, abre Vistazo de la forma anterior.
using System;using System.Collections.Generic;using System.Diagnostics;using System.Drawing;using System.Drawing.Drawing2D;using System.IO;using System.Net;using System.Reflection;using System.Runtime.InteropServices;
using System.Security.Cryptography;using System.Text;using System.Text.RegularExpressions;using System.Threading;using System.Threading.Tasks;using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;using Microsoft.Web.WebView2.WinForms;
[assembly:AssemblyTitle("Vistazo AI")][assembly:AssemblyProduct("Vistazo AI")][assembly:AssemblyVersion("1.0.0.0")]
[assembly:System.Runtime.Versioning.TargetFramework(".NETFramework,Version=v4.6.2")]
static class Vistazo{
  [DllImport("user32.dll")] static extern bool AllowSetForegroundWindow(int p);
  public static string Prog,Raiz,App="vistazo-ai";public static int Puerto=47615;public static EventWaitHandle Llamado;static Mutex unico;
  public static string F(params string[] p){return Path.Combine(p);}
  static string Clave(){using(var s=SHA256.Create())return BitConverter.ToString(s.ComputeHash(Encoding.UTF8.GetBytes(Raiz.ToLowerInvariant()))).Replace("-","").Substring(0,16);}
  public static void Log(string t){try{File.AppendAllText(F(Prog,"motor.log"),DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ss.fffZ")+" ventana "+t.Replace("\r"," ").Replace("\n"," ")+"\n");}catch{}}
  /* con un archivo «.diagnostico» al lado, anota cada paso y por qué se cortó la vez anterior */
  static bool diag;public static void Paso(string t){if(diag)Log("paso "+t);}
  static void Cortes(){try{using(var l=new EventLog("Application")){int n=l.Entries.Count,k=0;for(int i=n-1;i>=0&&i>n-600&&k<4;i--){var e=l.Entries[i];if((e.Source==".NET Runtime"||e.Source=="Application Error"||e.Source=="Windows Error Reporting")&&e.Message.Contains("Vistazo AI")){k++;Log("corte "+e.TimeGenerated.ToString("HH:mm:ss")+" "+e.Source+" "+(e.Message.Length>2500?e.Message.Substring(0,2500):e.Message));}}Log("cortes vistos "+k);}}catch(Exception e){Log("sin registro: "+e.Message);}}
  public static bool Quitando(){var q=F(Prog,".quitando");return File.Exists(q)&&(DateTime.UtcNow-File.GetLastWriteTimeUtc(q)).TotalMinutes<5;}
  /* qué motor contesta en ese puerto: -1 ninguno, o cuántas ventanas tiene abiertas */
  public static int Ping(int p){try{var r=(HttpWebRequest)WebRequest.Create("http://127.0.0.1:"+p+"/api/ping");r.Proxy=null;r.Timeout=1500;using(var x=r.GetResponse())using(var s=new StreamReader(x.GetResponseStream())){var t=s.ReadToEnd();if(!t.Contains("\"app\":\""+App+"\""))return -1;var m=Regex.Match(t,"\"ventanas\":(\\d+)");return m.Success?int.Parse(m.Groups[1].Value):0;}}catch{return -1;}}
  /* solo les habla a los puertos que están en uso: a uno cerrado, Windows tarda más de un segundo en contestar */
  static HashSet<int> EnUso(){var h=new HashSet<int>();try{foreach(var x in System.Net.NetworkInformation.IPGlobalProperties.GetIPGlobalProperties().GetActiveTcpListeners())h.Add(x.Port);}catch{for(int p=Puerto;p<=Puerto+5;p++)h.Add(p);}return h;}
  public static int Buscar(out int ventanas){var uso=EnUso();for(int p=Puerto;p<=Puerto+5;p++){if(!uso.Contains(p))continue;int v=Ping(p);if(v>=0){ventanas=v;return p;}}ventanas=0;return 0;}
  public static string WebView(){try{return CoreWebView2Environment.GetAvailableBrowserVersionString();}catch{return null;}}
  /* la forma anterior: el motor busca un navegador instalado */
  public static void Anterior(){try{var i=new ProcessStartInfo("cmd.exe","/d /c \"\""+F(Prog,"arrancar.cmd")+"\"\""){UseShellExecute=false,CreateNoWindow=true,WorkingDirectory=Prog};i.EnvironmentVariables.Remove("VISTAZO_PROPIA");Process.Start(i);}catch(Exception e){Log(e.Message);}}
  public static void Soltar(){try{unico.ReleaseMutex();}catch{}try{unico.Close();}catch{}}
  [STAThread] static int Main(string[] a){
    Prog=Path.GetDirectoryName(Assembly.GetExecutingAssembly().Location);Raiz=Path.GetDirectoryName(Prog);
    if(a.Length>0&&a[0]=="--prueba")return WebView()==null?3:0;
    diag=File.Exists(F(Prog,".diagnostico"));AppDomain.CurrentDomain.UnhandledException+=delegate(object o,UnhandledExceptionEventArgs e){Log("se cortó: "+e.ExceptionObject);};
    if(diag){Log("arranca "+Environment.OSVersion+" CLR "+Environment.Version+" 64 "+Environment.Is64BitProcess);Cortes();}
    if(Quitando())return 0;
    try{var t=File.ReadAllText(F(Prog,"servidor.mjs"));var m=Regex.Match(t,@"VISTAZO_PUERTO\|\|(\d+)");if(m.Success)Puerto=int.Parse(m.Groups[1].Value);m=Regex.Match(t,@"APP='([\w-]+)'");if(m.Success)App=m.Groups[1].Value;}catch{}
    bool primera;unico=new Mutex(true,"VistazoAI-ventana-"+Clave(),out primera);Llamado=new EventWaitHandle(false,EventResetMode.AutoReset,"VistazoAI-llamado-"+Clave());
    if(!primera){AllowSetForegroundWindow(-1);Llamado.Set();return 0;}
    Application.EnableVisualStyles();Application.SetCompatibleTextRenderingDefault(false);
    if(!File.Exists(F(Raiz,"Videos","tools","deno","deno.exe"))){MessageBox.Show("Falta una parte de Vistazo. Vuelve a abrir el instalador.","Vistazo AI",MessageBoxButtons.OK,MessageBoxIcon.Warning);return 1;}
    int v;if(Buscar(out v)>0&&v>0){Anterior();return 0;} // quedó abierta una ventana de la versión anterior: va a esa, para no tener dos
    Application.ThreadException+=delegate(object o,ThreadExceptionEventArgs e){Log(e.Exception.ToString());};
    Paso("crea");var w=new Ventana();Paso("creada");Application.Run(w);Paso("termina");return 0;}
}
/* «vistazo» con el ojo y el play, dibujado cuadro por cuadro. Son las mismas curvas y los mismos tiempos que la animación de la página (ojo_parpadeo.py y ojo.js),
   para que se puedan relevar sin que se note. Aquí no la frena lo que esté cargando la página */
class Logo{
  const float CX=2840.6f,CY=-342.6f,RO=354.6f;static readonly Color HUESO=Color.FromArgb(241,239,236),ROJO=Color.FromArgb(236,59,49);
  static readonly double[] PARP={350,4200,6850};static readonly double[,] MIRA={{1050,340,-278,130},{2230,270,70,48},{4430,120,0,0},{5650,360,-200,30},{7080,120,0,0}};
  const string LETRAS="M181.4 0 -1.2 -527H160.1L280.6 -118.7L400.7 -527H561.6L379 0ZM561.4 0V-527H709V0ZM635.4 -576.4Q594.4 -576.4 569.4 -600.9Q544.4 -625.4 544.4 -664.7Q544.4 -704.7 570.6 -730Q596.8 -755.4 636 -755.4Q673.3 -755.4 700 -730.9Q726.7 -706.4 726.7 -665.4Q726.7 -625.4 701.2 -600.9Q675.7 -576.4 635.4 -576.4ZM972.7 7.4Q934.7 7.4 895.8 -1Q856.9 -9.4 823.4 -29.1Q789.8 -48.8 766.8 -82.9Q743.8 -117 736.4 -168.2H885.6Q891.6 -150.7 905.9 -138.6Q920.2 -126.5 939.9 -120.5Q959.6 -114.6 980.1 -114.6Q993.4 -114.6 1006.6 -116.6Q1019.8 -118.6 1030.8 -124Q1041.8 -129.5 1048.1 -138.4Q1054.5 -147.2 1054.5 -160.6Q1054.5 -175.2 1045.9 -183.4Q1037.2 -191.7 1022.2 -196.8Q1007.2 -201.9 987 -205.9Q966.5 -211.2 944.7 -215Q922.8 -218.8 901.7 -223.8Q863.6 -233.1 829.2 -249.6Q794.8 -266.1 773.3 -296.3Q751.7 -326.5 751.7 -376.6Q751.7 -420.3 770.3 -450.9Q788.8 -481.4 820.2 -500.2Q851.6 -519.1 890.2 -527.7Q928.7 -536.4 968 -536.4Q1022.7 -536.4 1069 -518.9Q1115.2 -501.4 1146 -464.1Q1176.7 -426.8 1183.8 -367.2H1042.2Q1038.6 -388.7 1016.8 -401.6Q995 -414.5 962.6 -414.5Q950.7 -414.5 938.5 -412.3Q926.3 -410.2 916.1 -405.6Q906 -401 899.7 -392.9Q893.5 -384.9 893.5 -373.1Q893.5 -363.4 899.2 -354.8Q905 -346.3 916.8 -340.3Q928.6 -334.4 945.4 -330.4Q977 -323.4 1010.8 -317Q1044.7 -310.5 1072.8 -303.2Q1105.4 -295.2 1134.1 -279.9Q1162.7 -264.6 1180.7 -236.9Q1198.7 -209.2 1198.7 -163.3Q1198.7 -113.6 1178.5 -80.5Q1158.3 -47.4 1124.9 -28.4Q1091.5 -9.4 1051.6 -1Q1011.8 7.4 972.7 7.4ZM1457.8 0Q1391 0 1348 -16Q1305 -31.9 1284.1 -70.3Q1263.2 -108.6 1263.2 -176.8V-395.6H1186V-527H1263.2V-666.3H1410.8V-527H1521.8V-395.6H1410.8V-198Q1410.8 -167.8 1421.4 -150Q1432.1 -132.1 1472.4 -132.1H1516.8V0ZM1706.4 7.4Q1669.7 7.4 1636.5 -2.5Q1603.4 -12.3 1577.5 -32.2Q1551.7 -52 1536.6 -81.8Q1521.4 -111.7 1521.4 -152Q1521.4 -207.2 1544 -240.3Q1566.6 -273.3 1605.2 -290Q1643.7 -306.6 1693.3 -312.2Q1742.9 -317.8 1796.5 -317.8H1862.4Q1862.4 -345.2 1852.3 -365.9Q1842.2 -386.7 1822 -398.7Q1801.8 -410.8 1770.8 -410.8Q1750.2 -410.8 1732 -405.4Q1713.8 -400.1 1701.6 -390.2Q1689.3 -380.2 1685.4 -365H1536.6Q1542.9 -409.9 1564.8 -442.2Q1586.6 -474.5 1619.9 -495.1Q1653.1 -515.6 1693.2 -525.7Q1733.4 -535.7 1776.2 -535.7Q1853.6 -535.7 1903.6 -506.6Q1953.7 -477.4 1978.5 -421.3Q2003.2 -365.1 2003.2 -283.6V0H1869.6L1868 -68.4Q1843.3 -32.2 1811.3 -16.2Q1779.3 -0.2 1750.9 3.6Q1722.4 7.4 1706.4 7.4ZM1741.6 -108.4Q1774.6 -108.4 1802.2 -122.2Q1829.9 -136 1846.8 -159.2Q1863.8 -182.3 1863.8 -210V-221H1750.1Q1736.2 -221 1721.3 -218.7Q1706.4 -216.3 1694.4 -210.5Q1682.4 -204.7 1675 -194Q1667.6 -183.3 1667.6 -165.5Q1667.6 -146.4 1677.7 -133.9Q1687.7 -121.3 1704.7 -114.9Q1721.7 -108.4 1741.6 -108.4ZM2036.4 0V-109.7L2288.8 -395.6H2036.4V-527H2478.8V-417.9L2225.4 -131.4H2478.8V0Z",PLAY="M12.00 15.60Q12.00 6.00 23.46 12.15L84.31 44.80Q94.00 50.00 84.31 55.20L23.46 87.85Q12.00 94.00 12.00 84.40L12.00 78.00Q12.00 74.00 15.47 72.02L48.79 52.98Q54.00 50.00 48.79 47.02L15.47 27.98Q12.00 26.00 12.00 22.00ZM12.00 39.10Q12.00 34.10 16.49 36.30L40.01 47.80Q44.50 50.00 40.01 52.20L16.49 63.70Q12.00 65.90 12.00 60.90Z";static readonly string[] PUP={"hexagono","M0.935 0.389Q0.935 0.540 0.804 0.616L0.131 1.004Q0.000 1.080 -0.131 1.004L-0.804 0.616Q-0.935 0.540 -0.935 0.389L-0.935 -0.389Q-0.935 -0.540 -0.804 -0.616L-0.131 -1.004Q-0.000 -1.080 0.131 -1.004L0.804 -0.616Q0.935 -0.540 0.935 -0.389Z","gato","M0 -1.25C.5 -.6 .5 .6 0 1.25C-.5 .6 -.5 -.6 0 -1.25Z","cabra","M-1.15 0C-1.15 -.34 -.96 -.44 -.66 -.44H.66C.96 -.44 1.15 -.34 1.15 0C1.15 .34 .96 .44 .66 .44H-.66C-.96 .44 -1.15 .34 -1.15 0Z","destello","M0 -1.3C.13 -.38 .38 -.13 1.3 0C.38 .13 .13 .38 0 1.3C-.13 .38 -.38 .13 -1.3 0C-.38 -.13 -.13 -.38 0 -1.3Z","estrella","M-0.055 -1.083Q0.000 -1.200 0.055 -1.083L0.286 -0.586Q0.341 -0.469 0.469 -0.453L1.013 -0.387Q1.141 -0.371 1.047 -0.283L0.646 0.091Q0.552 0.179 0.576 0.306L0.681 0.844Q0.705 0.971 0.592 0.908L0.113 0.643Q0.000 0.580 -0.113 0.643L-0.592 0.908Q-0.705 0.971 -0.681 0.844L-0.576 0.306Q-0.552 0.179 -0.646 0.091L-1.047 -0.283Q-1.141 -0.371 -1.013 -0.387L-0.469 -0.453Q-0.341 -0.469 -0.286 -0.586Z","corazon","M0 1.02C-.5 .62 -1.12 .2 -1.12 -.36C-1.12 -.76 -.82 -1 -.52 -1C-.28 -1 -.1 -.86 0 -.66C.1 -.86 .28 -1 .52 -1C.82 -1 1.12 -.76 1.12 -.36C1.12 .2 .5 .62 0 1.02Z","play","M-0.800 -0.693Q-0.800 -1.050 -0.474 -0.872L0.794 -0.179Q1.120 0.000 0.794 0.179L-0.474 0.872Q-0.800 1.050 -0.800 0.693Z","cuadrado","M-0.920 -0.552Q-0.920 -0.920 -0.552 -0.920L0.552 -0.920Q0.920 -0.920 0.920 -0.552L0.920 0.552Q0.920 0.920 0.552 0.920L-0.552 0.920Q-0.920 0.920 -0.920 0.552Z","rombo","M1.061 -0.159Q1.220 0.000 1.061 0.159L0.159 1.061Q0.000 1.220 -0.159 1.061L-1.061 0.159Q-1.220 0.000 -1.061 -0.159L-0.159 -1.061Q-0.000 -1.220 0.159 -1.061Z","luna","M.42 -1C-.36 -1.06 -1 -.6 -1 .06C-1 .7 -.42 1.1 .14 1.04C.56 1 .88 .76 1.02 .44C.3 .66 -.3 .26 -.3 -.3C-.3 -.62 -.02 -.9 .42 -1Z"};
  readonly GraphicsPath letras=Camino(LETRAS,FillMode.Winding),play=new GraphicsPath(FillMode.Alternate),pup;readonly Color color;readonly float p,r,x0,y0,ky,ox,oy;
  /* el ojo de cada persona: color|forma|apertura|tamaño. La página lo deja guardado */
  public Logo(string ojo){string forma="circulo";float abre=76,tam=100;color=Color.Empty;try{var a=(ojo??"").Split(new[]{'|'});if(a.Length==4){if(Regex.IsMatch(a[0],"^#[0-9a-f]{6}$"))color=ColorTranslator.FromHtml(a[0]);forma=a[1];abre=Math.Max(26,Math.Min(100,int.Parse(a[2])));tam=Math.Max(50,Math.Min(150,int.Parse(a[3])));}}catch{}
    float t=tam/100f,m;p=abre==76?-527:12-abre*7.092f;r=(forma=="circulo"?131.2f:118f)*t;m=RO-131.2f*t;x0=124.1f;y0=Math.Max(-35.5f,p+62*t-CY);ky=Math.Min(1f,(m*.86f-y0)/165f);
    pup=new GraphicsPath(FillMode.Alternate);if(forma=="anillo"){pup.AddEllipse(-1,-1,2,2);pup.AddEllipse(-.52f,-.52f,1.04f,1.04f);}else{string d=null;for(int i=0;i<PUP.Length;i+=2)if(PUP[i]==forma)d=PUP[i+1];if(d==null)pup.AddEllipse(-1,-1,2,2);else pup.AddPath(Camino(d,FillMode.Alternate),false);}
    using(var q=Camino(PLAY,FillMode.Alternate))using(var x=new Matrix(6.5f,0,0,6.5f,3172,-587)){play.AddPath(q,false);play.Transform(x);}
    using(var q=(GraphicsPath)play.Clone()){q.Flatten(null,1f);var b=q.GetBounds();ox=b.X+b.Width*.45f;oy=b.Y+b.Height*.78f;}}
  static GraphicsPath Camino(string d,FillMode f){var g=new GraphicsPath(f);var m=Regex.Matches(d,@"[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)");int i=0;char c='M';float x=0,y=0;Func<float> n=()=>float.Parse(m[i++].Value,System.Globalization.CultureInfo.InvariantCulture);
    while(i<m.Count){if(char.IsLetter(m[i].Value[0])){c=m[i++].Value[0];if(c=='Z'){g.CloseFigure();continue;}}
      if(c=='M'){x=n();y=n();g.StartFigure();c='L';}else if(c=='L'||c=='H'||c=='V'){float a=c=='V'?x:n(),b=c=='H'?y:n();g.AddLine(x,y,a,b);x=a;y=b;}
      else if(c=='C'){float a=n(),b=n(),e=n(),h=n(),u=n(),v=n();g.AddBezier(x,y,a,b,e,h,u,v);x=u;y=v;}
      else if(c=='Q'){float a=n(),b=n(),u=n(),v=n();g.AddBezier(x,y,x+(a-x)*2/3,y+(b-y)*2/3,u+(a-u)*2/3,v+(b-v)*2/3,u,v);x=u;y=v;}else break;}return g;}
  static double Curva(double a,double b,double c,double d,double x){if(x<=0)return 0;if(x>=1)return 1;double lo=0,hi=1,t=x;for(int i=0;i<22;i++){double v=3*(1-t)*(1-t)*t*a+3*(1-t)*t*t*c+t*t*t;if(v<x)lo=t;else hi=t;t=(lo+hi)/2;}return 3*(1-t)*(1-t)*t*b+3*(1-t)*t*t*d+t*t*t;}
  static double Mix(double a,double b,double k){return a+(b-a)*Math.Max(0,Math.Min(1,k));}
  static double[] Boing(int q){double u=q/30.0*.95;if(q<=0||q>=30)return new double[]{0,0,1,1};double f=Math.Exp(-4.6*u),w=2*Math.PI*3.1*u;return new double[]{-265*f*Math.Sin(w),-9*f*Math.Sin(w*.72),1-.17*f*Math.Sin(w+.5),1+.24*f*Math.Sin(w+.5)-.115*f*(1-Math.Min(1,u*12))};}
  /* ms: en qué momento de la vuelta de 8 segundos está */
  public void Pintar(Graphics g,RectangleF en,double ms,Color fondo){var antes=g.Save();g.SmoothingMode=SmoothingMode.AntiAlias;g.PixelOffsetMode=PixelOffsetMode.HighQuality;float k=en.Width/3800f;g.TranslateTransform(en.X+3*k,en.Y+757*k);g.ScaleTransform(k,k);ms%=8000;
    double cie=0;bool arco=false;foreach(var b in PARP){double u=ms-b;if(u>0&&u<230)cie=Curva(.4,0,.7,.8,u/230);else if(u>=230&&u<=300)cie=1;else if(u>300&&u<740)cie=1-Curva(.35,.05,.3,1,(u-300)/440);if(u>=207&&u<=356)arco=true;}
    double px=0,py=0,ax=0,ay=0,t0=0;for(int i=0;i<=MIRA.GetLength(0);i++){bool fin=i==MIRA.GetLength(0);double b=fin?8000:MIRA[i,0],bx=fin||i==0?0:ax*.965+4,by=fin||i==0?0:ay*.95+3;if(ms<=b){double z=b>t0?(ms-t0)/(b-t0):1;px=Mix(ax,bx,z);py=Mix(ay,by,z);break;}double e=b+MIRA[i,1];if(ms<=e){double z=Curva(.45,.05,.25,1,(ms-b)/MIRA[i,1]);px=Mix(bx,MIRA[i,2],z);py=Mix(by,MIRA[i,3],z);break;}ax=MIRA[i,2];ay=MIRA[i,3];t0=e;}
    using(var h=new SolidBrush(HUESO))using(var n=new SolidBrush(fondo)){
      /* el ojo: el círculo, la pupila y encima el párpado, del color del fondo */
      using(var c=new GraphicsPath()){c.AddEllipse(CX-RO,CY-RO,RO*2,RO*2);g.FillPath(h,c);var s=g.Save();g.SetClip(c,CombineMode.Intersect);g.TranslateTransform(CX+x0+(float)px,CY+y0+(float)py*ky);g.ScaleTransform(r,r);using(var q=new SolidBrush(color.IsEmpty?fondo:color))g.FillPath(q,pup);g.Restore(s);}
      float y1=p+(-74-p),l1=y1-186,m1=y1+75,l=(float)Mix(p,l1,cie),m=(float)Mix(p,m1,cie);using(var q=new GraphicsPath()){q.AddBezier(2380,l,2560,m,3120,m,3300,l);q.AddLine(3300,l,3300,-760);q.AddLine(3300,-760,2380,-760);q.CloseFigure();g.FillPath(n,q);}
      if(arco)using(var z=new Pen(HUESO,92){StartCap=LineCap.Round,EndCap=LineCap.Round})g.DrawArc(z,CX-308.6f,CY-308.6f,617.2f,617.2f,22,136);
      g.FillPath(h,letras);}
    for(int i=0;i<3;i++){double b=1570+i*150,u=ms-b;if(u<=0||u>=800)continue;double al=u<240?u/240:u>700?1-(u-700)/100:1,tx,sx,sy;if(u<=700){tx=Mix(900,70,u/700);sx=sy=Mix(.62,1.02,u/700);}else{double z=(u-700)/100;tx=Mix(70,-60,z);sx=Mix(1.02,.9,z);sy=Mix(1.02,1.12,z);}
      var s=g.Save();g.TranslateTransform((float)(3849+tx),-300);g.ScaleTransform((float)sx,(float)sy);using(var z=new Pen(Color.FromArgb((int)(255*al),ROJO),56){StartCap=LineCap.Round,EndCap=LineCap.Round})g.DrawBezier(z,31,-200,31-82.7f,-66.7f,31-82.7f,66.7f,31,200);g.Restore(s);}
    double[] o={0,0,1,1};double v=(ms-2330)/(950.0/30);if(v>0&&v<30){int q=(int)v;var a=Boing(q);var b=Boing(q+1);for(int i=0;i<4;i++)o[i]=Mix(a[i],b[i],v-q);}
    g.TranslateTransform(ox,oy+(float)o[0]);g.RotateTransform((float)o[1]);g.ScaleTransform((float)o[2],(float)o[3]);g.TranslateTransform(-ox,-oy);using(var z=new SolidBrush(ROJO))g.FillPath(z,play);g.Restore(antes);}
}
/* lo que se ve mientras abre. Dibuja la ventana misma, así la animación va pareja aunque la página esté ocupada */
class Tapa:Panel{
  [DllImport("user32.dll")] static extern bool SystemParametersInfo(int a,int b,out int v,int c);
  static readonly Color FONDO=Color.FromArgb(11,12,14);readonly Logo logo;readonly bool quieto;System.Windows.Forms.Timer t=new System.Windows.Forms.Timer();DateTime t0=DateTime.UtcNow,ult;double peor;int cuadros;string nota="";
  public string Nota{get{return nota;}set{nota=value;Invalidate();}}
  /* la hora de arranque, para que la página siga la animación en el mismo punto */
  public long Desde{get{return (long)(t0-new DateTime(1970,1,1,0,0,0,DateTimeKind.Utc)).TotalMilliseconds;}}
  public Tapa(string ojo){DoubleBuffered=true;BackColor=FONDO;logo=new Logo(ojo);try{int v;if(SystemParametersInfo(0x1042,0,out v,0))quieto=v==0;}catch{}t.Interval=15;t.Tick+=delegate{if(quieto)return;var d=Donde();d.Inflate(d.Width*.35f,d.Height*.6f);Invalidate(Rectangle.Ceiling(d));};}
  public void Empezar(){t0=ult=DateTime.UtcNow;t.Start();Invalidate();}
  public void Parar(){if(!t.Enabled)return;t.Stop();Vistazo.Paso("animación: "+cuadros+" cuadros en "+(int)(DateTime.UtcNow-t0).TotalMilliseconds+" ms, la pausa más larga "+(int)peor+" ms");}
  RectangleF Donde(){float k;using(var g=CreateGraphics())k=g.DpiX/96f;float w=Math.Min(Width*.46f,470*k),h=w*830/3800;return new RectangleF((Width-w)/2,(Height-h)/2,w,h);}
  protected override void OnPaint(PaintEventArgs e){var a=DateTime.UtcNow;if(t.Enabled){cuadros++;peor=Math.Max(peor,(a-ult).TotalMilliseconds);ult=a;}var d=Donde();logo.Pintar(e.Graphics,d,quieto?0:(a-t0).TotalMilliseconds,FONDO);
    if(nota!=""){float k=e.Graphics.DpiX/96f;using(var f=new Font("Segoe UI",11F))TextRenderer.DrawText(e.Graphics,nota,f,new Rectangle(0,(int)(Height/2f+78*k),Width,(int)(60*k)),Color.FromArgb(165,168,174),TextFormatFlags.HorizontalCenter|TextFormatFlags.WordBreak);}}
}
class Ventana:Form{
  [DllImport("dwmapi.dll")] static extern int DwmSetWindowAttribute(IntPtr h,int a,ref int v,int n);
  [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
  const string INSTALADOR="https://go.microsoft.com/fwlink/p/?LinkId=2124703";
  Task<int> puerto;Tapa tapa;string ojo;int cubre;WebView2 web;Process motor;string origen="";bool cerrar,preguntando,completa,lista;int caidas;FormWindowState antes;string datos,lugar,guion;
  public Ventana(){puerto=Task.Run((Func<int>)Encender);Text="Vistazo AI";BackColor=Color.FromArgb(11,12,14);AutoScaleMode=AutoScaleMode.None;datos=Vistazo.F(Vistazo.Raiz,"Programa-ventana");lugar=Vistazo.F(datos,"ventana.txt");ojo=Vistazo.F(datos,"ojo.txt");string mio="";try{mio=File.ReadAllText(ojo);}catch{}tapa=new Tapa(mio){Dock=DockStyle.Fill};try{Directory.CreateDirectory(datos);}catch{}
    try{Icon=new Icon(Vistazo.F(Vistazo.Prog,"vistazo.ico"));}catch{}
    float k;using(var g=Graphics.FromHwnd(IntPtr.Zero))k=g.DpiX/96f;MinimumSize=new Size((int)(900*k),(int)(600*k));Ubicar(k);Controls.Add(tapa);
    Shown+=async delegate{Vistazo.Paso("visible");tapa.Empezar();try{await Abrir();}catch(Exception e){Falla(e);}};
    var h=new Thread(Escuchar){IsBackground=true};h.Start();}
  protected override void OnHandleCreated(EventArgs e){Vistazo.Paso("ventana");base.OnHandleCreated(e);try{int si=1,c=0x000E0C0B;if(DwmSetWindowAttribute(Handle,20,ref si,4)!=0)DwmSetWindowAttribute(Handle,19,ref si,4);DwmSetWindowAttribute(Handle,35,ref c,4);}catch{}}
  /* abre donde y como se cerró la última vez, si ese monitor sigue conectado */
  void Ubicar(float k){var w=Screen.PrimaryScreen.WorkingArea;StartPosition=FormStartPosition.Manual;int a=Math.Min(w.Width,(int)(1320*k)),b=Math.Min(w.Height,(int)(860*k));var r=new Rectangle(w.X+(w.Width-a)/2,w.Y+(w.Height-b)/2,a,b);bool max=false;
    try{var n=File.ReadAllText(lugar).Split(new[]{','});var q=new Rectangle(int.Parse(n[0]),int.Parse(n[1]),int.Parse(n[2]),int.Parse(n[3]));foreach(var s in Screen.AllScreens){var i=Rectangle.Intersect(s.WorkingArea,q);if(i.Width>200&&i.Height>200){r=q;max=n[4]=="1";break;}}}catch{}
    Bounds=r;if(max)WindowState=FormWindowState.Maximized;}
  void Recordar(){try{var r=WindowState==FormWindowState.Normal&&!completa?Bounds:RestoreBounds;File.WriteAllText(lugar,r.X+","+r.Y+","+r.Width+","+r.Height+","+(WindowState==FormWindowState.Maximized||completa&&antes==FormWindowState.Maximized?"1":"0"));}catch{}}
  void Escuchar(){while(true){Vistazo.Llamado.WaitOne();try{BeginInvoke((MethodInvoker)Llamaron);}catch{return;}}}
  async void Llamaron(){Adelante();try{if(lista&&File.Exists(Vistazo.F(Vistazo.Prog,".desinstalar"))){var q=await Haciendo();if(q=="")web.CoreWebView2.Reload();}}catch{}}
  void Adelante(){if(WindowState==FormWindowState.Minimized)WindowState=FormWindowState.Normal;Show();Activate();SetForegroundWindow(Handle);}
  async Task Abrir(){Vistazo.Paso("busca webview");Vistazo.Paso("webview "+Vistazo.WebView());
    if(Vistazo.WebView()==null){tapa.Nota="Preparando la ventana. Es una sola vez y tarda un minuto.";await Task.Run((Action)Preparar);tapa.Nota="";if(Vistazo.WebView()==null)throw new Exception("falta WebView2");}
    Vistazo.Paso("control");web=new WebView2{Dock=DockStyle.Fill,DefaultBackgroundColor=Color.FromArgb(11,12,14)};Controls.Add(web);tapa.BringToFront();
    var op=new CoreWebView2EnvironmentOptions("--disable-background-timer-throttling --disable-renderer-backgrounding --disable-backgrounding-occluded-windows --autoplay-policy=no-user-gesture-required","es");
    Vistazo.Paso("entorno");var en=await CoreWebView2Environment.CreateAsync(null,Vistazo.F(datos,"webview"),op);Vistazo.Paso("prepara");await web.EnsureCoreWebView2Async(en);Vistazo.Paso("listo");var c=web.CoreWebView2;var s=c.Settings;
    s.AreDevToolsEnabled=false;s.IsStatusBarEnabled=false;s.IsGeneralAutofillEnabled=false;s.IsPasswordAutosaveEnabled=false;s.IsSwipeNavigationEnabled=false;/* es nuestra propia página, en esta PC: revisarla en internet solo demoraba la primera vez */try{s.IsReputationCheckingRequired=false;}catch{}try{c.Profile.PreferredColorScheme=CoreWebView2PreferredColorScheme.Dark;}catch{}
    c.DocumentTitleChanged+=delegate{var t=c.DocumentTitle;Text=string.IsNullOrEmpty(t)||t.StartsWith("http")||t.StartsWith("127.")?"Vistazo AI":t;};
    /* la página avisa que tiene su propia entrada: la tapa sigue hasta que termine de cargar, y ahí se relevan en el mismo cuadro. Si no avisa, se saca enseguida */
    c.WebMessageReceived+=delegate(object o,CoreWebView2WebMessageReceivedEventArgs e){string t;try{if(!e.Source.StartsWith(origen))return;t=e.TryGetWebMessageAsString();}catch{return;}if(t=="entrada"){if(cubre==1)cubre=2;}else if(t=="lista")Destapar();else if(t.StartsWith("ojo:")&&t.Length<60)try{File.WriteAllText(ojo,t.Substring(4));}catch{}};
    c.ContentLoading+=async delegate{if(cubre>0)return;cubre=1;lista=true;Vistazo.Paso("página");if(guion!=null)try{c.RemoveScriptToExecuteOnDocumentCreated(guion);}catch{}await Task.Delay(1500);if(cubre==1)Destapar();else{await Task.Delay(60000);Destapar();}};
    c.NavigationCompleted+=delegate(object o,CoreWebView2NavigationCompletedEventArgs e){if(!e.IsSuccess)Destapar();};
    /* la ventana muestra solo Vistazo. Lo demás va al navegador de siempre */
    c.NavigationStarting+=delegate(object o,CoreWebView2NavigationStartingEventArgs e){if(!e.Uri.StartsWith(origen)&&!e.Uri.StartsWith("about:")){e.Cancel=true;Afuera(e.Uri);}};
    c.NewWindowRequested+=delegate(object o,CoreWebView2NewWindowRequestedEventArgs e){if(e.Uri.StartsWith("http")&&!e.Uri.StartsWith(origen)){e.Handled=true;Afuera(e.Uri);}};
    try{c.LaunchingExternalUriScheme+=delegate(object o,CoreWebView2LaunchingExternalUriSchemeEventArgs e){if(e.Uri.StartsWith("wispr-flow:")){e.Cancel=true;try{Process.Start(new ProcessStartInfo(e.Uri){UseShellExecute=true});}catch{}}};}catch{}
    c.PermissionRequested+=delegate(object o,CoreWebView2PermissionRequestedEventArgs e){bool mio=e.Uri.StartsWith(origen);if(mio&&(e.PermissionKind==CoreWebView2PermissionKind.Microphone||e.PermissionKind==CoreWebView2PermissionKind.ClipboardRead))e.State=CoreWebView2PermissionState.Allow;else if(!mio)e.State=CoreWebView2PermissionState.Deny;};
    c.ContainsFullScreenElementChanged+=delegate{Completa(c.ContainsFullScreenElement);};
    c.ProcessFailed+=delegate(object o,CoreWebView2ProcessFailedEventArgs e){Vistazo.Log("se cortó: "+e.ProcessFailedKind);if(e.ProcessFailedKind==CoreWebView2ProcessFailedKind.BrowserProcessExited)Renacer();else if(e.ProcessFailedKind==CoreWebView2ProcessFailedKind.RenderProcessExited&&++caidas<4)BeginInvoke((MethodInvoker)delegate{try{c.Reload();}catch{}});};
    c.WindowCloseRequested+=delegate{cerrar=true;Close();};
    Vistazo.Paso("espera motor");int p=await puerto;if(p==0)throw new Exception("el motor no contestó");origen="http://127.0.0.1:"+p+"/";string guion0=await c.AddScriptToExecuteOnDocumentCreatedAsync("window.__VZT0="+tapa.Desde+";");guion=guion0;c.Navigate(origen);Vistazo.Log("abierta "+p);}
  void Destapar(){if(!tapa.Visible)return;Vistazo.Paso("se ve");tapa.Visible=false;tapa.Parar();web.Focus();}
  void Afuera(string u){if(Regex.IsMatch(u,"^https?://"))try{Process.Start(new ProcessStartInfo(u){UseShellExecute=true});}catch{}}
  void Completa(bool si){if(si==completa)return;completa=si;if(si){antes=WindowState;WindowState=FormWindowState.Normal;FormBorderStyle=FormBorderStyle.None;WindowState=FormWindowState.Maximized;}else{FormBorderStyle=FormBorderStyle.Sizable;WindowState=antes;}}
  /* casi todas las PCs ya lo tienen. Si falta, lo instala Microsoft para este usuario, sin pedir permisos */
  void Preparar(){var f=Path.Combine(Path.GetTempPath(),"vistazo-webview2-"+Guid.NewGuid().ToString("N").Substring(0,8)+".exe");try{ServicePointManager.SecurityProtocol|=(SecurityProtocolType)3072;using(var w=new WebClient())w.DownloadFile(INSTALADOR,f);using(var p=Process.Start(new ProcessStartInfo(f,"/silent /install"){UseShellExecute=false}))p.WaitForExit(420000);}catch(Exception e){Vistazo.Log("webview2: "+e.Message);}finally{try{File.Delete(f);}catch{}}}
  /* ---- el motor ---- */
  void Lanzar(){var i=new ProcessStartInfo(Vistazo.F(Vistazo.Raiz,"Videos","tools","deno","deno.exe"),"run -A --no-config --no-lock \""+Vistazo.F(Vistazo.Prog,"servidor.mjs")+"\""){UseShellExecute=false,CreateNoWindow=true,WorkingDirectory=Vistazo.Prog};i.EnvironmentVariables["VISTAZO_PROPIA"]="1";i.EnvironmentVariables["DENO_NO_UPDATE_CHECK"]="1";
    motor=Process.Start(i);var m=motor;new Thread(()=>{try{m.WaitForExit();int c=m.ExitCode;/* 75: se actualizó y pide arrancar de nuevo */if(cerrar||Vistazo.Quitando())return;if(c==75||c!=0&&++caidas<4)Lanzar();}catch{}}){IsBackground=true}.Start();}
  int Encender(){int v,p=Vistazo.Buscar(out v);if(p>0)return p;Lanzar();for(var t=DateTime.UtcNow;(DateTime.UtcNow-t).TotalSeconds<60;){p=Vistazo.Buscar(out v);if(p>0)return p;Thread.Sleep(120);}return 0;}
  void Falla(Exception e){Vistazo.Log("no abrió, sigo de la forma anterior: "+e.Message);cerrar=true;try{if(motor!=null&&!motor.HasExited)motor.Kill();}catch{}Thread.Sleep(300);Vistazo.Soltar();Vistazo.Anterior();Close();}
  void Renacer(){cerrar=true;Recordar();Vistazo.Soltar();try{Process.Start(Assembly.GetExecutingAssembly().Location);}catch{}Close();}
  /* ---- cerrar ---- */
  async Task<string> Haciendo(){if(!lista)return "";try{var t=web.CoreWebView2.ExecuteScriptAsync("(window.__vzQue&&window.__vzQue())||''");if(await Task.WhenAny(t,Task.Delay(1500))!=t)return "";return t.Result.Trim(new[]{'"'});}catch{return "";}}
  protected override async void OnFormClosing(FormClosingEventArgs e){base.OnFormClosing(e);if(cerrar||e.CloseReason!=CloseReason.UserClosing){Recordar();return;}e.Cancel=true;if(preguntando)return;preguntando=true;
    try{var q=await Haciendo();if(q=="analizando"||q=="instalando"){if(MessageBox.Show(this,(q=="analizando"?"Vistazo está analizando un video.":"Vistazo está instalando sus programas.")+" Si lo cierras ahora, se corta.\n\n¿Cerrar igual?","Vistazo AI",MessageBoxButtons.YesNo,MessageBoxIcon.Warning,MessageBoxDefaultButton.Button2)!=DialogResult.Yes)return;}cerrar=true;Recordar();Close();}finally{preguntando=false;}}
}
