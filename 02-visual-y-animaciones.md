# Visual y animaciones

## Dirección aprobada: D clean
Bronce oscuro, paneles translúcidos, turquesa luminoso y dorado fino. Grecia antigua mezclada con tecnología, menús flotantes, HUD de MMO, mucho aire. Nada de MYTHOS ni de la interfaz de SAO.

Los mockups aprobados y los colores están en `recursos/referencia/`. **De los mockups se toma el estilo, no las funciones.** No se implementan:
- gemas ni botones de compra;
- esperas en segundos, porque el combate es por turnos;
- grupo de cuatro ni dioses jugables;
- chat ni minimapa;
- el tema claro y el nombre «EGEO» del menú.

## Recursos que Muse debe entregar para P0
| Recurso | Cantidad |
|---|---|
| Fondo de polis | 1 |
| Fondos del Laberinto | 5, uno por sala |
| Asterión | 1, con variante al 50 % de vida |
| Enemigo común | 2 |
| Retratos | 4: Escudera, Rapsoda, Ariadna, Minos |
| Iconos | 1 juego coherente: 6 acciones, óbolos, vida, vigor, kleos |

WebP, fondos de 200 KB como máximo y retratos de 60 KB como máximo. P0 funciona con marcadores hasta que lleguen. No se usan las imágenes del archivo (ver `03`).

## Pantallas de P0
Entrada, creación, polis, viaje, sala, combate, desenlace y ajustes con guardado. Inventario y compañeros son paneles, no pantallas.

## Criterios de interfaz
- Diseño base de 390 px de ancho. El combate cabe sin desplazarse en 360 × 640 px.
- En combate se ven a la vez los dos compañeros, con su vida, su opinión y si pueden relevar.
- Botones de 44 × 44 px como mínimo, separados 8 px.
- Texto de 16 px como mínimo; 13 px en las notas de los botones de combate. Contraste 4,5:1 **medido sobre el panel translúcido con el fondo real detrás**.
- Los estados seleccionado y deshabilitado se distinguen por forma o texto además del color. Un botón deshabilitado dice por qué.
- Toda la partida se puede jugar con teclado y el foco siempre se ve.
- El resultado del turno se anuncia con `aria-live`.
- Toda imagen con contenido lleva texto alternativo.

## Movimiento
- Respuesta visible al toque en menos de 100 ms. Transiciones de 150-200 ms.
- P0: entrada al mundo, barras que bajan, número de daño, destello de técnica y marca de expuesto.
- La animación nunca bloquea la siguiente acción: tocar la salta.
- Con `prefers-reduced-motion` desaparecen desplazamientos y destellos, pero no la información.
- Confeti, ticker de rumores y cursor cambiante quedan para v1.

## Reputación a la vista (v1)
Insignia con icono y palabra (ciudadano, infractor, proscrito). No se usa el código verde, naranja y rojo de SAO.
