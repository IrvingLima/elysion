> **SOLO CONSULTA. Este informe no decide nada.** Se conserva íntegro como antecedente.
> Quedan anulados por `01`-`04`: dios patrón en la creación, «MANTO» como archivo propio y su exportador, misiones generadas desde relaciones, poder según número de relaciones, 5 zonas y nivel 30, vigor para viajar, 3 ranuras e IndexedDB, deuda con Caronte, colores de cursor, expediciones con reloj, prestigio y plazos en semanas.
> Sus fuentes sobre SAO y juegos no se volvieron a comprobar en esta auditoría.

# Juego VRMMO ligero de mitología griega (estilo SAO, sin isekai) — Informe de diseño accionable

> **Fecha:** 2026-12-29 · **Fuentes:** `index` (búsqueda web leída ese día; ver §Sources). No se verificó en vivo ninguna página de juego porque no hay precios/disponibilidad en juego: es diseño.
> **Alcance fijado por el creador:** mundo virtual tipo VRMMO ya existente al que se entra creando un jugador. **NO** isekai, **NO** atrapado, **NO** muerte real. Sin gráficos 3D: texto, menús, mapa e interfaz. Construcción en HTML/JS ligero (Claude Code). MANTO es archivo privado del creador: **no se buscó**; se diseña cómo consumirlo.
> **Leyenda obligatoria en todo el informe:** **[Canon SAO]** = consta en la obra/wiki · **[Genérico MMO]** = invención estándar del género, no específica de SAO · **[Referente real]** = juego real sin/ligero en gráficos · **[Propuesta]** = diseño propio para este proyecto. Solo se toman **mecánicas**; ningún nombre, texto, personaje ni arte protegido de SAO debe copiarse (ver §5.4).

## Resumen (decisión en 30 segundos)

**[Propuesta] Haz en v1 un PBBG/texto monojugador con «sensación MMO» simulada** (party NPC, guild/casa NPC, tablón, ranking local simulado, brokers NPC, eventos del mundo), **sin multijugador real**. El multijugador real multiplica coste (servidor autoritativo, cuentas, anti-trampas, moderación, chat, persistencia compartida) y no es lo que hace sentir «mundo aparte»: eso lo hacen **pisos/zonas con puerta de jefe, ciudades seguras, cursor de reputación, información escasa y vendible, profesiones que se necesitan entre sí y una economía con sumideros**. Deja la arquitectura «multiplayer-ready» (estado serializable, acciones como comandos, RNG sembrado) para añadir después un servidor fino de rankings/gremios sin reescribir el motor.

**Frase de producto v1:** «Crea tu héroe, elige casa/templo y oficio, sube de isla en isla derrotando al guardián de cada laberinto, y colecciona mitos: cada ficha de MANTO que descubres se convierte en misión, enemigo, objeto o bendición.»

**Prioridad absoluta:** bucle de 3–7 min (ciudad → mapa → nodo → combate por decisiones → botín → mejorar → jefe de zona) + datos MANTO bien modelados. Todo lo demás (matrimonio, vivienda, mascotas, duelos PvP, ranking global) es P1/P2.

---

## Findings

### 1. Sistemas SAO/Aincrad y VRMMO de ficción: qué hace sentir «mundo aparte», canon vs genérico

#### 1.1 El esqueleto canon que sí importa

- **[Canon SAO] Mundo por pisos con bioma propio y puerta dura.** Aincrad tiene 100 pisos, cada uno con clima/geografía/fauna/tema propios, una torre-laberintio que conecta al siguiente y un jefe de piso que hay que derrotar para avanzar; al llegar a la ciudad del piso siguiente y activar su puerta de teletransporte, la conquista queda registrada. Los monstruos reaparecen; los jefes, no. La dificultad sube por piso. Fuentes index: https://otakumode.com/otapedia/anime/sword_art_online/aincrad_sao y https://otakumode.com/otapedia/anime/sword_art_online/sword_art_online_game_2_sao (leídas 2026-12-29).
  - *Por qué retiene:* convierte «progresar» en **geografía visible** y en hito social («ya abrimos el piso X»), no en un número. Es el sistema nº1 a copiar como mecánica.
- **[Canon SAO] Ciudades seguras / anti-criminal.** En zonas seguras el PvP no baja HP; el combate no autorizado fuera marca al agresor. Fuente index: https://sao-abridged.fandom.com/wiki/Sword_Art_Online (2026-12-29).
  - *Función:* contraste peligro/descanso; la ciudad es donde ocurre la vida social, el comercio y la planificación. Sin ciudad segura no hay «volver a casa».
- **[Canon SAO] Cursor de color = reputación legible de un vistazo.** Verde jugador, naranja infracción criminal, amarillo NPC, rojo monstruo (y «rojo» en el argot comunitario para PK reincidente). El cursor no muestra nombre/nivel de extraños por defecto, como protección anti-PK. Fuentes index: https://otakumode.com/otapedia/anime/sword_art_online/sword_art_online_game_2_sao y https://sao-abridged.fandom.com/wiki/Sword_Art_Online (2026-12-29).
  - *Función:* identidad social instantánea sin leer perfiles. En texto se traduce a insignia junto al nombre.
