# UI (en prueba)

Rediseño de la interfaz de Vistazo AI **para PC**. Es una propuesta para mirar, probar y comentar: no forma parte de la versión oficial ni le llega a nadie al actualizar.

Probado con la versión **1.1.5** en Windows 11. En pantallas de hasta 760 px no se aplica nada: el celular queda igual que siempre.

| Antes | Después |
|---|---|
| ![Inicio, antes](capturas/antes-inicio.webp) | ![Inicio, después](capturas/despues-inicio.webp) |
| ![Video, antes](capturas/antes-video.webp) | ![Video, después](capturas/despues-video.webp) |
| ![Ajustes, antes](capturas/antes-ajustes.webp) | ![Ajustes, después](capturas/despues-ajustes.webp) |
| ![Analizando, antes](capturas/antes-analizando.webp) | ![Analizando, después](capturas/despues-analizando.webp) |
| ![Tema claro, antes](capturas/antes-inicio-claro.webp) | ![Tema claro, después](capturas/despues-inicio-claro.webp) |

Los videos, nombres y números de las capturas son inventados.

## Probarla con Claude

En una sesión **local** de Claude Code, con Vistazo ya instalado, pegá esto:

> Poné la interfaz de prueba de Vistazo. Está en la rama `ui-testing` de https://github.com/facundosalcedo023/vistazo-ai: bajala a una carpeta temporal y seguí `UI/CLAUDE.md`.

Después cerrá Vistazo y abrilo de nuevo. Para volver a la de siempre: «Quitá la interfaz de prueba de Vistazo».

## Probarla a mano

En PowerShell, desde la carpeta donde bajaste el repositorio. Cambiá la primera línea si instalaste Vistazo en otro lugar:

```powershell
$V = "C:\Vistazo AI"
$U = (Resolve-Path .\UI).Path
& "$V\Videos\tools\deno\deno.exe" run --no-config --no-lock --allow-read="$V,$U" --allow-write="$V" "$U\aplicar.mjs" aplicar "$V"
```

Con `quitar` en lugar de `aplicar` vuelve la original. Con `estado` dice si está puesta.

## Al actualizar Vistazo

El botón **Actualizar** reemplaza `app/index.html` y se lleva esta interfaz. No se pierde ningún dato: se vuelve a poner con `aplicar`.

## Qué hay en esta carpeta

| Archivo | Para qué |
|---|---|
| [`capa-pc.html`](capa-pc.html) | El diseño completo: un solo bloque de estilos |
| [`aplicar.mjs`](aplicar.mjs) | Lo pone, lo quita o dice si está |
| [`CLAUDE.md`](CLAUDE.md) | Los pasos para que lo haga Claude |
| [`NOTAS.md`](NOTAS.md) | Qué cambió, qué se movió de lugar, qué se probó y qué falta |
| `capturas/` | Antes y después |
