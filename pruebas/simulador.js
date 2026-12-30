// node pruebas/simulador.js  -> tabla de victorias por enemigo y estrategia
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { COMPANEROS, INTENCIONES, aplicar, impedimento, iniciarCombate, intencionesVisibles } from '../js/motor.js';

export const { enemigos } = JSON.parse(readFileSync(new URL('../datos/laberinto.json', import.meta.url)));

const puede = (e, a) => !impedimento(e, a);
const GOLPE = { tipo: 'golpe' }, TECNICA = { tipo: 'tecnica' }, GUARDIA = { tipo: 'guardia' };
const relevo = (e) => COMPANEROS.map((companero) => ({ tipo: 'relevo', companero })).find((a) => puede(e, a));

// Reglas que un jugador atento puede seguir mirando solo lo visible
function leer(e, { conRelevo = true, conTecnica = true } = {}) {
  const [ahora, luego] = intencionesVisibles(e);
  const dano = INTENCIONES[ahora].dano;
  const tecnica = conTecnica && puede(e, TECNICA);
  if (e.enemigo.vida <= e.heroe.golpe) return GOLPE;
  if (tecnica && e.enemigo.vida <= e.heroe.tecnica) return TECNICA;
  if (dano === 0) return tecnica ? TECNICA : luego === 'acecho' ? GUARDIA : GOLPE;
  const r = conRelevo && relevo(e);
  if (r) return r;
  return dano >= INTENCIONES.furia.dano || e.heroe.vida <= dano ? GUARDIA : GOLPE;
}

export const ESTRATEGIAS = {
  leer: (e) => leer(e),
  'leer sin relevo': (e) => leer(e, { conRelevo: false }),
  'leer sin técnica': (e) => leer(e, { conTecnica: false }),
  'solo golpe': () => GOLPE,
  'solo técnica': (e) => (puede(e, TECNICA) ? TECNICA : GOLPE),
  'solo guardia': () => GUARDIA,
  'siempre relevo': (e) => relevo(e) ?? GOLPE,
  'relevo y técnica': (e) => relevo(e) ?? (puede(e, TECNICA) ? TECNICA : GOLPE),
};

export function simular(ficha, estrategia, veces = 1000, opciones = {}) {
  let victorias = 0, turnos = 0, acciones = 0, vida = 0;
  const usos = {};
  for (let semilla = 1; semilla <= veces; semilla++) {
    let e = iniciarCombate(ficha, semilla * 7919, opciones);
    // Tope: solo guardia puede no acabar nunca; cuenta como no ganar
    while (!e.fin && e.turno <= 100) {
      const a = estrategia(e);
      const clave = a.companero ?? a.tipo;
      usos[clave] = (usos[clave] ?? 0) + 1;
      acciones++;
      e = aplicar(e, a).estado;
    }
    turnos += e.turno;
    if (e.fin === 'victoria') { victorias++; vida += e.heroe.vida; }
  }
  return {
    victorias: victorias / veces, turnos: turnos / veces, vida: victorias ? vida / victorias : 0,
    usos: Object.fromEntries(Object.entries(usos).map(([k, n]) => [k, n / acciones])),
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  for (const ficha of enemigos) {
    console.log(`\n${ficha.nombre}`);
    console.table(Object.fromEntries(Object.entries(ESTRATEGIAS).map(([nombre, f]) => {
      const r = simular(ficha, f);
      return [nombre, {
        'victorias %': +(r.victorias * 100).toFixed(1), turnos: +r.turnos.toFixed(1), 'vida al ganar': +r.vida.toFixed(1),
        usos: Object.entries(r.usos).map(([k, v]) => `${k} ${Math.round(v * 100)}`).join(', '),
      }];
    })));
  }
}