- **[Canon SAO] Sword Skills asistidas por el sistema, sin magia (en SAO original).** Habilidades de arma con categorías (empuje/corte/perforación/contundente), ejecución completa una vez iniciadas, y cristales de efecto instantáneo en lugar de hechizos; apenas hay armas a distancia. Fuente index: https://sao-abridged.fandom.com/wiki/Sword_Art_Online (2026-12-29).
  - *Función para un juego de menús:* perfecto. Una Sword Skill = **botón con coste, enfriamiento/«post-delay», patrón y riesgo**: eliges comprometerte a una secuencia. El «post-delay» (quedar expuesto tras la técnica) es la decisión táctica central trasladable a turnos.
- **[Canon SAO] Habilidades por uso, con ranuras limitadas y composiciones ocultas.** Las skills suben de nivel, desbloquean mods; hay de apoyo, combate y arma; ciertas combinaciones de artesanía/vida producen efectos compuestos que el sistema no lista y hay que descubrir (p. ej. cocina+mezcla, carpintería+costura). Fuente index: https://swordartonline.fandom.com/wiki/Skills (2026-12-29).
  - *Función:* identidad por **lo que practicas**, no por clase cerrada; y conocimiento como tesoro (descubrir recetas/combos).
- **[Canon SAO] Party de hasta 6, raid de 8 parties; «Switch».** El beneficio clave de party no es clase (apenas hay clases) sino alternar quién enfrenta al monstruo para aprovechar su pausa y su reacción más lenta ante el cambio de estilo; táctica inventada por jugadores, sin asistencia del sistema. Fuentes index: https://swordartonline.fandom.com/wiki/Sword_Art_Online y https://otakumode.com/otapedia/anime/sword_art_online/sword_art_online_game_4_sao (2026-12-29).
  - *Traducción a menús:* «Relevo» como acción: el que entra gana ventaja, el que sale recupera stamina/atención. Da sentido a party NPC sin IA compleja.
- **[Canon SAO] Economía: moneda única (col/cor), botín automático y opaco, Last Attack.** Al derrotar, pantalla de resultados con EXP, moneda repartida a partes iguales e ítems al inventario de quien los recibe, sin anunciar a otros qué cayó; quien da el golpe final a un jefe obtiene un drop raro individual. Fuentes index: https://swordartonline.fandom.com/wiki/Sword_Art_Online y https://otakumode.com/otapedia/anime/sword_art_online/sword_art_online_game_4_sao (2026-12-29).
  - *Ojo:* el Last Attack individual genera conflicto/kill-steal; en tu juego conviene **suavizarlo** (ver §4).
- **[Canon SAO] Durabilidad y reparación como motor económico.** Todo objeto no inmortal pierde durabilidad y se rompe; se llevan armas de repuesto y los herreros/mercantiles que reparan y mejoran son valiosos. El equipo se divide en hecho por jugadores (generalmente mejor), drops de monstruo y tienda NPC; las armas tienen parámetros (filo, rapidez, precisión, peso, durabilidad) y mejoras +1/+2 en categorías. Fuentes index: https://swordartonline.fandom.com/wiki/Sword_Art_Online (2026-12-29).
  - *Función:* sumidero de moneda + razón para profesiones + motivo para volver a la ciudad.
- **[Canon SAO] Duelos autorizados con modos.** Primer golpe limpio, mitad de HP, tiempo o (en beta) muerte; duelar no marca cursor. Fuente index: https://sao-abridged.fandom.com/wiki/Sword_Art_Online (2026-12-29).
- **[Canon SAO] Relaciones con efectos mecánicos.** Amigos: mensajes sin límite de piso, localización en mapa, pestaña de inventario común. Guild: leve subida de stats en party e inventario compartido. Matrimonio: ver ventana de estado del cónyuge e **inventarios fusionados** (capacidad de dos), anillo no retirable salvo divorcio con reparto de ítems. Fuente index: https://swordartonline.fandom.com/wiki/Relationship_System (2026-12-29).
  - *Lección:* en SAO lo social **no es cosmético**: cambia inventario, información y stats. Copia el principio, no la forma exacta.
- **[Canon SAO] Mascota/familiar y domador.** Existen habilidades de recuperación/comunicación con familiar; un familiar caído puede revivirse en plazo (tres días en el caso narrado) con ítem raro en lugar concreto. Fuentes index: https://swordartonline.fandom.com/wiki/Skills y https://www.cbr.com/sword-art-online-video-game-makes-no-sense/ (2026-12-29).
- **[Canon SAO] Vivienda comprable** (casa de guild, cabaña, casa en ciudad) como meta de ahorro y espacio social/privado; aparece en la narración como objetivo que motiva farmear. Fuente index: https://www.pogdesign.co.uk/cat/Sword-Art-Online/Season-1 (2026-12-29). *Nota:* el detalle fino de precios/instancias no está bien documentado en las fuentes leídas; trátalo como **[Genérico MMO]** al implementarlo.
- **[Canon SAO] Información como profesión: broker y guías.** Una broker beta tester vende información, publica guías por zonas (gratis para novatos, pagadas por avanzados), actúa de mensajera y se niega a vender identidades de beta testers. Fuentes index: https://swordartonline.fandom.com/wiki/Hosaka_Carina_Tomo y https://swordartonline.fandom.com/wiki/Beta_Tester (2026-12-29).
- **[Canon SAO] Beta testers = ventaja de información, no de stats.** Sin cursor especial; su única ventaja era conocer misiones, zonas de farmeo y detalles; la información de beta podía quedar obsoleta tras cambios de lanzamiento (el jefe del piso 1 cambió patrones). Fuente index: https://swordartonline.fandom.com/wiki/Beta_Tester (2026-12-29).
  - *Lección de diseño enorme:* **la escasez de información crea profesiones, guías, rumores y estatus**. Si tu juego lo explica todo con tooltips, pierdes el «mundo aparte».
