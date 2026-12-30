# Auditoría del paquete ELYSION

2026-12-29. Revisados los seis documentos y el archivo de datos real. No se ha programado nada.

## Veredicto
La idea es buena y tiene identidad: mitos con desenlaces que el mundo recuerda. El paquete no estaba listo para programar por tres motivos: pedía demasiado para una primera versión, diseñaba sobre datos que no existen y no podía publicarse con las fuentes tal como están.

## Contradicciones
| # | Conflicto | Resolución en v2 |
|---|---|---|
| 1 | `01` dice sin dios patrón; `05` lo pide en la creación y en cada zona | Sin patrón |
| 2 | `01` y `04` meten la casa en la primera versión; `05` la deja para P1 | v1, después de P0 |
| 3 | `01` dice «party de 2»; `05` dice tú más 2 | Tú y 2 activos (decisión del creador) |
| 4 | 3-5 zonas en `01`; 3, 5 o «3 con meta 5» en `05` | P0 un mito, v1 tres zonas |
| 5 | Perder resta reputación en `01`; en `05` resta durabilidad y crea deuda | Solo 25 % de lo recogido en la salida |
| 6 | `01` prohíbe energía que bloquee; `05` cobra vigor por viajar | Vigor solo en combate |
| 7 | 2 ranuras en `04`; 3 ranuras e IndexedDB en `05` | 2 ranuras y `localStorage` |
| 8 | `00` limita SAO a la sensación; `05` copia sus colores de cursor y traduce sus sistemas uno a uno | Insignias propias |
| 9 | `01` promete mitos cuidados; `05` propone generar el 70 % con plantillas | Mitos escritos a mano |
| 10 | Azar reproducible en `04`; semilla por día real en `05` | Días internos del juego |
| 11 | «P0» son seis bloques en `04` y diez sistemas en `05` | Una sola definición, en `01` y `04` |
| 12 | `05` habla de v1 pública y monetización; el archivo dice «solo uso privado» | Nada del archivo se copia al juego |

## Alcance excesivo
La v1 original sumaba tres mitos, mapa abierto, casa, profesiones, códice, doce dioses y siete progresiones a la vez (nivel, habilidades, equipo, kleos, favor, reputación y rango de casa).

- **P0 queda en** un mito completo, una polis pequeña, dos compañeros y dos progresiones: nivel y kleos.
- **Pasa a v1:** dos mitos más, mapa, casa, tres dioses, dos oficios y códice.
- **Se aplaza sin fecha:** duelos, torneos, vínculos, mentores, ranking, expediciones y funciones asíncronas.

La vida social sigue siendo un pilar: P0 la prueba con compañeros que opinan y una polis que reacciona al desenlace.

## Riesgos
| Gravedad | Riesgo | Qué se hizo |
|---|---|---|
| Alta | Theoi no tiene licencia abierta y MANTO figura como no comercial | Textos e imágenes propios. Regla en `03` |
| Alta | El esquema dependía de campos y relaciones inexistentes, y los grandes monstruos están mal clasificados | Fichas a mano. Evidencia en `03` |
| Alta | El combate se probaba tarde | Ahora es la entrega 1, con puerta de diversión en la 2 |
| Media | «Desenlace que el jugador puede cambiar» no estaba definido | Laberinto especificado sala por sala en `01` |
| Media | Combate sin números | Valores simulados en la entrega 1. Falta probarlos con personas |
| Media | Faltan los mockups aprobados | Bloquean la entrega 2, no la 1 |
| Media | El navegador puede borrar partidas | Respaldo, exportación y aviso |
| Baja | «Elysion» puede estar ya en uso como marca | No comprobado. Revisar antes de publicar |

## Decisiones tomadas
| Tema | Decisión | Fecha |
|---|---|---|
| Publicación | Público, para que trabajen varias cuentas | 2026-12-29 |
| Primer mito | Laberinto de Creta | 2026-12-29 |
| Compañeros | Dos activos | 2026-12-29 |
| Tono | Cercano | 2026-12-29 |
| Entregas 2 a 6 | Hacerlas seguidas, sin aprobar una a una | 2026-12-29 |
| Imágenes de Muse | Se suben al repositorio público | 2026-12-29 |

Pendiente: confirmar en las condiciones de Meta si las imágenes de Muse se pueden usar comercialmente. No se encontró la respuesta.

## Límites de esta auditoría
- Las licencias son las anotadas en el archivo; no se consultaron en línea.
- No se ejecutaron los scripts incluidos en el archivo.
- La falta de clasificación se comprobó en los monstruos de los mitos previstos, no en las 9.446 entidades.
- Ningún archivo original se modificó ni se borró.
