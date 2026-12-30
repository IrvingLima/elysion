import { COMPANEROS, INTENCIONES, REGLAS, impedimento, intencionesVisibles } from './motor.js';
import { ARMAS, ORIGENES, cerrarCombate, combatir, crear, crearMundo, elegir, nivel, opciones, textos, vidaMax } from './partida.js';
import { RANURAS, borrar, cargar, guardar, leer, textoDanado } from './guardado.js';

const NOMBRES = { escudera: 'Nerea', rapsoda: 'Ione' };
const ANIMO = { '-3': 'Harta de ti', '-2': 'Molesta', '-1': 'Duda de ti', 0: 'Te observa', 1: 'Le caes bien', 2: 'Confía en ti', 3: 'Te seguiría a donde fuera' };
const AVISOS = {
  acecho: ['Acecha', 'Este turno no ataca'],
  embestida: ['Prepara una embestida', `${INTENCIONES.embestida.dano} de daño`],
  furia: ['Estalla de furia', `${INTENCIONES.furia.dano} de daño`],
};
const FINES = {
  victoria: ['Has ganado', 'Continuar'],
  derrota: ['Has caído', 'Abrir los ojos'],
  huida: ['Te has retirado', 'Continuar'],
  palabra: ['Te escucha', 'Continuar'],
};
const IMAGENES = { asterion: ['recursos/asterion-1.webp', 'recursos/asterion-2.webp'] };

const app = document.getElementById('app');
const voz = document.getElementById('voz');
const aviso = document.getElementById('aviso');
let mundo, ranura, partida;

