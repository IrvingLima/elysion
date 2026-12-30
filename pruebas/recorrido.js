// Ayudas comunes y recorrido exhaustivo. Un archivo de prueba por origen para que corran en paralelo
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cerrarCombate, crear, crearMundo, elegir, nivel, opciones, textos, vidaMax } from '../js/partida.js';
import { valida } from '../js/guardado.js';

const json = (n) => JSON.parse(readFileSync(new URL(`../datos/${n}.json`, import.meta.url)));
export const mundo = crearMundo(json('polis'), json('laberinto'));
export const nueva = (extra = {}) => crear({ nombre: 'Kael', origen: 'atenas', arma: 'xiphos', ...extra }, 42, mundo);
export const con = (p, fin) => cerrarCombate({ ...p, combate: { ...p.combate, fin } }, mundo).partida;

// Recorre todas las decisiones y todos los resultados de combate. Los óbolos entran en la clave
function explorar(origen) {
  const clave = (p) => JSON.stringify([p.escena, [...p.marcas].sort(), p.hechas, p.opinion, p.obolos, p.sala, p.mejora]);
  const inicio = nueva({ origen });
  const vistos = new Map([[clave(inicio), { p: inicio, padres: [] }]]);
  const cola = [clave(inicio)];
  for (let k = 0; k < cola.length; k++) {
    const { p } = vistos.get(cola[k]);
    assert.ok(valida(p, mundo), `guardado no válido en ${p.escena}`);
    assert.ok(textos(p, mundo).length, `sin texto en ${p.escena}`);
    let hijos;
    if (p.combate) {
      const fines = ['victoria'];
      // Una derrota por historia basta: repetirla solo gasta óbolos
      if (mundo.escenas[p.escena].combate.derrota || p.derrotas < 1) fines.push('derrota');
      if (!p.combate.enemigo.guardian) fines.push('huida');
      if (p.combate.sabeHablar && p.combate.enemigo.escucha) fines.push('palabra');
      hijos = fines.map((f) => con(p, f));
    } else {
      const posibles = opciones(p, mundo).filter((o) => !o.motivo);
      assert.ok(posibles.length, `sin salida en ${p.escena}`);
      hijos = posibles.map((o) => elegir(p, o.i, mundo).partida);
    }
    for (const h of hijos) {
      const c = clave(h);
      if (!vistos.has(c)) { vistos.set(c, { p: h, padres: [] }); cola.push(c); }
      vistos.get(c).padres.push(cola[k]);
    }
  }
  return vistos;
}

export function probarRecorrido(origen) {
  test(`recorrido completo desde ${origen}: tres finales y ningún bloqueo`, () => {
    const vistos = explorar(origen);
    const finales = [...vistos].filter(([, v]) => v.p.escena === 'epilogo');
    for (const f of ['fin-matar', 'fin-liberar', 'fin-encierro']) {
      assert.ok(finales.some(([, v]) => v.p.marcas.includes(f)), `${f} no se alcanza`);
    }
    // Desde cualquier estado se puede llegar a un final
    const llegan = new Set(finales.map(([c]) => c));
    const cola = [...llegan];
    while (cola.length) for (const c of vistos.get(cola.pop()).padres) if (!llegan.has(c)) { llegan.add(c); cola.push(c); }
    const atascado = [...vistos].find(([c]) => !llegan.has(c));
    assert.equal(atascado, undefined, atascado?.[0]);
    // Las compañeras pueden llegar a los dos extremos antes del guardián, y siempre se llega con nivel 2
    const ante = [...vistos.values()].map((v) => v.p).filter((p) => p.escena === 'asterion');
    for (const c of ['escudera', 'rapsoda']) for (const n of [3, -3]) assert.ok(ante.some((p) => p.opinion[c] === n), `${c} ${n}`);
    assert.ok(ante.every((p) => nivel(p) === 2 && p.vida === vidaMax(p)));
    // La mejora se puede pagar antes del guardián
    assert.ok(ante.some((p) => p.mejora === 1));
    const visitadas = new Set([...vistos.values()].map((v) => v.p.escena));
    if (origen === 'creta') assert.deepEqual(Object.keys(mundo.escenas).filter((e) => !visitadas.has(e)), []);
  });
}
