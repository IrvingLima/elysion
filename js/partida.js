// Reglas de la partida: escenas, decisiones y consecuencias. Sin pantalla.
// Una escena tiene texto y opciones, o un combate. Las condiciones son marcas: { marca, no }.
import { COMPANEROS, aplicar, azar, iniciarCombate } from './motor.js';

export const VERSION = 1;
export const ORIGENES = {
  atenas: { nombre: 'Atenas', texto: 'Creciste a dos calles del ágora. En el puerto te reconocen.' },
  creta: { nombre: 'Creta', texto: 'Te fuiste en la infancia, pero aún lees las marcas de sus canteros.' },
  islas: { nombre: 'Las islas', texto: 'Sabes de barcos y de regatear. Empiezas con 10 óbolos más.' },
};
export const ARMAS = {
  xiphos: { nombre: 'Xifos', texto: 'Espada corta. Equilibrada: sirve para todo.', golpe: 4, tecnica: 9, contra: 0 },
  dory: { nombre: 'Dory', texto: 'Lanza. Tu guardia también hiere.', golpe: 4, tecnica: 8, contra: 2 },
  labrys: { nombre: 'Labrys', texto: 'Hacha doble. Golpe flojo, técnica brutal.', golpe: 3, tecnica: 11, contra: 0 },
};
const KLEOS_NIVEL = [0, 15, 55];
export const nivel = (p) => KLEOS_NIVEL.filter((k) => p.kleos >= k).length;
export const vidaMax = (p) => 24 + 4 * nivel(p);
export const arma = (p) => {
  const a = ARMAS[p.arma];
  return { golpe: a.golpe + p.mejora, tecnica: a.tecnica + p.mejora, contra: a.contra };
};

const lista = (x) => (x === undefined ? [] : [].concat(x));
const cumple = (p, si = {}) =>
  lista(si.marca).every((m) => p.marcas.includes(m)) && !lista(si.no).some((m) => p.marcas.includes(m));
const marcar = (p, m) => { if (!p.marcas.includes(m)) p.marcas.push(m); };

export function crear({ nombre, origen, arma: elegida }, semilla, mundo) {
  const limpio = String(nombre ?? '').trim().slice(0, 16);
  if (!limpio) throw new Error('Escribe un nombre');
  if (!Object.hasOwn(ORIGENES, origen) || !Object.hasOwn(ARMAS, elegida)) throw new Error('Elige origen y arma');
  const p = {
    version: VERSION, azar: semilla >>> 0, nombre: limpio, origen, arma: elegida, mejora: 0,
    kleos: 0, obolos: origen === 'islas' ? 20 : 10, enRiesgo: 0, vida: 0, derrotas: 0,
    opinion: Object.fromEntries(COMPANEROS.map((c) => [c, 0])),
    marcas: [`origen-${origen}`], hechas: {}, escena: null, sala: null, combate: null,
  };
  p.vida = vidaMax(p);
  entrar(p, 'inicio', mundo, []);
  return p;
}

// Cambia p. Las escenas «una» ya resueltas se saltan: así no se repiten premios ni decisiones
function entrar(p, id, mundo, eventos) {
  if (id === '@sala') id = p.sala;
  while (Object.hasOwn(p.hechas, id)) id = p.hechas[id];
  const escena = mundo.escenas[id];
  if (!escena) throw new Error(`No existe la escena ${id}`);
  p.escena = id;
  p.combate = null;
  if (escena.sala) p.sala = id;
  if (escena.seguro) p.enRiesgo = 0;
  if (escena.seguro || escena.descanso) p.vida = vidaMax(p);
  if (escena.combate) {
    azar(p);
    p.combate = iniciarCombate(mundo.enemigos[escena.combate.enemigo], p.azar, {
      sabeHablar: p.marcas.includes('enigma'), opinion: p.opinion,
      heroe: { vida: p.vida, vidaMax: vidaMax(p), ...arma(p) },
    });
    eventos.push({ tipo: 'combate' });
  }
}