// Todo texto entra como nodo de texto: una partida importada no puede meter HTML
function h(etiqueta, datos, ...hijos) {
  const el = document.createElement(etiqueta);
  for (const [k, v] of Object.entries(datos ?? {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...hijos.flat().filter((x) => x !== null && x !== undefined && x !== false));
  return el;
}
function icono(nombre, clase = 'icono') {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  const uso = document.createElementNS(ns, 'use');
  uso.setAttribute('href', `#i-${nombre}`);
  svg.setAttribute('class', clase);
  svg.setAttribute('aria-hidden', 'true');
  svg.append(uso);
  return svg;
}
function mostrar(fondo, ...nodos) {
  app.replaceChildren(h('div', { class: 'fondo', 'data-f': fondo }), ...nodos);
  scrollTo(0, 0);
  app.querySelector('h1')?.focus();
}
const titulo = (t) => h('h1', { tabindex: -1 }, t);
const decir = (t) => { voz.textContent = t; };

function avisar(texto, ...botones) {
  aviso.replaceChildren(texto, h('div', { class: 'fila' }, ...botones, h('button', { class: 'discreto', onclick: () => aviso.replaceChildren() }, 'Cerrar')));
}
function descargar(texto, nombre) {
  const url = URL.createObjectURL(new Blob([texto], { type: 'application/json' }));
  h('a', { href: url, download: nombre }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const exportar = (p) => descargar(JSON.stringify(p), `elysion-${p.nombre.replace(/[^\p{L}\p{N}]+/gu, '-')}.json`);

function actualizarPartida(nueva) {
  partida = nueva;
  if (guardar(localStorage, ranura, partida, mundo)) return;
  avisar('No se ha podido guardar. Exporta la partida para no perderla. ', h('button', { onclick: () => exportar(partida) }, 'Exportar partida'));
}

// ---------- Portada ----------
function portada() {
  mostrar('polis', h('div', { class: 'portada' },
    h('div', { class: 'portal' }, titulo('Elysion'), h('p', null, 'Los mitos siguen vivos. Lo que hagas en ellos, también.')),
    ...RANURAS.map(tarjetaRanura)));
}
function tarjetaRanura(n) {
  const { partida: p, aviso: problema } = cargar(localStorage, n, mundo);
  const quitar = h('button', { class: 'discreto peligro', onclick: () => quitar.replaceWith(
    h('button', { class: 'peligro', onclick: () => { borrar(localStorage, n); portada(); } }, 'Sí, borrar para siempre')) }, 'Borrar');
  if (p) {
    return h('section', { class: 'panel pila', 'aria-label': `Partida ${n}` },
      problema && h('p', { class: 'peligro' }, 'El último guardado estaba dañado. Se ha recuperado el anterior.'),
      h('button', { class: 'principal', onclick: () => { ranura = n; partida = p; seguir(); } }, `Continuar con ${p.nombre}`),
      h('div', { class: 'fila' }, h('span', { class: 'suave crece' }, `Nivel ${nivel(p)}. ${mundo.escenas[p.escena].lugar}`),
        h('button', { class: 'discreto', onclick: () => exportar(p) }, 'Exportar'), quitar));
  }
  if (problema) {
    return h('section', { class: 'panel pila', 'aria-label': `Partida ${n}` },
      h('p', null, 'Esta partida está dañada y no se puede abrir. No la hemos borrado.'),
      h('div', { class: 'fila' }, h('button', { onclick: () => descargar(textoDanado(localStorage, n), `elysion-danada-${n}.json`) }, 'Exportar lo que queda'), quitar));
  }
  const archivo = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => {
    const f = archivo.files[0];
    const leida = f && f.size < 1e5 ? leer(await f.text(), mundo) : null;
    if (!leida) return avisar('Ese archivo no es una partida válida de Elysion.');
    ranura = n;
    aviso.replaceChildren();
    actualizarPartida(leida);
    portada();
  } });
  return h('section', { class: 'panel fila', 'aria-label': `Partida ${n}` },
    h('button', { class: 'principal crece', onclick: () => { ranura = n; creacion(); } }, 'Crear jugador'),
    h('button', { class: 'discreto', onclick: () => archivo.click() }, 'Importar'), archivo);
}

// ---------- Creación ----------
function creacion() {
  const grupo = (nombre, leyenda, datos) => h('fieldset', null, h('legend', null, leyenda),
    Object.entries(datos).map(([id, d], i) => h('label', { class: 'eleccion' },
      h('input', { type: 'radio', name: nombre, value: id, checked: i === 0 }), h('b', null, d.nombre), h('span', { class: 'suave' }, d.texto))));
  mostrar('templo', h('form', { class: 'creacion pila', onsubmit: (e) => {
    e.preventDefault();
    const datos = Object.fromEntries(new FormData(e.target));
    if (!datos.nombre.trim()) {
      avisar('Escribe un nombre para empezar.');
      return e.target.nombre.focus();
    }
    aviso.replaceChildren();
    actualizarPartida(crear(datos, crypto.getRandomValues(new Uint32Array(1))[0], mundo));
    seguir();
  } },
  titulo('¿Quién entra en el mundo?'),
  h('label', { class: 'pila' }, h('b', null, 'Tu nombre'), h('input', { type: 'text', name: 'nombre', maxlength: 16, autocomplete: 'off', required: true })),
  grupo('origen', 'De dónde vienes', ORIGENES), grupo('arma', 'Tu arma', ARMAS),
  h('button', { class: 'principal' }, 'Entrar al mundo'),
  h('button', { class: 'discreto', type: 'button', onclick: portada }, 'Volver')));
}

// ---------- Escenas ----------
function novedad(e) {
  if (e.tipo === 'obolos') return `+${e.n} óbolos`;
  if (e.tipo === 'kleos') return `+${e.n} kleos`;
  if (e.tipo === 'nivel') return `Subes a nivel ${e.n}: más vida`;
  if (e.tipo === 'opinion') return `${NOMBRES[e.companero]} ${e.n > 0 ? 'lo aprueba' : 'lo desaprueba'}`;
  if (e.tipo === 'derrota') return e.perdido ? `Pierdes ${e.perdido} óbolos` : 'No pierdes nada';
  return null;
}
function seguir(eventos = []) {
  if (partida.combate) return pantallaCombate(eventos);
  const e = mundo.escenas[partida.escena];
  const nuevas = eventos.map(novedad).filter(Boolean);
  const dato = (i, nombre, valor) => h('li', null, icono(i), h('span', { class: 'solo-lector' }, nombre), String(valor));
  const boton = (o) => h('button', { class: 'opcion', 'aria-disabled': o.motivo ? 'true' : null, onclick: () => {
    if (o.motivo) return decir(o.motivo);
    const r = elegir(partida, o.i, mundo);
    actualizarPartida(r.partida);
    seguir(r.eventos);
  } }, h('span', null, o.t), (o.motivo || o.coste) && h('small', null, o.motivo ?? `${o.coste} óbolos`));
  mostrar(e.fondo,
    h('header', { class: 'barra-alta' },
      h('ul', { class: 'datos', 'aria-label': 'Tu estado' },
        dato('vida', 'Vida', `${partida.vida}/${vidaMax(partida)}`), dato('obolos', 'Óbolos', partida.obolos), dato('kleos', 'Kleos', partida.kleos)),
      h('button', { class: 'discreto', onclick: portada }, 'Menú')),
    h('div', { class: 'escena' },
      nuevas.length > 0 && h('ul', { class: 'novedades', 'aria-label': 'Novedades' }, nuevas.map((t) => h('li', null, t))),
      h('article', { class: 'panel relato' }, titulo(e.lugar), textos(partida, mundo).map((t) => h('p', null, t)),
        e.fin && h('aside', { class: 'fuentes' }, h('h2', null, 'Lo que cuentan las fuentes'), h('p', null, mundo.fuentes.texto), h('p', { class: 'suave' }, `${mundo.fuentes.citas.join('. ')}.`)),
        e.epilogo && h('p', null, `Kleos: ${partida.kleos}. Veces que despertaste en el templo: ${partida.derrotas}.`)),
      h('div', { class: 'companeras', 'aria-label': 'Tus compañeras', role: 'group' }, COMPANEROS.map((c) => h('div', null, h('b', null, NOMBRES[c]), h('span', null, ANIMO[partida.opinion[c]])))),
      h('div', { class: 'pila' }, opciones(partida, mundo).map(boton),
        e.epilogo && h('button', { class: 'opcion', onclick: () => exportar(partida) }, 'Guardar una copia de esta partida'),
        e.epilogo && h('button', { class: 'opcion', onclick: portada }, 'Volver a la portada'))));
  if (nuevas.length) decir(nuevas.join('. '));
}

// ---------- Combate ----------
function ayuda() {
  const d = h('dialog', { 'aria-labelledby': 'ayuda-t', onclose: () => { d.remove(); app.querySelector('.acciones button')?.focus(); } },
    h('div', { class: 'pila' }, h('h2', { id: 'ayuda-t' }, 'Cómo se lucha'),
      h('p', null, 'Arriba ves lo que el enemigo hará este turno. Míralo antes de elegir.'),
      h('ul', null,
        h('li', null, 'Si acecha, no ataca: usa la técnica.'),
        h('li', null, 'La técnica gasta 2 de vigor y te expone: si te golpean, duele el doble.'),
        h('li', null, 'La guardia reduce el golpe a la mitad y te da 1 de vigor.'),
        h('li', null, `${NOMBRES.escudera} o ${NOMBRES.rapsoda} pueden entrar por ti: golpean, reciben el daño y recuperas 2 de vigor. ${NOMBRES.escudera} aguanta mejor. ${NOMBRES.rapsoda} descubre los dos próximos movimientos.`)),
      h('form', { method: 'dialog' }, h('button', { class: 'principal', autofocus: true }, 'Entendido'))));
  document.body.append(d);
  d.showModal();
}

function pantallaCombate(eventos) {
  const ficha = mundo.enemigos[partida.combate.enemigo.id];
  const imagenes = IMAGENES[ficha.id]?.map((src, i) => h('img', { class: 'figura', src, alt: i ? '' : ficha.nombre }));
  const barra = (clase) => { const i = h('i'); return { caja: h('div', { class: `vida ${clase}` }, i), pon: (x) => { i.style.transform = `scaleX(${x})`; } }; };
  const vidaEnemigo = barra(''), cifra = h('span'), intencion = h('div', { class: 'intencion' });
  const escenario = h('div', { class: 'escenario' }, imagenes ?? icono(ficha.id, 'icono silueta'));
  const cronica = h('p', { class: 'cronica' }, ficha.texto);
  const pie = h('div', { class: 'pila' });

  const miembro = (nombre) => {
    const b = barra('amiga'), n = h('span'), extra = h('small');
    return { caja: h('div', { class: 'miembro' }, h('b', null, nombre, n), b.caja, extra), b, n, extra };
  };
  const grupo = { heroe: miembro(partida.nombre), ...Object.fromEntries(COMPANEROS.map((c) => [c, miembro(NOMBRES[c])])) };

  const cuerpo = partida.combate.heroe;
  const ACCIONES = [
    [{ tipo: 'golpe' }, 'golpe', 'Golpe', `${cuerpo.golpe} de daño`],
    [{ tipo: 'tecnica' }, 'tecnica', 'Técnica', `${cuerpo.tecnica}, te expone`],
    [{ tipo: 'guardia' }, 'guardia', 'Guardia', cuerpo.contra ? `Mitad, hiere ${cuerpo.contra}` : 'Mitad, +1 vigor'],
    [{ tipo: 'relevo', companero: 'escudera' }, 'relevo', NOMBRES.escudera, 'Aguanta por ti'],
    [{ tipo: 'relevo', companero: 'rapsoda' }, 'relevo', NOMBRES.rapsoda, 'Ve 2 turnos'],
    ficha.tipo === 'guardian' ? [{ tipo: 'hablar' }, 'hablar', 'Hablar', 'Terminar sin matar'] : [{ tipo: 'huir' }, 'huir', 'Huir', 'Retirarte'],
  ];
  const botones = ACCIONES.map(([accion, i, nombre, detalle]) => {
    const nota = h('small');
    const el = h('button', { onclick: () => actuar(accion) }, h('span', null, icono(i), nombre), nota);
    return { accion, detalle, nota, el };
  });
  const acciones = h('div', { class: 'acciones', role: 'group', 'aria-label': 'Acciones' }, botones.map((b) => b.el));

  function numero(donde, n, propio) {
    const el = h('span', { class: propio ? 'numero propio' : 'numero', 'aria-hidden': 'true' }, `-${n}`);
    donde.append(el);
    setTimeout(() => el.remove(), 700);
  }

  function pintar() {
    const c = partida.combate;
    vidaEnemigo.pon(c.enemigo.vida / c.enemigo.vidaMax);
    cifra.textContent = `${c.enemigo.vida}/${c.enemigo.vidaMax}`;
    const herido = c.enemigo.fase > 0 || c.enemigo.vida <= c.enemigo.vidaMax / 2;
    imagenes?.forEach((img, i) => img.classList.toggle('oculta', (i === 1) !== herido));
    const [ahora, luego] = intencionesVisibles(c);
    intencion.dataset.i = ahora;
    intencion.replaceChildren(icono(ahora), h('div', null, h('b', null, AVISOS[ahora][0]),
      h('small', null, AVISOS[ahora][1], luego ? `. Después: ${AVISOS[luego][0].toLowerCase()}` : '')));
    const pon = (g, v, max) => { g.b.pon(v / max); g.n.textContent = v; };
    pon(grupo.heroe, c.heroe.vida, c.heroe.vidaMax);
    grupo.heroe.extra.replaceChildren('Vigor ', h('span', { class: 'vigor', 'aria-hidden': 'true' }, '●'.repeat(c.heroe.vigor) + '○'.repeat(REGLAS.vigorMax - c.heroe.vigor)), h('span', { class: 'solo-lector' }, String(c.heroe.vigor)));
    for (const k of COMPANEROS) {
      pon(grupo[k], c.companeros[k].vida, REGLAS.vidaCompanero);
      const no = impedimento(c, { tipo: 'relevo', companero: k });
      grupo[k].extra.textContent = c.companeros[k].vida === 0 ? 'Fuera de combate' : no && !c.fin ? 'Descansa' : 'Lista';
    }
    for (const b of botones) {
      const no = impedimento(c, b.accion);
      if (no) b.el.setAttribute('aria-disabled', 'true'); else b.el.removeAttribute('aria-disabled');
      b.nota.textContent = no ?? b.detalle;
    }
    if (c.fin) {
      const [t, boton] = FINES[c.fin];
      const seguirBoton = h('button', { class: 'principal', onclick: () => {
        const r = cerrarCombate(partida, mundo);
        actualizarPartida(r.partida);
        seguir(r.eventos);
      } }, boton);
      intencion.hidden = true;
      intencion.style.display = 'none';
      pie.replaceChildren(h('div', { class: 'panel resultado pila' }, h('h2', null, t), seguirBoton));
      seguirBoton.focus();
    } else if (!acciones.isConnected) pie.replaceChildren(acciones);
  }

  function actuar(accion) {
    const no = impedimento(partida.combate, accion);
    if (no) return decir(no);
    const r = combatir(partida, accion, mundo);
    actualizarPartida(r.partida);
    const frases = [];
    grupo.heroe.caja.classList.remove('expuesto');
    for (const e of r.eventos) {
      if (e.tipo === 'dano') {
        numero(escenario, e.dano);
        frases.push(`Haces ${e.dano}.`);
        if (e.con === 'tecnica') {
          escenario.classList.remove('destello');
          void escenario.offsetWidth; // reinicia la animación
          escenario.classList.add('destello');
        }
      }
      if (e.tipo === 'intencion') {
        const quien = e.a === 'heroe' ? 'Recibes' : `${NOMBRES[e.a]} recibe`;
        if (e.dano) numero(grupo[e.a].caja, e.dano, true);
        if (e.expuesto) grupo.heroe.caja.classList.add('expuesto');
        frases.push(e.dano ? `${quien} ${e.dano}${e.expuesto ? ', al descubierto' : ''}.` : 'El enemigo no ataca.');
      }
      if (e.tipo === 'caido') frases.push(`${NOMBRES[e.companero]} queda fuera de combate.`);
      if (e.tipo === 'fase') frases.push(`${ficha.nombre} cambia de ritmo.`);
    }
    cronica.textContent = frases.join(' ');
    pintar();
    const [ahora] = intencionesVisibles(partida.combate);
    decir(`${frases.join(' ')} ${partida.combate.fin ? FINES[partida.combate.fin][0] : `Ahora: ${AVISOS[ahora][0]}, ${AVISOS[ahora][1]}`}`);
  }

  mostrar(mundo.escenas[partida.escena].fondo, h('div', { class: 'combate' },
    h('header', { class: 'enemigo-alto' },
      h('div', null, h('h1', { tabindex: -1 }, ficha.nombre, cifra), vidaEnemigo.caja),
      h('button', { class: 'discreto', 'aria-label': 'Cómo se lucha', onclick: ayuda }, '?'),
      h('button', { class: 'discreto', onclick: portada }, 'Menú')),
    intencion, escenario, cronica, h('div', { class: 'grupo' }, Object.values(grupo).map((g) => g.caja)), pie));
  pintar();
  if (eventos.length) decir(`${ficha.nombre}. ${textos(partida, mundo).join(' ')}`);
  if (partida.combate.turno === 1 && !partida.marcas.includes('ayuda')) {
    actualizarPartida({ ...partida, marcas: [...partida.marcas, 'ayuda'] });
    ayuda();
  }
}

// ---------- Arranque ----------
try {
  const pedir = async (n) => {
    const r = await fetch(`datos/${n}.json`);
    if (!r.ok) throw new Error(`${n}: ${r.status}`);
    return r.json();
  };
  mundo = crearMundo(...await Promise.all(['polis', 'laberinto'].map(pedir)));
  portada();
} catch (error) {
  console.error(error);
  app.replaceChildren(h('div', { class: 'portada' }, titulo('No se ha podido abrir el mundo'),
    h('p', null, 'Revisa la conexión y vuelve a intentarlo. Tus partidas siguen guardadas.'),
    h('button', { class: 'principal', onclick: () => location.reload() }, 'Reintentar')));
}
navigator.serviceWorker?.register('sw.js').catch((e) => console.warn('Sin modo sin conexión:', e.message));