- **[Canon SAO] Creación de avatar / identidad.** En la ficción el avatar es el cuerpo con el que vives; el sistema muestra barra de HP con nombre/nivel y cursores. Fuente index: https://otakumode.com/otapedia/anime/sword_art_online/sword_art_online_game_2_sao (2026-12-29). El detalle de pantallas de creación no es lo relevante: lo relevante es **nombre visible + reputación + equipo que te hace reconocible**.

#### 1.2 Lo que es genérico MMO (no lo vendas como «SAO», úsalo si sirve)

**[Genérico MMO]** Ranking/ladder global, eventos de temporada con pase, mascotas coleccionables con rareza gacha, housing instanciado decorable, matrimonio con buffs, profesiones con árbol de talentos, subasta/casa de pujas, correo con adjuntos, logros/títulos, misiones diarias/semanales, reputación con facciones, PvP por arenas con Elo, raids con mecánicas de «stand in/out», transmogrificación/skins, battle pass. Todo esto existe en decenas de MMO; en SAO aparece parcial o narrativamente, no como sistema documentado completo. **[Propuesta]** Elige solo los que refuercen tu fantasía (templos/casas, oráculos/brokers, juegos atléticos) y descarta el resto en v1.

#### 1.3 Tabla de traducción rápida (mecánica → tu juego)

| Sistema | Origen | Traducción griega [Propuesta] | Prioridad |
|---|---|---|---|
| Pisos + laberinto + jefe-puerta | Canon SAO | Islas/reinos/eras; laberinto = santuario-cueva; guardián abre ruta marítima | **P0** |
| Ciudad segura | Canon SAO | Polis con ley de Zeus Xenios: no PvP, servicios | **P0** |
| Cursor verde/naranja/rojo | Canon SAO | Insignia: ciudadano / infractor (hybris) / proscrito; NPC dorado, monstruo rojo | P1 (simulado P0 en NPC) |
| Sword Skills + post-delay | Canon SAO | Técnicas de arma (xiphos, dory, arco, hoplita) con «exposición» tras usarlas | **P0** |
| Skills por uso + combos ocultos | Canon SAO | Oficios y artes que suben practicando; recetas descubribles | **P0** (simple) |
| Party + Switch | Canon SAO | Party NPC con «Relevo» | **P0** |
| Col + durabilidad + reparación | Canon SAO | Óbolos/dracmas; desgaste; herreros | **P0** |
| Last Attack drop | Canon SAO | «Botín del golpe final» suavizado: elección entre 3 recompensas para la party | P1 |
| Duelos por modos | Canon SAO | Duelo en palestra: primer toque / mitad HP | P1 (vs NPC) |
| Guild + inventario/buff | Canon SAO | Casa/templo con almacén y bendición | P1 (NPC P0) |
| Matrimonio inventario fusionado | Canon SAO | Pacto/compañero: almacén compartido con NPC o jugador | P2 |
| Familiar/mascota | Canon SAO | Compañero animal (búho, lobo, pegaso menor) | P1/P2 |
| Vivienda | Canon+Genérico | Casa en polis / tienda de campaña / altar personal | P2 (altar P1) |
| Broker/guías | Canon SAO | Oráculo, rapsoda, cartógrafo: vende pistas, mapas, debilidades | **P0** |
| Beta tester | Canon SAO | «Veteranos de la primera expedición» NPC con info a veces obsoleta; en real: fundadores con título cosmético | P1 |
| Muerte/penalización | Canon (muerte real: **excluida**) | Derrota = despertar en templo, perder óbolos/durabilidad, «deuda con Caronte» | **P0** |
| Eventos/ranking | Genérico | Juegos panhelénicos, festivales, tablón de gloria local | P1 |
| Vida social | Canon+Genérico | Ágora, taberna, tablón de anuncios, emotes de texto, mentores | P1 |

---

### 2. Referentes reales sin gráficos o ligeros: qué retiene

- **[Referente real] A Dark Room (2013): revelación por fases.** Empieza con una línea y un botón; se convierte en aldea/gestión, luego mapa de exploración con combate y por fin historia que recontextualiza lo anterior. La retención viene de **que el juego se vuelve otra cosa sin avisar** y de bucles cortos (segundos) dentro de arcos largos; su punto débil citado es el tramo medio de exploración repetitiva y combate fino. Fuentes index: https://dinogame.gg/blog/making-of-a-dark-room/ y https://www.buzzverdict.com/mobile-games/a-dark-room (2026-12-29).
  - **[Propuesta] Aplica:** no enseñes todos los menús al inicio. Polis → mapa → laberinto → casa/templo → oráculo → juegos. Cada desbloqueo es una «fase».
- **[Referente real] Candy Box 2 (2013): incremental que se abre a RPG ASCII.** Empieza con un contador; gastar desbloquea mapa, misiones, forja, equipo, secretos; tiene guardado offline/autoguardado y ranuras. Fuente index: https://en.wikipedia.org/wiki/Candy_Box_2 (2026-12-29).
  - **[Propuesta] Aplica:** «desbloquear la interfaz» como recompensa; secretos y objetos ocultos que premian curiosear; guardado exportable.
