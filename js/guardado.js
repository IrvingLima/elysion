// Guardado con respaldo. Lo leído (y más si es importado) no es fiable: se valida entero.
import { COMPANEROS, INTENCIONES, REGLAS } from './motor.js';
import { ARMAS, ORIGENES, VERSION, vidaMax } from './partida.js';

export const RANURAS = [1, 2];
const clave = (n, extra = '') => `elysion.${n}${extra}`;
const entero = (x, min, max) => Number.isInteger(x) && x >= min && x <= max;
const objeto = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);

function combateValido(c, escena, mundo) {
  const ficha = mundo.enemigos[escena.combate?.enemigo];
  return objeto(c) && ficha && entero(c.azar, 0, 2 ** 32 - 1) && entero(c.turno, 1, 1e6)
    && [null, 'victoria', 'derrota', 'huida', 'palabra'].includes(c.fin) && typeof c.sabeHablar === 'boolean'
    && objeto(c.heroe) && entero(c.heroe.vidaMax, 1, 99) && entero(c.heroe.vida, 0, c.heroe.vidaMax)
    && entero(c.heroe.vigor, 0, REGLAS.vigorMax)
    && ['golpe', 'tecnica', 'contra'].every((k) => entero(c.heroe[k], 0, 99))
    && objeto(c.companeros) && COMPANEROS.every((k) => objeto(c.companeros[k])
      && entero(c.companeros[k].vida, 0, REGLAS.vidaCompanero) && entero(c.companeros[k].opinion, -3, 3))
    && entero(c.espera, 0, REGLAS.esperaRelevo) && [null, ...COMPANEROS].includes(c.ultimoRelevo)
    && objeto(c.enemigo) && c.enemigo.id === ficha.id && c.enemigo.vidaMax === ficha.vida
    && entero(c.enemigo.vida, 0, ficha.vida) && entero(c.enemigo.fase, 0, ficha.patrones.length - 1)
    && JSON.stringify(c.enemigo.patrones) === JSON.stringify(ficha.patrones)
    && c.enemigo.guardian === (ficha.tipo === 'guardian') && c.enemigo.escucha === !!ficha.escucha
    && entero(c.reveladas, 1, 2) && Array.isArray(c.cola) && c.cola.length >= 2 && c.cola.length <= 3
    && c.cola.every((i) => typeof i === 'string' && Object.hasOwn(INTENCIONES, i));
}

export function valida(p, mundo) {
  const existe = (id) => typeof id === 'string' && Object.hasOwn(mundo.escenas, id);
  return objeto(p) && p.version === VERSION && entero(p.azar, 0, 2 ** 32 - 1)
    && typeof p.nombre === 'string' && p.nombre.length > 0 && p.nombre.length <= 16
    && Object.hasOwn(ORIGENES, p.origen) && Object.hasOwn(ARMAS, p.arma) && entero(p.mejora, 0, 2)
    && entero(p.kleos, 0, 1e6) && entero(p.obolos, 0, 1e6) && entero(p.enRiesgo, 0, p.obolos)
    && entero(p.derrotas, 0, 1e6) && entero(p.vida, 0, vidaMax(p))
    && objeto(p.opinion) && COMPANEROS.every((c) => entero(p.opinion[c], -3, 3))
    && Array.isArray(p.marcas) && p.marcas.length < 200 && p.marcas.every((m) => typeof m === 'string')
    && objeto(p.hechas) && Object.entries(p.hechas).every(([a, b]) => existe(a) && existe(b) && sinCiclo(p.hechas, a))
    && existe(p.escena) && (p.sala === null || existe(p.sala))
    && (mundo.escenas[p.escena].combate ? combateValido(p.combate, mundo.escenas[p.escena], mundo) : p.combate === null);
}
function sinCiclo(hechas, id) {
  const vistas = new Set();
  while (Object.hasOwn(hechas, id)) {
    if (vistas.has(id)) return false;
    vistas.add(id);
    id = hechas[id];
  }
  return true;
}

export function leer(texto, mundo) {
  try {
    const p = JSON.parse(texto);
    return valida(p, mundo) ? p : null;
  } catch {
    return null;
  }
}

// shortcut: dos pestañas con la misma ranura se pisan; usar el evento «storage» si llega a molestar
export function guardar(almacen, n, partida, mundo) {
  try {
    const anterior = almacen.getItem(clave(n));
    if (anterior && leer(anterior, mundo)) almacen.setItem(clave(n, '.respaldo'), anterior);
    almacen.setItem(clave(n), JSON.stringify(partida));
    return true;
  } catch {
    return false; // lleno o bloqueado: la pantalla avisa y ofrece exportar
  }
}

// { partida, aviso: null | 'respaldo' | 'danada' }
export function cargar(almacen, n, mundo) {
  let texto = null, respaldo = null;
  try {
    texto = almacen.getItem(clave(n));
    respaldo = almacen.getItem(clave(n, '.respaldo'));
  } catch {
    return { partida: null, aviso: null };
  }
  const partida = texto && leer(texto, mundo);
  if (partida) return { partida, aviso: null };
  if (texto) {
    try { almacen.setItem(clave(n, '.danada'), texto); } catch { /* sigue en su sitio hasta el próximo guardado */ }
  }
  const salvada = respaldo && leer(respaldo, mundo);
  if (salvada) return { partida: salvada, aviso: 'respaldo' };
  return { partida: null, aviso: texto || respaldo ? 'danada' : null };
}

export const textoDanado = (almacen, n) => almacen.getItem(clave(n, '.danada')) ?? almacen.getItem(clave(n));
export function borrar(almacen, n) {
  for (const extra of ['', '.respaldo', '.danada']) almacen.removeItem(clave(n, extra));
}
