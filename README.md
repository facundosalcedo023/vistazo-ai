# Vistazo AI

**Claude mira videos por ti.** Pegas un link, un archivo, un tweet, un website, un Notion o un PDF. Vistazo lo baja, lo desarma cuadro por cuadro, transcribe lo que se dice, mide lo que suena y te arma un informe con tiempos. Todo queda guardado y ordenado en tu PC.

**[Ir a cómo instalarlo](#cómo-instalarlo)**

![Vistazo AI](docs/vistazo.png)

## ¿Qué problema resuelve?

Si le pegas un link de video a una inteligencia artificial, muchas veces solo lee el título o los subtítulos. Se pierde lo que se ve: los cortes, los gestos, los textos en pantalla, el ritmo, la música.

Vistazo prepara el video para que Claude sí pueda verlo:

1. **Baja** el video y sus datos.
2. **Saca cuadros** de las escenas y tiras de cuadros seguidos, para que se note el movimiento.
3. **Transcribe** lo que se dice, con el minuto exacto.
4. **Mide el sonido:** música, efectos, silencios y entonación. Claude no oye el audio: lo recibe por escrito.
5. **Escribe el informe**, y después le puedes hacer preguntas sobre ese video.

## Para qué se usa

### Estudiar referentes
Guarda los videos de creadores que te gustan y pide que te explique cómo están hechos: el gancho de los primeros segundos, el ritmo de los cortes, los planos, los textos, la música y la estructura. Pegando un canal o una lista de YouTube, eliges qué videos analizar.

*«¿Qué hace en los primeros 5 segundos para que no me vaya?»*

### Aprender un estilo para crear lo tuyo
Junta en una carpeta varios videos de un mismo estilo de animación, edición o guion. Después úsalos como referencia cuando armes tus propios videos con Claude.

*«Compara estos videos y dime qué tienen en común en la edición.»*

### Estudiar cursos y acumular conocimiento
Convierte clases, tutoriales y charlas en apuntes con tiempos. De cada video nuevo, Claude escribe una **ficha** con lo que enseña, y todas quedan en un índice. Con el tiempo tienes tu propia biblioteca de teoría para consultar.

*«¿En qué clase explicaban cómo poner el precio? Llevame al minuto.»*

### Leer PDF
Suma libros, guías y apuntes. Vistazo saca el texto, mira los gráficos y las imágenes, y responde citando la página. Quedan en las mismas carpetas que tus videos.

### Escuchar podcasts por ti
Pega el link de un episodio de Spotify y te queda transcripto, con su informe y los minutos que importan. Con el link del podcast completo, eliges qué episodios. Funciona con los que su autor también publica fuera de Spotify.

*«De los últimos 20 episodios, analiza los que hablen de precios.»*

### Saber si un video vale para ti
Completa tu **Perfil** y cada análisis te dice dos cosas por separado: **qué valor tiene para ti** (si te sirve, qué tan bueno es y qué tan original, comparado con otros del mismo tema) y **qué tanto se pegó** (cuánto superó a lo normal de su canal). El perfil queda en tu PC.

### Analizar websites y tweets
Pega el link de una página pública: Vistazo la captura entera, saca su texto y sus imágenes, y te cuenta qué dice, cómo está armada y por qué funciona. Con un tweet hace lo mismo; si tiene video, analiza el video. Hace falta tener Edge, Chrome o Brave (Windows ya trae Edge).

*«¿Cómo ordena las secciones esta landing para que la gente compre?»*

También lo analiza **por dentro**: experiencia y diseño, ideas para inspirarte, a dónde lleva cada enlace (y cuáles están rotos o escondidos), una revisión medida, colores y letras, movimiento, versión de celular, tecnología y cómo rearmarlo. Con **Copiar guía para rearmarlo** te llevas el método a Claude Code para hacer algo tuyo. No copia la marca, los textos, las imágenes ni el código del sitio.

### Guardar y entender un Notion
En Notion toca ••• > **Exportar** > **HTML**, con **Incluir subpáginas**, y arrastra el ZIP a Vistazo. Quedan todas sus páginas con el diseño original, para recorrerlas como en Notion, y un informe con el mapa, las bases de datos y cómo rearmarlo.

*«¿Cómo está armado el seguimiento de hábitos de esta plantilla?»*

### Analizar tus propios videos
Pásale un video antes de publicarlo y pídele una opinión sobre el gancho, el ritmo o la claridad.

### Trabajar en equipo
Exporta un video o una carpeta completa en un solo archivo. La otra persona lo arrastra a su Vistazo y ve todo el análisis, sin volver a hacerlo. Tu perfil, tus notas y tu chat no van, y a la otra persona Vistazo le calcula cuánto le sirve a ella.

## Todo lo que puedes hacer

| | |
|---|---|
| **De dónde** | YouTube, Shorts, TikTok, Instagram, Pinterest, Twitter, Vimeo, Skool, Whop, podcasts de Spotify, tweets, websites, Notion, archivos de tu PC y PDF |
| **Analizar** | Un video, varios juntos, un canal o una lista. También un tramo o momentos puntuales |
| **Nivel de detalle** | Desde solo la transcripción hasta el máximo de cuadros |
| **Elegir el modelo** | Automático según cada video, con Claude, ChatGPT o Gemini. O el modelo y el esfuerzo que prefieras: uno para los análisis y otro para las fichas |
| **Ver** | Cuadros clave, movimiento, cortes, ritmo y desarme toma por toma |
| **Preguntar** | Chat sobre cada video, con respuestas que citan el minuto |
| **Ordenar** | Carpetas y subcarpetas con colores, creador, buscador, y orden a tu gusto arrastrando |
| **Compartir** | Exportar e importar videos o carpetas completas |
| **Claude Code, Codex y Antigravity** | Comando `/watch` (en Codex, `$watch`) para pedirles que miren un video, nuevo o guardado |

### ¿Y si no uso Claude?
No hace falta. Al terminar de instalar, eliges la que ya usas en **Ajustes > Programas**:

| Cuál | Con tu cuenta mensual | Con clave de API |
|---|---|---|
| **Claude** | Tu plan de Claude (Pro o superior), con Claude Code | Claude Console |
| **ChatGPT** | Tu plan de ChatGPT, con Codex | OpenAI Platform |
| **Gemini** | Tu cuenta de Google, con Antigravity (en prueba) | Google AI Studio, también la gratuita |

`/watch` también funciona en **Codex** (se escribe `$watch`) y en **Antigravity**. Si los tienes instalados, se agrega solo al abrir Vistazo.

## Cómo instalarlo

Elige tu sistema: **[Windows 10 u 11](#windows-10-u-11)** · **[Mac](#mac-en-prueba)** · **[Linux](#linux-en-prueba)**. También puedes [pedírselo a Claude](#con-claude-en-cualquier-sistema).

### Windows 10 u 11

1. **Bájalo:** [toca aquí para descargar Vistazo](https://github.com/facundosalcedo023/vistazo-ai/archive/refs/heads/main.zip). También puedes tocar el botón verde **Code** y después **Download ZIP**.
2. **Descomprímelo:** ve a Descargas, clic derecho sobre el archivo > **Extraer todo** > **Extraer**.
3. **Abre el instalador:** entra a la carpeta y haz doble clic en **Instalar Vistazo**.
4. **Si Windows dice «Windows protegió su PC»:** toca **Más información** > **Ejecutar de todas formas**. Aparece porque el instalador no tiene una firma paga.
5. **Elige dónde instalarlo:** aparece el disco con más lugar. Para usar otro, toca **Cambiar**. Después toca **Instalar**.
6. **Espera:** Vistazo se abre solo y baja los programas que usa (unos 2 GB) en esa misma carpeta. Puede tardar un rato.
7. **Elige tu inteligencia artificial:** Claude, ChatGPT o Gemini. La pantalla aparece sola y te muestra los pasos para conectar tu cuenta o tu clave. Hace falta una para entrar, es una sola vez y después la puedes cambiar. Si ya usas Claude Code en esa PC, aparece conectado.
8. **Listo:** cuando diga **Todo listo**, toca **Entrar a Vistazo**. Te queda un ícono en el Escritorio.
9. **Para usar `/watch`:** abre una sesión nueva en Claude Code. Si no aparece, cierra Claude por completo y vuelve a abrirlo.

**Sin bajar el ZIP:** abre **PowerShell** desde el menú Inicio, pega esta línea y presiona Enter. Después sigue desde el paso 5.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://raw.githubusercontent.com/facundosalcedo023/vistazo-ai/main/instalar.ps1 | iex"
```

### Mac (en prueba)

Para macOS 12 o más nuevo, con chip Apple o Intel.

1. **Abre la Terminal:** presiona Cmd + Espacio, escribe `Terminal` y presiona Enter.
2. **Pega esta línea** y presiona Enter. No uses `sudo`:

   ```bash
   curl -fsSL https://raw.githubusercontent.com/facundosalcedo023/vistazo-ai/main/instalar.sh | bash
   ```

3. **Espera** a que diga **LISTO** y no cierres la Terminal antes.
4. **Espera:** Vistazo se abre solo y baja los programas que usa (unos 2 GB). Puede tardar un rato.
5. **Inicia sesión en Claude:** se abre el navegador, entras con tu cuenta y tocas **Autorizar**. Es una sola vez.
6. **Listo:** cuando diga **Todo listo**, toca **Entrar a Vistazo**. Te queda en el Escritorio y en la carpeta Aplicaciones de tu usuario.
7. **Para usar `/watch`:** abre una sesión nueva en Claude Code. Si no aparece, cierra Claude por completo y vuelve a abrirlo.

Conviene tener Chrome, Edge o Brave: así se abre en su propia ventana. Si no, se abre en tu navegador.

### Linux (en prueba)

Para Ubuntu, Fedora, Debian, Mint y otros de escritorio con glibc. Alpine no es compatible.

1. **Abre la Terminal:** en Ubuntu y Mint, Ctrl + Alt + T. En otros, búscala en el menú de aplicaciones.
2. **Pega esta línea** y presiona Enter. No uses `sudo`:

   ```bash
   curl -fsSL https://raw.githubusercontent.com/facundosalcedo023/vistazo-ai/main/instalar.sh | bash
   ```

   Si dice que no encuentra `curl` o `unzip`, instálalos y repite este paso. En Ubuntu, Debian y Mint: `sudo apt install curl unzip`. En Fedora: `sudo dnf install curl unzip`.
3. **Espera** a que diga **LISTO** y no cierres la Terminal antes.
4. **Espera:** Vistazo se abre solo y baja los programas que usa (unos 2 GB). Puede tardar un rato.
5. **Inicia sesión en Claude:** se abre el navegador, entras con tu cuenta y tocas **Autorizar**. Es una sola vez.
6. **Listo:** cuando diga **Todo listo**, toca **Entrar a Vistazo**. Te queda en el menú de aplicaciones.
7. **Para usar `/watch`:** abre una sesión nueva en Claude Code. Si no aparece, cierra Claude por completo y vuelve a abrirlo.

Conviene tener Chrome, Edge o Brave: así se abre en su propia ventana. Si no, se abre en tu navegador.

### Con Claude, en cualquier sistema

En la app de Claude, abre la pestaña **Code** y empieza una sesión **local**. También sirve Claude Code en la Terminal. Escribe:

> Instala Vistazo AI desde https://github.com/facundosalcedo023/vistazo-ai

Claude te pide permiso, lo instala y te guía. En un proyecto de Claude, primero instálalo así y después [conecta tu carpeta](#primeros-pasos).

## Qué necesitas

- Windows 10 u 11 de 64 bits, macOS 12 o más nuevo, o un Linux de escritorio como Ubuntu, Fedora, Debian o Mint. No hace falta ser administrador.
- **Una inteligencia artificial, la que ya uses:** Claude (Pro o un plan superior), ChatGPT o Gemini, con tu cuenta o con una clave de API. Los análisis usan esa cuenta.
- Unos 6 GB libres, más lo que pesen tus videos.

## Dónde queda cada cosa

Donde elijas al instalarlo. Si no eliges, en Windows va al disco interno con más lugar, y en Mac y Linux a tu carpeta personal. Los programas y los videos van juntos, en una sola carpeta:

```
Vistazo AI\
  app\          la aplicación
  programa\     lo que la hace funcionar
  Videos\       tus videos, análisis, carpetas y programas
  Análisis\     las fichas: qué enseña cada video, con su índice
```

Las reglas de las fichas están en `Análisis\CLAUDE.md`. Puedes cambiarlas: Vistazo nunca pisa ese archivo.

## Primeros pasos

1. Crea una carpeta, por ejemplo «Referentes».
2. Entra, pega el link de un video corto y toca **Analizar**.
3. Mientras tanto puedes seguir usando la app. Un video corto tarda unos minutos; uno largo, bastante más.
4. Cuando termine, lee el informe y hazle preguntas en el chat del video.

Más formas de usarlo:

- **Desde Claude Code:** `/watch <link>`, o «mírate tal video» con el nombre de uno guardado. Vistazo tiene que estar abierto. La primera vez en cada sesión, Claude lee la [guía completa de la app](programa/GUIA-VISTAZO.md), así que también puedes preguntarle cómo se hace algo o qué significa un error.
- **Desde un proyecto de Claude (en prueba):** en la configuración del proyecto agrega tu carpeta `Vistazo AI` y pega esto en las instrucciones, con tu ruta: «Para todo lo que sea videos o Vistazo AI, lee primero `C:\Vistazo AI\programa\GUIA-VISTAZO.md` y síguela. No abras las carpetas `config` ni `cuenta`».
- **Compartir un análisis:** botón **Exportar** dentro del video. La otra persona usa **Importar** o arrastra el archivo a la carpeta donde lo quiere.
- **Compartir una carpeta completa:** entra a la carpeta y toca **Exportar carpeta**. Van todos sus videos y subcarpetas en un solo archivo.
- **Cursos de Skool, Whop o Vimeo:** botón **Conseguir el link del curso**. Úsalo con cursos a los que tienes acceso.
- **Aparece una cuenta regresiva:** es normal. Vistazo deja una pausa entre un video de YouTube y el siguiente para que no te bloquee. Se cambia en Ajustes.
- **YouTube dice que confirmes que no eres un robot:** en Ajustes está la solución paso a paso.

## Formas de usar `/watch`

Se escribe en Claude Code, con Vistazo abierto. No hace falta memorizarlas: también lo entiende dicho con tus palabras.

| Escribes | Para qué sirve |
|---|---|
| `/watch` | Que Claude te cuente qué puedes hacer |
| `/watch <link>` | Entender un video sin verlo entero |
| `/watch <link> ¿qué herramienta usa?` | Buscar un dato puntual, con el minuto |
| `/watch <link> del 2:10 al 3:40` | Mirar solo una parte y gastar menos |
| `/watch <link de un website o un tweet>` | Entender qué dice, cómo está diseñado y a dónde lleva cada enlace |
| `/watch <canal de YouTube>` | Estudiar a un creador: eliges qué videos |
| `/watch <archivo o PDF de tu PC>` | Revisar un video tuyo o leer una guía |
| `/watch <nombre, creador o carpeta>` | Volver a lo que ya tienes guardado |
| `/watch compara estos videos: …` | Ver qué tienen en común los que funcionan |
| `/watch ¿qué aprendimos sobre …?` | Consultar tus fichas |
| `/watch actualizar` | Pasar a la última versión |

## Actualizar

Vistazo se fija en este repositorio cada vez que se abre. Si hay una versión nueva, aparece el botón **Actualizar** en la barra de la izquierda, abajo (hasta la versión 1.1.5, arriba a la derecha).

También puedes bajarlo de nuevo y abrir el instalador: encuentra tu Vistazo y lo actualiza en el mismo lugar. En Mac y Linux, pega en la Terminal la misma línea con la que lo instalaste.

**También se lo puedes pedir a Claude:** con Vistazo abierto, escribe `/watch actualiza Vistazo` en Claude Code, o dilo con tus palabras. Lo actualiza y te avisa a qué versión pasó. No hace falta conectar GitHub.

De todas las formas se reemplaza el programa viejo y **se conserva todo lo tuyo**: videos, análisis, carpetas, claves, ajustes y fichas.

## Desinstalar

En Vistazo: **Ajustes → Tus videos y el programa → Desinstalar Vistazo**. En Windows también está en Configuración → Aplicaciones → Aplicaciones instaladas.

Te pregunta qué hacer con tus videos:

- **Guardarlos** (lo que viene marcado): quedan con sus carpetas, análisis y fichas en «Vistazo AI - Mis videos». Vistazo comprueba que estén todos antes de quitar el programa. Si lo vuelves a instalar, te ofrece recuperarlos.
- **Borrarlos:** se borra todo de tu computadora, y no se puede deshacer.

Claude Code y tus otros programas no se tocan.

## Uso responsable

Úsalo para estudiar y con contenido al que tienes acceso. Los videos son de sus autores: no los vuelvas a publicar sin permiso.

## Privacidad

- Los videos quedan en tu PC. A Claude se le mandan los cuadros, el texto y los datos públicos del video.
- Las claves y el archivo `cookies.txt` quedan solo en tu PC. No se los pases a nadie.
- La app solo se puede usar desde tu computadora: no queda abierta a internet ni a tu red.

## Créditos

Basado en [claude-video](https://github.com/bradautomates/claude-video) (MIT). Usa yt-dlp, ffmpeg, Deno, Whisper, sherpa-onnx, Poppler y rea-video, que se bajan de sus páginas oficiales. El desarme de websites sigue ideas de [REA](https://github.com/morluto/rea), [REA-Web](https://github.com/Atharvsinh-codez/REA-Web) y [Dembrandt](https://github.com/dembrandt/dembrandt) (MIT). Los símbolos de las carpetas son del [Solar Icon Set](https://www.figma.com/community/file/1166831539721848736) de 480 Design ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) y de [MingCute](https://github.com/Richard9394/MingCute) (Apache 2.0). Ver `licencias`.

Vistazo AI es un proyecto independiente, no es un producto de Anthropic.