- **[Referente real] PBBG con reloj: Kingdom of Loathing, Torn, Fallen London.** KoL da 40 aventuras/día (tope 200); Torn regenera energía por intervalos con tope; Fallen London regenera 1 acción/10 min hasta 20 (40 suscriptores). El mundo/estado persiste en servidor y el diseño asume «vuelve mañana». Fuente index: https://browsergames.top/blog/what-is-a-persistent-browser-based-game/ (2026-12-29). Fallen London retiene por **storylets y cualidades** que abren historias; KoL por humor, optimización y ascensión/reinicio; Torn por facciones, economía y personaje de años. Fuente index: https://loreon.online/blog/text-based-rpg (2026-12-29).
  - **[Propuesta] Aplica con cuidado:** un **presupuesto de acciones suave** (p. ej. «vigor» que se regenera y se rellena durmiendo/comiendo en juego, no solo con reloj real) crea ritmo diario sin castigar. Si usas reloj real, que sea generoso y nunca vendible como ventaja de poder (ver anti-P2W §4.6). La crítica clásica a Fallen London es que el límite puede sentirse como frustración monetizable; evítalo.
- **[Referente real] MUDs: lo social es el juego.** Guilds, canales, economía de jugadores, espacios públicos de socialización, mentoría y autoría de jugadores crearon retención de años con puro texto; la retención venía de guilds, mentoría, conflicto y cotilleo, no solo de niveles. Fuentes index: https://holodream.ai/blog/text-based-muds-grandfather-social-gaming y https://www.raphkoster.com/games/laws-of-online-world-design/the-rules-of-online-world-design/ (2026-12-29).
  - **[Propuesta] Aplica sin servidor:** simula una **sociedad** (NPC con nombres, casas rivales, tablón con hazañas, rumores que cambian, mentor que te escribe). La sensación MMO es en gran parte **presencia de otros con historia**, no necesariamente otros reales.
  - **[Referente real] Bartle/Koster:** atiende a achievers, socializers, explorers y killers o el mundo se estanca; la propiedad/identidad (nombre, aspecto, historia, casa) ata al jugador al juego, no solo a sus amigos. Fuente index: https://www.raphkoster.com/games/laws-of-online-world-design/the-rules-of-online-world-design/ (2026-12-29).
- **[Referente real] Idle/incremental: offline + prestigio + feedback frecuente.** Ingreso offline típico 50–80% del online con tope 8–24 h; el prestigio funciona si el reinicio hace el inicio más rápido; costes exponenciales suaves (×1.07–1.15) frente a ingresos. Fuente index: https://playfox.org/news/idle-game-design/ (2026-12-29).
  - **[Propuesta] Aplica:** expediciones offline de tu party/casa («mientras no estabas…») con tope, y **prestigio narrativo** opcional: «Nueva Era / Reencarnación del héroe» que conserva mitos descubiertos y títulos, no poder bruto. No conviertas el juego en clicker.

**Síntesis de retención [Propuesta]:** 1) hito geográfico (abrir isla), 2) identidad (casa/oficio/cursor/título), 3) colección con significado (mitos), 4) sociedad simulada que reacciona, 5) ritmo diario suave, 6) secretos/información escasa. Si falta 1 y 3, es un menú con números.

---

### 3. Traducción a mitología griega y MANTO → datos de juego

#### 3.1 Mapa del mundo [Propuesta]

- **Pisos → «Travesías»**: cada zona es isla/reino/era con bioma y dios patrón. Ejemplo de escalera v1 (5 zonas, no 100): 1) **Ática inicial** (polis segura, tutorial), 2) **Creta** (laberinto literal, Minotauro como guardián), 3) **Egeo tormentoso** (islas, sirenas/escila como peligros de ruta), 4) **Tebas/Beocia** (esfinge, enigmas), 5) **Inframundo menor** (río, barquero, sombras; no muerte real: es zona del mundo virtual). Cada zona: polis segura → campo/nodos → santuario-laberintio (3–5 salas-nodo) → guardián → ruta abierta + puerta de viaje rápido.
- **Jefes →** monstruos (guardián), héroes rivales (duelo/prueba, no siempre matar), dioses (prueba/bendición/enigma; rara vez combate directo: **hybris** si lo intentas). **[Propuesta]** Derrotar a un dios en v1 = error de tono y de balance; se le **impresiona, se le sirve o se le burla**.
- **Guilds → Casas y Templos:** Casa = linaje/ciudad (almacén, estandarte, rivalidades); Templo = facción de dios (bendiciones, tabúes, misiones). Puedes pertenecer a una casa y tener devoción a un dios; cambiar tiene coste narrativo.
- **Facciones de dioses:** cada dios = eje de juego: Atenea (estrategia, artesanía, revelación de debilidades), Ares (daño, cursor de guerra), Hermes (viaje, comercio, robo/información), Artemisa (caza, mascota, bosque), Hefesto (forja, durabilidad), Dioniso (fiesta, moral, eventos), Poseidón (mar, rutas), Hades (muerte/derrota suave, tesoros enterrados), Apolo (oráculo, curación, música), Afrodita (relaciones, reputación social), Deméter (comida, granja), Zeus (ley, juramentos, cursor). **[Propuesta]** Devoción −100..+100 por dios; bendición activa solo una mayor + menores; tabúes que, si rompes, bajan devoción y pueden marcar cursor.
- **Profesiones:** hoplita/lancero, arquero, cazador, herrero, alfarero, tejedor, cocinero, herborista/médico, rapsoda (información/moral), cartógrafo, marinero, domador, sacerdote/oráculo, mercader. **[Canon SAO→Propuesta]** Suben por uso, ranuras limitadas (p. ej. 4 artes activas + 1 oficio mayor), combos ocultos (cocina+herborismo = banquete medicinal; cartografía+rapsoda = guía vendible).
- **Economía:** óbolos (menor) y dracmas (mayor) o una sola moneda «óbolos» para v1. Fuentes: botín, misiones, venta de materiales/guías, juegos. Sumideros: reparación, viaje, ofrendas, mapas/pistas, casa/altar, entrenamiento, impuestos de casa. **[Propuesta]** Sin sumideros, la moneda muere en 2 horas.

