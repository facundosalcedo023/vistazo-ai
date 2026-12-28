# Para quien mantiene el repositorio

## La primera vez
1. Creá un repositorio **público** en GitHub y subí todo el contenido de esta carpeta (no la carpeta en sí).
2. En `programa/version.json`, `repo` tiene que ser `usuario/nombre` del repositorio. Si le cambiás el nombre, actualizalo ahí: sin eso, el botón Actualizar no aparece.

## Cada versión nueva
1. Reemplazá los archivos que cambiaron (casi siempre, solo `app/index.html`).
2. En `programa/version.json`, subí el número de `version` (por ejemplo, de `1.0.0` a `1.1.0`) y contá qué cambió en `notas`.
3. Sumá la novedad en `CHANGELOG.md`.

La gente ve el aviso cuando el número de versión es mayor que el suyo.

## Nunca subir
Tu carpeta de videos, tus fichas, `cookies.txt` ni claves. El archivo `.gitignore` frena los nombres más comunes, pero si subís desde la página de GitHub no actúa: revisá antes.
