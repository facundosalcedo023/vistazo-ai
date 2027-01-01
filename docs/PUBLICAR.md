# Para quien mantiene el repositorio

## La primera vez
1. Crea un repositorio **público** en GitHub y sube todo el contenido de esta carpeta (no la carpeta en sí).
2. En `programa/version.json`, `repo` tiene que ser `usuario/nombre` del repositorio. Si le cambias el nombre, actualízalo ahí: sin eso, el botón Actualizar no aparece.

## Cada versión nueva
1. Reemplaza los archivos que cambiaron (casi siempre, solo `app/index.html`).
2. En `programa/version.json`, sube el número de `version` (por ejemplo, de `1.0.0` a `1.1.0`) y cuenta qué cambió en `notas`.
3. Suma la novedad en `CHANGELOG.md`.

La gente ve el aviso cuando el número de versión es mayor que el suyo.

## Nunca subir
Tu carpeta de videos, tus fichas, `cookies.txt` ni claves. El archivo `.gitignore` frena los nombres más comunes, pero si subes desde la página de GitHub no actúa: revisa antes.