#### 3.2 Esquema MANTO → juego (el corazón técnico)

**[Propuesta] Principio:** MANTO es la **fuente de verdad narrativa**; el juego consume una **exportación validada** a JSON. Nunca edites a mano el JSON generado: edita MANTO o una capa de «anotación de juego» separada (`game_overrides`) para no perder trabajo al re-exportar.

**Pipeline:** `MANTO (privado) → exportador (script) → data/manto/*.json + informe de validación → juego (solo lectura)`. El exportador debe fallar ruidosamente ante IDs duplicados, referencias rotas y fichas sin tipo.

**Esquema mínimo por ficha (campos):**

```json
{
  "id": "monster.minotauro",
  "type": "monster|god|hero|place|object|myth|creature|mortal|concept",
  "name": "Minotauro",
  "aliases": ["Asterión"],
  "epithets": ["el de Creta"],
  "summary": "1-2 frases jugables (no el texto largo)",
  "lore": "texto largo opcional para códice",
  "domains": ["laberinto", "creta", "bestia"],
  "places": ["place.creta", "place.laberintio"],
  "relations": [
    {"to": "hero.teseo", "kind": "slain_by|parent|child|spouse|rival|patron|serves|owns|guards|located_in", "note": ""}
  ],
  "myths": ["myth.teseo-minotauro"],
  "sources": ["referencia interna MANTO / fuente clásica"],
  "tags": ["jefe", "cuernos", "oscuridad"],
  "game": {
    "tier": 2,
    "rarity": "common|uncommon|rare|epic|mythic",
    "role": "boss|enemy|npc|faction|quest_giver|item|location|blessing|hazard",
    "level_band": [5, 9],
    "stats_seed": {"hp": 0, "atk": 0, "def": 0, "spd": 0},
    "weaknesses": ["hilo", "luz"],
    "resistances": ["oscuridad"],
    "abilities": ["embestida", "rugido"],
    "loot_table": "loot.creta.boss",
    "unlock": {"requires_zone": "zone.creta", "requires_myth": null},
    "quest_hooks": ["caza", "rescate", "enigma", "ofrenda", "robo", "escolta"]
  },
  "art": {"icon": "🐂", "color": "#8a5a2b"},
  "canon_notes": "variantes y dudas; no mostrar tal cual si es interno"
}
```

**Reglas de derivación (para no escribir todo a mano):**

- **Nivel/tier** desde `type + rarity + nº de relaciones + centralidad` (un dios olímpico ≠ ninfa local). Fórmula inicial: `power = base(type) + rarity_bonus + min(20, relations*2)`; luego se mapea a banda de zona. Ajustable en `balance.json`, no en cada ficha.
- **Rareza** no es «poder» solamente: es **frecuencia de aparición y valor de colección**. Un objeto mítico puede ser débil pero único.
- **Enemigos** desde `monster/creature/hero(rival)`: stats por tier, 1–3 habilidades desde `domains/tags` (mirada→petrificación, mar→oleaje, laberinto→confusión), debilidad desde el mito que lo derrota (`slain_by` + objeto usado).
- **Misiones generadas** desde relaciones: `A guards B` → «alcanza/roba B»; `A slain_by B con objeto C` → «consigue C / aprende el mito / caza A»; `A spouse/rival B` → «media / duelo / celos»; `place` con `myths` → «explora y registra»; `god patron hero` → «gana favor». Plantillas con huecos + 1 frase de sabor tomada de `summary`. **[Propuesta]** Genera 70% plantilla, escribe a mano el 30% de jefes/zonas.
- **Eventos** desde `myth`: festival, presagio, plaga, tormenta, visita divina, juego atlético; condición = zona + devoción + azar sembrado diario.
- **Códice/colección:** descubrir ficha = entrada + pista de relaciones aún ocultas («??? — rival de X»). Esto convierte MANTO en **progresión** sin exigir leerlo todo.
- **Información/broker:** el oráculo vende `weaknesses`, ubicación o relación oculta de una ficha; precio según rareza. Así la base de datos **es** la economía de información tipo SAO.

**Taxonomía de referencia [Referente real]:** enciclopedias de mitología separan dioses (primordiales/titanes/olímpicos/menores), héroes/mortales, monstruos, lugares, objetos y mitos, con genealogías y cultos; úsala solo como checklist de tipos, no como fuente de contenido. Fuente index: https://www.theoi.com/greek-mythology/encyclopedia-d.html (2026-12-29).

---

### 4. Diseño concreto v1 jugable en semanas

#### 4.1 Bucle minuto a minuto [Propuesta]

1. **Polis (segura, 1 min):** tablón (3 misiones), templo (ofrenda/bendición), mercado/herrero (reparar/mejorar), ágora (rumores, party NPC, casa), oráculo (pista pagada).
2. **Mapa de zona (30 s):** nodos conectados (campo, bosque, ruina, puerto, laberinto); cada nodo muestra riesgo estimado y «cursor» de peligro; viajar cuesta vigor/tiempo en juego.
3. **Nodo (1–3 min):** evento o combate por decisiones; recolectar material; descubrir ficha MANTO.
4. **Combate por decisiones (ver 4.3).**
5. **Botín y decisión (30 s):** moneda, material, a veces objeto/ficha; ¿volver a reparar o arriesgar un nodo más con durabilidad baja?
6. **Hito:** guardián del laberinto → nueva isla + título + fiesta en polis + tablón se actualiza («La Casa X abrió Creta» aunque seas tú con NPC).

