# ELYSION v2: léeme primero

## Estado actual
| | |
|---|---|
| Actualizado | 2026-12-29 |
| Fase | P0 completo y jugable (v0.6.0). Falta la prueba con tres personas |
| En curso | Nada |
| Siguiente | Que el creador juegue y opine. Después, lotes 2 a 4 de imágenes y v1 |
| Bloqueos | Ninguno. Faltan los lotes 2 a 4: donde no hay imagen se ven degradados e iconos provisionales |

## Jugar
En línea: https://irvinglima.github.io/elysion/. **Todo lo que llega a `main` se publica ahí solo**, en un minuto o dos: pasar las pruebas antes de fusionar.

En local: `python -m http.server` en esta carpeta y abrir `http://localhost:8000`. Con doble clic no funciona.

## Añadir una imagen
Se guarda en `recursos/`, se enlaza en `estilo.css` (fondos) o en `IMAGENES` de `js/ui.js` (enemigos) y se añade a la lista de `sw.js`. Una prueba avisa si falta en la lista.

## Probar
`node --test` pasa las pruebas y `node pruebas/simulador.js` muestra la tabla de equilibrio. Hace falta Node 24; no se instala nada más.

## Qué es
Mundo virtual griego que se siente como un MMO, jugado con menús y HUD, sin gráficos 3D, para un jugador. Las mazmorras son mitos vivos cuyo desenlace cambia el jugador, y el mundo lo recuerda.

## Qué no es
- No es isekai. No usa personajes, historia, nombres ni estética de SAO.
- No hace referencia a MYTHOS ni a Helios.
- No tiene multijugador real en v1.

## Orden de lectura
| Archivo | Contenido |
|---|---|
| `AUDITORIA.md` | Contradicciones, alcance excesivo, riesgos y decisiones tomadas |
| `01-diseno.md` | Reglas del juego y alcance P0 / v1 / después |
| `02-visual-y-animaciones.md` | Dirección visual y criterios de interfaz |
| `03-datos-y-fuentes.md` | Qué hay de verdad en el archivo, licencias y ficha del juego |
| `04-arquitectura-y-orden.md` | Técnica, entregas P0 y criterios de aceptación |
| `05-investigacion-resumen.md` | Investigación original. Solo consulta |
| `06-encargo-muse.md` | Encargo de imágenes a Muse, por lotes |
| `recursos/` | Imágenes del juego. En `referencia/`, mockups y guía de estilo |

**Si dos archivos se contradicen, gana el de número menor.** `05` nunca decide nada.

## Reglas de trabajo
1. Una entrega a la vez, con versión y notas. El creador aprueba cada una antes de la siguiente.
2. Lo que no esté en P0 no se programa, aunque sea fácil.
3. Muse genera los recursos visuales. Claude diseña y programa.
4. Opus para motor, combate y guardado. Un modelo menor para tareas mecánicas.

## Varias cuentas trabajando a la vez
Las cuentas no comparten memoria: lo que no esté escrito aquí, la otra cuenta no lo sabe.

1. **Al empezar:** trae los últimos cambios y lee «Estado actual». Si otra cuenta tiene la entrega en curso, no la toques.
2. **Reservar:** escribe la entrega en «En curso» y súbelo antes de programar.
3. **Una rama por entrega** (`entrega-1-combate`) y un pull request. Nadie escribe directo en `main` salvo para reservar.
4. **Al terminar:** pasan las pruebas, se actualiza «Estado actual» y el pull request dice qué se hizo, qué falta y qué no se comprobó.
5. **Las decisiones de diseño son del creador.** Se anotan en `AUDITORIA.md`, sección «Decisiones tomadas». No reabras una ya tomada.
6. **No hace falta el archivo de fuentes** para programar. No se sube ni se copian sus textos o imágenes: este proyecto es público (ver `03`).
7. Nunca subas claves, correos ni datos personales.
