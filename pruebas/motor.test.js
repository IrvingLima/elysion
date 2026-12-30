import test from 'node:test';
import assert from 'node:assert/strict';
import { COMPANEROS, INTENCIONES, REGLAS, aplicar, impedimento, iniciarCombate, intencionesVisibles } from '../js/motor.js';
import { ESTRATEGIAS, enemigos, simular } from './simulador.js';

const asterion = enemigos.find((f) => f.id === 'asterion');
const comun = enemigos.find((f) => f.tipo === 'comun');
const TODAS = [
  ...['golpe', 'tecnica', 'guardia', 'hablar', 'huir'].map((tipo) => ({ tipo })),
  ...COMPANEROS.map((companero) => ({ tipo: 'relevo', companero })),
];
// Combate con la próxima intención fijada
const contra = (intencion, cambios = {}) => {
  const e = iniciarCombate(asterion, 1, cambios);
  e.cola[0] = intencion;
  return e;
};
const hacer = (e, tipo, companero) => aplicar(e, { tipo, companero }).estado;

test('los datos de los enemigos son válidos', () => {
  assert.equal(new Set(enemigos.map((f) => f.id)).size, enemigos.length);
  for (const f of enemigos) {
    assert.ok(f.nombre && f.texto && f.vida > 0, f.id);
    assert.ok(f.propio || f.fuentes?.length, `${f.id}: ni fuentes ni marcado como propio`);
    assert.ok(f.patrones.length && f.patrones.every((p) => p.length && p.every((i) => i in INTENCIONES)), f.id);
  }
});

test('cada acción hace lo que promete', () => {
  const furia = INTENCIONES.furia.dano;
  let e = hacer(contra('furia'), 'golpe');
  assert.equal(e.enemigo.vida, asterion.vida - REGLAS.golpe);
  assert.equal(e.heroe.vida, REGLAS.vida - furia);

  e = hacer(contra('furia'), 'tecnica');
  assert.equal(e.enemigo.vida, asterion.vida - REGLAS.tecnica);
  assert.equal(e.heroe.vida, REGLAS.vida - furia * 2);
  assert.equal(e.heroe.vigor, REGLAS.vigor - REGLAS.costeTecnica);

  e = hacer(contra('furia'), 'guardia');
  assert.equal(e.heroe.vida, REGLAS.vida - furia / 2);
  assert.equal(e.heroe.vigor, REGLAS.vigor + 1);

  e = hacer(contra('furia'), 'relevo', 'escudera');
  assert.equal(e.heroe.vida, REGLAS.vida);
  assert.equal(e.companeros.escudera.vida, REGLAS.vidaCompanero - furia / 2);
  assert.equal(e.heroe.vigor, REGLAS.vigorMax);
});

test('relevo: espera compartida, sin repetir, y la rapsoda revela dos intenciones', () => {
  let e = hacer(contra('acecho'), 'relevo', 'rapsoda');
  assert.equal(intencionesVisibles(e).length, 2);
  const [, segunda] = intencionesVisibles(e);
  assert.match(impedimento(e, { tipo: 'relevo', companero: 'escudera' }), /Espera 2/);
  e = hacer(e, 'golpe');
  assert.deepEqual(intencionesVisibles(e), [segunda]);
  e = hacer(e, 'golpe');
  assert.equal(impedimento(e, { tipo: 'relevo', companero: 'escudera' }), null);
  assert.match(impedimento(e, { tipo: 'relevo', companero: 'rapsoda' }), /Acaba de relevarte/);
  e.companeros.escudera.vida = 0;
  assert.equal(impedimento(e, { tipo: 'relevo', companero: 'rapsoda' }), null, 'si solo queda una, puede repetir');
  assert.match(impedimento(e, { tipo: 'relevo', companero: 'escudera' }), /Ha caído/);
});