**Sesión objetivo:** 5 min = una salida corta; 20 min = una zona casi limpia; 45 min = jefe. Guardado automático tras cada acción.

#### 4.2 Progresión [Propuesta]

- Nivel de héroe 1–30 en v1 (5 zonas × ~6 niveles). EXP por combate, misión y **descubrir mitos** (para que leer/coleccionar también progrese).
- Stats: Vida, Vigor (acciones/técnicas), Fuerza, Destreza, Ingenio, Carisma, Fe/Devoción. Sin clases cerradas: arma + artes + bendición definen build.
- Equipo: arma, escudo/armadura, amuleto, herramienta de oficio. Rareza: común / fino / heroico / mítico (único, ligado a ficha). Mejora +1..+5 con materiales; durabilidad que baja y se repara.
- Desbloqueos por fases tipo A Dark Room/Candy Box: mapa tras primera misión, casa tras zona 1, oráculo tras conocer un mito, mascota tras caza especial, juegos tras zona 2.

#### 4.3 Combate por decisiones [Propuesta, desde Canon SAO]

Turnos con **intención enemiga visible** («prepara embestida») para que sea decisión, no azar ciego:

- Acciones: **Golpe** (seguro), **Técnica** (Sword Skill griega: daño alto, coste vigor, te deja **expuesto** el turno siguiente = post-delay), **Guardia/Esquiva** (reduce/anula y carga contraataque), **Relevo** (entra compañero NPC, ventaja, tú recuperas), **Objeto** (comida/poción), **Hablar/Enigma** (si el enemigo es héroe/esfinge/dios: salida no violenta), **Huir** (coste).
- Enemigo con patrón de 2–4 intenciones y debilidad descubrible (oráculo/códice/ensayo). Jefe con fases (al 50% cambia patrón, como barras múltiples canon).
- Party NPC de 2 (tú + 2): roles simples (escudo, arquero, sanador/rapsoda) con 1 habilidad y personalidad en 2 líneas. Sin IA táctica: eliges su acción solo en momentos clave o actúan con regla visible.
- Derrota: despiertas en templo de la polis, pierdes % de óbolos llevados, durabilidad y «deuda de Caronte» (misión corta o pago). Nunca permadeath en v1.

#### 4.4 Mapa y ciudades [Propuesta]

Mapa = grafo de nodos dibujado con CSS/SVG ligero (no 3D, no canvas pesado necesario), con niebla de guerra por nodos no visitados y iconos de cursor. Ciudad = lista de lugares con descripción de 1 línea y acciones; cada polis tiene 1 servicio único (forja mejor, oráculo barato, puerto, juegos) para que viajar importe.

#### 4.5 ¿Multijugador real en v1? No. Coste técnico si se hiciera

**[Propuesta] v1: no.** Multijugador real exige servidor autoritativo (si el cliente decide botín/nivel, habrá trampas), cuentas/identidad, base de datos, sincronización, chat con moderación/bloqueo, anti-spam, copias, y diseño de economía entre jugadores. Eso es **otro proyecto** encima del juego. 

**Ruta barata por fases:** v1 local → v1.5 **asíncrono** (ranking de hazañas, tablón de casas, «fantasmas» de otros héroes como NPC duelos, mercado de guías) con un backend mínimo (p. ej. funciones serverless + tabla) y validación de puntuaciones firmadas/semilla → v2 social real solo si hay comunidad que lo pida. Diseña desde ya acciones como comandos serializables `{type, payload, seed}` para poder validarlas en servidor después.

#### 4.6 Guardado, offline, anti pay-to-win, monetización sana

- **Guardado:** `localStorage` para ajustes + **IndexedDB** para partida/códice; exportar/importar código de guardado (como Candy Box) y 3 ranuras. Versiona el esquema de guardado con migraciones.
- **Offline/PWA:** instalable, app shell cacheado, datos MANTO empaquetados; expedición offline con tope (8 h) y eficiencia reducida. **[Referente real]** Una PWA es web con manifest y, típicamente, service worker para funcionar offline e instalarse. Fuente index: https://www.edgepedia.org/progressive-web-app (2026-12-29).
- **Anti-P2W [Propuesta]:** nada de vender poder, vigor, botín ni debilidades de jefe. Si monetizas: cosméticos (estandartes, títulos, marcos de códice), expansión de zonas, «mecenas» con agradecimiento, o pago único. Publica la regla en el juego: «La gloria no se compra».
- **Reloj:** evita castigar por no entrar; el vigor se recupera jugando/durmiendo en polis y con comida. Si hay bonus diario, que sea **acumulable** (no pierdas racha por vivir tu vida).

---

### 5. Arquitectura ligera HTML/JS para Claude Code

#### 5.1 Módulos [Propuesta]

