# Notas del rediseño

## La idea

Limpiar la interfaz sin quitar funciones: una sola acción principal por pantalla, separar con espacio en lugar de cajas, y dejar el rojo para la marca, las señales y los errores.

## Cómo está hecho

- Es **un bloque de CSS** entre `<!-- VZ-LIMPIO inicio` y `VZ-LIMPIO fin -->`, justo antes de `</head>` en `app/index.html`. No cambia ninguna línea original ni agrega JavaScript.
- Sin el bloque, el archivo queda idéntico al de la versión instalada.
- Todas las reglas están dentro de `@media (min-width:761px)`.
- La pieza de vidrio es una imagen fija de 36 KB dentro del bloque. No hay animaciones permanentes nuevas.
- Se apoya en los `id` y clases actuales. Si una versión nueva los cambia, puede haber que ajustar el bloque.

## Qué cambió

**Inicio.** El encabezado pasa a una barra lateral (desde 1000 px). El campo del link es un panel de vidrio. «Funciona con» es una fila de íconos. Las carpetas conservan forma, color y animaciones, con volumen y papeles que asoman al pasar el mouse.

![Acciones de una carpeta](capturas/despues-carpeta.webp)

**Un video.** El reproductor va a la izquierda y los datos a la derecha. El orden es: ficha, métricas, ritmo, informe con chat, descripción, evidencia y transcripción.

**Analizando.** Los cinco pasos van en una línea.

**Ajustes.** Lo configurable a la izquierda y lo instalado a la derecha.

**Menús, ventanas y avisos.** Mismo material y mismos botones.

![Menú de un video](capturas/despues-menu.webp)
![Eliminar una carpeta](capturas/despues-eliminar.webp)
![Avisos](capturas/despues-avisos.webp)

## Qué se movió de lugar

| Antes | Ahora |
|---|---|
| Engranaje arriba a la derecha | «Ajustes» en la barra lateral |
| «Herramientas listas» arriba | Abajo en la barra lateral |
| Botón «Actualizar» arriba a la derecha | Abajo en la barra lateral, más discreto |
| Renombrar, Duplicar y Eliminar carpeta, con texto | Íconos al pasar el mouse. Eliminar pide confirmación igual que antes |
| «Importar», con texto | Ícono junto a «Nueva carpeta» |
| Copiar un video para Claude, siempre visible | Aparece al pasar el mouse sobre el video |
| Resumen de «Opciones de este video» | Se ve al abrir las opciones |
| Párrafo de presentación del inicio | Oculto a la vista; sigue para lectores de pantalla |
| Botones de instalar programas | Se ocultan cuando está todo instalado y vuelven si falta algo |

`GUIA-VISTAZO.md` y la guía `/watch` todavía describen la ubicación anterior, por ejemplo «Actualizar arriba a la derecha».

## Qué se probó

En una copia aislada de la 1.1.5, en Windows 11 con Edge:

- Inicio y pantalla de video en oscuro y claro. Ajustes y Analizando, también. Anchos de 800 a 1440 px, sin desbordes; no todas las combinaciones.
- Crear, renombrar y colorear carpetas, buscar, ordenar, abrir los menús, guardar ajustes, cancelar una eliminación, saltar a un minuto del video, plegar secciones y editar la descripción.
- En 375 px, el estilo y la posición de cada elemento coinciden con la original en las cinco pantallas.
- Desplazarse por el inicio: 17,8 ms por cuadro, contra 20,4 ms de la original. Es una sola medición, en una sola PC.

## Qué falta probar

- Un análisis real de punta a punta. «Analizando» y los avisos se simularon.
- Arrastrar con el mouse real, exportar, importar y el chat.
- Mac, Linux y pantallas táctiles grandes.
- Personas con lectores de pantalla. En la pantalla de video, el orden a la vista no coincide con el del código, y eso afecta también a la tecla Tab.
