// Reglas de combate. Sin pantalla: aplicar(estado, accion) -> { estado, eventos }

export const REGLAS = {
  vida: 32, vigor: 3, vigorMax: 5, vidaCompanero: 20,
  golpe: 4, tecnica: 9, contra: 0, costeTecnica: 2, relevo: 4, vigorRelevo: 2, esperaRelevo: 2,
};
export const COMPANEROS = ['escudera', 'rapsoda'];
export const INTENCIONES = {
  acecho: { dano: 0 },
  embestida: { dano: 6 },
  furia: { dano: 12 },
};

// mulberry32: la posición vive en el estado, así que recargar no cambia el resultado
export function azar(estado) {
  estado.azar = (estado.azar + 0x6d2b79f5) >>> 0;
  let t = estado.azar;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
}

function llenarCola(estado) {
  const patron = estado.enemigo.patrones[estado.enemigo.fase];
  while (estado.cola.length < 3) estado.cola.push(patron[Math.floor(azar(estado) * patron.length)]);
}

// heroe: vida, vidaMax y daños propios. opinion: de -3 a 3 por compañera
export function iniciarCombate(ficha, semilla, { sabeHablar = false, heroe = {}, opinion = {} } = {}) {
  const estado = {
    azar: semilla >>> 0, turno: 1, fin: null, sabeHablar,
    heroe: {
      vida: REGLAS.vida, vidaMax: REGLAS.vida, vigor: REGLAS.vigor,
      golpe: REGLAS.golpe, tecnica: REGLAS.tecnica, contra: REGLAS.contra, ...heroe,
    },
    companeros: Object.fromEntries(COMPANEROS.map((c) => [c, { vida: REGLAS.vidaCompanero, opinion: opinion[c] ?? 0 }])),
    espera: 0, ultimoRelevo: null,
    enemigo: {
      id: ficha.id, vida: ficha.vida, vidaMax: ficha.vida, fase: 0,
      patrones: ficha.patrones, guardian: ficha.tipo === 'guardian', escucha: !!ficha.escucha,
    },
    cola: [], reveladas: 1,
  };
  llenarCola(estado);
  return estado;
}

// Lo único que la pantalla y las estrategias pueden enseñar o usar de la cola
export const intencionesVisibles = (estado) => estado.cola.slice(0, estado.reveladas);

// null si se puede hacer; si no, el motivo que se enseña al jugador
export function impedimento(estado, accion) {
  const { heroe, enemigo, companeros } = estado;
  if (estado.fin) return 'El combate ha terminado';
  switch (accion.tipo) {
    case 'golpe':
    case 'guardia':
      return null;
    case 'tecnica':
      return heroe.vigor < REGLAS.costeTecnica ? 'Te falta vigor' : null;
    case 'relevo': {
      if (!COMPANEROS.includes(accion.companero)) return 'Elige quién entra';
      if (companeros[accion.companero].vida <= 0) return 'Ha caído';
      if (estado.espera > 0) return `Espera ${estado.espera} ${estado.espera === 1 ? 'turno' : 'turnos'}`;
      const quedaOtro = COMPANEROS.some((c) => c !== accion.companero && companeros[c].vida > 0);
      return estado.ultimoRelevo === accion.companero && quedaOtro ? 'Acaba de relevarte' : null;
    }
    case 'hablar':
      if (!enemigo.escucha) return 'No atiende a palabras';
      if (!estado.sabeHablar) return 'Aún no sabes qué decirle';
      return enemigo.vida > enemigo.vidaMax / 2 ? 'Todavía no te escucha' : null;
    case 'huir':
      return enemigo.guardian ? 'No hay salida' : null;
    default:
      return 'Acción desconocida';
  }
}

export function aplicar(anterior, accion) {
  const motivo = impedimento(anterior, accion);
  if (motivo) throw new Error(motivo);

  const estado = structuredClone(anterior);
  const { heroe, enemigo, companeros } = estado;
  const eventos = [];
  const terminar = (fin) => {
    estado.fin = fin;
    eventos.push({ tipo: 'fin', fin });
    return { estado, eventos };
  };
  const ganarVigor = (n) => { heroe.vigor = Math.min(REGLAS.vigorMax, heroe.vigor + n); };

  if (accion.tipo === 'huir') return terminar('huida');
  if (accion.tipo === 'hablar') return terminar('palabra');

  // Con opinión 3 la compañera pega más; con -3 te deja recuperar menos aliento
  const opinion = companeros[accion.companero]?.opinion ?? 0;
  const dano = {
    golpe: heroe.golpe, tecnica: heroe.tecnica, guardia: heroe.contra,
    relevo: REGLAS.relevo + (opinion >= 3 ? 2 : 0),
  }[accion.tipo];
  if (dano) {
    enemigo.vida = Math.max(0, enemigo.vida - dano);
    eventos.push({ tipo: 'dano', a: 'enemigo', dano, con: accion.tipo });
  }
  if (accion.tipo === 'tecnica') heroe.vigor -= REGLAS.costeTecnica;
  if (accion.tipo === 'guardia') ganarVigor(1);
  if (accion.tipo === 'relevo') ganarVigor(REGLAS.vigorRelevo - (opinion <= -3 ? 1 : 0));
  if (enemigo.vida === 0) return terminar('victoria');

  // El enemigo cumple la intención que estaba a la vista
  const intencion = estado.cola.shift();
  estado.reveladas = Math.max(1, estado.reveladas - 1);
  let golpe = INTENCIONES[intencion].dano;
  const blanco = accion.tipo === 'relevo' ? accion.companero : 'heroe';
  if (accion.tipo === 'tecnica') golpe *= 2;
  if (accion.tipo === 'guardia' || blanco === 'escudera') golpe /= 2;
  const objetivo = blanco === 'heroe' ? heroe : companeros[blanco];
  objetivo.vida = Math.max(0, objetivo.vida - golpe);
  eventos.push({ tipo: 'intencion', intencion, a: blanco, dano: golpe, expuesto: accion.tipo === 'tecnica' && golpe > 0 });
  if (objetivo.vida === 0) {
    if (blanco === 'heroe') return terminar('derrota');
    eventos.push({ tipo: 'caido', companero: blanco });
  }

  if (accion.tipo === 'relevo') {
    estado.espera = REGLAS.esperaRelevo;
    estado.ultimoRelevo = accion.companero;
    if (accion.companero === 'rapsoda') estado.reveladas = 2;
  } else if (estado.espera > 0) estado.espera--;

  if (enemigo.fase + 1 < enemigo.patrones.length && enemigo.vida <= enemigo.vidaMax / 2) {
    enemigo.fase++;
    estado.cola = [];
    estado.reveladas = 1; // lo que se había visto ya no vale
    eventos.push({ tipo: 'fase', fase: enemigo.fase });
  }
  llenarCola(estado);
  estado.turno++;
  return { estado, eventos };
}