```
index.html            (shell, pantallas)
css/                  (tema, layout móvil primero)
js/
  main.js             (arranque, router de pantallas)
  state.js            (estado único + guardar/cargar + migraciones)
  rng.js              (RNG sembrado mulberry32/xoshiro; nunca Math.random en lógica)
  data.js             (carga y valida JSON MANTO/zonas/items)
  engine/             (combat.js, questgen.js, economy.js, events.js, progression.js)
  ui/                 (city.js, map.js, combat.js, codex.js, inventory.js, dialogue.js)
  content/            (plantillas de texto, nombres NPC, rumores)
data/                 (generado desde MANTO; no editar a mano)
  entities.json  zones.json  items.json  quests_templates.json  balance.json
tools/
  export_manto.*      (MANTO → data/*.json + validación)
  balance_sim.*       (simulador headless)
tests/                (unitarios de motor + snapshots de generación)
manifest.webmanifest  sw.js
```

Sin framework pesado en v1: **JS vanilla con módulos ES** + CSS. Si Claude Code prefiere un framework ligero, que sea por velocidad de desarrollo, no por moda; el motor debe ser **puro y testeable sin DOM** (funciones estado+acción → estado+eventos).

#### 5.2 Datos y motor sembrado

- Todo contenido en JSON; el código no contiene nombres de monstruos ni misiones concretas.
- **Semilla por partida y por día/zona:** mismo seed = mismos eventos/botín (reproducible para bugs y para futuros rankings justos). Registra seed + versión de datos en el guardado.
- Acciones como comandos: `dispatch({type:'USE_TECHNIQUE', id})` devuelve eventos para UI («daño», «ficha descubierta»). Esto permite replay, tests y futuro servidor.

#### 5.3 Arnés de balance y pruebas [Propuesta]

- **Simulador headless:** bots con políticas simples (agresivo, prudente, farmeador) juegan 1.000 partidas; salida: tiempo a cada zona, muertes/derrotas, moneda neta, uso de técnicas. Si una técnica domina >60% de elecciones ganadoras, está rota.
- **Tests:** validación de datos (referencias, bandas de nivel), combate determinista con seed fija, generación de misiones sin huecos sin rellenar, migración de guardado antiguo, economía (ningún bucle infinito de moneda).
- **Criterios numéricos iniciales:** combate normal 3–6 turnos; jefe 8–14; derrota esperada si entras 3 niveles por debajo sin pista; reparar cuesta 5–15% de lo ganado en una salida.

#### 5.4 Riesgos

- **Alcance:** el riesgo nº1. 100 pisos, matrimonio, vivienda y PvP en v1 = no sale. 5 zonas excelentes > 30 vacías.
- **Contenido:** MANTO grande no equivale a juego grande; sin plantillas y validación, tendrás fichas que nunca aparecen. Mide cobertura: % fichas alcanzables en partida normal.
- **Balance:** técnicas con exposición, devociones y oficios pueden crear build única. Simulador + playtest con 5 personas antes de añadir sistemas.
- **Derechos SAO:** **[Referente real]** El copyright protege la expresión (arte, texto, personajes, código, presentación), no la idea/sistema/método de juego en abstracto; copiar una combinación distintiva de presentación, etiquetas e interfaz sí puede infringir. Fuente index: https://vgsources.com/game-mechanics-vs-game-expression-what-copyright-actually-protects/ (2026-12-29). **[Propuesta]** Nombre, mundo, textos, iconos y UI propios; no uses «Aincrad», «col», nombres de personajes/guilds ni la estética exacta de menús/cursores de SAO. Esto no es asesoría legal; si comercializas, revísalo con abogado en tu jurisdicción.
- **Tono mitológico:** dioses como jefes farmeables y mitos trágicos como chiste pueden chocar; decide tu línea (respetuosa, aventurera, humor suave) y sé consistente. Las variantes de mito existen: el códice puede decir «según una versión…».

---

### 6. Orden de construcción P0/P1/P2, «quedó bien si» y decisiones del creador

#### P0 — Jugable de verdad (semanas 1–4 aprox. con Claude Code) [Propuesta]

| Sistema | «Quedó bien si» (observable) |
|---|---|
| Creación de héroe (nombre, origen, arma, dios patrón, aspecto texto/icono) | En <2 min estás en la polis y el tablón te nombra |
| Polis segura + servicios (tablón, templo, herrero, mercado, ágora) | Puedes preparar una salida sin tutorial largo |
| Mapa de nodos + 3 zonas (meta 5) con laberinto y guardián | Un jugador nuevo abre la zona 2 en una sesión de 20–40 min sin guía externa |
| Combate por decisiones + técnicas con exposición + Relevo NPC | En playtest, nadie pulsa siempre el mismo botón; la derrota se entiende («me expuse») |
| Party NPC (2) con roles | Cambiar de compañero cambia la estrategia, no solo el daño |
| Inventario/equipo/rareza/durabilidad/reparación + moneda con sumideros | Tras 1 h, el jugador ha reparado y ahorrado para algo concreto |
| Oficios por uso (3–4) + materiales | Al menos un oficio produce algo que el combate necesita |
| MANTO→JSON + códice + misiones generadas + oráculo/broker | Añadir una ficha nueva a MANTO la hace aparecer en juego sin tocar código |
| Derrota suave + guardado/exportar + PWA offline | Cierras, vuelves mañana, sigues donde estabas; sin conexión abre |
| Simulador de balance + tests de datos | 1.000 partidas simuladas sin bucles infinitos ni zona imposible |

#### P1 — Sensación MMO (después de que P0 divierta)

