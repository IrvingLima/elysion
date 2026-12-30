# Datos y fuentes

Medido sobre los archivos reales el 2026-12-29. Las cuatro partes unidas forman un ZIP íntegro de 1.843 entradas. `game.rar` contiene esas mismas cuatro partes (CRC idénticos), así que es una copia.

## Qué es cada cosa
«MANTO» no es el archivo completo: es un dataset académico de terceros y solo una de las seis fuentes. Por eso el juego usa el nombre **Códice**.

| Fuente | Contenido | Licencia anotada en el archivo | Uso en el juego |
|---|---|---|---|
| MANTO v4 | 9.446 entidades y 34.401 relaciones con cita | CC BY-NC 4.0 (con una duda CC BY sin resolver) | Consulta: quién, dónde y qué fuente antigua |
| Theoi | 1.256 fichas y 441 imágenes | **Sin licencia abierta** | Solo lectura. No copiar textos ni imágenes |
| Wiki de Fandom | 1.878 artículos | CC BY-SA | Solo pista: 37 artículos citan cultura popular |
| Pleiades | 8.548 lugares, 8.048 con coordenadas | Abierta según el archivo; confirmar atribución | Referencia para el mapa |
| Wikidata | 5.618 filas de alias | CC0 | Nombres en español |
| Perseus | 3.473 textos en XML | CC BY-SA 4.0 | Comprobar las citas |

El `LEEME.txt` del archivo dice: **solo uso privado, no se distribuye ni se publica nada**.

Los tres ZIP internos ya están identificados: datos GIS de Pleiades (19 archivos), Perseus griego (3.500 entradas) y Perseus latino (1.387 entradas). P0 no los necesita.

## Regla de publicación
- Nada del archivo se copia al juego: ni textos, ni imágenes, ni tablas.
- Los textos del juego se escriben desde cero en español, a partir de los hechos del mito y de la fuente antigua citada.
- Antes de publicar o cobrar, revisar licencias con un profesional. Esto no es asesoría legal.

## Lo que el esquema anterior daba por hecho y no se cumple
| Suposición | Realidad |
|---|---|
| Fichas con resumen, dominios y debilidades | Solo hay nombre, tipo y una descripción corta en inglés. 1.019 entidades no tienen ni eso |
| Relación `rival` | No existe. Lo más cercano: `fights` (364) y `competes` (101) |
| Relación `guards` abundante | 67 casos |
| `patron` une dios y héroe | 158 casos de `is divine patron`. El protegido está en el campo `de` del JSONL; el CSV lo pierde |
| Los monstruos están clasificados | El Minotauro, Cerbero, Medusa, el león de Nemea y el jabalí de Calidón figuran como `mortales_otros` |
| Los nombres están en español | Solo 880 de 9.446 entidades se pueden cruzar con un nombre español |
| Más relaciones significa más poder | Mide cuánto se las cita: la fórmula propuesta llega a su tope con 10 relaciones |

Lo aprovechable: el objeto usado para matar aparece en 356 relaciones `kills` (campo `usando`). Está **solo en el JSONL**; el CSV lo pierde. No hay referencias rotas entre las 71.860 comprobadas.

## Decisión: fichas a mano, sin exportador
Tres mitos necesitan unas 60 fichas. Escribirlas cuesta menos que construir y corregir un exportador, y da mejor texto. Si algún día hay más de 10 mitos, se reconsidera.

## Ficha del juego
Un archivo por mito. Solo campos que el juego usa:

```json
{
  "id": "asterion",
  "tipo": "guardian",
  "nombre": "Asterión",
  "texto": "Frase propia, escrita para el juego.",
  "segun_fuentes": "Resumen propio de lo que cuentan los autores antiguos.",
  "fuentes": ["Apolodoro, Biblioteca 3.1.4", "Plutarco, Teseo 15"],
  "manto_id": "8190206",
  "vida": 50,
  "patrones": [["embestida", "acecho", "embestida"], ["furia", "embestida"]]
}
```

`manto_id` es opcional y solo sirve para volver a la fuente. Una prueba comprueba ids únicos, referencias existentes y fuentes no vacías.

## Entidades del Laberinto ya localizadas
Minotauro 8190206 · Laberinto de Cnoso 8190204 · Teseo 8188822 · Ariadna 8187817 · hilo de Ariadna 8190210 · Minos 8189835 · Pasífae 8189123 · Dédalo 8188128 · Creta 8188818 · Poseidón 8188403
