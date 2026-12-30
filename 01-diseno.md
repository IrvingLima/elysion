# Diseño

## Idea central
Cada mazmorra es un mito con salas, secretos, un enigma, un guardián y varios desenlaces. El desenlace da **kleos** (fama) y cambia lo que dicen y hacen los personajes de la polis.

Pilares: 1) mazmorras-mito, 2) mundo abierto, 3) vida social. El orden es la prioridad.

## Bucle
Polis → rumor o encargo → viaje → mazmorra-mito → botín y desenlace → la polis reacciona → mejorar → siguiente mito.

- Una sala dura 1-2 minutos. Una sesión de 3-7 minutos son 2-4 salas.
- Un mito completo dura 15-25 minutos. Se puede cerrar el juego entre salas sin perder nada.

## Derrota
Despiertas en el templo. Pierdes el 25 % de los óbolos y materiales **recogidos en esa salida**. Nunca pierdes equipo, kleos, favor ni partida. El mito sigue en la última sala superada.

## Combate
Un enemigo a la vez. Su intención siempre se ve antes de elegir. El daño es fijo y visible; el azar solo elige la siguiente intención.

Participan el héroe y **dos compañeros activos**. Solo actúan cuando los llamas con Relevo, para que cada turno sea una única decisión.

| Acción | Efecto inicial |
|---|---|
| Golpe | 4 de daño |
| Técnica | 9 de daño, cuesta 2 de vigor. Quedas **expuesto**: el golpe enemigo de ese turno te hace el doble |
| Guardia | Recibes la mitad y ganas 1 de vigor |
| Relevo | Eliges qué compañero entra: hace 4 de daño, aplica su rol y recibe el golpe por ti. Ganas 2 de vigor. Después hay una espera compartida de 2 turnos y no puedes repetir compañero, salvo que el otro haya caído |
| Hablar | Solo en encuentros que lo permiten. Usa lo que descubriste en el mito |
| Huir | Vuelves a la sala anterior. No disponible contra guardianes |

| Intención enemiga | Daño |
|---|---|
| Acecho | 0. Es el momento de la Técnica |
| Embestida | 6 |
| Furia | 12 |

Valores: héroe 32 de vida y 3 de vigor (máximo 5); enemigo común 18 de vida; guardián 50 de vida con cambio de patrón al 50 %. Los números mandan en `js/motor.js` y `datos/laberinto.json`; si cambian, se vuelve a pasar el simulador.

Medido contra Asterión en 20.000 combates por estrategia: leer la intención gana el 84 %; leerla sin usar el Relevo, el 8 %; alternar relevo y técnica sin mirar, el 28 %; repetir golpe, técnica o guardia, menos del 1 %.

Objetivo: combate común de 3-6 turnos y guardián de 8-14. El vigor solo existe en combate y nunca limita cuánto puedes jugar.

## Compañeros con memoria
Los dos viajan siempre contigo y opinan por separado: una misma decisión puede acercarte a uno y alejarte del otro. Cada uno tiene 20 de vida; si cae, no puede relevar hasta la siguiente sala.

Cada compañero tiene un rol, dos valores que defiende y una opinión de ti de -3 a +3. La cambian solo decisiones marcadas del mito y el reparto del botín. La opinión altera sus frases y, en ±3, el Relevo: con +3 hace 2 de daño más; con -3 solo te devuelve 1 de vigor.

- **Nerea, la Escudera**: en Relevo recibe la mitad de daño. Valora proteger y cumplir la palabra.
- **Ione, la Rapsoda**: en Relevo revela las dos próximas intenciones. Valora la verdad y la piedad.

## Primer mito: el Laberinto de Creta
Fuentes: Apolodoro, *Epítome* 1.7-1.9 y *Biblioteca* 3.1.3-3.1.4 y 3.15.8; Plutarco, *Teseo* 15-19.

