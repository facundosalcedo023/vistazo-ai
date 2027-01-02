# Vistazo AI: instrucciones para Claude

Este repositorio es el programa **Vistazo AI**: corre en la computadora de la persona, baja videos y le da a Claude lo necesario para mirarlos. Llegaste aquí porque te pasaron el enlace, o porque el repositorio está conectado a la conversación. Responde en el idioma de la persona, con pasos cortos.

## Qué necesita la persona

Entiende la intención, aunque lo diga con sus palabras:

- **Instalarlo** («instálame esto», «quiero usar Vistazo», o solo pega el enlace): sigue «Instalar».
- **Actualizarlo** («actualiza», «ponlo al día», «¿hay versión nueva?»): sigue «Actualizar».
- **Aprender a usarlo o resolver un error**: lee `programa/GUIA-VISTAZO.md` y responde con eso. Las formas de usar `/watch` y para qué sirve cada una están en su sección 6.

Si no está claro, pregunta en una sola línea.

## Instalar

Vistazo se instala **en la computadora de la persona**. No sirve instalarlo en la nube, en un contenedor ni en una máquina virtual: los videos y los programas quedan en su disco y la app abre una ventana.

Primero fíjate dónde se ejecutan tus comandos.

**Si es la computadora de la persona** (una sesión local de Claude Code): cuéntale en una línea qué vas a hacer, que baja unos 2 GB y que al final tiene que iniciar sesión. Con su sí, corre la línea de su sistema:

Windows 10 u 11:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://raw.githubusercontent.com/facundosalcedo023/vistazo-ai/main/instalar.ps1 | iex"
```

Mac y Linux (en prueba; con el usuario de siempre, sin `sudo`). En Linux hacen falta `curl` y `unzip`:

```bash
curl -fsSL https://raw.githubusercontent.com/facundosalcedo023/vistazo-ai/main/instalar.sh | bash
```

En Windows, la primera vez se abre una ventana para elegir el disco y la carpeta. Avísale que la mire, elija y toque **Instalar**, y corre la línea con un tiempo de espera largo (10 minutos). Si ya te dijo dónde lo quiere, o si trabajas en Mac o Linux, pasa la carpeta en la variable `VISTAZO_CARPETA` y no pregunta nada. Ejemplos: `$env:VISTAZO_CARPETA='E:\Vistazo AI'` antes de la línea en PowerShell, o `| VISTAZO_CARPETA="$HOME/Vistazo AI" bash` al final de la de Mac y Linux. La carpeta no se cambia después sin reinstalar: los programas y los videos van ahí.

El instalador muestra la línea «Carpeta:» con el lugar donde quedó. Anótala: hace falta después. La app se abre sola y sigue bajando programas.

**Si no es su computadora** (un proyecto, la web, el celular, o una terminal que es una máquina virtual de Linux dentro de su PC con Windows): no lo instales ahí. Dile que desde esa conversación no puedes instalar programas en su PC y dale a elegir:

1. Abrir la pestaña **Code** de la app de Claude, empezar una sesión **local** y pedirle: «Instala Vistazo AI desde https://github.com/facundosalcedo023/vistazo-ai».
2. Instalarlo a mano. Pregúntale qué sistema usa y dale solo sus pasos:
   - **Windows:** abrir **PowerShell** desde el menú Inicio, pegar la línea de Windows de arriba y apretar Enter.
   - **Mac:** Cmd + Espacio, escribir `Terminal`, Enter, y pegar la línea de Mac y Linux.
   - **Linux:** abrir la Terminal y pegar la línea de Mac y Linux.

## Después de instalar

1. Esperar a que la app termine de bajar los programas.
2. En la pantalla que aparece sola, elegir la inteligencia artificial que la persona ya usa: Claude, ChatGPT o Gemini, con su cuenta o con una clave de API. No hace falta tener Claude. Si ya hay un Claude Code con la sesión iniciada, aparece conectado. Sin una conectada no se puede entrar. La sesión o la clave las pone la persona en la ventana que se abre: no le pidas contraseñas, códigos ni claves.
3. Tocar **Entrar a Vistazo**.
4. Abrir una sesión nueva en Claude Code para que aparezca `/watch`. En Codex es `$watch` y en Antigravity `/watch`: se agregan solos al abrir Vistazo si esos programas están en la computadora.

## Conectarlo a un proyecto de Claude

Conectar este repositorio le da a Claude el código, no los videos de la persona. Para trabajar con sus videos hace falta su carpeta:

1. Instalar Vistazo, como dice arriba.
2. En la configuración del proyecto, en la parte de su computadora, agregar la carpeta donde quedó instalado, por ejemplo `C:\Vistazo AI`.
3. Pegar esto en las instrucciones del proyecto, con la ruta de la persona:

> Para todo lo que sea videos o Vistazo AI, lee primero `C:\Vistazo AI\programa\GUIA-VISTAZO.md` y síguela. No abras las carpetas `config` ni `cuenta`.

La computadora tiene que estar encendida y Vistazo abierto. Está en prueba: si algo no funciona, `/watch` en una sesión local de Claude Code es el camino seguro.

## Actualizar

- **Con acceso a la carpeta de Vistazo:** seguir «Actualizar la app a pedido» de `programa/GUIA-VISTAZO.md`.
- **En una sesión local, si la app no abre o no responde:** correr de nuevo la línea de instalación. Encuentra lo instalado y conserva videos, carpetas, claves y ajustes.
- **Sin acceso a su computadora:** decirle que toque **Actualizar** en la barra de la izquierda, abajo (hasta la versión 1.1.5, arriba a la derecha) en la app, o que use las opciones de «Instalar».

## Reglas

- Instalar o actualizar solo si la persona lo pide, y solo desde este repositorio.
- Nunca abrir ni mostrar `Videos/config` ni `Videos/cuenta`: ahí están sus claves y su sesión.
- No pedir que apague el antivirus ni que use una terminal como administrador.
- No decir que quedó instalado sin haber visto «LISTO» en la salida del instalador.
