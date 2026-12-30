import test from 'node:test';
import assert from 'node:assert/strict';
import { ARMAS, combatir, elegir, vidaMax } from '../js/partida.js';
import { borrar, cargar, guardar, leer, textoDanado } from '../js/guardado.js';
import { impedimento } from '../js/motor.js';
import { ESTRATEGIAS, simular } from './simulador.js';
import { con, mundo, nueva } from './recorrido.js';

test('las escenas apuntan a sitios que existen', () => {
  const hay = (id) => assert.ok(id === '@sala' || mundo.escenas[id], `falta la escena ${id}`);
  hay('despertar');
  for (const [id, e] of Object.entries(mundo.escenas)) {
    assert.ok(e.lugar && e.fondo && e.texto.length, id);
    assert.ok(!e.combate !== !e.opciones, `${id}: o combate u opciones`);
    for (const o of e.opciones ?? []) { hay(o.ir); assert.ok(o.t, id); }
    if (e.combate) {
      const f = mundo.enemigos[e.combate.enemigo];
      assert.ok(f, `${id}: enemigo`);
      hay(e.combate.victoria);
      if (f.tipo !== 'guardian') hay(e.combate.huida);
      if (f.escucha) hay(e.combate.palabra);
    }
  }
});

test('perder quita el 25 % de lo recogido en la salida y nada más', () => {
  const p = nueva();
  Object.assign(p, { obolos: 50, enRiesgo: 30, kleos: 20, sala: 'umbral', escena: 'umbral' });
  const dentro = elegir(p, 0, mundo).partida;
  const q = con(dentro, 'derrota');
  assert.equal(q.obolos, 42);
  assert.deepEqual([q.kleos, q.escena, q.sala, q.vida, q.enRiesgo], [20, 'despertar', 'umbral', vidaMax(q), 0]);
});

test('el entrenamiento no castiga ni premia', () => {
  let p = nueva();
  p.escena = 'polis';
  p = elegir(p, 3, mundo).partida;
  const antes = [p.obolos, p.kleos];
  for (const fin of ['victoria', 'derrota', 'huida']) assert.deepEqual([con(p, fin).obolos, con(p, fin).kleos], antes);
});

test('crear exige nombre y opciones conocidas', () => {
  assert.throws(() => nueva({ nombre: '   ' }), /nombre/);
  assert.throws(() => nueva({ arma: 'constructor' }), /arma/);
  assert.equal(nueva({ nombre: 'x'.repeat(50) }).nombre.length, 16);
});

function almacenFalso(falla = false) {
  const m = new Map();
  return {
    m, getItem: (k) => m.get(k) ?? null, removeItem: (k) => m.delete(k),
    setItem: (k, v) => { if (falla) throw new Error('lleno'); m.set(k, v); },
  };
}

test('cerrar en cualquier turno y volver sigue exactamente igual', () => {
  const a = almacenFalso();
  let p = nueva();
  p.escena = 'polis';
  p = elegir(p, 3, mundo).partida;
  while (!p.combate.fin) {
    assert.ok(guardar(a, 1, p, mundo));
    const leida = cargar(a, 1, mundo).partida;
    assert.deepEqual(leida, p);
    const accion = ESTRATEGIAS.leer(p.combate);
    assert.equal(impedimento(p.combate, accion), null);
    assert.deepEqual(combatir(leida, accion, mundo), combatir(p, accion, mundo));
    p = combatir(p, accion, mundo).partida;
  }
});

test('una partida dañada se recupera del respaldo y no se pierde', () => {
  const a = almacenFalso();
  const p = nueva();
  const q = elegir(p, 0, mundo).partida;
  guardar(a, 1, p, mundo);
  guardar(a, 1, q, mundo);
  a.m.set('elysion.1', '{"version":1,"roto');
  const r = cargar(a, 1, mundo);
  assert.equal(r.aviso, 'respaldo');
  assert.deepEqual(r.partida, p);
  guardar(a, 1, r.partida, mundo);
  assert.equal(textoDanado(a, 1), '{"version":1,"roto', 'el texto dañado sigue disponible');
  assert.deepEqual(cargar(a, 1, mundo).partida, p);

  a.m.set('elysion.2', 'basura');
  assert.deepEqual(cargar(a, 2, mundo), { partida: null, aviso: 'danada' });
  borrar(a, 1);
  assert.deepEqual(cargar(a, 1, mundo), { partida: null, aviso: null });
});

test('si no se puede guardar, lo dice', () => assert.equal(guardar(almacenFalso(true), 1, nueva(), mundo), false));

test('no acepta partidas importadas manipuladas', () => {
  const p = nueva();
  p.escena = 'polis';
  const lucha = elegir(p, 3, mundo).partida;
  assert.ok(leer(JSON.stringify(lucha), mundo));
  const malas = [
    [p, (x) => { x.escena = '__proto__'; }], [p, (x) => { x.obolos = -5; }], [p, (x) => { x.version = 99; }],
    [p, (x) => { x.arma = 'toString'; }], [p, (x) => { x.hechas = { inicio: 'polis', polis: 'inicio' }; }],
    [p, (x) => { x.nombre = { a: 1 }; }], [p, (x) => { x.marcas = 'fin'; }], [p, (x) => { delete x.opinion; }],
    [lucha, (x) => { x.combate = null; }], [lucha, (x) => { x.combate.cola = ['nada', 'nada']; }],
    [lucha, (x) => { x.combate.enemigo.id = 'asterion'; }], [lucha, (x) => { x.combate.heroe.vida = 1e9; }],
  ];
  for (const [base, romper] of malas) {
    const x = structuredClone(base);
    romper(x);
    assert.equal(leer(JSON.stringify(x), mundo), null, romper.toString());
  }
  for (const t of ['', 'null', '[]', '3', '{}']) assert.equal(leer(t, mundo), null);
});

test('las tres armas sirven contra el guardián y ninguna rutina ciega gana', () => {
  for (const [n, a] of Object.entries(ARMAS)) {
    const heroe = { vida: 32, vidaMax: 32, golpe: a.golpe, tecnica: a.tecnica, contra: a.contra };
    const gana = (e) => simular(mundo.enemigos.asterion, ESTRATEGIAS[e], 1000, { heroe }).victorias;
    assert.ok(gana('leer') >= 0.8, `${n}: ${gana('leer')}`);
    for (const e of ['solo golpe', 'solo técnica', 'solo guardia', 'siempre relevo', 'relevo y técnica']) assert.ok(gana(e) <= 0.4, `${n} ${e}`);
  }
});