Casa/templo con almacén, bendición y rivalidades; cursor de reputación con consecuencias; duelos vs NPC en palestra (primer toque/mitad HP); mascota/compañero; altar/casa simple; eventos/festivales y juegos atléticos; tablón de gloria local y «otros héroes» simulados; guías vendibles de cartógrafo/rapsoda; expediciones offline; prestigio «Nueva Era» cosmético+colección.
**«Quedó bien si»:** el jugador vuelve al día siguiente por una razón que puede nombrar (festival, rival, mascota, casa) y no solo por «subir número».

#### P2 — Solo con comunidad o ingresos

Multijugador asíncrono real (rankings, duelos fantasma, mercado de guías), matrimonio/pacto entre jugadores, vivienda decorable, PvP con Elo, eventos de temporada, más eras/zonas, editor de misiones de jugadores con plantillas y cuotas.
**«Quedó bien si»:** hay jugadores pidiéndolo y moderación/operación asumible; si no, P2 es deuda.

#### Decisiones que debe tomar el creador (una línea cada una) [Propuesta]

1. **Nombre y tono:** ¿aventura luminosa, épica solemne o humor suave? (Afecta a todo texto.)
2. **Estructura:** ¿5 zonas en v1 o 3 muy pulidas? Recomendado: 3 para primera prueba, 5 para v1 pública.
3. **Reloj:** ¿vigor solo en juego (recomendado) o también regeneración por tiempo real?
4. **Dioses:** ¿patronos que bendicen/prueban (recomendado) o jefes derrotables?
5. **Muerte/derrota:** ¿pérdida de moneda+durabilidad (recomendado) o también pérdida de objeto?
6. **Multijugador:** ¿v1 local con sociedad simulada (recomendado) sí/no?
7. **Monetización:** ¿gratis, pago único, cosméticos o mecenazgo? Nunca poder.
8. **MANTO:** ¿qué formato real tiene hoy (hojas, docs, base de datos) y quién mantiene `game_overrides`?
9. **Idioma y público:** ¿español primero, edad objetivo, y cuánto texto por pantalla tolera?
10. **Derechos:** ¿se comercializará? Si sí, revisión legal y cero referencias directas a SAO en producto/marketing.

---

## Could not verify / límites

- No se accedió a MANTO (privado, por instrucción): el esquema es una propuesta a ajustar a su formato real. **Pregunta clave sin resolver:** formato y campos actuales de MANTO.
- Las fuentes SAO son wikis/resúmenes secundarios (`index`, leídos 2026-12-29), no las novelas; detalles finos (precios de vivienda, reglas exactas de cursor tras reincidencia, rareza de equipo en la obra original frente a videojuegos derivados) pueden variar entre canon, anime y juegos. Para diseño basta el nivel de mecánica aquí usado; no cites estos detalles como canon cerrado sin contrastar la obra.
- No se verificó en vivo ningún juego referente (precios, estado actual, nº de jugadores): no era necesario para diseño y los datos de temporizadores proceden de fuentes secundarias citadas.
- Estimaciones de semanas y números de balance son **[Propuesta]** inicial para playtest, no benchmarks medidos.
- La sección de derechos es información general, no asesoría legal.

## Sources

Todas leídas como `index` el 2026-12-29 (resultados de búsqueda web; URLs exactas):

- Aincrad/pisos/laberintos/jefes/moneda: https://otakumode.com/otapedia/anime/sword_art_online/aincrad_sao
- SAO sistema/cursor/duelos/safe zone/Sword Skills: https://sao-abridged.fandom.com/wiki/Sword_Art_Online
- SAO pisos/biomas/cursor/HP: https://otakumode.com/otapedia/anime/sword_art_online/sword_art_online_game_2_sao
- SAO party/Switch/loot/Last Attack: https://otakumode.com/otapedia/anime/sword_art_online/sword_art_online_game_4_sao
- SAO durabilidad/equipo/loot/party: https://swordartonline.fandom.com/wiki/Sword_Art_Online
- SAO skills/composiciones: https://swordartonline.fandom.com/wiki/Skills
- SAO relaciones/matrimonio/inventario: https://swordartonline.fandom.com/wiki/Relationship_System
- Broker/guías: https://swordartonline.fandom.com/wiki/Hosaka_Carina_Tomo
- Beta testers/ventaja de información: https://swordartonline.fandom.com/wiki/Beta_Tester
- Familiar/mascota (resumen): https://www.cbr.com/sword-art-online-video-game-makes-no-sense/
- Vivienda en narración (resumen episodios): https://www.pogdesign.co.uk/cat/Sword-Art-Online/Season-1
- A Dark Room diseño/fases: https://dinogame.gg/blog/making-of-a-dark-room/
- A Dark Room recepción/límites: https://www.buzzverdict.com/mobile-games/a-dark-room
- Candy Box 2: https://en.wikipedia.org/wiki/Candy_Box_2
- PBBG temporizadores KoL/Torn/Fallen London: https://browsergames.top/blog/what-is-a-persistent-browser-based-game/
- Referentes texto/retención: https://loreon.online/blog/text-based-rpg
- MUDs social/retención: https://holodream.ai/blog/text-based-muds-grandfather-social-gaming
- Diseño de mundos online/Bartle/propiedad: https://www.raphkoster.com/games/laws-of-online-world-design/the-rules-of-online-world-design/
- Idle offline/prestigio: https://playfox.org/news/idle-game-design/
- PWA offline/instalable: https://www.edgepedia.org/progressive-web-app
- Copyright mecánicas vs expresión: https://vgsources.com/game-mechanics-vs-game-expression-what-copyright-actually-protects/
- Taxonomía mitología griega (checklist): https://www.theoi.com/greek-mythology/encyclopedia-d.html