| Sala | Qué pasa | Decisión o secreto |
|---|---|---|
| 1. El puerto de Cnoso | Llegan los jóvenes del tributo | Prometerles volver, o no prometer nada |
| 2. El hilo de Ariadna | Ariadna ofrece el hilo a cambio de algo | Aceptar el trato, negociarlo o entrar sin hilo |
| 3. Los corredores | Combate y orientación. Sin hilo el camino es más largo | Secreto: marcas de Dédalo que explican el encierro |
| 4. La cámara de los nombres | Enigma sobre quién fue Asterión | Resolverlo habilita **Hablar** con el guardián |
| 5. Asterión | Guardián | Tres desenlaces |

| Desenlace | Requisito | Consecuencia en la polis |
|---|---|---|
| Matarlo | Ganar el combate | Más kleos y encargos de caza. La Rapsoda pierde opinión |
| Liberarlo | Resolver el enigma y hablar cuando esté al 50 % de vida o menos | Rumores de un hombre-toro en los caminos y un aliado futuro. Minos te cierra Creta |
| Mantener el encierro | Encontrar las marcas de Dédalo y ganar | Minos paga bien. Las familias del tributo dejan de hablarte |

## Tono
Cercano. Los personajes hablan como gente con problemas, no como estatuas: frases cortas, tuteo y humor que nace de la situación. Lo trágico se cuenta en serio y sin solemnidad.

- Sí: «Llevas el hilo al revés. Tranquilo, le pasa a todos. Bueno, a los que vuelven».
- No: «¡Oh, noble héroe, que los hados guíen tu senda!».

## Mito y versión propia
Es una versión propia del mito. El códice distingue «lo que cuentan las fuentes» de «lo que ocurrió en tu partida».

## Reglas concretas de P0
- **Armas:** Xifos (golpe 4, técnica 9), Dory (4 y 8, la guardia hiere 2) y Labrys (3 y 11). Leyendo la intención ganan entre el 84 y el 86 % contra Asterión.
- **Nivel:** depende del kleos: nivel 2 con 15 y nivel 3 con 55. Cada nivel da 4 de vida. Siempre se llega a Asterión con nivel 2.
- **Heridas:** se conservan entre salas. Se cura en la polis, en la cámara (sala 4) y antes del guardián.
- **Economía:** 10 óbolos al empezar, 20 si vienes de las islas. Mejorar el arma cuesta 30 y luego 60; el rumor, 10.
- **Decisiones:** cada una se toma una sola vez. Regresar a la polis no permite repetir premios.
- El hilo evita un combate, pero sin él se encuentran siempre las marcas de Dédalo.

## Alcance

### P0: demostrar que es divertido
- Creación breve: nombre, origen y arma. **Sin dios patrón.**
- Una polis con tres lugares: ágora (rumores y encargo), herrero y templo.
- Un viaje con un evento y el Laberinto completo con sus tres desenlaces.
- Dos compañeros activos, con opinión propia.
- Óbolos con un ingreso (botín) y dos gastos (mejorar arma y comprar información).
- Nivel 1-3, kleos y guardado robusto.

### v1: cuando P0 divierta
- Mitos 2 y 3: jabalí de Calidón y descenso de Orfeo.
- Mapa abierto de tres zonas, una por mito.
- Favor de -100 a +100 con tres dioses, uno por mito: Poseidón, Artemisa y Hades. Un tabú y una bendición temporal cada uno.
- Una casa: estandarte, almacén y una rivalidad con otra casa simulada.
- Dos oficios que se necesitan: forja y herboristería. Durabilidad y reparación.
- Códice de lo vivido. Nivel máximo 10.

### Después, solo si se echa en falta
Pruebas de Heracles, resto de los dioses, más polis, torneos, duelos, rangos de casa, vínculos, mentores, habilidades por uso, expediciones, ranking y funciones asíncronas.

## Reglas fijas
Sin pagar para ganar, sin gacha, sin energía que bloquee y sin castigo por no entrar.
