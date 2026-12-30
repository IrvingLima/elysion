# Arquitectura y orden de trabajo

## Técnica
- HTML, CSS y JavaScript con módulos ES. Sin framework, sin dependencias y sin compilar.
- Se abre con un servidor local (`python -m http.server`). **Con doble clic no funciona**: los módulos ES y el modo sin conexión lo impiden.
- El motor no toca la pantalla: `aplicar(estado, accion) → { estado, eventos }`. La interfaz solo dibuja eventos.
- Azar con semilla y su posición guardada en la partida. Recargar no cambia el resultado. El tiempo del juego son días internos, nunca el reloj real.

```
./
  index.html  estilo.css
  js/motor.js        combate y azar
  js/partida.js      escenas, decisiones y consecuencias
  js/guardado.js     guardar, validar, migrar, exportar
  js/ui.js           pantallas
  datos/             polis.json y laberinto.json: todo el texto y los enemigos
  recursos/          imágenes
  sw.js              modo sin conexión
  pruebas/           node --test
```

Se divide un archivo cuando estorbe, no antes. Esta carpeta es la raíz del repositorio. El archivo de fuentes (unos 430 MB) queda fuera y nunca se sube.

## Guardado
- `localStorage`, con 2 ranuras y un respaldo por ranura. La partida ocupa pocos KB; IndexedDB no hace falta.
- Se guarda tras cada acción. Primero se copia la última partida válida al respaldo y luego se escribe la nueva.
- Al cargar se valida. Si falla, se usa el respaldo y se avisa. **Una partida dañada no se borra**: se puede exportar.
- Exportar e importar un archivo JSON. Lo importado se trata como dato no fiable: se valida y nunca se inserta como HTML.
- Si no se puede guardar, aviso visible y opción de exportar. El navegador puede borrar los datos, por eso el juego recuerda exportar al terminar un mito.
- Cada partida lleva número de versión. Las migraciones empiezan con el primer cambio de formato.

## Orden P0
**Estado: las seis entregas están hechas (v0.6.0).** Queda la puerta de P0: probarlo con tres personas.

El orden anterior dejaba el combate para la tercera entrega. Es la mayor duda del proyecto, así que va primero.

| # | Entrega | Quedó bien si |
|---|---|---|
| 1 | Motor de combate, azar con semilla y simulador | Contra el guardián, en 1.000 combates por estrategia: leer la intención gana al menos el 80 %; repetir una sola acción, o relevar siempre que se pueda, gana como mucho el 40 %. Los dos compañeros se usan. Misma semilla, mismo resultado |
| 2 | Pantalla de combate en móvil | **El creador juega 5 combates y quiere otro.** Cabe en 360 × 640 px |
| 3 | Guardado | Cerrar en cualquier turno y volver deja el mismo estado y el mismo azar. Una partida dañada se recupera del respaldo |
| 4 | Laberinto completo | Los tres desenlaces se alcanzan y ninguna combinación deja la partida bloqueada |
| 5 | Creación, polis, compañeros y economía mínima | Bucle completo sin explicación externa. La polis reacciona distinto a cada desenlace |
| 6 | Modo sin conexión, accesibilidad y pulido | Funciona sin red. Todo se puede jugar con teclado y con movimiento reducido |

**Puerta de la entrega 2:** si el combate no divierte, se rediseña antes de seguir.

**Puerta de P0:** tres personas ajenas al proyecto completan el Laberinto sin ayuda y alguna pregunta por el siguiente mito.

## Pruebas
Reglas de combate con semilla fija, validación de datos, ida y vuelta del guardado, recuperación de partida dañada y recorrido automático de los tres desenlaces. Todo con `node --test`, sin instalar nada.
