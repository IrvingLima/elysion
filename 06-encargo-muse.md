# Encargo de recursos visuales para Muse

Muse: este documento es todo lo que necesitas. Genera los recursos de ELYSION por lotes, en el orden indicado. **Entrega el lote 1 y espera el visto bueno del creador antes de seguir**, para no repetir trabajo si hay que ajustar el estilo.

## El juego en dos líneas
Mundo virtual griego que se juega en el móvil con menús, sin gráficos 3D. Las mazmorras son mitos vivos; el primero es el Laberinto de Creta, con Asterión, el Minotauro, como guardián.

## Estilo común: «D clean», ya aprobado
Añade este texto a cada imagen que generes:

> Ilustración digital pintada, Grecia de la Edad del Bronce mezclada con tecnología sutil. Paleta de bronce oscuro, sombras casi negras, luz turquesa y detalles finos en dorado. Composición limpia y minimalista, con mucho espacio vacío, atmósfera serena y misteriosa, acabado premium. Sin texto, sin letras, sin marcas de agua, sin marcos y sin elementos de interfaz.

- La luz turquesa es la tecnología del mundo: vetas en la piedra, inscripciones que brillan, hilos de luz. Nunca pantallas, robots ni cables.
- El dorado es escaso: señala lo importante.
- Los personajes parecen personas reales y cercanas, no estatuas ni superhéroes.

**No uses:** nada de MYTHOS ni de Helios; personajes, interfaz o estética de *Sword Art Online*; imágenes de Theoi o del archivo de mitología; obras, marcas o artistas reconocibles; desnudez ni sangre explícita.

## Lote 1: referencia de estilo y combate
| Archivo | Medida | Qué se ve |
|---|---|---|
| `mockup-entrada.png`, `mockup-ciudad.png`, `mockup-jefe.png`, `mockup-menu.png` | Original | Los cuatro mockups D clean **ya aprobados**. No los rehagas |
| `estilo.md` | Texto | De esos mockups: colores en hexadecimal (fondo, panel, texto, turquesa, dorado, peligro), opacidad de los paneles, tipografías con su licencia, radios y grosor de bordes |
| `fondo-sala-5.webp` | 1080 × 1920 | Cámara circular en el corazón del Laberinto. Columnas minoicas rojas y oscuras, techo abierto por donde cae luz turquesa, suelo con un laberinto grabado. Vacía |
| `asterion-1.webp` | 1024 × 1024, transparente | Asterión de frente, de cintura para arriba. Hombre enorme con cabeza de toro, pelaje oscuro, un cuerno mellado y restos de bronce en los hombros. Impone, pero la mirada es de cansancio, no de rabia. Pequeñas marcas de estrellas que brillan en turquesa |
| `asterion-2.webp` | Igual que el anterior | **La misma figura, postura y encuadre.** Herido y desbordado: respira fuerte, las estrellas arden y el bronce está agrietado |

## Lote 2: personajes y enemigos
Retratos de 512 × 640: busto, mirada hacia el espectador, fondo oscuro liso. Todos deben parecer de la misma serie. Son adultos.

| Archivo | Quién es |
|---|---|
| `retrato-escudera.webp` | Unos 30 años, brazos fuertes, pelo corto, cicatriz en la ceja. Escudo de bronce muy usado a la espalda. Media sonrisa de quien ya ha salido de cosas peores |
| `retrato-rapsoda.webp` | Unos 40 años, rizos con canas y ojos atentos. Lira pequeña con cuerdas de luz turquesa y manto gastado del viaje. Parece a punto de hacerte una pregunta incómoda |
| `retrato-ariadna.webp` | Unos 25 años, vestido cretense que cubre el pecho y un hilo de luz enrollado en la mano. Decidida y con prisa. Oculta algo |
| `retrato-minos.webp` | Unos 60 años, barba cuidada y corona fina de oro. Amable en la boca, frío en los ojos |

Enemigos de 1024 × 1024, fondo transparente, de frente:

| Archivo | Quién es |
|---|---|
| `enemigo-guardia-cnoso.webp` | Soldado cretense adulto con lanza y casco de colmillos de jabalí. Ojeras: lleva tres turnos seguidos |
| `enemigo-sabueso-corredores.webp` | Perro de caza grande y delgado, collar de bronce y ojos con brillo turquesa. Agazapado, escuchando |

## Lote 3: iconos
Trece iconos de un mismo juego. Una tinta blanca sobre fondo transparente, trazo uniforme y silueta que se entienda a 24 px. SVG si es posible; si no, PNG de 256 × 256.

| Grupo | Archivos |
|---|---|
| Acciones | `icono-golpe` (espada), `icono-tecnica` (espada con destello), `icono-guardia` (escudo), `icono-relevo` (dos figuras que se cruzan), `icono-hablar` (bocadillo), `icono-huir` (puerta abierta) |
| Intención enemiga | `icono-acecho` (ojo), `icono-embestida` (cuernos hacia delante), `icono-furia` (cuernos con llamas) |
| Recursos | `icono-vida` (corazón o ánfora), `icono-vigor` (rayo), `icono-obolos` (moneda), `icono-kleos` (corona de laurel) |

Las tres intenciones son lo más importante del combate: deben distinguirse entre sí solo por la forma, sin color.

## Lote 4: resto de fondos
Todos de 1080 × 1920, verticales y sin personas.

| Archivo | Lugar |
|---|---|
| `fondo-polis.webp` | Ágora al atardecer, con toldos, templo al fondo y faroles turquesa. Acogedora: es el lugar al que se vuelve |
| `fondo-sala-1.webp` | Puerto de Cnoso al amanecer. Una nave de velas negras amarrada y el palacio arriba |
| `fondo-sala-2.webp` | Entrada del Laberinto: puerta de piedra entreabierta y un hilo de luz que entra en la oscuridad |
| `fondo-sala-3.webp` | Corredores que se bifurcan. En una pared, marcas de arquitecto apenas visibles |
| `fondo-sala-4.webp` | Cámara con paredes cubiertas de signos inventados, algunos borrados a golpes, y constelaciones en el techo |

## Reglas técnicas
- **Fondos:** WebP de 200 KB como máximo. Los paneles taparán el tercio inferior, así que lo importante va en los dos tercios superiores y centrado. Contraste suave, sin zonas blancas grandes.
- **Personajes y enemigos:** WebP. Retratos de 60 KB como máximo; enemigos y Asterión, 150 KB. Transparencia real, sin halo ni cuadrícula dibujada.
- **Nombres:** exactamente los de las tablas, en minúsculas y sin tildes.
- **Entrega:** un ZIP por lote, con el prompt final de cada imagen en `prompts.md`.
- **Derechos:** el repositorio es público. Indica con qué herramienta se generó cada imagen y si sus condiciones permiten publicarla y usarla comercialmente.

## Comprobación antes de entregar
1. ¿Aparece texto, una firma o una marca de agua?
2. ¿Hay manos, ojos o cuernos deformes?
3. ¿Asterión 1 y 2 encajan al superponerlos?
4. ¿Se distinguen las tres intenciones a 24 px y en blanco y negro?
5. ¿Las imágenes del lote parecen del mismo mundo?

Si algo falla, corrígelo antes de entregar. Si no puedes cumplir un punto, dilo en lugar de aproximarlo.