test('hablar y huir solo cuando toca', () => {
  const hablar = { tipo: 'hablar' };
  const e = contra('acecho', { sabeHablar: true });
  assert.match(impedimento(e, hablar), /Todavía/);
  e.enemigo.vida = asterion.vida / 2;
  assert.equal(aplicar(e, hablar).estado.fin, 'palabra');
  assert.match(impedimento({ ...e, sabeHablar: false }, hablar), /Aún no sabes/);
  assert.match(impedimento(e, { tipo: 'huir' }), /No hay salida/);
  assert.equal(hacer(iniciarCombate(comun, 1), 'huir').fin, 'huida');
});

test('al 50 % cambia el patrón y caduca lo revelado', () => {
  const e = contra('acecho');
  e.enemigo.vida = asterion.vida / 2 + REGLAS.golpe;
  e.reveladas = 2;
  const r = aplicar(e, { tipo: 'golpe' });
  assert.equal(r.estado.enemigo.fase, 1);
  assert.equal(r.estado.reveladas, 1);
  assert.ok(r.eventos.some((x) => x.tipo === 'fase'));
});

test('una acción imposible falla y no cambia nada', () => {
  const e = contra('acecho');
  e.heroe.vigor = 0;
  const antes = structuredClone(e);
  assert.throws(() => aplicar(e, { tipo: 'tecnica' }), /vigor/);
  assert.throws(() => aplicar(e, { tipo: 'inventada' }));
  assert.throws(() => aplicar(e, { tipo: 'relevo', companero: '__proto__' }));
  assert.deepEqual(e, antes);
});

test('500 combates al azar: sin estados imposibles y recargar da lo mismo', () => {
  for (let semilla = 1; semilla <= 500; semilla++) {
    let e = iniciarCombate(enemigos[semilla % enemigos.length], semilla, { sabeHablar: semilla % 2 === 0 });
    for (let n = semilla; !e.fin && e.turno < 60; n = (n * 31 + 7) % 10007) {
      const posibles = TODAS.filter((a) => !impedimento(e, a));
      const accion = posibles[n % posibles.length];
      const antes = JSON.stringify(e);
      const r = aplicar(e, accion);
      assert.equal(JSON.stringify(e), antes, 'aplicar no toca el estado recibido');
      assert.deepEqual(aplicar(JSON.parse(antes), accion), r, 'guardar y cargar no cambia el resultado');
      e = r.estado;
      assert.ok(e.heroe.vida >= 0 && e.heroe.vigor >= 0 && e.heroe.vigor <= REGLAS.vigorMax && e.enemigo.vida >= 0);
      assert.ok(COMPANEROS.every((c) => e.companeros[c].vida >= 0));
    }
    if (e.fin) assert.match(impedimento(e, { tipo: 'golpe' }), /terminado/);
  }
});

test('equilibrio contra el guardián', () => {
  const r = Object.fromEntries(Object.entries(ESTRATEGIAS).map(([n, f]) => [n, simular(asterion, f)]));
  assert.ok(r.leer.victorias >= 0.8, `leer gana ${r.leer.victorias}`);
  assert.ok(r.leer.turnos >= 8 && r.leer.turnos <= 14, `dura ${r.leer.turnos}`);
  for (const n of ['solo golpe', 'solo técnica', 'solo guardia', 'siempre relevo', 'relevo y técnica']) {
    assert.ok(r[n].victorias <= 0.4, `${n} gana ${r[n].victorias}`);
  }
  for (const [accion, uso] of Object.entries(r.leer.usos)) assert.ok(uso <= 0.6, `${accion} domina: ${uso}`);
  for (const c of COMPANEROS) assert.ok(r.leer.usos[c] >= 0.05, `${c} no se usa`);
});

test('los combates comunes duran de 3 a 6 turnos y leer conserva más vida', () => {
  for (const f of enemigos.filter((x) => x.tipo === 'comun')) {
    const leer = simular(f, ESTRATEGIAS.leer);
    assert.ok(leer.turnos >= 3 && leer.turnos <= 6, `${f.id} dura ${leer.turnos}`);
    assert.ok(leer.vida > simular(f, ESTRATEGIAS['solo golpe']).vida, f.id);
  }
});
