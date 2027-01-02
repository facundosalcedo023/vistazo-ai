# Interfaz de prueba: instrucciones para Claude

Esta carpeta tiene un rediseño **en prueba** de la interfaz de Vistazo AI, solo para PC. No es parte de la versión oficial. Respondé en el idioma de la persona, con pasos cortos.

Usala solo si la persona pide probar, poner, reponer o quitar esta interfaz. Si pide instalar o actualizar Vistazo, seguí el `CLAUDE.md` de la raíz del repositorio.

## Antes de empezar

1. Tiene que ser una sesión en la computadora de la persona, con Vistazo ya instalado.
2. Encontrá la carpeta de Vistazo (`RAIZ`), por ejemplo `C:\Vistazo AI`. La skill `/watch` dice cuál es. Si no aparece, preguntala.
3. Contale en una línea qué vas a hacer: se agrega un bloque de estilos a `RAIZ\app\index.html`, se guarda una copia de la original y se puede quitar cuando quiera. Seguí con su sí.

## Poner, quitar o ver el estado

`UI` es la ruta completa de esta carpeta. Cambiá `aplicar` por `quitar` o `estado` según lo que pida. Vistazo ya trae Deno, así que no hay que instalar nada.

Windows, en PowerShell:

```powershell
& "RAIZ\Videos\tools\deno\deno.exe" run --no-config --no-lock --allow-read="RAIZ,UI" --allow-write="RAIZ" "UI\aplicar.mjs" aplicar "RAIZ"
```

Mac o Linux (sin probar): lo mismo, con el Deno de `RAIZ/Videos/tools/deno/deno`.

Quedó bien solo si la salida dice **LISTO**. Después, la persona cierra Vistazo y lo abre de nuevo.

## Reglas

- Usá solo `aplicar.mjs`. No edites `app/index.html` a mano ni toques `programa`, `Videos` o `Análisis`.
- Si el programa dice que no cambió nada, contale el motivo y no lo fuerces.
- Nunca abras `Videos/config` ni `Videos/cuenta`.
- Al actualizar Vistazo se quita esta interfaz, sin perder datos. Para reponerla, volvé a correr `aplicar`.
- Si la versión no es la probada, `aplicar.mjs` avisa. Decíselo y ofrecele `quitar` si algo se ve raro.
