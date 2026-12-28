# Vistazo AI

Claude mira videos por vos. Pegás un link (YouTube, TikTok, Instagram, Pinterest, Vimeo, Skool, Whop y más) o un archivo, y Vistazo baja el video, saca cuadros, transcribe, reconoce sonidos y te arma un informe con tiempos. Todo queda guardado y ordenado en tu PC.

![Vistazo AI](docs/vistazo.png)

## Instalar

1. Tocá el botón verde **Code** y después **Download ZIP**.
2. Clic derecho sobre el archivo bajado > **Extraer todo**.
3. Entrá a la carpeta y abrí **Instalar Vistazo**.

Listo: queda un ícono en el Escritorio y en el menú Inicio, y la app se abre sola.

- **Si Windows dice «Windows protegió su PC»**: tocá **Más información** > **Ejecutar de todas formas**. Aparece porque el instalador no tiene una firma paga.
- **La primera vez** baja los programas que usa (unos 2 GB) y puede tardar un rato.
- **Al final te pide iniciar sesión en Claude**: se abre el navegador, entrás con tu cuenta y autorizás. Es una sola vez.

## Qué necesitás

- Windows 10 u 11 de 64 bits. No hace falta ser administrador.
- Una cuenta de Claude con un plan que incluya Claude Code. Los análisis usan tu plan.
- Unos 5 GB libres, más lo que pesen tus videos.

## Dónde queda cada cosa

El instalador elige el disco interno con más lugar y crea una sola carpeta:

```
Vistazo AI\
  app\          la aplicación
  programa\     lo que la hace andar
  Videos\       tus videos, análisis, carpetas y programas
  Análisis\     las fichas: qué enseña cada video, con su índice
```

Las reglas de las fichas están en `Análisis\CLAUDE.md`. Podés cambiarlas: Vistazo nunca pisa ese archivo.

## Usarlo

- **Desde la app:** pegá uno o varios links y tocá **Analizar**.
- **Desde Claude Code:** `/watch <link>`, o «mirate tal video» con el nombre de uno guardado. Vistazo tiene que estar abierto.
- **Compartir un análisis:** botón **Exportar** dentro del video. La otra persona usa **Importar**.
- **Cursos de Skool, Whop o Vimeo:** botón **Conseguir el link de un curso**. Usalo con cursos a los que tenés acceso.
- **YouTube dice que confirmes que no sos un robot:** en ⚙ está la solución paso a paso.

## Actualizar

Cuando hay una versión nueva aparece el botón **Actualizar** arriba a la derecha. Tus videos, carpetas y ajustes no se tocan. También podés bajar el ZIP de nuevo y abrir el instalador.

## Desinstalar

Borrá los íconos y la carpeta `Vistazo AI`. Ojo: ahí adentro están tus videos y análisis.

## Privacidad

- Los videos quedan en tu PC. A Claude se le mandan los cuadros, el texto y los datos públicos del video.
- Las claves y el archivo `cookies.txt` quedan solo en tu PC. No se los pases a nadie.
- La app solo se puede usar desde tu computadora: no queda abierta a internet ni a tu red.

## Créditos

Basado en [claude-video](https://github.com/bradautomates/claude-video) (MIT). Usa yt-dlp, ffmpeg, Deno, Whisper, sherpa-onnx, Poppler y rea-video, que se bajan de sus páginas oficiales. Ver `licencias`.

Vistazo AI es un proyecto independiente, no es un producto de Anthropic.