function efectos(p, e = {}, eventos) {
  for (const m of lista(e.marca)) marcar(p, m);
  if (e.obolos) {
    p.obolos += e.obolos;
    p.enRiesgo += e.obolos;
    eventos.push({ tipo: 'obolos', n: e.obolos });
  }
  if (e.kleos) {
    const antes = nivel(p);
    p.kleos += e.kleos;
    eventos.push({ tipo: 'kleos', n: e.kleos });
    if (nivel(p) > antes) {
      p.vida = Math.min(vidaMax(p), p.vida + 4);
      eventos.push({ tipo: 'nivel', n: nivel(p) });
    }
  }
  if (e.mejora) p.mejora += e.mejora;
  for (const c of COMPANEROS) {
    if (!e[c]) continue;
    const antes = p.opinion[c];
    p.opinion[c] = Math.max(-3, Math.min(3, antes + e[c]));
    if (p.opinion[c] !== antes) eventos.push({ tipo: 'opinion', companero: c, n: p.opinion[c] - antes });
  }
}

export const textos = (p, mundo) => mundo.escenas[p.escena].texto
  .filter((t) => typeof t === 'string' || cumple(p, t.si))
  .map((t) => (t.t ?? t).replaceAll('{nombre}', p.nombre));

// Lo que se enseña: las que no se cumplen se ocultan, salvo que tengan pista
export const opciones = (p, mundo) => (mundo.escenas[p.escena].opciones ?? []).flatMap((o, i) => {
  if (!cumple(p, o.si)) return o.pista && cumple(p, o.pista.si) ? [{ i, t: o.t, motivo: o.pista.t }] : [];
  const falta = (o.coste ?? 0) - p.obolos;
  return [{ i, t: o.t, coste: o.coste, motivo: falta > 0 ? `Te faltan ${falta} óbolos` : null }];
});

export function elegir(anterior, i, mundo) {
  const visible = opciones(anterior, mundo).find((o) => o.i === i);
  if (anterior.combate || !visible) throw new Error('Esa opción no está disponible');
  if (visible.motivo) throw new Error(visible.motivo);
  const p = structuredClone(anterior);
  const eventos = [];
  const escena = mundo.escenas[p.escena];
  const o = escena.opciones[i];
  if (o.coste) {
    p.obolos -= o.coste;
    p.enRiesgo = Math.min(p.enRiesgo, p.obolos);
  }
  efectos(p, o.efectos, eventos);
  if (escena.una) p.hechas[p.escena] = o.ir;
  entrar(p, o.ir, mundo, eventos);
  return { partida: p, eventos };
}

export function combatir(anterior, accion, mundo) {
  if (!anterior.combate) throw new Error('No hay combate');
  const p = structuredClone(anterior);
  const { estado, eventos } = aplicar(p.combate, accion);
  p.combate = estado;
  p.vida = estado.heroe.vida;
  return { partida: p, eventos };
}

// Se llama cuando el jugador cierra el resultado del combate
export function cerrarCombate(anterior, mundo) {
  const fin = anterior.combate?.fin;
  if (!fin) throw new Error('El combate sigue');
  const p = structuredClone(anterior);
  const eventos = [];
  const c = mundo.escenas[p.escena].combate;
  let destino = c[fin];
  if (fin === 'victoria' || fin === 'palabra') {
    efectos(p, c.efectos, eventos);
    if (!c.repetible) p.hechas[p.escena] = destino;
  } else if (fin === 'derrota' && !destino) {
    const perdido = Math.ceil(p.enRiesgo / 4);
    p.obolos -= perdido;
    p.derrotas++;
    eventos.push({ tipo: 'derrota', perdido });
    destino = 'despertar';
  }
  entrar(p, destino, mundo, eventos);
  return { partida: p, eventos };
}

export const crearMundo = (...archivos) => ({
  escenas: Object.assign({}, ...archivos.map((a) => a.escenas)),
  enemigos: Object.fromEntries(archivos.flatMap((a) => a.enemigos).map((e) => [e.id, e])),
  fuentes: archivos.find((a) => a.fuentes)?.fuentes,
});
